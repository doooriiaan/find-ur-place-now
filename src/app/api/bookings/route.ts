import { NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { addDemoBooking, getDemoStore } from "@/lib/demoStore";
import { getProperty } from "@/lib/data";

const bookingSchema = z.object({ propertyId: z.string().min(1), name: z.string().min(2), email: z.string().email(), phone: z.string().min(5), checkIn: z.coerce.date(), checkOut: z.coerce.date(), guests: z.coerce.number().int().positive() }).refine(data => data.checkOut > data.checkIn, { message: "Check-out must be after check-in", path: ["checkOut"] });

export async function GET(request: Request) {
  const email = new URL(request.url).searchParams.get("email")?.toLowerCase();
  if (supabase) {
    let query = supabase.from("bookings").select("*").order("created_at", { ascending: false });
    if (email) query = query.eq("email", email);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: "Bookings could not be loaded." }, { status: 502 });
    return NextResponse.json({ bookings: data || [] });
  }
  const bookings = getDemoStore().bookings.filter(booking => !email || booking.email.toLowerCase() === email);
  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  const parsed = bookingSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check the booking details.", issues: parsed.error.flatten() }, { status: 400 });
  if (supabase) {
    const { data: overlaps, error: overlapError } = await supabase.from("bookings").select("id").eq("property_id", parsed.data.propertyId).eq("status", "CONFIRMED").lt("check_in", parsed.data.checkOut.toISOString()).gt("check_out", parsed.data.checkIn.toISOString()).limit(1);
    if (overlapError) return NextResponse.json({ error: "Availability could not be checked.", details: overlapError.message }, { status: 502 });
    if (overlaps?.length) return NextResponse.json({ error: "Those dates are already booked." }, { status: 409 });
    const { data, error } = await supabase.from("bookings").insert({
      property_id: parsed.data.propertyId,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      check_in: parsed.data.checkIn.toISOString(),
      check_out: parsed.data.checkOut.toISOString(),
      guests: parsed.data.guests,
      status: "PENDING"
    }).select().single();
    if (error) return NextResponse.json({ error: "The booking request could not be saved.", details: error.message }, { status: 502 });
    return NextResponse.json({ ok: true, booking: data }, { status: 201 });
  }
  const property = getProperty(parsed.data.propertyId);
  const nights = Math.ceil((parsed.data.checkOut.getTime() - parsed.data.checkIn.getTime()) / 86400000);
  const booking = addDemoBooking({ id: `demo-${Date.now()}`, propertyId: parsed.data.propertyId, propertyName: property?.name || "New property", name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, checkIn: parsed.data.checkIn.toISOString().slice(0, 10), checkOut: parsed.data.checkOut.toISOString().slice(0, 10), guests: parsed.data.guests, total: nights * (property?.price || 0), status: "PENDING", createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true, booking }, { status: 201 });
}
