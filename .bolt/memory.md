# Project memory

## Product intent & audience

- Dr. Apple: e-commerce platform (products, brands, categories, banners) with a dedicated real estate section, "Dr. Apple Homes" (`/homes`), separate from shop/products.
- Admin dashboard for full CRUD: products (multi-image), banners, brands/categories, property listings; public-facing storefront + Discover page with Homes promo.
- Audience: shoppers and property seekers (Nigeria-focused; Supabase region suggested accordingly); admins manage content.

## Brand personality & voice

- Premium, clean real estate marketplace feel for Homes while staying recognisably Dr. Apple brand.
- Admin-facing copy: clear, plain-language errors (no internal jargon); success confirmations after key operations.

## Visual design & UX direction

- Custom-styled admin modals for errors/success — never browser alerts; dedupe notifications; no sensitive DB info or stack traces exposed.
- Product form: multi-image upload (max 6, reorderable, first image = main), previews, live 160-char description counter, brand/category autocomplete.
- Homes landing: property cards (image, title, location, price, type tag, details button), filterable by tags: Self-Contained, Mini Flat, 1–3 Bedroom Apartment, Duplex, Penthouse, Bungalow, Mansion, Studio Apartment, Terrace House.
- Logo morph: existing Dr. Apple logo smoothly transitions to Homes logo on `/homes`; fallback crossfade acceptable; no stretching/distortion; desktop + mobile.
- Homepage banners: no blur — gradient overlays removed so images stay sharp (text kept readable via positioning).
- Contact map: iframe must not be nested in a link (pan/zoom currently opens Google Maps).
- Nav: "Home" renamed to "Discover" (same route); Homes promo section added to Discover without disrupting layout.

## Decisions, constraints & rationale

- Stack: Vite + React; JSX/Tailwind/Lucide per `.bolt/prompt`; `@/` alias for imports.
- Codebase was restored to the original TypeScript + Supabase version; Stage 0 is converting everything to `.jsx`/`.js`.
- Properties use a separate `properties` table/structure — never mixed with shop products.
- Supabase is the DB: existing healthy tables `products` (~20 rows), `profiles` (2 admins), `activity_log`; RLS enabled; `product-images` bucket exists. Missing: banners, brands, categories, properties tables — to be created.
- Categories were hardcoded in frontend (bug source); brands were free-text — both moving to DB tables with dedupe.
- Migration to user's own Supabase project is interactive, one step at a time, awaiting user confirmation per step. Step 1 (create project, get URL + anon key) issued; awaiting user's new project credentials. Old database must not be deleted until migration is tested/verified.
- Supabase config via environment variables; only anon/publishable key in frontend; service-role key never in frontend or shared.
- Known bugs to fix at root cause: product edit wipes previous images; no file type/size validation; map iframe-in-link; banner blur (overlays).
- Implement in stages without breaking existing functionality; no placeholder buttons or non-functional forms; all DB ops persistent.
- Planned stage order: 0 JSX conversion → 1 DB tables → 2 admin modals/autocomplete → 3 product form → 4 banners → 5 shop filter + Discover rename → 6 map fix → 7 Homes → 8 QA → 9 migration.

## Open questions & assumptions

- Awaiting user confirmation to proceed with JSX reconversion.
- Awaiting confirmation whether user has created their own Supabase project (per Step 1) or will do so while Stages 0–8 build on the current database.
- Dr. Apple Homes logo image to be supplied by user; exact visual reference pending.
- Assumed admin role model (owner + admins in `profiles`) carries over to migration with RLS policies.