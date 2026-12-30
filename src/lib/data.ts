import { Property } from "./types";

const images = {
  mountain: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=85",
  mountain2: "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=1200&q=85",
  living: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85",
  kitchen: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=85",
  bedroom: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
  apartment: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=85",
  villa: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=85",
  cabin: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1400&q=85",
  terrace: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
};

const sceneNames = ["Entrance", "Living room", "Kitchen", "Master bedroom", "Second bedroom", "Third bedroom", "Bathroom", "Balcony", "Outdoor terrace"];
const demoPanoramas = [
  "https://www.marzipano.net/media/oriente-station",
  "https://www.marzipano.net/media/electricity-museum",
  "https://www.marzipano.net/media/jeronimos"
];
const demoLevels = [{ tileSize: 256, size: 256, fallbackOnly: true }, { tileSize: 512, size: 512 }, { tileSize: 512, size: 1024 }, { tileSize: 512, size: 2048 }, { tileSize: 512, size: 4096 }];

export const alpineEscape: Property = {
  id: "property-alpine-escape",
  slug: "alpine-escape-mountain-house",
  name: "Alpine Escape Mountain House",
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
  description: "Set among pine trees with a wide view of the Šar Mountains, Alpine Escape is a warm timber house made for long weekends. Gather around the fireplace, cook together in the open kitchen, then step onto the balcony for a sky full of stars. The ski slopes and hiking trails of Brezovica are minutes away.",
  images: [images.mountain, images.living, images.kitchen, images.bedroom, images.mountain2, images.terrace],
  amenities: ["Mountain views", "Fireplace", "Fully equipped kitchen", "Private parking", "Fast Wi-Fi", "Central heating", "Outdoor terrace", "Washer & dryer"],
  featured: true,
  hasTour: true,
  tourScenes: sceneNames.map((name, index) => ({
    id: `scene-${index + 1}`,
    name,
    imageUrl: `${demoPanoramas[index % demoPanoramas.length]}/{z}/{f}/{y}/{x}.jpg`,
    previewUrl: `${demoPanoramas[index % demoPanoramas.length]}/preview.jpg`,
    sourceType: "cubemap",
    levels: demoLevels,
    hasPanorama: true,
    demoPanorama: true,
    sortOrder: index,
    hotspots: index < sceneNames.length - 1 ? [{ id: `hotspot-${index + 1}`, label: `Go to ${sceneNames[index + 1]}`, destinationId: `scene-${index + 2}`, yaw: 0.42, pitch: -0.05 }] : []
  })),
  owner: { name: "Alpine Hosts", initials: "AH", phone: "+383 44 555 010", whatsapp: "38344555010" },
  coordinates: { lat: 42.2003, lng: 21.0261 },
  airbnbUrl: "https://www.airbnb.com/",
  bookingUrl: "https://www.booking.com/",
  reservationMethods: ["direct", "whatsapp", "airbnb", "booking"],
  primaryReservationMethod: "direct"
};

export const properties: Property[] = [alpineEscape];

export function getProperty(slug: string) {
  return properties.find(property => property.slug === slug);
}
