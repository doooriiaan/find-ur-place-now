# Find ur place now

Find ur place now is a Next.js real-estate and short-stay platform with a connected 360° tour workflow. The current build includes a polished public site, property discovery, property detail pages, a Marzipano-compatible tour viewer, booking requests, owner workspace, admin overview, and a PostgreSQL/Supabase-ready data model.

## Run locally

```bash
npm install
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The public experience works with the seeded demo data without credentials. Copy `.env.example` to `.env.local` when connecting a real environment.

## Free production stack

- Next.js App Router and TypeScript
- Supabase Postgres and Storage using the `@supabase/supabase-js` client
- Marzipano for genuine equirectangular 360° panoramas
- Vercel for deployment
- Prisma schema and seed script for the relational model

`prisma/schema.prisma` is the source-of-truth relational model. It can point at a Supabase Postgres database through `DATABASE_URL`. `src/lib/supabase.ts` provides the Supabase client when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are present.

## Environment variables

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="a-long-random-string"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

For Supabase Storage, create a public bucket named `property-media`, then use the owner upload workflow to store normal photos and 2:1 equirectangular panorama images. The tour deliberately keeps scenes in a clear `Upload needed` state until a genuine panorama is attached, so ordinary photographs are never presented as fake 360° content.

## Important routes

- `/` public homepage
- `/properties` searchable property catalog
- `/properties/alpine-escape-mountain-house` demo property detail page
- `/tour/alpine-escape-mountain-house` connected tour scene experience
- `/owner` owner workspace with photo, panorama, scene graph and pricing views
- `/admin` platform admin overview
- `/api/bookings` validated booking request endpoint

## Verification

```bash
npm run build
```

The build is currently passing. The booking endpoint validates dates, guest count and contact fields with Zod and returns a pending request. Connecting Supabase credentials is the next deployment step for persistent auth, uploads and booking records.
