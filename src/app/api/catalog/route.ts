import { NextResponse } from "next/server";
import { z } from "zod";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { readDatabaseProperties, writeDatabaseProperty } from "@/lib/serverCatalog";

const propertySchema = z.object({
  id: z.string().optional(), slug: z.string().optional(), name: z.string().min(2), type: z.string().min(2), location: z.string().min(2), description: z.string().min(10), price: z.coerce.number().positive(), guests: z.coerce.number().int().positive(), bedrooms: z.coerce.number().int().positive(), bathrooms: z.coerce.number().int().positive(), sizeSqm: z.coerce.number().int().nonnegative().optional(), ownerName: z.string().optional(), ownerEmail: z.string().email().optional(), reservationMethod: z.enum(["airbnb", "booking", "whatsapp"]), reservationUrl: z.string().url().optional().or(z.literal("")), whatsappNumber: z.string().optional(), images: z.array(z.string()).default([]), amenities: z.array(z.string()).default([]), tourScenes: z.array(z.object({ id: z.string(), name: z.string().min(1), imageUrl: z.string().optional(), sourceType: z.string().optional(), hasPanorama: z.boolean(), initialYaw: z.number().optional(), sortOrder: z.number(), hotspots: z.array(z.any()).default([]) })).default([])
});

export async function GET(request: Request) {
  if (!databaseEnabled) return NextResponse.json({ databaseEnabled: false, properties: [] });
  try {
    const slug = new URL(request.url).searchParams.get("slug") || undefined;
    const properties = await readDatabaseProperties(slug);
    return NextResponse.json({ databaseEnabled: true, properties: properties || [] }, { headers: { "Cache-Control": "private, max-age=30, stale-while-revalidate=120" } });
  } catch (error) {
    return NextResponse.json({ error: "Database could not be reached.", details: error instanceof Error ? error.message : "Unknown database error" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!databaseEnabled) return NextResponse.json({ error: "Database is not configured. Set DATABASE_URL before publishing listings." }, { status: 503 });
  const parsed = propertySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid property payload.", issues: parsed.error.flatten() }, { status: 400 });
  try { const property = await writeDatabaseProperty(parsed.data); return NextResponse.json({ ok: true, property }, { status: 201 }); }
  catch (error) { return NextResponse.json({ error: "Property could not be saved.", details: error instanceof Error ? error.message : "Unknown database error" }, { status: 503 }); }
}

export async function PUT(request: Request) {
  if (!databaseEnabled) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const parsed = propertySchema.extend({ id: z.string().min(1) }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid property payload.", issues: parsed.error.flatten() }, { status: 400 });
  try { const property = await writeDatabaseProperty(parsed.data, parsed.data.id); return NextResponse.json({ ok: true, property }); }
  catch (error) { return NextResponse.json({ error: "Property could not be updated.", details: error instanceof Error ? error.message : "Unknown database error" }, { status: 503 }); }
}

export async function DELETE(request: Request) {
  if (!databaseEnabled || !prisma) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Property id is required." }, { status: 400 });
  try { await prisma.property.delete({ where: { id } }); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: "Property could not be removed.", details: error instanceof Error ? error.message : "Unknown database error" }, { status: 503 }); }
}
