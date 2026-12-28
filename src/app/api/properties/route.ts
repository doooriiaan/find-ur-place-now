import { NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { addDemoProperty } from "@/lib/demoStore";

const propertySchema = z.object({ name: z.string().min(2), type: z.string().min(2), location: z.string().min(2), description: z.string().min(10), pricePerNight: z.coerce.number().positive(), guests: z.coerce.number().int().positive(), bedrooms: z.coerce.number().int().positive(), bathrooms: z.coerce.number().int().positive(), ownerName: z.string().min(2), ownerEmail: z.string().email() });

export async function POST(request: Request) {
  const parsed = propertySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check the business details.", issues: parsed.error.flatten() }, { status: 400 });
  if (supabase) {
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { data, error } = await supabase.from("properties").insert({ name: parsed.data.name, slug, type: parsed.data.type, description: parsed.data.description, price_per_night: parsed.data.pricePerNight, guests: parsed.data.guests, bedrooms: parsed.data.bedrooms, bathrooms: parsed.data.bathrooms, status: "DRAFT" }).select().single();
    if (error) return NextResponse.json({ error: "The business could not be saved.", details: error.message }, { status: 502 });
    return NextResponse.json({ ok: true, property: data }, { status: 201 });
  }
  const property = addDemoProperty({ id: `draft-${Date.now()}`, ...parsed.data, status: "DRAFT" });
  return NextResponse.json({ ok: true, property }, { status: 201 });
}
