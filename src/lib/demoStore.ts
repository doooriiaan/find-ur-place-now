export type DemoBooking = {
  id: string;
  propertyId: string;
  propertyName: string;
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  status: "PENDING" | "CONFIRMED" | "DECLINED";
  createdAt: string;
};

import { ReservationMethod } from "./types";

export type DemoProperty = { id: string; name: string; type: string; location: string; description: string; pricePerNight: number; guests: number; bedrooms: number; bathrooms: number; ownerName: string; ownerEmail: string; status: "DRAFT" | "PUBLISHED"; reservationMethods: ReservationMethod[]; primaryReservationMethod: ReservationMethod };
type DemoStore = { bookings: DemoBooking[]; properties: DemoProperty[]; removedPropertyIds: string[] };

const storeKey = "__findUrPlaceDemoStore";
const globalStore = globalThis as unknown as Record<string, DemoStore | undefined>;

export function getDemoStore(): DemoStore {
  if (!globalStore[storeKey]) globalStore[storeKey] = {
    bookings: [{ id: "demo-booking-001", propertyId: "property-alpine-escape", propertyName: "Alpine Escape Mountain House", name: "Jonas Müller", email: "jonas@example.com", phone: "+49 151 555 2020", checkIn: "2025-06-14", checkOut: "2025-06-17", guests: 4, total: 540, status: "PENDING", createdAt: new Date().toISOString() }],
    properties: [],
    removedPropertyIds: []
  };
  return globalStore[storeKey]!;
}

export function addDemoBooking(booking: DemoBooking) {
  getDemoStore().bookings.unshift(booking);
  return booking;
}

export function addDemoProperty(property: DemoProperty) {
  getDemoStore().properties.unshift(property);
  return property;
}

export function removeDemoProperty(id: string) {
  const store = getDemoStore();
  if (!store.removedPropertyIds.includes(id)) store.removedPropertyIds.push(id);
  store.properties = store.properties.filter(property => property.id !== id);
}
