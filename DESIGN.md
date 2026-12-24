# Design system: Material 3 Expressive

Light-only. Source: <https://m3.material.io>. Tokens live in `app/globals.css`, components
in `components/ui/`. Use the components; do not restyle controls in pages.

## Colour

The `--md-*` roles in `:root` are a tonal-spot scheme generated from the seed `#3a5a40`
with `@material/material-color-utilities`. To rebrand, regenerate that block. The shadcn
names map onto the roles, so use these classes and never hex or Tailwind palette colours:

| Use | Classes |
| --- | --- |
| Page | `bg-background text-foreground` |
| Navigation, header bars | `bg-surface-mid` (sidebar: `bg-sidebar`) |
| Cards and panels | `bg-card`, no border |
| Tables | `bg-surface-lowest` with a border |
| Dialogs | `bg-surface-high` |
| Secondary text | `text-muted-foreground` |
| Main action | `bg-primary text-primary-foreground` |
| Selected, tonal | `bg-secondary text-secondary-foreground` |
| Success, live | `bg-primary-container text-on-primary-container` |
| Notice | `bg-tertiary-container text-on-tertiary-container` |
| Error | `bg-error-container text-on-error-container`, `text-destructive` |
| Control outline / divider | `border-input` / `border-border` |

Always pair a container with its own `on-` colour.

## Type

Roboto Flex (`lib/font.ts`). Page titles 28/36 regular, dialog titles 24/32 regular, sheet
titles 22/28, card titles 16 medium, body 14, fields 16, labels and buttons 14 medium,
captions 12. Hierarchy comes from size; 500 is the heaviest weight in the interface.

## Shape

`rounded-xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 20, `2xl` 28, `3xl` 32, `4xl` 48, `full`.
Tooltips and snackbars 4, badges 8, cards 12, fields, menus, tables and panels 16, stat
cards 20, dialogs 28, buttons and the navigation indicator fully round.

## State and motion

- Hover and press use the `state-layer` utility (8% / 10% of the content colour). The
  element must be positioned.
- Buttons change from round to 8dp corners while pressed. `ease-emphasized` for most
  movement, `ease-spatial` (slight overshoot) for the switch handle.
- Focus is a 3px `ring` outline; fields use a 2px primary border.
- `prefers-reduced-motion` turns all motion off.

## Components

- **Button**: `default` filled, `secondary` tonal, `outline`, `elevated`, `ghost` text or
  icon, `destructive`. 40px tall, `sm` 32px. One filled button per view.
- **Fields**: 48px outlined, label above.
- **Menus and selects**: 44px items, 12dp corners, no border, elevation 2.
- **Switch**: 52x32, handle grows from 16 to 24 when on.
- **Snackbars**: `<Toaster />` from `components/ui/sonner.tsx`, never from `sonner`.
- **Page titles**: `PageHeader`.

Deliberate differences from the spec: labels sit above fields instead of floating, menu
items are 44px instead of 48px, and small controls are 32px in dense tables.
