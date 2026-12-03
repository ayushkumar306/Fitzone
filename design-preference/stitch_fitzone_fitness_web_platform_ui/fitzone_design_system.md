---
name: "FITZONE Athletic Dark"
description: "High-contrast dark athletic design system for FITZONE with neon lime accents, condensed display typography, and crisp charcoal surfaces."
---

## Overview

FITZONE is built around high-intensity clarity: deep obsidian and charcoal surfaces paired with electric neon lime (`#B9FF66`) to signal action, progress, and peak performance. The visual language is disciplined, athletic, and uncluttered—combining bold condensed display headlines with clean geometric body text and tabular monospace figures for pricing, membership countdowns, and analytics.

## Colors

The palette anchors on FITZONE's signature neon lime (`#B9FF66`) over deep obsidian (`#101211`) and charcoal (`#1B1D1B`) surfaces. High-contrast off-white (`#F5F5F5`) carries primary copy while muted stone (`#A1A1A1`) handles secondary metadata.

- **Primary (`#B9FF66`):** Reserved for primary CTAs, active navigation states, key metrics, and the "MOST POPULAR" membership tier. Paired with `#102000` (`on-primary`) for crisp legibility.
- **Surfaces (`#101211` / `#1B1D1B`):** Layered dark neutrals establish hierarchy without heavy drop shadows.
- **Semantic States:** Status hues communicate membership and payment states (`success`, `warning`, `error`) paired with high-contrast foregrounds.

```yaml
colors:
  primary: "#B9FF66"
  on-primary: "#102000"
  primary-container: "#1E3700"
  on-primary-container: "#D2FF9C"
  secondary: "#2F3130"
  on-secondary: "#F5F5F5"
  surface: "#101211"
  on-surface: "#F5F5F5"
  surface-container-low: "#151715"
  surface-container: "#1B1D1B"
  on-surface-container: "#F5F5F5"
  surface-container-high: "#232623"
  surface-container-highest: "#2F3130"
  on-surface-variant: "#A1A1A1"
  outline: "#454746"
  outline-variant: "#2C2E2C"
  success: "#96D945"
  on-success: "#102000"
  warning: "#F59E0B"
  on-warning: "#1C1100"
  error: "#FF5449"
  on-error: "#410002"
  error-container: "#690005"
  on-error-container: "#FFDAD6"
```

## Typography

**Sofia Sans Extra Condensed** drives all display and section headlines with tight, athletic proportions. **Red Hat Text** handles body copy, form labels, and navigation for effortless scanning across desktop and mobile. **Red Hat Mono** formats prices, dates, membership countdowns, and transaction IDs with tabular precision.

```yaml
typography:
  display-lg:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 72px
    fontWeight: 800
    lineHeight: 74px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 52px
    fontWeight: 800
    lineHeight: 56px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Sofia Sans Extra Condensed"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0.2px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Red Hat Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Red Hat Text"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Red Hat Text"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Red Hat Text"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Red Hat Text"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.4px
  label-md:
    fontFamily: "Red Hat Text"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: "Red Hat Text"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Marketing pages use a centered 12-column grid (max-width `1280px`) with generous vertical breathing room (`64px`–`96px` section spacing). Application dashboards use a persistent `260px` left sidebar on desktop that collapses into a top drawer toggle on tablet and mobile, paired with a fluid multi-column content grid. All spacing derives from a strict `4px` / `8px` base unit.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`#101211` → `#1B1D1B` → `#232623`) paired with subtle `1px` ghost borders (`outline-variant: #2C2E2C`). Featured elements—such as the "MOST POPULAR" Half-Yearly plan or active sidebar items—use crisp `1px` neon lime borders (`primary: #B9FF66`) rather than diffused glow blobs or heavy shadows.

## Shapes

Architectural, disciplined radii balance athletic sharpness with modern polish: `8px` for inputs and small controls, `12px` for buttons and badges, `16px` for cards and panels, and `9999px` for status pills and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and mechanical. Button hovers and border transitions complete in `120ms`, while drawer and modal transitions settle in `220ms` with a crisp deceleration curve. Animations target `transform`, `opacity`, and `border-color`/`background-color` only, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, motivating, and grounded—athletic confidence without hype or clichés.
- **Capitalisation:** Display headlines and primary CTAs use bold uppercase (`BUILD YOUR STRONGER SELF.`, `JOIN FITZONE`); body copy, navigation, and dashboard labels use sentence case.
- **Labels & Actions:** Every button names a concrete outcome (`Select Plan`, `Pay with Razorpay`, `Renew Membership`, `Create Account`).
- **Numbers & Currency:** All Indian Rupee prices (`₹999`, `₹4,999`, `₹8,999`), day counts, and dates use `tabular-nums` and consistent `DD MMM YYYY` formatting.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
