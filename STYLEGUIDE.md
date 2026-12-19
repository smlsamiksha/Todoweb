# STYLEGUIDE.md – UI Design Rules

## Design principles
Clean, minimal, professional. Consistent spacing, readable type, neutral palette. No gradients, no decorative animations, no charts, no fake analytics. Every visible control performs a real action.

## Colour palette (neutral + one accent)
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#f6f7f9` | Page background |
| `--surface` | `#ffffff` | Cards, table, modals |
| `--border` | `#e4e7ec` | Borders, dividers |
| `--text` | `#1f2937` | Primary text |
| `--text-muted` | `#6b7280` | Secondary text |
| `--primary` | `#2563eb` | Buttons, links, active nav |
| `--primary-dark` | `#1d4ed8` | Button hover |
| `--danger` | `#dc2626` | Delete, errors |
| `--success` | `#16a34a` | Completed, success toasts |
| `--warning` | `#d97706` | Overdue, High priority |

Priority badges: Low `#eef2f7`/`#475467` · Medium `#fff7ed`/`#c2410c` · High `#fef2f2`/`#b91c1c`.
Status: Pending `#fffbeb`/`#b45309` · Completed `#ecfdf5`/`#047857`.

## Typography
- Font stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Base 15px / line-height 1.5. Page title 24px/600. Section title 16px/600. Body 14–15px. Caption 12–13px muted.
- No custom fonts, no all-caps except small labels/badges (11–12px, letter-spacing 0.04em).

## Spacing & shape
- 4px scale: 4 / 8 / 12 / 16 / 24 / 32.
- Card & modal radius 10px, inputs/buttons/badges 8px, avatars 50%.
- Card padding 20–24px; table cell padding 12–16px; page padding 24–32px.
- One shadow only: `0 1px 3px rgba(16,24,40,.08)` (cards/modals).

## Components
- **Buttons:** primary (blue fill), secondary (white + border), danger (red fill), ghost/link. Height 38–40px, 14px/500 text. One primary action per area.
- **Inputs:** 40px height, white bg, 1px border `#e4e7ec`, focus ring blue. Label above, error text 12px red below, required marked.
- **Cards:** white surface, 10px radius, border, subtle shadow. Stat cards: label (13px muted), value (28px/600), small hint line.
- **Badges:** pill, 11–12px, tinted bg + dark text (priority/status).
- **Task list:** table on desktop, stacked cards under 768px. Row shows title+description, priority badge, due date/time, status badge, action buttons (Complete/Reopen, Edit, Delete).
- **Modal:** centered, max-width 480–520px, overlay `rgba(15,23,42,.45)`, header + body + footer actions.
- **Confirm dialog:** short question, Cancel + Delete (danger).
- **Toast:** bottom-right, 3s auto-dismiss, success green / error red border-left.
- **Loading:** centered spinner (border spinner, 28px) + "Loading…".
- **Empty state:** centered icon-free text (title + hint + action button when relevant).

## Layout
- Auth pages: centered card (max 420px) on `--bg`.
- App pages: fixed sidebar 232px (logo, nav, user block) + main area with sticky topbar (page title/search context, user avatar + name, logout). Content max-width 1100px.
- Sidebar collapses to a top bar/hamburger under 900px; nav becomes horizontal scroll. Tables become stacked cards under 768px.

## Responsiveness
- Breakpoints: 900px (sidebar), 768px (cards/tables, grid 2→1), 480px (stat grid 4→2→1, modal full-width padding).
- Minimum touch target 40px. No horizontal page scroll.

## Consistency rules
- Same spacing, radius, and button styles everywhere; reuse component classes from `styles/`.
- Status/priority colours are defined once and reused.
- All async actions show a loading state; all failures show a visible error message; all destructive actions require confirmation.
