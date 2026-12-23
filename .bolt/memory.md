# Project memory

## Product intent & audience

- Dr. Apple: e-commerce platform (products, brands, categories, banners) with a dedicated real estate section, "Dr. Apple Homes" (`/homes`), separate from shop/products.
- Admin dashboard for full CRUD: products (multi-image, editable specs), banners, brands/categories, property listings; public storefront + Discover page with Homes promo.
- Audience: shoppers and property seekers (Nigeria-focused); admins manage content.

## Brand personality & voice

- Premium, clean marketplace feel for Homes while staying recognisably Dr. Apple.
- Admin copy: plain-language errors (no internal jargon); success confirmations after key operations.

## Visual design & UX direction

- Custom-styled admin modals for errors/success — never browser alerts; dedupe notifications; no sensitive DB info or stack traces exposed.
- Product form: multi-image upload (max 6, reorderable, first = main), previews, live 160-char description counter, brand/category autocomplete.
- Specs input in product form: n8n-style key/value field editor (per user request) — rows of name/value inputs, per-row delete, "Add spec" button; empty rows ignored on save; existing specs load into rows on edit. No raw JSON entry.
- Homes landing: property cards (image, title, location, price, type tag, details button); filterable by tags: Self-Contained, Mini Flat, 1–3 Bedroom Apartment, Duplex, Penthouse, Bungalow, Mansion, Studio Apartment, Terrace House.
- Logo morph: Dr. Apple logo transitions to Homes logo on `/homes`; crossfade fallback; no stretching; desktop + mobile.
- Homepage banners: no blur/gradient overlays — images sharp, readability via positioning.
- Contact map iframe not nested in a link.
- Nav: "Home" renamed "Discover" (same route); Homes promo on Discover.

## Decisions, constraints & rationale

- Stack: Vite + React; JSX/Tailwind/Lucide per `.bolt/prompt`; `@/` alias for imports. Codebase converted to `.jsx`/`.js` (Stage 0 done).
- Properties use separate `properties` table — never mixed with shop products.
- Supabase DB: tables `products`, `profiles` (admins), `activity_log`; RLS enabled; `product-images` bucket; banners, brands, categories, properties tables created during staging. Categories/brands moved from hardcoded/free-text into DB tables with dedupe.
- Supabase config via environment variables; only anon/publishable key in frontend; service-role key never exposed.
- Migration to user's own Supabase project is interactive, one step at a time, awaiting confirmation per step (Stage 9, not started). Old database must not be deleted until migration verified.
- Root-cause bug fixes: product edit wiping images; no file type/size validation; map iframe-in-link; banner blur — all resolved in earlier stages.
- Implement in stages without breaking existing functionality; no placeholder buttons or non-functional forms; all DB ops persistent.
- Stage order: 0 JSX → 1 DB tables → 2 admin modals/autocomplete → 3 product form → 4 banners → 5 shop filter + Discover rename → 6 map fix → 7 Homes → 8 QA → 9 migration. Stages 0–8 built.

## Open questions & assumptions

- Awaiting user's go-ahead to start Stage 9 migration.
- Awaiting confirmation whether user has created their own Supabase project (Step 1 issued).
- Dr. Apple Homes logo image to be supplied by user; visual reference pending.
- Assumed admin role model (owner + admins in `profiles`) carries over to migration with RLS policies.