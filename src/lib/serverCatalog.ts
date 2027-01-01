import { Property } from "./types";
import { databaseEnabled, prisma } from "./prisma";

type DbProperty = any;

export function mapDatabaseProperty(item: DbProperty): Property {
  const scenes = [...(item.scenes || [])].sort((a: any, b: any) => a.sortOrder - b.sortOrder);
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    location: item.location ? [item.location.city, item.location.country].filter(Boolean).join(", ") : "",
    region: item.location?.city || "",
    type: item.type,
    price: item.pricePerNight,
    rating: 5,
    reviews: 0,
    guests: item.guests,
    bedrooms: item.bedrooms,
    bathrooms: item.bathrooms,
    sizeSqm: item.sizeSqm || 0,
    description: item.description,
    images: [...(item.images || [])].sort((a: any, b: any) => a.sortOrder - b.sortOrder).map((image: any) => image.url),
    amenities: (item.amenities || []).map((amenity: any) => amenity.label),
    featured: item.featured,
    hasTour: scenes.some((scene: any) => scene.hasPanorama),
    tourScenes: scenes.map((scene: any) => ({
      id: scene.id,
      name: scene.name,
      imageUrl: scene.imageUrl || undefined,
      sourceType: scene.sourceType || "equirect",
      hasPanorama: scene.hasPanorama,
      initialYaw: scene.initialYaw,
      sortOrder: scene.sortOrder,
      hotspots: (scene.hotspots || []).map((hotspot: any) => ({ id: hotspot.id, label: hotspot.label, destinationId: hotspot.destinationId, yaw: hotspot.yaw, pitch: hotspot.pitch }))
    })),
    owner: { name: item.owner?.name || "Property host", initials: (item.owner?.name || "PH").split(" ").map((part: string) => part[0]).slice(0, 2).join(""), phone: item.owner?.phone || "", whatsapp: (item.whatsapp || item.owner?.phone || "").replace(/\D/g, "") },
    coordinates: { lat: item.location?.latitude || 0, lng: item.location?.longitude || 0 },
    airbnbUrl: item.airbnbUrl || undefined,
    bookingUrl: item.bookingUrl || undefined,
    reservationUrl: item.reservationUrl || undefined,
    whatsappNumber: (item.whatsapp || "").replace(/\D/g, ""),
    reservationMethod: item.primaryReservationMethod === "airbnb" ? "airbnb" : item.primaryReservationMethod === "booking" ? "booking" : "whatsapp",
    reservationMethods: item.reservationMethods || [item.primaryReservationMethod || "whatsapp"],
    primaryReservationMethod: item.primaryReservationMethod || "whatsapp"
  };
}

const include = { owner: true, location: true, images: true, amenities: true, scenes: { include: { hotspots: true }, orderBy: { sortOrder: "asc" as const } } };

export async function readDatabaseProperties(slug?: string) {
  if (!databaseEnabled || !prisma) return null;
  const rows = slug
    ? [await prisma.property.findFirst({ where: { slug, status: "PUBLISHED" }, include })].filter(Boolean)
    : await prisma.property.findMany({ where: { status: "PUBLISHED" }, include, orderBy: { createdAt: "desc" } });
  return rows.map(mapDatabaseProperty);
}

export async function writeDatabaseProperty(payload: any, id?: string) {
  if (!databaseEnabled || !prisma) return null;
  const owner = await prisma.user.upsert({ where: { email: payload.ownerEmail || "admin@findurplace.com" }, update: { name: payload.ownerName || "Platform Admin" }, create: { email: payload.ownerEmail || "admin@findurplace.com", name: payload.ownerName || "Platform Admin", passwordHash: "managed-by-auth-provider", role: "ADMIN" } });
  const slug = payload.slug || payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const data: any = { ownerId: owner.id, name: payload.name, slug, description: payload.description, type: payload.type, pricePerNight: Number(payload.price), guests: Number(payload.guests), bedrooms: Number(payload.bedrooms), bathrooms: Number(payload.bathrooms), sizeSqm: Number(payload.sizeSqm || 0), status: "PUBLISHED", featured: Boolean(payload.featured), whatsapp: payload.reservationMethod === "whatsapp" ? payload.whatsappNumber || null : null, airbnbUrl: payload.reservationMethod === "airbnb" ? payload.reservationUrl || null : null, bookingUrl: payload.reservationMethod === "booking" ? payload.reservationUrl || null : null, reservationUrl: payload.reservationUrl || null, reservationMethods: [payload.reservationMethod], primaryReservationMethod: payload.reservationMethod };
  const property = id ? await prisma.property.update({ where: { id }, data }) : await prisma.property.create({ data });
  const scenes = payload.tourScenes || [];
  await prisma.$transaction(async (tx: any) => {
    await tx.propertyLocation.deleteMany({ where: { propertyId: property.id } });
    await tx.propertyImage.deleteMany({ where: { propertyId: property.id } });
    await tx.propertyAmenity.deleteMany({ where: { propertyId: property.id } });
    await tx.tourScene.deleteMany({ where: { propertyId: property.id } });
    await tx.propertyLocation.create({ data: { propertyId: property.id, address: payload.location, city: payload.location.split(",")[0]?.trim() || payload.location, country: payload.location.split(",")[1]?.trim() || "", latitude: Number(payload.latitude || 0), longitude: Number(payload.longitude || 0) } });
    if (payload.images?.length) await tx.propertyImage.createMany({ data: payload.images.map((url: string, index: number) => ({ propertyId: property.id, url, alt: payload.name, sortOrder: index })) });
    if (payload.amenities?.length) await tx.propertyAmenity.createMany({ data: payload.amenities.map((label: string) => ({ propertyId: property.id, label })) });
    const createdScenes = new Map<string, string>();
    for (const scene of scenes) {
      const created = await tx.tourScene.create({ data: { propertyId: property.id, name: scene.name, imageUrl: scene.imageUrl || null, sourceType: scene.sourceType || "equirect", hasPanorama: Boolean(scene.hasPanorama), initialYaw: Number(scene.initialYaw || 0), sortOrder: Number(scene.sortOrder || 0) } });
      createdScenes.set(scene.id, created.id);
    }
    for (const scene of scenes) {
      const sceneId = createdScenes.get(scene.id);
      if (!sceneId) continue;
      for (const hotspot of scene.hotspots || []) {
        const destinationId = createdScenes.get(hotspot.destinationId);
        if (!destinationId) continue;
        await tx.tourHotspot.create({ data: { sceneId, destinationId, yaw: Number(hotspot.yaw || 0), pitch: Number(hotspot.pitch || 0), label: hotspot.label || "Continue walking" } });
      }
    }
  });
  const full = await prisma.property.findUnique({ where: { id: property.id }, include });
  return full ? mapDatabaseProperty(full) : null;
}
