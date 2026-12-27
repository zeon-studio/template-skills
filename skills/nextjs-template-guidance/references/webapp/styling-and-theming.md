# Styling and Theming (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

Tailwind CSS v4, configured in CSS. There is no `tailwind.config.js`, no `theme.json`, and no theme generator.

## Colors

1. `src/styles/theme.css` holds the raw values: light mode in `:root`, dark mode in `.dark`. **Change colors here, in both blocks.**
2. `src/styles/variables.css` maps them to the names that shadcn/ui and Tailwind use.

| Raw value in `theme.css` | Classes |
| --- | --- |
| `--body-color` | `bg-background`, `bg-card`, `bg-popover` |
| `--primary-color`, `--text-primary-color` | `bg-primary`, `text-primary-foreground` |
| `--accent-color` | `bg-accent` |
| `--light-color` | `bg-light` |
| `--muted-color`, `--text-muted-color` | `bg-muted`, `text-muted-foreground` |
| `--border-color`, `--input-color`, `--ring-color` | `border-border`, `border-input`, `ring-ring` |
| `--text-default-color` | `text-foreground` |
| `--text-strong-color` | `text-text-strong` |
| `--success-color`, `--warning-color`, `--destructive-color` | `bg-success`, `bg-warning`, `bg-destructive` |

To add a color, define it in `theme.css` (both modes) and map it in `variables.css` (`:root` and `@theme inline`). Reuse an existing token when one fits.

`--radius`, `--font-base` (body size in px), and `--font-scale` (heading growth) are also in `theme.css`. Heading sizes `text-h1` to `text-h6` are calculated from the scale.

## Fonts

Fonts are loaded with `next/font/google` in `src/app/layout.tsx` as `--font-primary` and `--font-secondary`. Change the imports there and keep the variable names. Classes: `font-primary`, `font-secondary`.

## Dark mode

`next-themes` in `src/layouts/partials/Providers.tsx` sets the `.dark` class. The default comes from `config.json` → `settings.default_theme`. Token classes switch on their own; use `dark:` only for exceptions.

## Other style files

`main.css` (entry), `base.css` (HTML elements), `components.css` (`.section`, `.container`, …), `navigation.css`, `utilities.css`, and `safe.css`. The grid classes `row` and `col-*` come from `tailwind-bootstrap-grid`.

## Common Mistakes / What NOT to do

- **DO NOT** write hex values in class names (`text-[#121212]`) or use Tailwind's own palette (`bg-blue-500`).
- **DO NOT** change color values in `variables.css`; it only maps names.
- **DO NOT** copy `theme.json` or `themeGenerator` from Nextplate into this template.
