import { NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { getDemoStore } from "@/lib/demoStore";

const statusSchema = z.object({ status: z.enum(["CONFIRMED", "DECLINED"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = statusSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
  if (supabase) {
    const { data, error } = await supabase.from("bookings").update({ status: parsed.data.status }).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: "Booking could not be updated." }, { status: 502 });
    return NextResponse.json({ ok: true, booking: data });
  }
  const booking = getDemoStore().bookings.find(item => item.id === id);
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  booking.status = parsed.data.status;
  return NextResponse.json({ ok: true, booking });
}
