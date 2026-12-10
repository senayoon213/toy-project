# Design

Where design work starts. Decision contracts in `docs/decisions/` own every
rule; this file holds values and points at the contract that owns each element.

## Values

Source: `app/globals.css`. Update this section when that source changes.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `#f3fbf8` | `oklch(0.148 0.004 228.8)` |
| `--foreground` | `#22423a` | `oklch(0.987 0.002 197.1)` |
| `--primary` | `#22b48e` | `oklch(0.424 0.199 265.638)` |
| `--primary-foreground` | `#ffffff` | `oklch(0.97 0.014 254.604)` |
| `--secondary` | `#ddf4ec` | `oklch(0.274 0.006 286.033)` |
| `--secondary-foreground` | `#22423a` | `oklch(0.985 0 0)` |
| `--muted` | `#e6f5ef` | `oklch(0.275 0.011 216.9)` |
| `--muted-foreground` | `#5c887c` | `oklch(0.723 0.014 214.4)` |
| `--accent` | `#e6f5ef` | `oklch(0.275 0.011 216.9)` |
| `--destructive` | `#e5484d` | `oklch(0.704 0.191 22.216)` |
| `--border` | `#cbeadf` | `oklch(1 0 0 / 10%)` |
| `--ring` | `#8fdcc4` | `oklch(0.56 0.021 213.5)` |
| `--chart-1` | `#86dec4` | `oklch(0.872 0.007 219.6)` |
| `--chart-2` | `#ffe38a` | `oklch(0.56 0.021 213.5)` |
| `--chart-3` | `#ffb8c6` | `oklch(0.45 0.017 213.2)` |
| `--chart-4` | `#aed9ff` | `oklch(0.378 0.015 216)` |
| `--chart-5` | `#cdbdff` | `oklch(0.275 0.011 216.9)` |

Text roles: body `--font-sans` (Inter), display `--font-display` (Malgun Gothic, bold), mono `--font-mono` (Geist Mono).
Radius and spacing: `--radius` `0.625rem`; Tailwind default spacing scale.

## Components

Source: `components/ui/`. Update this section when it changes.

- `Alert`
- `Button`
- `Dialog`
- `Input`
- `Skeleton`

## Rejected patterns

- Hand-built markup for UI that shadcn already provides → [ui-composition](docs/decisions/ui-composition.md)
- Per-screen hard-coded colors instead of semantic tokens → [ui-composition](docs/decisions/ui-composition.md)
- Downloaded web fonts for display text → [visual-identity](docs/decisions/visual-identity.md)

## Map

- General controls, page shell, layout, and loading/empty/error states → [ui-composition](docs/decisions/ui-composition.md)
- App color palette and semantic token values → [visual-identity](docs/decisions/visual-identity.md)
- Multi-color surfaces such as roulette segments → [visual-identity](docs/decisions/visual-identity.md)
- Display font for app title, roulette labels, and result → [visual-identity](docs/decisions/visual-identity.md)
