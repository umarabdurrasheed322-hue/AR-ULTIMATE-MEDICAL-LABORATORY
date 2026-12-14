# AR Ultimate Medical Laboratory: website and admin dashboard

Next.js 15 · TypeScript · Tailwind CSS 4 · PostgreSQL (embedded locally, any Postgres in production).

## Run it on your computer (Windows)
1. Install Node.js LTS from nodejs.org.
2. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (this creates the first admin the first time the database is empty).
3. In a terminal in this folder: `npm install`, then `npm run dev`.
4. Website: http://localhost:3000 · Admin dashboard: http://localhost:3000/admin
Your data is saved in the `data/` folder (an embedded Postgres), so changes survive restarts. Back this folder up.
Production check: `npm run build` then `npm start`.

## Changing a price (works on a phone)
Sign in at `/admin` → **Tests & prices** → search the test → type the new price → **Save**. The public website updates immediately and the change is recorded in **History**.
Other screens: add/edit/deactivate/delete tests, categories, packages (prices, included tests, publish/draft), services, FAQs, website content (contact details, hours, About text, seasonal campaign) and users.
Draft = hidden from visitors. Published = live. "Switch off" hides a test but keeps it.

## Going live (Vercel + a Postgres database)
1. Create a free Postgres database (Supabase or Neon) and copy its connection string.
2. In Vercel project settings add: `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`.
3. Deploy. The tables and the initial catalogue are created automatically on first start.
4. In Admin → Website content tick **Website is live** (removes the preview notice and allows search engines).
5. Change the admin password in Admin → My account.

## Security notes
Passwords are hashed (scrypt); sessions are random tokens stored hashed, in HttpOnly cookies; 5 failed sign-ins lock an account for 15 minutes; every admin page and action re-checks the session and role on the server; all input is validated on the server; every change is written to an audit log. No patient records or results are stored. No online payments.

## Branding and content
- Logo: `public/brand/logo.png` (extracted from the photograph in `design-reference/`). Replace with a vector/high-resolution original when available, keeping the filename.
- Colours: `@theme` in `src/app/globals.css`. Motion: `public/fx.js`. Catalogue search: `public/catalogue.js`.
- Initial catalogue and prices come from the printed price list (`src/lib/seed.ts`); after first start the database is the source of truth.

## Interactive preview page (for review without running the app)
`python3 scripts/build-preview.py http://localhost:3100 preview.html` while the production server is running.

## Photography
- Photos live in `public/images/` and were cropped from the two supplied images (originals in `design-reference/`). Baked-in taglines and the distorted coat logos were removed; the official logo was placed on the coats instead.
- They are illustrative images, not photographs of real staff. Do not present them as "our team".
- Replace any file in `public/images/` with a sharper photo of the same name (or add a new one in `src/lib/images.ts`). Larger originals will look noticeably crisper.
- Each service's photo is chosen in Admin > Services ("No photo" shows the icon plate). Ultrasound currently has no photo.
- Motion respects `prefers-reduced-motion`. Photos are lazy-loaded and served as responsive WebP/AVIF by `next/image`.

## Seasonal promotion (Pre-Ramadan)
Admin > Website content > Seasonal campaign controls the homepage banner and the full promotion section together: pricing cards (`Men | 81000 | 65000` per line, the original price is shown struck through), tests included, additional services, information notes, validity text and an optional end date. Untick "Show this campaign" to remove both instantly. No expiry date is set; add one in the End date field if you want it to switch off by itself.
Book Your Test opens the appointment form with the package pre-filled; WhatsApp Enquiry opens WhatsApp with a message naming the package.
New photographs (scientists, blood tubes, urine specimen) are in `public/images/`; they are stock-style images, so confirm the laboratory has the right to use them.

## Phone-first layout (design rules)
Most visitors use phones, so the pages are deliberately calm: no photo above the fold, one fixed bar (Call, WhatsApp, Book now) instead of repeated buttons, phone numbers only in the footer and Contact page, compact lists for services and packages, and the full Pre-Ramadan offer on its own page (`/promotion`) with one slim banner on the home page. Photos appear on desktop, and on the About page.

## Phone-first layout (what shows where)
- Home (phone): text-only first screen, one promo banner, services list, test search and category chips, package price rows, short About with the address, three steps, four FAQs. No photos on the phone home page.
- Call, WhatsApp and Book live in one fixed bar at the bottom of every page on phones. They are not repeated as buttons inside pages.
- The full Ramadan offer is on `/promotion`; the home page only has the banner. Phone numbers appear in the footer and on the Contact page.
- Photos appear on desktop headers, the About page gallery and the promotion page (desktop only). Edit About copy in Admin > Website content.
