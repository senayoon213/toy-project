# Design

Where design work starts. Decision contracts in `docs/decisions/` own every
rule; this file holds values and points at the contract that owns each element.

## Values

Source: `app/globals.css`. Update this section when that source changes.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0.148 0.004 228.8)` |
| `--foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.987 0.002 197.1)` |
| `--primary` | `oklch(0.488 0.243 264.376)` | `oklch(0.424 0.199 265.638)` |
| `--primary-foreground` | `oklch(0.97 0.014 254.604)` | `oklch(0.97 0.014 254.604)` |
| `--secondary` | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` |
| `--secondary-foreground` | `oklch(0.21 0.006 285.885)` | `oklch(0.985 0 0)` |
| `--muted` | `oklch(0.963 0.002 197.1)` | `oklch(0.275 0.011 216.9)` |
| `--muted-foreground` | `oklch(0.56 0.021 213.5)` | `oklch(0.723 0.014 214.4)` |
| `--accent` | `oklch(0.963 0.002 197.1)` | `oklch(0.275 0.011 216.9)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--border` | `oklch(0.925 0.005 214.3)` | `oklch(1 0 0 / 10%)` |
| `--ring` | `oklch(0.723 0.014 214.4)` | `oklch(0.56 0.021 213.5)` |
| `--chart-1` | `oklch(0.872 0.007 219.6)` | `oklch(0.872 0.007 219.6)` |
| `--chart-2` | `oklch(0.56 0.021 213.5)` | `oklch(0.56 0.021 213.5)` |
| `--chart-3` | `oklch(0.45 0.017 213.2)` | `oklch(0.45 0.017 213.2)` |
| `--chart-4` | `oklch(0.378 0.015 216)` | `oklch(0.378 0.015 216)` |
| `--chart-5` | `oklch(0.275 0.011 216.9)` | `oklch(0.275 0.011 216.9)` |

Text roles: body `--font-sans` (Inter), mono `--font-mono` (Geist Mono).
Radius and spacing: `--radius` `0.625rem`; Tailwind default spacing scale.

## Components

Source: `components/ui/`. Update this section when it changes.

- `Button`

## Rejected patterns

- Hand-built markup for UI that shadcn already provides → [ui-composition](docs/decisions/ui-composition.md)
- Per-screen hard-coded colors instead of semantic tokens → [ui-composition](docs/decisions/ui-composition.md)
- Rounded display font on small text → [visual-identity](docs/decisions/visual-identity.md)

## Map

- General controls, page shell, layout, and loading/empty/error states → [ui-composition](docs/decisions/ui-composition.md)
- App color palette and semantic token values → [visual-identity](docs/decisions/visual-identity.md)
- Multi-color surfaces such as roulette segments → [visual-identity](docs/decisions/visual-identity.md)
- Display font for app title, roulette labels, and result → [visual-identity](docs/decisions/visual-identity.md)
