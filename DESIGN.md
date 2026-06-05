<!-- SEED: re-run /impeccable document once the new design system is implemented to capture the actual tokens and components. -->

---
name: Garden Companion
description: An AI-powered personal garden management tool for hobbyist gardeners.
colors:
  primary: "oklch(0.38 0.11 252)"
  primary-light: "oklch(0.92 0.04 252)"
  accent: "oklch(0.60 0.13 68)"
  accent-light: "oklch(0.93 0.05 68)"
  growth: "oklch(0.52 0.12 148)"
  growth-light: "oklch(0.93 0.05 148)"
  bg: "oklch(1.000 0.000 0)"
  surface: "oklch(0.975 0.005 252)"
  surface-raised: "oklch(0.960 0.007 252)"
  ink: "oklch(0.17 0.016 252)"
  muted: "oklch(0.48 0.010 252)"
  border: "oklch(0.88 0.005 252)"
typography:
  display:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.005em"
  body:
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'IBM Plex Mono', 'Courier New', monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.02em"
  data:
    fontFamily: "'IBM Plex Mono', 'Courier New', monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    letterSpacing: "0"
rounded:
  sm: "4px"
  md: "6px"
  lg: "10px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.bg}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "oklch(0.30 0.11 252)"
    textColor: "{colors.bg}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
  chip-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  chip-active:
    backgroundColor: "{colors.primary-light}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  chip-growth:
    backgroundColor: "{colors.growth-light}"
    textColor: "oklch(0.35 0.12 148)"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  chip-harvest:
    backgroundColor: "{colors.accent-light}"
    textColor: "oklch(0.40 0.13 68)"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
---

# Design System: Garden Companion

## 1. Overview

**Creative North Star: "The Keeper's Logbook"**

Garden Companion looks like a well-maintained personal record — the kind of memo book a serious hobbyist fills with planting dates, harvest weights, and clipped seed packets. The visual language draws from Field Notes' utilitarian clarity, Kinfolk's editorial white space, and Muji's zero-decoration philosophy: nothing on screen that isn't doing work.

The palette anchors on a deep indigo-slate primary — the color of good fountain pen ink on white pages — paired with a kraft amber accent for warmth and a botanical sage for plant-specific status signals. The background is pure white. Tinting the background is the AI-cliché move for "warm, natural" products; warmth here lives in the color roles and typography, not in a parchment surface. Three deliberate color roles used sparingly make a full palette; no color appears "because it looks nice."

Typography is two families with a mono accent: Lora (serif) for display and headlines gives the almanac editorial quality; IBM Plex Sans handles body at comfortable reading sizes; IBM Plex Mono carries all data labels, quantities, dates, counts, and scientific names. Mono in context signals: this is a precise number, not decorative text.

This system explicitly rejects: SaaS blue metric dashboards; wellness-app pastel gradients and bubbly card grids; forest-green-on-cream garden-app defaults; the corporate pattern language of multi-tenant platforms.

**Key Characteristics:**
- Pure white surface; brand lives in ink and accent colors only
- Serif for editorial identity, mono for data precision, sans for everything in between
- Three color roles with named purposes — not interchangeable decorations
- Responsive motion only: state changes and transitions, no choreography
- Product chrome recedes; the garden content leads

## 2. Colors: The Logbook Palette

A full four-role palette used deliberately: one primary, one accent, one growth signal, and a neutral system. Restraint is the doctrine — each role has one job.

### Primary
- **Indigo Slate** (`oklch(0.38 0.11 252)`): The anchor color — deep, cultivated, slightly cooler than navy. Used for the navigation sidebar background, primary buttons, active nav states, and focus rings. Carries the product's authority.
- **Indigo Wash** (`oklch(0.92 0.04 252)`): Light tint for selected states, hover fills on nav items, subtle page headers. Never used decoratively.

### Secondary
- **Kraft Amber** (`oklch(0.60 0.13 68)`): Warm, earthy. Used for harvest log accents, weekend planner highlights, and call-to-action emphasis where a warmer tone serves the context. The inside cover of a Field Notes book.
- **Amber Wash** (`oklch(0.93 0.05 68)`): Light tint for harvest-themed chips and highlight states.

### Tertiary
- **Pressed Leaf** (`oklch(0.52 0.12 148)`): Reserved exclusively for botanical context: in-season indicators, growing-status pills, planting calendar markers. Never used outside plant-status signal contexts.
- **Leaf Wash** (`oklch(0.93 0.05 148)`): Light fill for growth-status chips and calendar range fills.

### Neutral
- **Pure White** (`oklch(1.000 0.000 0)`): Body background. Exactly white — no warmth added.
- **Cool Cloud** (`oklch(0.975 0.005 252)`): Subtly tinted surface for cards, sidebar content areas, input fills. Barely perceptible; its job is to lift content from bg without introducing warmth.
- **Lifted Cloud** (`oklch(0.960 0.007 252)`): Hover fill for surface-level interactive elements.
- **Graphite Ink** (`oklch(0.17 0.016 252)`): Body text. Near-black with the lightest indigo tint — pencil on white paper.
- **Faded Ink** (`oklch(0.48 0.010 252)`): Secondary text, captions, placeholder copy. ≥4.5:1 against white bg.
- **Ruled Line** (`oklch(0.88 0.005 252)`): Borders and dividers. Light enough to disappear into the page.

**The Three Roles Rule.** Primary (indigo), Accent (amber), Growth (sage) each have one job. Never use Accent for nav states — that's Primary's role. Never use Growth for general highlights — that's Amber's role. The palette reads as purposeful only when each color appears in its lane.

**The White Surface Rule.** The background is `oklch(1.000 0.000 0)` — exactly white. "Warm and earthy" lives in the primary and accent colors. Adding warmth to the body background is the single most common way this kind of project looks like an AI made it.

## 3. Typography

**Display Font:** Lora (Google Fonts, with Georgia, serif fallback)
**Body Font:** IBM Plex Sans (Google Fonts, with system-ui, sans-serif fallback)
**Mono Font:** IBM Plex Mono (Google Fonts, with 'Courier New', monospace fallback)

**Character:** Lora brings the quiet authority of a well-published almanac. IBM Plex Sans and Mono share DNA — they were designed as a family, so the pairing is inherently cohesive. Mono in context reads as precise measurement rather than decoration: when you see a date or a harvest weight in `IBM Plex Mono`, you trust it.

### Hierarchy
- **Display** (Lora, weight 600, `clamp(1.75rem, 3.5vw, 2.5rem)`, line-height 1.15, tracking -0.01em): Page titles and section heroes. Used once per view.
- **Headline** (Lora, weight 600, `1.375rem`, line-height 1.25, tracking -0.005em): Section headings, card titles, dialog headings.
- **Title** (IBM Plex Sans, weight 500, `1.0625rem`, line-height 1.4): List group headers, sidebar section labels, sub-section leads.
- **Body** (IBM Plex Sans, weight 400, `0.9375rem`, line-height 1.65): All prose, AI-generated advice text, seed descriptions. Max line length 68ch.
- **Label** (IBM Plex Mono, weight 400, `0.75rem`, tracking 0.02em, uppercase): UI labels, column headers in tables, badge text, nav item labels.
- **Data** (IBM Plex Mono, weight 500, `0.875rem`): Harvest weights, seed counts, dates, hardiness zones, calendar quantities. Any number the user will compare or act on.

**The Mono Signal Rule.** Monospace is a semantic signal: it means "this is precise data." Don't use mono for decorative labels, pull-quotes, or category headings. Reserve it for quantities, dates, scientific names, and UI affordances where precision matters. The contrast with Lora and IBM Plex Sans in context is the point.

## 4. Elevation

This system is flat by default. Surfaces are differentiated by background tint progression (white → Cool Cloud → Lifted Cloud), not by shadows. The tonal progression from bg to surface to surface-raised conveys depth without lift.

Shadows are used only as a response to interactive state — a card that becomes interactive on hover may lift; a modal that overlays the page needs a shadow to signal its elevation above content. Never decorative.

### Shadow Vocabulary
- **Hover Lift** (`0 2px 8px oklch(0.17 0.016 252 / 0.08)`): Subtly lifts interactive cards on hover. Very light; barely noticeable. The perceptible shift is the point, not the shadow itself.
- **Modal** (`0 8px 32px oklch(0.17 0.016 252 / 0.18), 0 2px 8px oklch(0.17 0.016 252 / 0.08)`): Dialog and popover elevation above page content.
- **Sidebar** (`1px 0 0 {colors.border}`): A single-pixel right border separates the fixed sidebar from scrolling content. Not a shadow — a ruled line.

**The Flat-By-Default Rule.** At rest, all cards and panels are flat and differentiated by tint only. Shadows appear only as interactive state responses (hover, modal, tooltip). A page full of identical box-shadows is a SaaS cliché.

## 5. Components

### Buttons
- **Shape:** Gently rounded (6px radius)
- **Primary:** Indigo Slate bg (`oklch(0.38 0.11 252)`), pure white text, 10px 20px padding, IBM Plex Sans weight 500. White text on this mid-dark saturated fill by convention.
- **Hover / Focus:** bg darkens to `oklch(0.30 0.11 252)`, 150ms ease-out transition. Focus: 2px offset ring in `oklch(0.38 0.11 252 / 0.4)`.
- **Secondary:** Cool Cloud bg, Graphite Ink text, Ruled Line border (1px). Hover: Lifted Cloud bg.
- **Ghost:** Transparent bg, Indigo Slate text. Hover: Indigo Wash bg fill. Used for low-emphasis actions.
- **Destructive:** Uses `oklch(0.50 0.18 25)` (deep red) bg with white text. Same shape as primary.

### Status Chips / Badges
- **Shape:** Pill (999px radius), 3px 10px padding, Label typography (mono uppercase, 0.75rem)
- **Default:** Cool Cloud bg, Faded Ink text
- **Primary (active/selected):** Indigo Wash bg, Indigo Slate text
- **Growth (in-season, growing):** Leaf Wash bg, `oklch(0.35 0.12 148)` text. Growth status only.
- **Harvest (ready, logged):** Amber Wash bg, `oklch(0.40 0.13 68)` text. Harvest context only.

### Cards / Panels
- **Corner Style:** Gently rounded (6px, matching buttons for system cohesion)
- **Background:** Cool Cloud (`oklch(0.975 0.005 252)`) on white bg. Lifted Cloud on hover when interactive.
- **Border:** Ruled Line (`oklch(0.88 0.005 252)`) 1px border. Prefer border to shadow at rest.
- **Shadow Strategy:** Hover Lift shadow only when the card is interactive. No decorative shadows.
- **Internal Padding:** 24px standard; 16px for compact cards in list views.
- **Nested Cards:** Never. A card inside a card is always the wrong solution.

### Inputs / Fields
- **Style:** 1px Ruled Line border, Cool Cloud fill, 6px radius, IBM Plex Sans 0.9375rem. Height 40px standard.
- **Focus:** Border shifts to Indigo Slate (1px → 2px), no fill change. The border shift is the signal.
- **Placeholder:** Faded Ink at ≥4.5:1 contrast. Not light grey.
- **Error:** Border `oklch(0.50 0.18 25)`, icon + message below in body red. No bg tint on error state.
- **Disabled:** 50% opacity, no pointer events.

### Navigation (Sidebar)
- **Background:** Indigo Slate (`oklch(0.38 0.11 252)`)
- **Default item:** IBM Plex Mono label (uppercase, 0.75rem, tracking 0.02em), text `oklch(0.75 0.05 252)` (light indigo-white)
- **Hover:** bg `oklch(0.30 0.11 252)`, text pure white
- **Active:** bg `oklch(0.28 0.10 252)`, text pure white, 3px left accent bar in Kraft Amber
- **Logo area:** Lora display treatment; "Garden" in white weight 600, "Companion" in light indigo-white below.
- **Satellite map thumbnail:** Rounded 6px, `oklch(0.30 0.10 252)` border, sits in the sidebar between logo and nav items.

### AI Content Blocks
The distinguishing signature component: AI-generated content (weekend plan, planting advice, harvest readiness estimates) should look like annotated text in a logbook — not a chat bubble or a card with a robot icon. Body typography with a subtle left accent rule in Indigo Wash, no "AI-generated" badge required.

## 6. Do's and Don'ts

### Do:
- **Do** use IBM Plex Mono for every quantity, date, count, zone, or measurement on screen. The mono signal tells the user "this is precise data."
- **Do** use pure white (`oklch(1.000 0.000 0)`) for the body background. Warmth lives in the accent colors, not the surface.
- **Do** keep Growth (sage) and Harvest (amber) chips in their semantic lanes. Crossing roles breaks the signal.
- **Do** differentiate surfaces by tint progression (bg → surface → surface-raised), not by shadow stacking.
- **Do** give AI-generated text the same typographic treatment as human-authored text. Surface it as content, not as a widget.
- **Do** use `text-wrap: balance` on all h1–h3 elements for even line breaking.
- **Do** cap all body copy containers at 68ch line length.
- **Do** include `@media (prefers-reduced-motion: reduce)` alternatives for every transition and animation.

### Don't:
- **Don't** use a cream, sand, parchment, or warm-tinted body background. That is the saturated AI default for "natural" products. The background is white.
- **Don't** build the garden-app default: forest green sidebar on cream background. Indigo Slate is the sidebar; white is the page.
- **Don't** use SaaS patterns: hero metric cards, numbered section eyebrows on every section, gradient text, or big number + small label stat displays.
- **Don't** use wellness-app patterns: pastel gradient cards, rounded bubbly components, "you've got this!" microcopy, illustrated empty states with cheerful characters.
- **Don't** use `border-left` greater than 1px as a colored stripe on cards or callouts. Use a full border, a tint background, or nothing.
- **Don't** apply the same entrance animation to every section. Stagger within a list is fine; identical choreography across all page sections is the AI reflex.
- **Don't** use mono type decoratively (pull-quotes, marketing headings, section kickers). Mono means data precision here; diluting that signal weakens the whole system.
- **Don't** nest cards. A card inside a card is always wrong.
- **Don't** use the Growth (sage) color outside of botanical/growing-status contexts. Its meaning comes from consistent use in one lane.
