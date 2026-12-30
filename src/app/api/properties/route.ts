import { NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { properties } from "@/lib/data";
import { addDemoProperty, getDemoStore } from "@/lib/demoStore";
import { ReservationMethod } from "@/lib/types";

const reservationMethod = z.enum(["direct", "whatsapp", "airbnb", "booking"]);
const propertySchema = z.object({ name: z.string().min(2), type: z.string().min(2), location: z.string().min(2), description: z.string().min(10), pricePerNight: z.coerce.number().positive(), guests: z.coerce.number().int().positive(), bedrooms: z.coerce.number().int().positive(), bathrooms: z.coerce.number().int().positive(), ownerName: z.string().min(2), ownerEmail: z.string().email(), reservationMethods: z.array(reservationMethod).min(1), primaryReservationMethod: reservationMethod }).refine(value => value.reservationMethods.includes(value.primaryReservationMethod), { message: "Primary reservation route must be enabled.", path: ["primaryReservationMethod"] });

export async function GET() {
  if (supabase) {
    const { data, error } = await supabase.from("properties").select("id,name,slug,type,description,price_per_night,guests,bedrooms,bathrooms,status,owner_id").order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: "Properties could not be loaded." }, { status: 502 });
    return NextResponse.json({ properties: data || [] });
  }
  const store = getDemoStore();
  const base = properties.filter(property => !store.removedPropertyIds.includes(property.id)).map(property => ({ id: property.id, name: property.name, slug: property.slug, type: property.type, location: property.location, pricePerNight: property.price, guests: property.guests, bedrooms: property.bedrooms, bathrooms: property.bathrooms, ownerName: property.owner.name, ownerEmail: "owner@findurplace.now", status: "PUBLISHED", reservationMethods: property.reservationMethods, primaryReservationMethod: property.primaryReservationMethod }));
  return NextResponse.json({ properties: [...base, ...store.properties] });
}

export async function POST(request: Request) {
  const parsed = propertySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check the business details.", issues: parsed.error.flatten() }, { status: 400 });
  if (supabase) {
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { data, error } = await supabase.from("properties").insert({ name: parsed.data.name, slug, type: parsed.data.type, description: parsed.data.description, price_per_night: parsed.data.pricePerNight, guests: parsed.data.guests, bedrooms: parsed.data.bedrooms, bathrooms: parsed.data.bathrooms, reservation_methods: parsed.data.reservationMethods, primary_reservation_method: parsed.data.primaryReservationMethod, status: "DRAFT" }).select().single();
    if (error) return NextResponse.json({ error: "The business could not be saved.", details: error.message }, { status: 502 });
    return NextResponse.json({ ok: true, property: data }, { status: 201 });
  }
  const property = addDemoProperty({ id: `draft-${Date.now()}`, ...parsed.data, reservationMethods: parsed.data.reservationMethods as ReservationMethod[], primaryReservationMethod: parsed.data.primaryReservationMethod as ReservationMethod, status: "DRAFT" });
  return NextResponse.json({ ok: true, property }, { status: 201 });
}
