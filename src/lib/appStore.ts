import { Property, TourScene } from "./types";
export type { Property } from "./types";

export type UserRole = "admin" | "visitor";
export type AppUser = { id: string; name: string; email: string; password: string; role: UserRole };
export type Session = Omit<AppUser, "password">;

const PROPERTY_KEY = "find-ur-place-now:properties:v3";
const USERS_KEY = "find-ur-place-now:users:v2";
const SESSION_KEY = "find-ur-place-now:session:v2";

export const panoramaAsset = "/tours/house-living-room.jpg";

const roomNames = ["Entrance hall", "Living room", "Kitchen & dining", "Master bedroom", "Bathroom", "Terrace suite"];
const roomYaws = [-1.85, -0.9, 0.05, 0.95, 1.85, 2.65];
const roomAssets = [
  "/tours/house-entrance.jpg",
  "/tours/house-living-room.jpg",
  "/tours/house-kitchen.jpg",
  "/tours/house-master-bedroom.jpg",
  "/tours/house-bathroom.jpg",
  "/tours/house-terrace.jpg"
];

function buildScenes(): TourScene[] {
  return roomNames.map((name, index) => ({
    id: `alpine-scene-${index + 1}`,
    name,
    imageUrl: roomAssets[index],
    sourceType: "equirect",
    hasPanorama: true,
    initialYaw: roomYaws[index],
    sortOrder: index,
    hotspots: index < roomNames.length - 1
      ? [{ id: `alpine-hotspot-${index + 1}`, label: `Walk to ${roomNames[index + 1]}`, destinationId: `alpine-scene-${index + 2}`, yaw: 0, pitch: -0.08 }]
      : [{ id: "alpine-hotspot-return", label: "Walk back to Entrance", destinationId: "alpine-scene-1", yaw: 0, pitch: -0.08 }]
  }));
}

export const demoProperty: Property = {
  id: "property-alpine-escape",
  slug: "alpine-escape-mountain-house",
  name: "Alpine Escape Full House",
  location: "Brezovica, Kosovo",
  region: "Šar Mountains",
  type: "Mountain house",
  price: 180,
  rating: 4.96,
  reviews: 28,
  guests: 8,
  bedrooms: 3,
  bathrooms: 2,
  sizeSqm: 168,
  description: "A complete six-stop virtual house test: entrance hall, living room, kitchen, bedroom, bathroom and terrace suite. Every stop is a real 2:1 equirectangular panorama so the visitor sees a different room when walking forward.",
  images: [roomAssets[1], roomAssets[2], roomAssets[3]],
  amenities: ["Mountain views", "Wood stove", "Fully equipped kitchen", "Private parking", "Fast Wi-Fi", "Central heating", "Outdoor terrace", "Washer & dryer"],
  featured: true,
  hasTour: true,
  tourScenes: buildScenes(),
  owner: { name: "Alpine Hosts", initials: "AH", phone: "+383 44 555 010", whatsapp: "38344555010" },
  coordinates: { lat: 42.2003, lng: 21.0261 },
  reservationMethods: ["airbnb", "whatsapp"],
  primaryReservationMethod: "whatsapp",
  reservationMethod: "whatsapp",
  whatsappNumber: "38344555010",
  reservationUrl: "https://www.airbnb.com/"
};

const defaultUsers: AppUser[] = [
  { id: "admin-1", name: "Dorian Admin", email: "admin@findurplace.com", password: "admin123", role: "admin" },
  { id: "visitor-1", name: "Demo Visitor", email: "guest@findurplace.com", password: "guest123", role: "visitor" }
];

function canUseStorage() { return typeof window !== "undefined" && !!window.localStorage; }

export function getProperties(): Property[] {
  if (!canUseStorage()) return [demoProperty];
  const raw = window.localStorage.getItem(PROPERTY_KEY);
  if (!raw) {
    window.localStorage.setItem(PROPERTY_KEY, JSON.stringify([demoProperty]));
    return [demoProperty];
  }
  try { return JSON.parse(raw) as Property[]; } catch { return [demoProperty]; }
}

export function saveProperties(properties: Property[]) {
  if (canUseStorage()) window.localStorage.setItem(PROPERTY_KEY, JSON.stringify(properties));
}

export function upsertProperty(property: Property) {
  const properties = getProperties();
  const next = properties.some(item => item.id === property.id)
    ? properties.map(item => item.id === property.id ? property : item)
    : [property, ...properties];
  saveProperties(next);
  return property;
}

export function removeProperty(id: string) {
  const next = getProperties().filter(property => property.id !== id);
  saveProperties(next);
}

export function propertyPayload(property: Property) {
  return {
    id: property.id,
    slug: property.slug,
    name: property.name,
    type: property.type,
    location: property.location,
    description: property.description,
    price: property.price,
    guests: property.guests,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    sizeSqm: property.sizeSqm,
    ownerName: property.owner.name,
    ownerEmail: "admin@findurplace.com",
    reservationMethod: property.reservationMethod || (property.primaryReservationMethod === "airbnb" ? "airbnb" : property.primaryReservationMethod === "booking" ? "booking" : "whatsapp"),
    reservationUrl: property.reservationUrl || property.airbnbUrl || property.bookingUrl || "",
    airbnbUrl: property.airbnbUrl || (property.reservationMethod === "airbnb" ? property.reservationUrl : undefined),
    bookingUrl: property.bookingUrl || (property.reservationMethod === "booking" ? property.reservationUrl : undefined),
    whatsappNumber: property.whatsappNumber || property.owner.whatsapp,
    images: property.images,
    amenities: property.amenities,
    tourScenes: property.tourScenes
  };
}

export async function loadCatalogFromDatabase(slug?: string) {
  try {
    const response = await fetch(`/api/catalog${slug ? `?slug=${encodeURIComponent(slug)}` : ""}`, { cache: "no-store" });
    if (!response.ok) return { databaseEnabled: false, properties: [] as Property[] };
    const data = await response.json() as { databaseEnabled?: boolean; properties?: Property[] };
    return { databaseEnabled: Boolean(data.databaseEnabled), properties: data.properties || [] };
  } catch { return { databaseEnabled: false, properties: [] as Property[] }; }
}

export function getUsers(): AppUser[] {
  if (!canUseStorage()) return defaultUsers;
  const raw = window.localStorage.getItem(USERS_KEY);
  if (!raw) { window.localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers)); return defaultUsers; }
  try { return JSON.parse(raw) as AppUser[]; } catch { return defaultUsers; }
}

export function registerVisitor(name: string, email: string, password: string): Session | null {
  const users = getUsers();
  if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) return null;
  const user: AppUser = { id: `visitor-${Date.now()}`, name, email, password, role: "visitor" };
  if (canUseStorage()) window.localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  const session: Session = { id: user.id, name: user.name, email: user.email, role: user.role };
  setSession(session);
  return session;
}

export function authenticate(email: string, password: string, requestedRole: UserRole): Session | null {
  const user = getUsers().find(item => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password && item.role === requestedRole);
  if (!user) return null;
  const session: Session = { id: user.id, name: user.name, email: user.email, role: user.role };
  setSession(session);
  return session;
}

export function getSession(): Session | null {
  if (!canUseStorage()) return null;
  try { return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null") as Session | null; } catch { return null; }
}

export function setSession(session: Session) { if (canUseStorage()) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session)); }
export function clearSession() { if (canUseStorage()) window.localStorage.removeItem(SESSION_KEY); }

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `place-${Date.now()}`;
}

export function createBlankProperty(): Property {
  return {
    ...demoProperty,
    id: `property-${Date.now()}`,
    slug: "",
    name: "",
    location: "",
    description: "",
    images: [panoramaAsset],
    featured: false,
    tourScenes: [{ id: `scene-${Date.now()}`, name: "Entrance", imageUrl: panoramaAsset, sourceType: "equirect", hasPanorama: true, initialYaw: 0, sortOrder: 0, hotspots: [] }]
  };
}
