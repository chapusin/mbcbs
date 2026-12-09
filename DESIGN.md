---
name: Madueño · Registro de barriles
description: The brewery keg log on the Tap Dashboard's cold-room tag board; a graphite status ticket, paper ledgers and manila keg tags on brushed steel.
colors:
  signal: "#E9C46A"
  signal-deep: "#D9AE45"
  stamp-red: "#B3261A"
  stamp-soft: "#F08A7E"
  stamp-ochre: "#8A6A12"
  ok-green: "#2D7A4D"
  steel: "#D3D8DD"
  steel-2: "#C2C8CE"
  steel-3: "#A9B0B8"
  graphite: "#262B31"
  graphite-2: "#343A42"
  graphite-3: "#4A515A"
  on-graphite: "#E7EAED"
  on-graphite-2: "#A7AFB8"
  manila: "#EFE2BD"
  manila-2: "#E2D19D"
  manila-3: "#CDB97F"
  picked: "#F3E7C4"
  ink: "#1C1F24"
  ink-2: "#4F555D"
  paper: "#FAFAF7"
typography:
  login-title:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "34px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.05em"
  headline:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.05em"
  dialog-title:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.04em"
  title:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.05em"
  numeral:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "38px"
    fontWeight: 400
    lineHeight: 0.9
  name:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.02em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
    fontFeature: "\"tnum\""
  body-sm:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    fontFeature: "\"tnum\""
  field-label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
  button:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
  keg-id:
    fontFamily: "Archivo Narrow, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    letterSpacing: "0.04em"
  label:
    fontFamily: "Archivo Narrow, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  strip: "2px"
  sm: "3px"
  dot: "50%"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  cell: "14px"
  gutter: "18px"
  page: "24px"
  section: "32px"
components:
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "40px"
  button-hover:
    backgroundColor: "#FFFFFF"
  button-signal:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "40px"
  button-signal-hover:
    backgroundColor: "#F0CD78"
  button-danger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.stamp-red}"
    rounded: "{rounded.sm}"
    height: "40px"
  button-dark:
    backgroundColor: "{colors.graphite}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    height: "40px"
  button-on-dark:
    backgroundColor: "transparent"
    textColor: "{colors.on-graphite}"
    rounded: "{rounded.sm}"
    height: "40px"
  button-sm:
    padding: "0 10px"
    height: "32px"
  shell-bar:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite}"
    height: "58px"
    padding: "0 24px"
  status-ticket:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite}"
    rounded: "{rounded.sm}"
    padding: "14px 18px"
  count-cell:
    backgroundColor: "transparent"
    textColor: "{colors.on-graphite}"
    typography: "{typography.numeral}"
    padding: "14px 18px"
  count-cell-active:
    backgroundColor: "{colors.graphite-2}"
    textColor: "#FFFFFF"
  ledger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  ledger-row-picked:
    backgroundColor: "{colors.picked}"
  selection-bar:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite}"
    padding: "8px 14px"
  keg-id-tag:
    backgroundColor: "{colors.manila}"
    textColor: "{colors.ink}"
    typography: "{typography.keg-id}"
    padding: "4px 10px 3px 12px"
  keg-id-tag-can:
    backgroundColor: "{colors.manila-2}"
    textColor: "{colors.ink}"
  status-pill:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.strip}"
    padding: "3px 8px"
  status-pill-clean:
    textColor: "{colors.ok-green}"
  status-pill-full:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  status-pill-delivered:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite}"
  status-pill-dirty:
    textColor: "{colors.stamp-red}"
  status-pill-washing:
    textColor: "{colors.stamp-ochre}"
  keg-card:
    backgroundColor: "{colors.manila}"
    textColor: "{colors.ink}"
    padding: "12px 12px 12px 14px"
  can-count-tag:
    backgroundColor: "{colors.manila}"
    textColor: "{colors.ink}"
    padding: "12px 14px"
  input-field:
    backgroundColor: "#FFFFFF"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "42px"
  dialog:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    width: "480px"
  dialog-narrow:
    width: "400px"
  toast:
    backgroundColor: "{colors.graphite}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  toast-error:
    backgroundColor: "{colors.stamp-red}"
  bottom-nav:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.on-graphite-2}"
    height: "60px"
  filter-toggle-open:
    backgroundColor: "{colors.graphite}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    height: "46px"
  bottom-nav-register:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "42px"
---

# Design System: Madueño · Registro de barriles

## Overview

**Creative North Star: "The Cold-Room Tag Board"**

The keg log is the same cold-room wall as the Tap Dashboard (Madueño · Barriles), seen from the brewery side. Brushed steel is the ground, the graphite bar and a graphite ticket hang at the top, the log itself is a paper ledger clipped below, and every keg ID is a small manila tag with its corner cut. One product family: the names, tokens and rules below are the Tap Dashboard's wherever the keg log uses them, and the keg log adds only what its own job needs (a status ticket that filters, a selectable ledger, lifecycle pills, bulk edit).

Density is operational. The first thing on the board is how many kegs sit in each state, in Bebas numerals on the ticket; each count is also the filter for that state. The ledger below reads row by row in tabular Archivo with the keg ID tagged in manila and the state as a bordered pill. On phone the ledger turns into a stack of manila keg cards, the counts compress into a five-cell strip, and a graphite bottom nav carries the one signal action, Registrar.

The system rejects what it replaced and what the category defaults to: the dark stone surface with amber accents, and KPI tiles stacked over a generic admin table.

**Key Characteristics:**
- Steel ground with a fine vertical brushed grain; graphite for the bar, the ticket, the selection bar and the bottom nav; paper for ledgers, dialogs and the login form; manila only for things that stand for a physical keg or can.
- Clipped top-left corner on every manila element (8px on keg-ID tags, 12px on phone keg cards and can count tags), and nothing else.
- Signal yellow is the single action, selection and current-place color; stamp red is the single problem and failure color.
- Three typefaces in fixed roles: Bebas Neue for names and numbers, Archivo for UI, Archivo Narrow caps for codes and status labels.
- 3px radii, 1px borders, tabular figures, flat board; only the dialog and toast float.

## Colors

A cool, nearly colorless industrial base (steel and graphite) carrying warm paper and manila, with one yellow for action and one red for trouble.

### Primary
- **Signal Yellow** (signal): Registrar barril on the ticket and Registrar in the bottom nav, Guardar and Iniciar sesión, Editar en lote on the selection bar, the active nav underline, the pressed count cell's underline, the touched-field ring in bulk edit, the focus outline and text selection. Hover lightens to #F0CD78; its border is **Signal Deep** (signal-deep), which also rings a picked phone keg card.

### Secondary
- **Stamp Red** (stamp-red): Sucio and Remoto pills, the destructive Borrar trigger's text, error toasts, dialog and login errors.
- **Stamp Soft** (stamp-soft): the dirty and remote numerals on the graphite ticket, where stamp red would be too dark to read.
- **Stamp Ochre** (stamp-ochre): the Lavando pill and the "se actualizará" marker in bulk edit. A caution, never an alarm.
- **Ok Green** (ok-green): the Limpio pill only.

### Neutral
- **Brushed Steel** (steel, steel-2, steel-3): the page ground and disabled inputs; ledger, button and dialog borders; input strokes and stronger edges.
- **Graphite** (graphite, graphite-2, graphite-3): the shell bar, status ticket, selection bar, bottom nav, the Borrar confirm button, the Entregado pill, the open Filtros toggle, the ledger header rule; then hover and pressed count cells and ghost buttons; then rules and borders on graphite.
- **On-Graphite** (on-graphite, on-graphite-2): primary and secondary text on graphite. Pure white is reserved for numerals, the wordmark and current items.
- **Manila** (manila, manila-2, manila-3): keg-ID tags, phone keg cards and can count tags; can IDs in manila-2; manila-3 as the tag's 1px inner edge.
- **Picked** (picked): the background of a selected ledger row.
- **Ink** (ink, ink-2): text on steel, paper and manila; ink-2 for meta, field labels, column heads and empty states.
- **Paper** (paper): ledgers, dialogs, the login form, and the default button.

### Named Rules
**The One Signal Rule.** Signal yellow marks what to do next, what is selected, or where you are: the primary action in a group, the current nav item and count filter, picked kegs, touched fields, focus. Never a status color, never decoration.

**The Stamp Rule.** Red means a keg that needs attention (dirty, remote) or a failure. It is never a brand accent, and it never fills a confirm button.

**The Lifecycle Pill Rule.** Each state has one pill and keeps it everywhere: Limpio green, Lleno ink on paper with an ink-2 border, Entregado filled graphite with on-graphite text, Sucio red, Remoto red dashed, Lavando ochre, unknown ink-2 on steel-3. Pills are outlined in their own color; only Lleno (paper) and Entregado (graphite) carry a fill, and no pill is ever manila.

## Typography

**Display Font:** Bebas Neue (with sans-serif)
**Body Font:** Archivo (with system-ui, sans-serif)
**Label Font:** Archivo Narrow (with sans-serif)

**Character:** Bebas Neue is the stencilled lettering on a keg; Archivo is the clipboard; Archivo Narrow, tracked and in caps, is the code stamped on the tag.

### Hierarchy
- **Login title** (Bebas 34px, tracked 0.05em, graphite): the sign-in heading only.
- **Headline** (Bebas 30px, tracked 0.05em, graphite): board headings (Barriles, Inventario, section titles), followed inline by a 13px Archivo 500 meta line in ink-2. 24-26px on phone.
- **Dialog title** (Bebas 28px, tracked 0.04em).
- **Title** (Bebas 24px, tracked 0.05em, signal on graphite): the status ticket head; 20px on phone. The selection-bar count uses Bebas 20px in white.
- **Numeral** (Bebas 38px, line-height 0.9): status counts and can counts; 26px in the phone count strip.
- **Name** (Bebas 22px on cards, 20px in ledgers): beer names and batch codes where they are the thing being scanned; ledger totals.
- **Body** (Archivo 500, 14px, line-height 1.5): ledger cells, dialog body, toasts. 12-13px for meta (last change, what changed, location and date on cards).
- **Field label** (Archivo 600, 12px, ink-2) above every input; **Button** (Archivo 700, 14px; 13px small); nav in Archivo 600 14px.
- **Keg ID** (Archivo Narrow 700, 14-15px, tracked 0.04em): keg IDs on tags and cards.
- **Label** (Archivo Narrow 700, 11-12px, tracked 0.06-0.07em, uppercase): column heads, count labels, status pills, the "se actualizará" marker.

### Named Rules
**The Tabular Rule.** Every number uses tabular figures (set on the body), so counts, dates and can totals align.

**The Three Voices Rule.** Bebas for names and numbers people scan, Archivo for anything they read or press, Archivo Narrow only for codes and labels. No fourth face; no UI text in Bebas.

## Layout

A centered 1280px shell with 24px side padding; main content has 28px top and 56px bottom padding. On the Barriles screen the status ticket spans the full width (24px below it), then a filter row (heading left, then Buscar por, Buscar, Desde, Hasta and Limpiar aligned to the field baseline, 10px gaps), then the ledger. Count cells share the ticket width in an auto-fit grid (min 130px), divided by 1px graphite-3 rules. Inventory stacks sections 32px apart, each a headline and a paper ledger.

Ledger cells pad 10px by 14px with 1px steel row rules; the header sits on a 2px graphite rule and totals on another. Cells do not wrap; the ledger scrolls horizontally inside its paper frame rather than squeezing.

Tablet (1100px and below) hides the signed-in email. Phone (760px and below): the bar shrinks to 52px and drops the nav; a fixed 60px graphite bottom nav (Barriles, Registrar, Inventario) takes its place with safe-area padding, and main gets 96px bottom padding (160px while a selection bar is open). Counts become a five-cell strip with short labels (three columns when a sixth state appears). Filters fold behind a Filtros toggle (a default button that goes graphite with white text while open), with search first. The ledger becomes manila keg cards (10px gaps) under a select-all row; the selection bar pins above the bottom nav with full-width buttons. Dialogs become bottom sheets with full-width 46px footer buttons; inputs grow to 46px and 16px text.

## Elevation & Depth

The board is flat: steel, graphite, paper and manila sit on one plane, separated by color and 1px rules. Selection is shown with fills (picked rows) or an inset ring (picked cards), never with lift. Only true floating layers cast a shadow.

### Shadow Vocabulary
- **Dialog** (`box-shadow: 0 24px 60px rgba(20,24,28,.4)`): dialogs and bottom sheets over a 55% ink scrim.
- **Toast** (`box-shadow: 0 10px 30px rgba(20,24,28,.35)`): confirmation and error toasts.
- **Tag edge** (`box-shadow: inset 0 0 0 1px #CDB97F`): the manila-3 hairline that holds a keg-ID tag on paper.
- **Picked card** (`box-shadow: inset 0 0 0 3px #D9AE45`): the signal-deep ring on a selected phone keg card.
- **Current marker** (`box-shadow: inset 0 -3px 0 #E9C46A`): the signal underline on the current nav item and pressed count cell (top edge, `inset 0 3px 0`, in the bottom nav).

### Named Rules
**The Flat Board Rule.** Nothing on the board casts a drop shadow. Shadows belong only to the dialog and the toast.

## Shapes

One small radius everywhere (3px): buttons, inputs, the ticket, ledgers, dialogs, toasts, the login form. Status pills use 2px; the wordmark separator is a 6px circle. The signature silhouette is the clipped top-left corner, a polygon cut: 8px on keg-ID tags, 12px on phone keg cards and can count tags. Everything that stands for a physical keg or can carries it, and nothing else does. The Remoto pill swaps its solid border for a dashed one: the keg is out of the building.

## Components

### Buttons
Sturdy, flat, pressable; the Tap Dashboard's set unchanged.
- **Shape:** 3px radius, 40px minimum height (32px small, 46px in phone dialog footers and on login), 1px border.
- **Default:** paper fill, steel-2 border, ink text; hover goes white with a steel-3 border; press nudges down 1px.
- **Signal:** signal fill, signal-deep border, ink text; the one primary action per group.
- **Danger:** default button with stamp-red text (Borrar barril in the edit dialog).
- **Dark:** graphite fill and white text; the destructive confirm in the delete dialog.
- **On-dark:** transparent with a graphite-3 border and on-graphite text, for secondary actions on graphite (Quitar selección).
- **Ghost:** graphite-2 fill and graphite-3 border in the shell bar (ES/EN, Salir), 36px.
- **Disabled:** 50% opacity, no press. **Focus:** 3px signal outline, 2px offset.

### Status Ticket (signature)
A graphite panel. Head: signal Bebas title ("Barriles por estado"), an on-graphite-2 meta line, and the signal Registrar barril button at right (hidden on phone, where the bottom nav carries it). Body: one count cell per lifecycle state, a white Bebas numeral over an Archivo Narrow caps label; dirty and remote numerals in stamp-soft. Each cell is a toggle button that filters the ledger: hover fills graphite-2, pressed adds the 3px signal underline and whitens the label. On Inventory the same ticket is read-only and its cells do not respond.

### Ledger
A paper table in a 3px steel-2 frame. Archivo Narrow caps column heads on a 2px graphite rule; 14px body rows with steel rules; row hover #F2F3EF; picked rows fill with picked. First column is an 18px graphite checkbox; the keg ID sits in a manila tag; state in a pill; meta columns (last change, what changed) in 12px ink-2; a small Editar per row at the right. Inventory's beer × size ledger sets beer names and totals in Bebas 20px, right-aligns counts, and closes with a totals row on a 2px graphite rule. Empty and failed states center 14px ink-2 text with a default button beneath.

### Selection Bar
When kegs are picked, a graphite bar appears above the ledger, sticky under the shell, sliding in over 0.24s: count in white Bebas ("3 seleccionados"), the picked IDs in on-graphite-2 (truncated), then signal Editar en lote and on-dark Quitar selección. On phone it pins above the bottom nav and drops the ID list.

### Keg-ID Tag and Status Pills
The keg-ID tag is a manila label with the 8px cut and a manila-3 hairline, ID in Archivo Narrow 700; can kegs use manila-2. Status pills are outlined Archivo Narrow caps at 11px, 2px radius, colored per the Lifecycle Pill Rule.

### Phone Keg Card and Can Count Tag
Phone keg card: a manila card with the 12px cut, in three columns: a 22px checkbox, then keg ID and size in Archivo Narrow, batch in Bebas 22px, location and date in 13px ink-2; at right the status pill over a small Editar. Picked cards take the signal-deep inset ring. Can count tag (Inventory, phone): the same manila card with the can count as a 38px Bebas numeral at right over a small label.

### Inputs / Fields
- **Filtros toggle (phone):** a 46px default button; while the filters are open it is pressed (aria-pressed) and takes the graphite segmented-active fill with white text, the Tap Dashboard's segmented control state.
- **Style:** white fill, 1px steel-3 border, 3px radius, 42px height (46px and 16px text on phone), Archivo 500 15px; Archivo 600 12px ink-2 labels above. Disabled inputs drop to steel.
- **Focus:** the signal outline. **Errors:** stamp-red 13px text below.
- **Bulk edit:** every field starts idle (ink-2 text, "Sin cambios" placeholder). A field the user changes becomes touched: its label turns ink, an ochre "se actualizará" marker appears after it, and the input gets a signal-deep border with a 2px signal ring. A white note box at the end lists the fields that will change.

### Dialogs
Paper panel, 480px (400px narrow for confirms), Bebas 28px title with a 40px close button, 14px ink-2 body, footer on a steel rule with Cancel before the primary action. The edit dialog puts Borrar barril (danger) at the far left of the footer. The delete confirm is narrow and confirms with the graphite Dark button, never red. On phone every dialog becomes a bottom sheet.

### Toast
Graphite, top-right under the bar (full width on phone), check or alert icon, 14px Archivo 500; stamp red for errors; slides in over 0.28s and clears after 3.2s.

### Navigation
Graphite bar, 58px, sticky. Wordmark in Bebas 25px with the keg line mark and a 6px signal dot ("Madueño · Registro"). Nav items in Archivo 600 14px, on-graphite-2, white on hover; current item white with the 3px signal underline. Ghost ES/EN and Salir at right. Phone: the fixed bottom nav has Barriles and Inventario as text tabs (current marked by a top signal bar) and Registrar in the middle as a 42px signal button with a plus.

### Login
The graphite bar with wordmark and language toggle over steel; a 400px paper form (3px radius, steel-2 border, 22px padding): Bebas 34px title, 14px ink-2 lede, two fields, error text, a full-width 46px signal button, then a centered 13px foot note.

## Do's and Don'ts

### Do:
- **Do** take names, tokens and rules from the Tap Dashboard (Madueño · Barriles) first; add a keg-log component only when its job is new.
- **Do** give anything that stands for a physical keg or can the manila fill and the clipped top-left corner (8px tags, 12px cards).
- **Do** keep the status ticket's counts as the filters for the ledger, with the pressed cell marked by the signal underline.
- **Do** show each state with its own pill per the Lifecycle Pill Rule, everywhere the state appears.
- **Do** keep one signal action per group and mark selected rows with picked and selected cards with the signal-deep ring.
- **Do** confirm deletes with the graphite Dark button in a narrow dialog.
- **Do** mark changed fields in bulk edit with the signal ring and the ochre "se actualizará" marker, and leave untouched fields idle.
- **Do** keep 3px radii, 40px minimum buttons (46px in phone sheets), 46px phone inputs at 16px, and the 3px signal focus outline.
- **Do** fit both Spanish and English labels; the phone count strip switches to short labels.

### Don't:
- **Don't** put drop shadows on the board, the ledger or keg cards; shadows belong only to dialogs and toasts.
- **Don't** use signal yellow for a status, or stamp red as an accent or a confirm-button fill.
- **Don't** use manila or the clipped corner for anything that is not a keg or can.
- **Don't** bring back the dark stone surface with amber accents, or KPI tiles over a table.
- **Don't** add a fourth typeface or set UI text in Bebas.
