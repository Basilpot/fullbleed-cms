# Design system: Material 3 Expressive

Modelled on <https://m3.material.io> itself: dark, purple, large and playful. Tokens live
in `app/globals.css`, components in `components/ui/`. Use the components; do not restyle
controls in pages.

## Colour

Dark is the default. The `.light` class on `<html>` switches to light; `ThemeToggle` sets
it and an inline script in `app/layout.tsx` restores it before first paint. The `--md-*`
accents are a tonal-spot scheme generated from `#6750A4` with
`@material/material-color-utilities`. The dark neutrals and tonal colours are the ones
m3.material.io uses. Use these classes, never hex or Tailwind palette colours:

| Use | Classes |
| --- | --- |
| Page | `bg-background text-foreground` |
| Panels and cards | `rounded-panel bg-card`, no border |
| Navigation | `bg-sidebar` |
| Table body | `bg-surface-lowest`, with `bg-card` toolbar and header |
| Dialogs | `bg-surface-high` |
| Secondary text | `text-muted-foreground` |
| Main action | `bg-primary text-primary-foreground` |
| Selected, tonal | `bg-secondary text-secondary-foreground` |
| Success, live | `bg-primary-container text-on-primary-container` |
| Notice, new-post button | `bg-tertiary-container text-on-tertiary-container` |
| Error | `bg-error-container text-on-error-container`, `text-destructive` |
| Control outline / divider | `border-input` / `border-border` |

The only fixed colours are the art scenes in `components/hero-art.tsx`, which look the
same in both themes.

## Type

Google Sans (`lib/font.ts`). Headings use weight 475.

- Page titles: 48px on phones, 72px, then 88px on wide screens. Descriptions 22/30.
- Editor and auth titles 36 to 72, section titles 30 to 36, card titles 24.
- `text-base` is 17px, `text-sm` 15px, `text-xs` 13px: one step larger than Tailwind.

## Layout

- Panels sit on an 8px grid (`gap-2`, `p-2`) with 24px corners (`rounded-panel`).
- Every dashboard page starts with `PageHeader`: title panel, art for the section, then
  tabs for the section's other pages. Page actions go inside it as `size="lg"` buttons.
- Pages that edit one item skip the art and are a single panel.
- The rail is 88px wide. Its panel opens on hover and is only a shortcut: the tabs reach
  the same pages by keyboard and touch. Below 768px a bottom bar replaces the rail.

## Components

- **Button**: 48px, `lg` 56px, `sm` 40px. `default` filled, `secondary` tonal, `outline`,
  `elevated`, `ghost`, `destructive`. One filled button per view; in table rows Edit is
  tonal and Delete is ghost.
- **Fields**: 56px outlined, 16px corners, label above.
- **Tables**: `DataTable` keeps filters and search in a bar inside the frame. Rows 80px.
- **Menus and selects**: 48px items, 20px corners, elevation 2.
- **Badges**: pills. **Switch**: 52x32, handle grows from 16 to 24 when on.
- **Scalloped shapes**: `HeroArt` for large art, `CookieIcon` for icon tiles.
- **Snackbars**: `<Toaster />` from `components/ui/sonner.tsx`, never from `sonner`.

## State and motion

- `state-layer` adds the 8% hover and 10% press tint. The element must be positioned.
- Buttons go from round to 8px corners while pressed. `ease-spatial` overshoots slightly
  and is for shapes; `ease-emphasized` is for everything else.
- Art moves on hover only. `prefers-reduced-motion` turns all motion off.
- Focus is a 3px `ring` outline; fields use a 2px primary border.
