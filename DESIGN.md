# MedTrack IT Design System

## North Star

An internal hospital IT asset register that feels like an orderly equipment desk: dependable, quiet, and easy to scan during a busy shift. The product interface is the reference. Avoid consumer-app gradients, decorative glass effects, and oversized marketing typography.

## Ownership and token mapping

The existing MUI theme in `src/App.tsx` is the runtime source of truth. This document records its accepted values; components consume MUI theme roles and shared app styles rather than maintaining a parallel token set.

| Role | Value | Runtime mapping |
| --- | --- | --- |
| Primary / action | `#93000b` | `theme.palette.primary.main` |
| Primary deep | `#760009` | `theme.palette.primary.dark` |
| Canvas | `#fbf9f9` | `theme.palette.background.default` |
| Surface | `#ffffff` | `theme.palette.background.paper` |
| Main text | `#1b1c1c` | `theme.palette.text.primary` |
| Secondary text | `#5b403d` | `theme.palette.text.secondary` |
| Divider | `#eadbd9` | `theme.palette.divider` |
| Body and Thai | IBM Plex Sans Thai | `theme.typography.fontFamily` |
| Asset identifiers | Source Code Pro | `.mono` in `src/App.css` |

## UI framework

- UI library: MUI (Material UI). Use MUI components and the shared theme in `src/App.tsx` as the foundation for interface elements and interactions.

## Layout and components

- Product pages use a restrained warm-white canvas, white outlined work surfaces, and a deep red action color.
- The shared content width is 1440px with 32px desktop gutters and 16px mobile gutters.
- Cards use 10–12px corners; controls use 8px corners. Prefer thin warm dividers to shadows.
- Keep form labels and instructions in Thai, with familiar English product names and equipment identifiers where useful.
- Extend the MUI theme rather than introducing a second visual system.
- Responsive layouts must remain usable from 320px. Preserve visible keyboard focus and reduced-motion preferences.

## Login page

Use the product palette and Thai type, with a calm two-part composition: a brand/context panel paired with a focused sign-in form. Any visual accent should refer to equipment inventory or its location history. Authentication remains pending until a real identity provider/API is connected; the form must not imply a successful login on the client alone.
