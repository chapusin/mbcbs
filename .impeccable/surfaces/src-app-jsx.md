---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: ["src/components/KegTracker.jsx","src/components/Inventory.jsx","src/components/Login.jsx"]
---

# Keg Tracker (Barriles + Inventario + Login)

Scope: the whole keg-tracker app shell, the Barriles list (log, search, bulk edit, add/edit dialog), Inventario (counts by status, full kegs by beer × size, cans) and Login. Mode: Operate.

Audience and job: brewery/cellar staff log kegs on a phone at the keg line; the owner reviews stock and corrects records on a laptop. Primary actions: change status/location of one or many kegs, register a keg, read full stock by beer and size.

Constraints: Spanish first with an English toggle; status values stay stored in English (display translation only). Existing Supabase reads/writes, audit fields (last_change_date, field_changed) and bulk-edit semantics stay exactly as they are.

## Direction contract

THESIS: The keg log joins the Tap Dashboard's cold-room tag board: one product family, not a second app. Refuses the dark gauge grid with amber accents it replaces, and the KPI-tiles-over-a-table admin.

OWN-WORLD: Brushed steel ground with fine vertical grain, graphite shell bar and graphite "ticket" panel, paper ledger tables, manila only for things that stand for a physical keg or can (keg-ID tags, phone keg cards) with the clipped top-left corner. Signal yellow #E9C46A is the one action/current-place color; stamp red #B3261A only for dirty/problem states. Bebas Neue for names and numbers, Archivo for UI, Archivo Narrow caps for codes and status labels. 3px radii, tabular figures.

STORY: The visitor sees how many kegs sit in each state, taps a state to filter, finds kegs by ID/batch/location/date, selects several and edits them together, or registers a new one; the owner opens Inventario and reads full kegs by beer and size.

FIRST VIEWPORT: Graphite bar (wordmark, Barriles/Inventario nav with signal underline, ES/EN, Salir). Below, the graphite "Barriles por estado" ticket: signal title, meta line, signal "Registrar barril" button at right, five count cells (Bebas numerals) that act as filters. Then the search row and the paper ledger, with a graphite selection bar above it when kegs are selected. On phone: bottom nav with Registrar in the middle, counts as a compact 5-cell strip, kegs as manila cards.

FORM: matches the Tap Dashboard (chapusin/tap-dashboard DESIGN.md "Madueño · Barriles"); third of three presented options (two from the roll and my pick, plus this one the user asked for: "the last one would be to match the keg tracker tap-dashboard design"); the user picked it. seed: 8156c883c9348679. Composition reference: canvas "C · Tablero", copied to .impeccable/reference/C-Tablero.dc.html and C-phone.dc.html; canvas https://claude.ai/artifact/SzruXQ2aVv9qSvKyaDJNyU

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
