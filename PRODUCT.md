# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Brewery / cellar staff** log kegs as they are filled, washed, and moved: changing status, location, batch, and size, often for several kegs at once (bulk edit).
- **Owner / office** reviews keg stock (what is full and in stock, by beer and size), checks invoices and batches, and corrects records from a laptop.

Delivery and sales staff are not confirmed users.

_Open:_ the cellar staff's working conditions (wet hands, gloves, lighting, how many kegs per session) were not covered; treat them as a question for the design work.

## Product Purpose

The brewery-side keg log for Madueño Brewing Co. Every keg has one record (keg ID, status, location, size, date, batch number, invoice number, can count) in the Supabase `kegs` table. The app answers two questions: *where is each keg and what state is it in*, and *how many full kegs of each beer do we have in stock right now*.

Success: the log matches the kegs in the brewery and in the field, and the owner can read stock by beer and size at a glance.

**Current request (2026-12-09):** a redesign. Functionality stays; the look is replaced.

## Positioning

A keg log shaped around Madueño's own keg lifecycle (Clean → Full → Delivered → Dirty → washed), batch codes, and invoices, rather than a generic inventory spreadsheet. The beer name is read from the batch-number prefix, so stock-by-beer needs no extra data entry.

Relationship to the rest of the system: the bar POS (`chapusin/madueno-pos`) and the Tap Dashboard (tapinv) share the same Madueño Supabase project. The POS "Barriles" screen manages kegs on tap at the bars; this app tracks the physical keg fleet at the brewery. _Open:_ whether the two keg records are, or should be, linked.

## Operating Context

- Used on phones and laptops about equally: phone for logging at the brewery, laptop for review and bulk edits. Both must be first-class.
- Sign-in is Supabase email + password; accounts are created by an administrator (no self sign-up).
- Statuses in use: `Clean | In stock`, `Full | In stock`, `Full | Delivered`, `Dirty | In stock`, `Dirty | Remote`. Sizes: 20L, 30L, 50L, 60L, PET20, CAN12, CAN16 (CAN sizes carry a can count and are excluded from the keg stock breakdown).
- Edits record which tracked fields changed (status, location, size, date, batch, invoice, can count).

## Capabilities and Constraints

- Two screens behind login: **Keg Tracker** (full CRUD, bulk edit of selected kegs, search by any field, date range filter) and **Inventory** (read-only: count per status, plus a beer × size table of full, in-stock kegs).
- Stack: Vite + React 18 + Tailwind 3, Supabase JS client, deployed on Vercel (`vercel.json`). Fonts loaded today: Bebas Neue and DM Sans.
- **Language:** decided to become Spanish-first with an English toggle, matching the POS. Today all copy is English and hard-coded in components; status values are stored in English in the database (display translation must not change stored values unless a migration is agreed).
- The root file `backend` is an unrelated Express/Postgres sketch (users, ingredients) that the app does not use.
- Not responsive today: tables and modals are laid out for desktop.

## Brand Commitments

- Name: **Madueño Brewing Co.** (currently rendered as "MADUENO BREWING CO." in the header and "KEG TRACKER" on login).
- Spanish-first voice with English available, consistent with the POS's bar-floor vocabulary (e.g. Barriles).
- Not binding: the current dark stone/amber palette, Bebas Neue wordmark, and keg-cylinder mark. Treat them as evidence for the redesign, not rules.

## Evidence on Hand

- Data model and features: `README.md`; screens in `src/components/`.
- Sibling product record with shared brand and operations context: `chapusin/madueno-pos` `PRODUCT.md`.
- No metrics, testimonials, or marketing surface exist; this is an internal tool and none should be invented.

## Product Principles

1. **The log must match the floor.** Changing a keg's status or location is quick, deliberate, and visibly confirmed; mistakes are easy to spot and fix.
2. **Stock at a glance.** Full, in-stock kegs by beer and size are the headline number for the owner.
3. **Batch work is first-class.** Selecting many kegs and changing them together is a core flow, not an edge case.
4. **Phone and laptop are both real.** Logging works one-handed on a phone; review and bulk edit work comfortably on a laptop.
5. **Bilingual by default.** Every label and message exists in Spanish and English and layouts tolerate both lengths.

## Accessibility & Inclusion

- Spanish and English text lengths must both fit.
- No further product-specific standard was set in the interview.
