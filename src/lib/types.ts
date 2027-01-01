export type PropertyType = "Mountain house" | "Apartment" | "Villa" | "Cabin";
export type ReservationMethod = "direct" | "whatsapp" | "airbnb" | "booking";

export type TourScene = {
  id: string;
  name: string;
  imageUrl?: string;
  previewUrl?: string;
  sourceType?: "equirect" | "cubemap";
  levels?: { tileSize: number; size: number; fallbackOnly?: boolean }[];
  hasPanorama: boolean;
  initialYaw?: number;
  sortOrder: number;
  hotspots: { id: string; label: string; destinationId: string; yaw: number; pitch: number }[];
};

export type Property = {
  id: string;
  slug: string;
  name: string;
  location: string;
  region: string;
  type: PropertyType;
  price: number;
  rating: number;
  reviews: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  sizeSqm: number;
  description: string;
  images: string[];
  amenities: string[];
  featured?: boolean;
  hasTour: boolean;
  tourScenes: TourScene[];
  owner: { name: string; initials: string; phone: string; whatsapp: string };
  coordinates: { lat: number; lng: number };
  airbnbUrl?: string;
  bookingUrl?: string;
  reservationMethods: ReservationMethod[];
  primaryReservationMethod: ReservationMethod;
  /** The visitor checkout route selected by the property owner. */
  reservationMethod?: "airbnb" | "booking" | "whatsapp";
  whatsappNumber?: string;
  reservationUrl?: string;
};
