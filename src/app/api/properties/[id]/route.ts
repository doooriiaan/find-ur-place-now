import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { removeDemoProperty } from "@/lib/demoStore";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (supabase) {
    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) return NextResponse.json({ error: "The property could not be removed." }, { status: 502 });
    return NextResponse.json({ ok: true });
  }
  removeDemoProperty(id);
  return NextResponse.json({ ok: true });
}
