# Art direction

Visual references for the AI-powered investment dashboard.

This is a supporting file, not the main brief. `CLAUDE.md` is the main file and always wins. Use this file for look, feel and layout only. It never overrides the product, data, AI or accessibility rules in `CLAUDE.md`.

## Reference folders

Two extracted design systems sit beside this file:

- `kubera-design/` — primary visual reference.
- `dribbble-design/` — secondary, layout and composition ideas only.

### Order of authority

1. `CLAUDE.md` (product, data, AI and accessibility rules).
2. `kubera-design/`.
3. `dribbble-design/`.

If a reference conflicts with `CLAUDE.md`, follow `CLAUDE.md`.

---

## Primary: `kubera-design/`

A dark, restrained wealth and portfolio product. It is the closest match to the visual direction in `CLAUDE.md` section 7.

Before writing any CSS or JSX, read:

- `kubera-design/DESIGN.md` (also at `kubera-design/references/DESIGN.md`): theme, colours, typography, spacing.
- `kubera-design/tokens/colors.json`, `spacing.json`, `typography.json`: exact token values.
- `kubera-design/references/COMPONENTS.md`, `LAYOUT.md`, `INTERACTIONS.md`, `ANIMATIONS.md`, `VISUAL_GUIDE.md`: component patterns, layout, hover and focus behaviour, motion.
- `kubera-design/screens/INDEX.md`: index of the screenshots. Look at `screens/pages/` (for example `portfolio-tracker.png`, `net-worth-tracker.png`, `wealth-tracker.png`, `ai-assistants.png`) and `screens/states/` (link default, hover, focus).
- `kubera-design/SKILL.md`: the same system packaged as a skill (`kubera-design`).

Take from it: the dark surfaces, the violet accent (Kubera's `#4200ff` was too bright beside white text, so fills use a muted `#2d258d`), the compact 4px spacing grid, subtle 150 to 300ms motion, and how portfolio, net-worth and AI-assistant pages are composed.

### Known gaps in the extraction

- It was reverse-engineered automatically. The font mapping looks wrong: it lists `webflow-icons`, an icon font, as the body font. Do not use that as a text font. Choose a legible sans-serif with tabular numerals for figures, and check it against the screenshots.
- Several colours are listed with unknown roles. Use the screenshots to confirm a colour's role before using it.
- Its `#333333` "background" and `#000000` "surface" labels may be inverted. Confirm against `kubera-design/screens/pages/home.png`. `CLAUDE.md` asks for a deep charcoal page with subtly lighter cards.

---

## Secondary: `dribbble-design/`

A light-themed design showcase. The extraction found no colours or components, so its tokens are close to empty and must not be used for colour.

Use it only for composition ideas from the screenshots:

- `dribbble-design/screens/pages/shots-26095584-Quantix-Crypto-Dashboard.png`: a dashboard layout reference for arrangement and density.
- `dribbble-design/screens/states/`: button, link and input default, hover and focus states.
- `dribbble-design/screens/INDEX.md`: the screenshot index.
- `dribbble-design/references/LAYOUT.md` and `COMPONENTS.md`: structural notes.

Do not copy its light theme or Arial-only typography. Do not copy crypto-style visuals: `CLAUDE.md` rules out generic crypto-dashboard styling, glows and excessive gradients.

---

## How to use the references

- Read `kubera-design/DESIGN.md` and the relevant screenshots first, then define this project's design tokens. Record the final tokens in the project, not only in these folders.
- Reference the images rather than copying them. Do not add them to the app bundle.
- Match the feel and structure, not the pixels. This product has its own content: ownership, goals, plain-language explanations and the AI orb.
- Visual polish never overrides legibility, accessible contrast or the data-integrity rules in `CLAUDE.md`.
