# Find ur place now

A focused real-estate demo with two portals and a real Marzipano 360° walkthrough.

## Stack

- Next.js 15 + React 19 + TypeScript
- Marzipano for equirectangular 360° scenes
- Prisma + PostgreSQL for production persistence, with a localStorage fallback only when no database URL is configured
- CSS responsive layout for desktop and mobile

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production database

The schema in `prisma/schema.prisma` is the source of truth for users, properties, images, amenities, ordered tour scenes, hotspots, bookings, availability, reviews and favourites. Configure a PostgreSQL database before deploying:

```bash
copy .env.example .env
# set DATABASE_URL to your PostgreSQL/Supabase connection string
npm run db:generate
npm run db:migrate
npm run db:seed
```

The admin workspace shows whether PostgreSQL is connected. With `DATABASE_URL` set, authentication, creating, editing and removing properties write to PostgreSQL through `/api/auth` and `/api/catalog`; visitors read the published catalog from the same API. The committed `prisma/migrations/0001_init` migration is ready for `npm run db:deploy`. Without a database URL, the app deliberately falls back to localStorage so the UI can still be previewed locally.

## Demo access

- Admin portal: `admin@findurplace.com` / `admin123`
- Visitor portal: `guest@findurplace.com` / `guest123`

The visitor portal is protected by a visitor session. The admin portal is protected by an admin session. New visitors can register from `/register`.

## What works

- Admin: create, edit and remove property listings.
- Admin: choose exactly one reservation route per listing: Airbnb URL, Booking.com URL or WhatsApp number.
- Admin: add the rooms in the walkthrough order and provide an equirectangular panorama URL for every scene.
- Visitor: browse the catalog, open a listing, enter the 360° walkthrough and move between connected rooms.
- Tour: mouse/touch drag, keyboard arrows, visible left/right 45° controls, zoom, reset, fullscreen, scene map and next-room hotspots.
- The test listing uses six different 2:1 panoramas in `public/tours/house-*.jpg` (entrance, living room, kitchen, bedroom, bathroom and terrace). They are downscaled CC0 tonemapped panoramas from Poly Haven for a realistic local test.
- `npm test` runs a route smoke test against the running app. `npm run build` performs the production TypeScript/build check.
- Asset credits: [Poly Haven](https://polyhaven.com/) entries including [Kiara Interior](https://polyhaven.com/a/kiara_interior), [Lebombo](https://polyhaven.com/a/lebombo), [Lythwood Room](https://polyhaven.com/a/lythwood_room), [Bathroom](https://polyhaven.com/a/bathroom) and [Relax Inn Seaview Suite](https://polyhaven.com/a/relax_inn_seaview_suite).

## Production note

The localStorage path is an offline fallback, not the production persistence layer. For a hosted deployment, set `DATABASE_URL`, run the migration and seed commands, and store uploaded panoramas in object storage (Supabase Storage, S3 or equivalent) instead of keeping external URLs in the form. The database-backed catalog and password hashing are already wired into the app; a production deployment should also put the API behind HTTPS and add a managed session provider if server-side authorization is required.
