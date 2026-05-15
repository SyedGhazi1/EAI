# Changelog

All notable changes to the Echelon Gadgets Shopify theme are documented here.
This file tracks the production hardening pass (v1 to v2).

The format follows Keep a Changelog conventions. Dates use ISO 8601.

## [Unreleased]

### Priority 1: Critical UX Fixes

#### Task 1.1: Mobile Navigation Drawer (2026-05-15)

Added a full mobile navigation drawer so users below 1024px can navigate the
store. Previously the primary menu was hidden under 1024px with no replacement.

**Added**
- Hamburger toggle button in the header, visible only below 1024px. Three bars
  animate into an X via CSS when the drawer opens.
- Slide-in drawer panel from the right at full viewport height, on the
  `--surface-1` dark surface with silver text. Width is `min(380px, 86vw)`.
- Drawer contents: brand mark (logo, name, sub) at the top, a signature slash
  divider, the primary menu links (sourced from the existing header link
  blocks), a secondary group (Search, Account, Cart), social icons, and a
  monospace brand tag line.
- Backdrop overlay at 60% black opacity that closes the drawer on tap.
- GSAP staggered reveal of drawer items on open, consistent with the rest of
  the theme. Falls back gracefully to the CSS slide transition when GSAP is
  unavailable or `prefers-reduced-motion` is set.
- Keyboard support: ESC closes the drawer, Tab and Shift+Tab are trapped within
  the drawer while it is open.
- Focus management: focus moves into the drawer on open and is restored to the
  toggle button on close.
- Body scroll lock (`overflow: hidden` on `html` and `body`) while the drawer
  is open, with `overscroll-behavior: contain` on the panel.
- Accessibility attributes: `aria-expanded`, `aria-controls`, and a dynamic
  `aria-label` on the toggle; `role="dialog"`, `aria-modal`, `aria-label`, and
  `inert` (when closed) on the drawer. Icon-only SVGs marked `aria-hidden`.
- Distinct silver focus outlines on the new interactive elements.
- The drawer auto-closes if the viewport is resized up to the desktop
  breakpoint.

**Changed**
- `sections/header.liquid`: added the hamburger toggle, backdrop, and drawer
  markup. Existing desktop nav, schema, and link blocks are unchanged.
- `assets/echelon.css`: added a Mobile Nav Drawer style block. No existing
  rules or design tokens were modified.
- `assets/echelon.js`: added the `initNavDrawer` module and wired it into the
  DOM-ready init path. Existing modules are unchanged.

**Added (tooling)**
- `validate.sh`: pre-commit validation script (em dash scan, JSON validity,
  embedded schema validity, optional `shopify theme check`). The em dash check
  uses Python for reliable Unicode handling; the Shopify CLI step is skipped
  with a notice when the CLI is not installed.

**Notes**
- No breaking changes. Existing settings, blocks, and sections are untouched.
- Browser verification of rendered output requires a Shopify development store,
  since Liquid does not render outside Shopify. Markup, CSS, and JS were
  validated statically (JSON, schema, JS syntax, em dash scan).
