# Find ur place now

A focused real-estate demo with two portals and a real Marzipano 360° walkthrough.

## Stack

- Next.js 15 + React 19 + TypeScript
- Marzipano for equirectangular 360° scenes
- Browser localStorage for the runnable demo data/auth (swap this for Supabase/Postgres when moving to production)
- CSS responsive layout for desktop and mobile

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo access

- Admin portal: `admin@findurplace.com` / `admin123`
- Visitor portal: `guest@findurplace.com` / `guest123`

The visitor portal is protected by a visitor session. The admin portal is protected by an admin session. New visitors can register from `/register`.

## What works

- Admin: create, edit and remove property listings.
- Admin: choose exactly one reservation route per listing: Airbnb URL or WhatsApp number.
- Admin: add the rooms in the walkthrough order and provide an equirectangular panorama URL for every scene.
- Visitor: browse the catalog, open a listing, enter the 360° walkthrough and move between connected rooms.
- Tour: mouse/touch drag, keyboard arrows, visible left/right 45° controls, zoom, reset, fullscreen, scene map and next-room hotspots.
- The test listing uses six different 2:1 panoramas in `public/tours/house-*.jpg` (entrance, living room, kitchen, bedroom, bathroom and terrace). They are downscaled CC0 tonemapped panoramas from Poly Haven for a realistic local test.
- Asset credits: [Poly Haven](https://polyhaven.com/) entries including [Kiara Interior](https://polyhaven.com/a/kiara_interior), [Lebombo](https://polyhaven.com/a/lebombo), [Lythwood Room](https://polyhaven.com/a/lythwood_room), [Bathroom](https://polyhaven.com/a/bathroom) and [Relax Inn Seaview Suite](https://polyhaven.com/a/relax_inn_seaview_suite).

## Production note

This implementation intentionally uses localStorage so the complete flow runs without paid services or environment variables. For production, replace `src/lib/appStore.ts` with Supabase Auth + Postgres and store uploaded panoramas in Supabase Storage. The UI and data shape are already separated around listings, reservation route and ordered tour scenes.
