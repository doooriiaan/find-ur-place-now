import { PrismaClient, PropertyStatus, Role } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();
const scenes = [
  ["Entrance hall", "/tours/house-entrance.jpg"],
  ["Living room", "/tours/house-living-room.jpg"],
  ["Kitchen & dining", "/tours/house-kitchen.jpg"],
  ["Master bedroom", "/tours/house-master-bedroom.jpg"],
  ["Bathroom", "/tours/house-bathroom.jpg"],
  ["Terrace suite", "/tours/house-terrace.jpg"]
];

async function main() {
  const owner = await prisma.user.upsert({ where: { email: "admin@findurplace.com" }, update: { role: Role.ADMIN, name: "Platform Admin", passwordHash: hashPassword("admin123") }, create: { name: "Platform Admin", email: "admin@findurplace.com", passwordHash: hashPassword("admin123"), role: Role.ADMIN, phone: "+38344555010" } });
  await prisma.user.upsert({ where: { email: "guest@findurplace.com" }, update: { role: Role.CUSTOMER, name: "Demo Visitor", passwordHash: hashPassword("guest123") }, create: { name: "Demo Visitor", email: "guest@findurplace.com", passwordHash: hashPassword("guest123"), role: Role.CUSTOMER } });
  const property = await prisma.property.upsert({ where: { slug: "alpine-escape-full-house" }, update: { status: PropertyStatus.PUBLISHED, featured: true }, create: { ownerId: owner.id, name: "Alpine Escape Full House", slug: "alpine-escape-full-house", description: "A six-stop virtual house test with a different panorama at every room position.", type: "Mountain house", pricePerNight: 180, guests: 8, bedrooms: 3, bathrooms: 2, sizeSqm: 168, status: PropertyStatus.PUBLISHED, featured: true, whatsapp: "38344555010", reservationMethods: ["whatsapp"], primaryReservationMethod: "whatsapp", reservationUrl: "https://www.airbnb.com/", location: { create: { address: "Rruga e Brezovicës 12", city: "Brezovica", country: "Kosovo", latitude: 42.2003, longitude: 21.0261 } }, amenities: { create: ["Mountain views", "Wood stove", "Fully equipped kitchen", "Private parking", "Fast Wi-Fi", "Central heating"].map(label => ({ label })) }, images: { create: scenes.slice(1, 4).map(([name, url], sortOrder) => ({ url, alt: name, room: name, sortOrder })) } } });
  await prisma.tourScene.deleteMany({ where: { propertyId: property.id } });
  const createdScenes = [];
  for (const [sortOrder, [name, imageUrl]] of scenes.entries()) createdScenes.push(await prisma.tourScene.create({ data: { propertyId: property.id, name, imageUrl, sourceType: "equirect", hasPanorama: true, sortOrder, initialYaw: 0 } }));
  for (let index = 0; index < createdScenes.length; index++) await prisma.tourHotspot.create({ data: { sceneId: createdScenes[index].id, destinationId: createdScenes[(index + 1) % createdScenes.length].id, yaw: 0, pitch: -0.08, label: index === createdScenes.length - 1 ? "Walk back to Entrance hall" : `Walk to ${scenes[index + 1][0]}` } });
  console.log(`Seeded ${property.name} with ${createdScenes.length} connected scenes.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
