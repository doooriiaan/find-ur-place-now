import { NextResponse } from "next/server";
import { z } from "zod";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { hashPassword, normalizeEmail, verifyPassword } from "@/lib/password";

const requestSchema = z.object({
  mode: z.enum(["login", "register"]),
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().email(),
  password: z.string().min(6).max(200),
  role: z.enum(["admin", "visitor"]).optional()
});

function sessionFor(user: { id: string; name: string; email: string; role: string }) {
  return { id: user.id, name: user.name, email: user.email, role: user.role === "ADMIN" ? "admin" : "visitor" };
}

export async function POST(request: Request) {
  if (!databaseEnabled || !prisma) return NextResponse.json({ databaseEnabled: false, error: "Database is not configured." }, { status: 503 });
  const parsed = requestSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and a password with at least 6 characters." }, { status: 400 });
  const { mode, name, password, role } = parsed.data;
  const email = normalizeEmail(parsed.data.email);

  try {
    if (mode === "register") {
      if (!name) return NextResponse.json({ error: "Your name is required." }, { status: 400 });
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
      const user = await prisma.user.create({ data: { name, email, passwordHash: hashPassword(password), role: "CUSTOMER" } });
      return NextResponse.json({ databaseEnabled: true, session: sessionFor(user) }, { status: 201 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const expectedRole = role === "admin" ? "ADMIN" : "CUSTOMER";
    if (!user || user.role !== expectedRole || !verifyPassword(password, user.passwordHash)) return NextResponse.json({ error: "Email, password or role is incorrect." }, { status: 401 });
    return NextResponse.json({ databaseEnabled: true, session: sessionFor(user) });
  } catch (error) {
    return NextResponse.json({ error: "Authentication service is unavailable.", details: error instanceof Error ? error.message : "Unknown database error" }, { status: 503 });
  }
}
