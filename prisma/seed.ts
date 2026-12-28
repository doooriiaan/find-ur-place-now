import { PrismaClient, Role, PropertyStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.upsert({
    where: { email: "owner@findurplace.now" },
    update: {},
    create: {
      name: "Alpine Hosts",
      email: "owner@findurplace.now",
      passwordHash: "demo-password-hash",
      role: Role.OWNER,
      phone: "+383 44 555 010"
    }
  });

  await prisma.property.upsert({
    where: { slug: "alpine-escape-mountain-house" },
    update: {},
    create: {
      ownerId: owner.id,
      name: "Alpine Escape Mountain House",
      slug: "alpine-escape-mountain-house",
      description: "A quiet timber retreat above Brezovica with a fireplace lounge, mountain-view balcony and space for slow mornings.",
      type: "Mountain house",
      pricePerNight: 180,
      guests: 8,
      bedrooms: 3,
      bathrooms: 2,
      sizeSqm: 168,
      status: PropertyStatus.PUBLISHED,
      featured: true,
      whatsapp: "+38344555010",
      location: { create: { address: "Rruga e Brezovicës 12", city: "Brezovica", country: "Kosovo", latitude: 42.2003, longitude: 21.0261 } },
      amenities: { create: ["Fireplace", "Mountain views", "Private parking", "Wi-Fi", "Heating", "Fully equipped kitchen"].map(label => ({ label })) },
      scenes: { create: ["Entrance", "Living room", "Kitchen", "Master bedroom", "Second bedroom", "Third bedroom", "Bathroom", "Balcony", "Outdoor terrace"].map((name, sortOrder) => ({ name, sortOrder })) }
    }
  });
}

main().finally(() => prisma.$disconnect());
