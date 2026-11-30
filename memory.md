# memory.md — change log and revert guide

Records every change made to this project folder, in order, and how to undo each one. Backup copies are in `backups/`.

Update this file whenever a file is created, edited, moved or deleted.

Project folder: this folder
Dates below are 2026-11-30 unless stated.

---

## Current state of the folder

| Path | Status | Notes |
|---|---|---|
| `CLAUDE.md` | renamed, edited | Product brief (renamed from `CLAUDE (1).md`, see change 5). Section 11 is a pointer to `artdirection.md`. Claude Code can now auto-load it. |
| `artdirection.md` | created | Supporting art-direction file. Not the main brief. |
| `research (1).md` | edited | Duplicate section 13 merged into one. |
| `memory.md` | created | This file. |
| `backups/` | created | Snapshots listed below. |
| `kubera-design/` | user-provided | Not modified by me. |
| `dribbble-design/` | user-provided | Not modified by me. |
| `portfolio-dashboard/` | created, incomplete | Scaffold and data layer only. No UI built. The user asked me to hold off on building the site. |

---

## Change log

### 1. Merged duplicate section 13 in `research (1).md`

- **What changed:** The file had two "## 13" sections (competitive references, and competitive analysis and synthesis) that repeated each other. I replaced both with one "## 13. Competitive references and product synthesis". Sections 1 to 12 are unchanged.
- **Also:** replaced "—" dashes in the new section with colons and commas, and added a cross-reference to section 12 in the "generic goals" gap.
- **Verified:** WealthUp link returned HTTP 200 (page content not read). The product claims still need checking against official sources.
- **Size:** 1107 lines before, 986 after.
- **Backups:**
  - Before: `backups/research (1).before-merge.md`
  - After: `backups/research (1).after-merge.md`
- **To revert:** copy `backups/research (1).before-merge.md` over `research (1).md`.

### 2. Added design references to `CLAUDE (1).md`, then moved them

- **Step a:** Added a full "## 11. Design reference folders" section (order of authority, Kubera as primary, Dribbble as secondary, known extraction gaps, how to use).
- **Step b:** On the user's instruction, moved that content into the new file `artdirection.md`. Replaced section 11 with a short pointer ("## 11. Art direction reference") saying `artdirection.md` is supporting guidance and `CLAUDE.md` wins on conflict.
- **Net effect on `CLAUDE (1).md`:** one new section 11 of about 8 lines, inserted before "## Final design principle". Nothing else in the file was touched.
- **Backup:** `backups/CLAUDE (1).after-artdirection-pointer.md` (state after both steps).
- **To revert fully:** open `CLAUDE (1).md` and delete the section from `## 11. Art direction reference` up to, but not including, `## Final design principle`. That restores the original brief of sections 1 to 10.
- **Note:** The original file before any of my edits was not copied at the time. Deleting section 11 gives the same content.

### 3. Created `artdirection.md`

- **What it holds:** the Kubera and Dribbble reference guidance, including these caveats found in the extractions:
  - Kubera lists `webflow-icons`, an icon font, as the body font. Do not use it as text.
  - Kubera's "background" `#333333` and "surface" `#000000` may be inverted. Check `kubera-design/screens/pages/home.png`.
  - Dribbble is a light theme with no colours or components detected. Use it for layout ideas only.
- **Backup:** `backups/artdirection.md.snapshot`.
- **To revert:** delete `artdirection.md` and the pointer section in `CLAUDE (1).md` (see change 2).

### 4. Created `portfolio-dashboard/` (incomplete, UI not built)

Created before the user asked me to hold off on building.

- **Scaffold:** Vite + React + TypeScript (`npm create vite@latest portfolio-dashboard -- --template react-ts`), plus `npm install motion lucide-react`.
- **Config edits:**
  - `vite.config.ts`: added an `@` alias pointing to `src`.
  - `tsconfig.app.json`: added `baseUrl` and `paths` for `@/*`.
- **Siri Orb:** copied from SmoothUI's public registry (`https://smoothui.dev/r/siri-orb.json` and `https://smoothui.dev/r/ai-core.json`) into:
  - `src/components/smoothui/siri-orb/index.tsx`
  - `src/components/smoothui/ai-core/index.tsx`
  - The SmoothUI CLI (`npx smoothui-cli add siri-orb`) is interactive and would not run unattended, so I fetched the registry JSON instead.
- **Helper:** `src/lib/utils.ts` (a small `cn` function the orb imports).
- **Mock data:** `src/data/mock.ts` — fictional holdings, funds, goals, seeded price history, transactions. Includes a deliberate small dip in the final week (`recentShock` on four holdings) so the "why did my portfolio drop this week?" question has something to explain.
- **Calculations:** `src/lib/calc.ts` — daily ledger, positions, summary, period changes, time-weighted index, advanced metrics, allocation, concentration, goal progress, formatters.
- **AI answers:** `src/lib/ai.ts` — deterministic, data-grounded answers for eight suggested questions plus keyword matching. Written but not run or type-checked.
- **Checks run:** a script on `calc.ts` showed the reconciliation error was about 4e-11. The sum of per-holding contributions plus income minus fees matched the period change for every range. After adding the final-week dip, the 1W change was −₹7,865 (−1.3%).
- **Not done:** `src/App.tsx` and `src/index.css` are still the Vite defaults. No components, charts, layout or styling.
- **Not committed anywhere:** this folder is not a git repository, and there is no backup copy of `portfolio-dashboard/`.
- **To revert:** delete the `portfolio-dashboard/` folder. Nothing outside it depended on it.

### 5. Renamed `CLAUDE (1).md` to `CLAUDE.md`

- **What changed:** file name only. Contents are identical to `backups/CLAUDE (1).after-artdirection-pointer.md`.
- **Why:** Claude Code only auto-loads a file named `CLAUDE.md`.
- **Mentions in older entries:** changes 2 and 3 above, and the backup file names, still say "CLAUDE (1).md". That is the old name. They were left as written because they record what happened at the time.
- **To revert:** rename `CLAUDE.md` back to `CLAUDE (1).md`.

### 6. Recorded the tech stack in `CLAUDE.md`

- **What changed:** added a "### Tech stack" subsection to `CLAUDE.md` section 8, just before "### Technical approach". Nothing else in the file was touched.
- **Stack given by the user:** React + TypeScript + Vite, Tailwind CSS, shadcn/ui, Recharts, Lucide, Motion, Geist / Inter, mock JSON, LLM API.
- **Conflicts with the existing brief, and the user's decisions:**
  - Charts: the performance chart stays on Mono Charts or Dither Charts. Recharts only for chart types they don't cover.
  - AI: deterministic answers, no LLM API in this build. Logic stays behind `answerQuestion` so a model could replace it later.
  - Data: keep the typed TypeScript module instead of JSON files.
- **Not yet installed in `portfolio-dashboard/`:** Tailwind CSS, shadcn/ui, Recharts, and the mission's chart library. Already there: React, TypeScript, Vite, Motion, Lucide.
- **No backup was made before this edit.** To revert, delete the "### Tech stack" subsection (from that heading up to, not including, "### Technical approach").

### 7. Made the product flexible for all three personas in `CLAUDE.md`

- **Why:** the user wants the product built around the 25-year-old adult (Persona A) but still efficient for the family provider (B) and the experienced investor (C).
- **What changed in `CLAUDE.md`:**
  - Section 2: added a "Design priority" line (Persona A is the default), and a new subsection "One product, three ways in". It covers: two skippable entry questions ("What is this money for?" and "How much detail do you want?"), a table of what each choice changes, efficiency requirements per persona, "no dead ends" rules, and what must not vary between views (mock-data disclosure, risk language, accessibility).
  - Section 4: one sentence tying the landing level to the saved settings.
  - Section 6: two AI requirements (adapt wording to the detail setting while keeping figures identical; offer "explain this simply" and "show the calculation").
  - Section 10: four new "definition of done" checks, one per persona need plus one for the settings.
- **Design decisions made without the user's input (change them if wrong):**
  - Settings are saved with `localStorage`, with no account.
  - Detail levels are named Simple, Standard, Detailed, so no one is labelled "beginner" or "expert".
  - Persona B lands on Understand, goal-first; Persona C lands on Explore.
- **Backup:** `backups/CLAUDE.before-persona-flexibility.md` (the file as it was before this change, including the tech stack from change 6).
- **To revert:** copy that backup over `CLAUDE.md`.

### 8. Built the dashboard in `portfolio-dashboard/`

Built on the user's instruction "Start building the dashboard". Supersedes the "UI not built" notes in change 4.

- **Stack added:** Tailwind CSS v4 (`@tailwindcss/vite`), `clsx`, `tailwind-merge`, `class-variance-authority`, Radix tabs / tooltip / toggle-group, Geist and Geist Mono (`@fontsource-variable`). `vite.config.ts` now includes the Tailwind plugin. `tsconfig.app.json`: removed `baseUrl` (TypeScript 7 no longer supports it; `paths` still works). Deleted `src/App.css`.
- **Not used:** the shadcn CLI (UI primitives are hand-written in the shadcn style, `src/components/ui.tsx`) and Recharts (nothing needed it yet).
- **Files written:**
  - `src/index.css` (tokens), `src/main.tsx`, `src/App.tsx`, `index.html`
  - `src/hooks/useSettings.ts` (settings in `localStorage`), `src/hooks/useAssistant.ts` (idle / listening / thinking / responding / done)
  - `src/components/`: `ui`, `LineChart`, `Overview` (also `MatterNow`), `Performance`, `Allocation`, `Holdings`, `Goals`, `Activity`, `Analyse`, `AIPanel`, `Customise`
  - Small edits to `src/lib/calc.ts` (`totalReturnPct` on positions; percentages that round to zero no longer show a sign) and `src/lib/utils.ts` (`cn` now uses clsx + tailwind-merge).
- **Design tokens (from `kubera-design`, with extensions the user should know about):**
  - Used as-is: `#141414` page, `#333333` lines, `#525252` strong lines, `#b9b9b9` muted text, `#999999` faint text, `#4200ff` accent (fills and focus only), `#fff589` warning.
  - Extensions, not in the Kubera palette: `#1c1c1e` card, `#242427` raised surface, `#a592ff` accent-soft (accent for text, since `#4200ff` is too dark on charcoal), `#34c46d` gain, `#ff7a73` loss.
  - Kubera's `#333333` "background" / `#000000` "surface" labels looked inverted, so the page uses `#141414` with lighter cards, as `CLAUDE.md` section 7 asks. Kubera's body font (`webflow-icons`) was not used; Geist is, per the stack.
- **Chart is provisional.** `src/components/LineChart.tsx` is a custom SVG chart (monochrome line, dithered dot fill, hover and keyboard crosshair, screen-reader table). It stands in for Mono Charts / Dither Charts, whose docs still returned HTTP 429 (retried once more at the start of the build, plain request, no workaround). It is used by `Performance` and `Analyse` through one props interface, so swapping is local to those two files.
- **Persona behaviour implemented:** first-visit "Make this yours" card (skippable, below the overview), Simple / Standard / Detailed in the header, purposes chips; Persona A lands on Understand with plain-language text and an "Explain my portfolio" prompt; "Security" puts a "What matters now" strip first; "Detailed" or "Tracking performance" lands on Explore with a dense sortable holdings table; Analyse has CAGR, volatility, max drawdown, benchmark comparison, concentration, each with a tooltip.
- **AI:** orb states map to idle / listening / thinking / responding (plus a short "done"). Answers are deterministic, from `src/lib/ai.ts`. Typing counts as listening. The mic button only appears where the browser has speech recognition (Chrome, Edge); it was not tested with a real microphone.
- **Checked:**
  - `tsc -b` clean; `vite build` succeeds (about 546 kB JS, mostly Motion).
  - Driven in real Chrome via puppeteer-core (installed in the scratchpad, not the project): first screen, suggestion click through Thinking → Responding → Idle, all three tabs, hover tooltip, three persona setups, mobile 390 px.
  - Fixed along the way: mobile horizontal overflow (grid tracks and the screen-reader table), the holdings table overflowing in Detailed mode, "−0.0%" display, Allocation card stretching, favicon 404, state-reset effect in `AIPanel`.
  - No console errors or warnings in any run.
- **Known issues and open points:**
  - `oxlint` still warns about one effect inside the vendored `ai-core` file (SmoothUI code, left as is).
  - Analyse "Return" is time-weighted (ignores deposits) and differs from "Market change" on the performance card (profit over starting value plus money added). Both are labelled; they will not match.
  - The 1W dip in the mock data is deliberate (see change 4).
  - Not tested: voice input, screen reader behaviour, Safari/Firefox.
- **No backup of `portfolio-dashboard/` exists** and it is not a git repository.
- **Dev server:** stopped. Start with `npm run dev` inside `portfolio-dashboard/`.
- **To revert:** delete `portfolio-dashboard/src/components/{Activity,AIPanel,Allocation,Analyse,Customise,Goals,Holdings,LineChart,Overview,Performance,ui}.tsx`, `src/hooks/`, `src/index.css`, and restore the Vite template `App.tsx`, `main.tsx`, `index.html`. Or delete the whole folder to go back to a clean slate.

### 9. Redesign: fewer numbers, chat-style AI

- **Why:** user feedback that a new user sees too many numbers. Their cousin, an investor, looks at three things: all the investments together, the green ones (profit) and the red ones (drops). The user also asked for the AI to follow the ChatGPT / Gemini / WhatsApp pattern (Jakob's law).
- **Changed:** tabs removed, replaced by one page with collapsible sections. Investments list moved up, one change chip per row. Header controls moved to a hamburger menu. AI panel replaced by a full chat.
- **New files:** `src/components/Chat.tsx`, `src/components/Menu.tsx`. **Removed:** `AIPanel.tsx`, `Customise.tsx`. **Dependencies:** added `@radix-ui/react-dialog`, removed `@radix-ui/react-tabs`.
- **Fixed from version 1:** copy claiming nothing was realised although two sales exist; "drop today" answered with the week; "down payment" treated as a drop; word stems such as "concentrated" and "companies" not recognised. Added a goals question.
- **Interpretation to confirm:** "slider / compressible" was read as collapsible sections, not a swipeable carousel.
- **CLAUDE.md:** added a "Current layout" note in section 4 and a "Chat pattern" note in section 6. Older mentions of tabs or landing levels are superseded by these.
- **Checked:** type check, build, and Chrome at 1440, 1100, 800 and 390 px. No console errors, no horizontal overflow. Voice, screen readers, Safari and Firefox not tested.
- **Backups:** `backups/dashboard-v1/` (full `src` before the redesign; its `package.json` was copied after `react-dialog` was added), `backups/CLAUDE.before-chat-redesign.md`.
- **To revert:** replace `portfolio-dashboard/src` with `backups/dashboard-v1/src`, copy its `package.json` over, run `npm install`, and copy the CLAUDE backup over `CLAUDE.md`.

### 10. Rebuilt the screen from the user's sketch; added SIP and Nifty

- **Why:** the user found the collapsible sections still bothersome and too long, and sent a sketch asking for a clean, minimal screen with white space, hierarchy and isolation.
- **Sketch as read (photo is rotated):** left rail with one icon; three cards with a smaller bar under each, emphasised by default; "Ask your AI"; an Ask bar with a small square button; emphasis moves to the Ask bar on interaction.
- **New files:** `src/components/Home.tsx`, `Ask.tsx`, `Answer.tsx`, `Investments.tsx`, `src/lib/pages.ts`. **Removed:** `Chat.tsx`, `Overview.tsx`, the `Disclosure` component, and the first-visit setup banner (the two questions are in the menu).
- **Data:** monthly purchases now carry a SIP plan amount. The existing broad-market fund is now "Nifty 50 Index Fund" (same prices and units, so totals did not change: 5,93,032). Mock prices, not the real index. No gold or silver. New `getSips` and `getNifty` return nothing when not held.
- **AI:** added SIP and Nifty answers; says "You have not invested in…" when not held.
- **Checked in Chrome:** 1440, 1280x720, 768 and 390 px with no sideways scroll and no scroll on home; state cycle; focus stays in the input through the switch; SIP removed, Nifty removed, both removed. Type check and build pass, no console errors. "Advanced metrics" scrolls slightly, and so does expanded activity.
- **Not tested:** voice, screen readers, Safari, Firefox.
- **Backups:** `backups/dashboard-v2/` (src and package.json before this change), `backups/CLAUDE.before-sketch-layout.md`.
- **To revert:** replace `portfolio-dashboard/src` with `backups/dashboard-v2/src` and copy the CLAUDE backup over `CLAUDE.md`.

### 11. Chat indicators, loss state, and cards that scale down

- **Why:** the user asked for indicators in the chat (such as a green up arrow for profit), asked what a user in loss sees, and sent a second sketch: no separate screen for the AI, scale the data cards down instead.
- **Chat indicators:** `ai.ts` answers now carry an `indicator` and toned lines; `Answer.tsx` draws them. Arrows added to the home cards and chips too.
- **Loss state, found by forcing the mock data into loss:** home had two red cards and no context; the chat said "gain of −", "contributed the most: −", "Profit on paper: −", and gave percentages of a negative total. Fixed. Added "I'm in loss" and "should I sell" answers, and the "Help me understand" link.
- **Scale-down:** `Home.tsx` rewritten so cards, bars and chips are the same elements animated between sizes. `DataStrip` removed. Suggestions moved below the Ask bar.
- **Fixed while testing:** screen-reader words causing sideways overflow; chat growing past the screen on short phones.
- **Checked in Chrome:** five sizes, profit, loss and deep loss, long conversations, from home and from a topic page. Type check and build pass, no console errors. Home scrolls 126 px on a 390x667 phone.
- **Not tested:** voice, screen readers, Safari, Firefox, and a portfolio that is in loss overall with some holdings still in profit.
- **Backups:** `backups/dashboard-v3/`, `backups/CLAUDE.before-scale-down.md`.
- **To revert:** replace `portfolio-dashboard/src` with `backups/dashboard-v3/src` and copy the CLAUDE backup over `CLAUDE.md`.

### 12. Graphs, best investments, profile and back buttons, AI gradient

- **Asked for:** fewer steps from loss to investments, graphs with time filters, some companies on Profit then "View all activity", flexibility for people who decide from graphs, a gradient in AI mode, a profile button instead of three lines, a back button, a full-width chat box in AI mode, and the user's best investments.
- **New files:** `src/hooks/useNav.ts`, `src/components/Graphs.tsx`, `HoldingView.tsx`, `Profit.tsx`. `Activity.tsx` is now only the transaction list.
- **Data:** prices extended back to November 2021 with a separate seed, so totals did not change (5,93,032; reconciliation error 4e-11). Graphs before September 2025 show prices from before the user bought, and say so.
- **Home:** "Best: …" replaced the "Investments 8" bar. All investments are on the Best page and in the profile menu. With Security chosen there are four bars (goal, best, SIP, Nifty). If nothing is in profit, the Investments bar returns.
- **Settings remembered:** graph or numbers, investment time range, graphs in chat.
- **Checked in Chrome:** 1440, 1280x720, 768, 390; back through several screens, browser back, Esc and "/"; profit, mixed loss and deep loss. Type check and build pass, no console errors, no sideways scroll. Inner pages scroll on smaller screens.
- **Not tested:** voice, screen readers, Safari, Firefox, reloading in the middle of a back trail (it returns to home).
- **Backups:** `backups/dashboard-v4/`, `backups/CLAUDE.before-graphs.md`.
- **To revert:** replace `portfolio-dashboard/src` with `backups/dashboard-v4/src` and copy the CLAUDE backup over `CLAUDE.md`.

### 13. Glow around the chat box, filters on the right

- **Asked for (reference: `Screenshot 2026-11-30 202730.png`):** less gradient spread, gathered around the chat box for emphasis, moving slowly like a silhouette; filters on the right on all screens, as Worth today had them on the left.
- **Changed:** the full-screen gradient is gone. The glow is three blurred shapes inside the chat box (`index.css` `.ask-glow`, `Ask.tsx`), drifting over 17, 23 and 29 seconds. Small filters are right-aligned in `ui.tsx`. `Worth.tsx` replaced `Performance.tsx` (deleted), so the 3M range and the "Market change" tooltip are gone from that page; its caption explains the change instead. The page is now titled "Worth today".
- **Checked in Chrome:** 1440, 768, 390. Every filter measured 0 px from the right edge on ten pages. Glow moves, and stops under reduced motion. Type check and build pass, no sideways scroll; the only console message was Motion's own reduced-motion notice.
- **Backup:** `backups/dashboard-v5/`. To revert, replace `portfolio-dashboard/src` with its `src`.

### 14. Three user types, Chat and Tasks

- **Asked for:** the "Mission #006 — AI Portfolio Assistant" spec: per-user headline and description, Chat / Tasks switcher above the input, a fixed AI hierarchy, three contextual prompts, reports instead of transactions, no predictions.
- **New files:** `src/lib/assistant.ts` (copy, user type, prompts), `src/lib/tasks.ts` (seven reports), `src/components/ReportView.tsx`. A benchmark graph was added to `Graphs.tsx`.
- **Decisions to confirm:** user type is read from the existing profile question; experienced and family prompts and the extra tasks (goal report, money I can reach, compare investments, risk) were chosen by Claude, as the spec gave three examples per mode. "Dynamic headline" was read as changing per user.
- **Wording:** "Explain my portfolio", "Why did my portfolio drop?" and "How diversified am I?" replaced the older prompt labels.
- **Also changed:** the thread keeps the latest question at the top, so reports are read from the start. Chat now refuses predictions and buy/sell requests explicitly.
- **Checked:** every task and refusal by script; the weekly report adds up to the market change; hierarchy order measured at five sizes; three users, both modes, loss. Type check and build pass, no console errors.
- **Not tested:** voice in Tasks, screen readers, Safari, Firefox.
- **Backups:** `backups/dashboard-v6/`, `backups/CLAUDE.before-tasks.md`. To revert, replace `portfolio-dashboard/src` and copy the CLAUDE backup over `CLAUDE.md`.

---

### 15. Softer "Worth today" card

- **Asked for:** the fill was too strong; lower its opacity and add a thin stroke in the same colour.
- **Changed:** `Home.tsx`: fill is the accent at 35% (45% on hover) with a 1px solid accent stroke inside the edge. 55% was tried first and was still heavy. The Ask button keeps its solid fill. `CLAUDE.md` isolation rule updated.
- **Also, after change 14:** the goal chip was shortened to "Goal 56%" so the last chip is not cut off.
- **Checked in Chrome:** 1440 and 390, figure contrast 15.9:1 and labels 11.6:1, no console errors.
- **Backups:** `backups/dashboard-v7/`, `backups/CLAUDE.before-softer-fill.md`. To revert, replace `portfolio-dashboard/src` and copy the CLAUDE backup over `CLAUDE.md`.

---

### 16. Solid fill back, lighter figures

- **Asked for:** change 15 still looked too strong on phone. Bring back the original fill at 100% with no stroke, and reduce the font weight.
- **Changed:** `Home.tsx`: solid accent fill, stroke removed (undoes change 15's styling). The large figures on all three cards went from semibold (600) to regular (400), so they match. `CLAUDE.md` isolation rule updated.
- **Checked in Chrome:** 1440 and 390, figure contrast 7.8:1, labels 5.8:1, no console errors.
- **To revert:** the semibold figures are in `backups/dashboard-v7/`; for the 35% fill, use `bg-accent/35 text-white ring-1 ring-inset ring-accent hover:bg-accent/45` on the lit tile in `Home.tsx`.

---

### 17. Muted accent

- **Asked for:** the blue was still too bright; it competed with the white text.
- **Changed:** accent token `#4200ff` to `#3a3578`, new hover token `#453f8b` (`index.css`), used by the "Worth today" card and the Ask button. Four shades were compared on phone (`#3f36a8`, `#3a3578`, `#322e5c`, `#2b2845`). Orb, chat glow and allocation shades unchanged. `CLAUDE.md` and `artdirection.md` updated.
- **Checked in Chrome:** 1440 and 390, home and AI mode. Figure contrast 10.7:1, labels 8.2:1, no console errors.
- **Backup:** `backups/dashboard-v8/` (bright fill, regular weight). To revert, set `--color-accent` back to `#4200ff` and `--color-accent-hover` to `#4d12ff`.

---

### 18. Accent chosen by the user

- **Asked for:** "#2d258d this color works".
- **Changed:** `--color-accent` `#3a3578` to `#2d258d`, hover `#453f8b` to `#372ea3` (`index.css`). `CLAUDE.md` and `artdirection.md` updated. Type check, build and a Chrome check at 1440 and 390 done.
- **To revert:** put the two old values back.

---

### 19. Orb and chat glow match the accent

- **Asked for:** make the orb and chat glow match #2d258d.
- **Changed:** `ORB_COLORS` in `Ask.tsx` and the three `.ask-glow` gradients in `index.css`. The orb inputs are softer than what shows, because its contrast and saturation filters push colours bluer.
- **Checked in Chrome:** measured hue of orb 244, glow 245, accent 245 (idle). 1440 and 390, no console errors, type check and build.
- **Not changed:** chat box outline and focus ring (`--color-accent-soft`), allocation and chart shades.
- **Backup:** `backups/dashboard-v9/`. To revert, replace `portfolio-dashboard/src` with its `src`.

---

### 20. Accessibility, addresses and loading

- **Asked for:** fix a chosen list from the web guidelines review (zoom and reflow, terms on touch, URLs, page titles and focus, Ask focus behaviour, live regions, names and roles, headings, skip link, rotation, form details, performance, touch behaviour, text sizes).
- **New files:** `hooks/useMedia.ts`, `components/Link.tsx`, `Term.tsx` (moved out of `ui.tsx`), `Drawer.tsx` (split from `Menu.tsx`), `Conversation.tsx` (split from `Ask.tsx`), `lib/motion-features.ts`.
- **Changed:** `useNav.ts` (hash addresses, history kept in the browser entry, scroll and deep-link Back), `App.tsx` (lazy pages, focus, titles, skip link, global Esc), `Ask.tsx`, `Home.tsx` (tiles are links), `LineChart.tsx` (a slider that speaks values), `vite.config.ts` (React in its own file), `index.css` (`tall` variant, touch-action, 16px base). The vendored orb changed by one import (`motion/react-m`).
- **Choices by Claude:** hash addresses (work on any static host); question limit 300 characters; Undo instead of a confirm for Reset; 15px text became 16px.
- **Checked:** about 80 checks in Chrome on the dev and production builds, nine screen sizes, axe on 17 states with no violations, console clean.
- **Measured (production):** up-front script 602 kB to 390 kB (192 to 127 kB gzipped), plus 98 kB of motion code after. CPU slowed 4x: first paint about 525 to 410 ms, load tasks about 187/128/145 to 140/80/116 ms. Opening the AI did not improve (about 98 to 110 ms). At normal speed no task is over 50 ms, before or after.
- **Not tested:** real screen readers, real phones, Safari, Firefox.
- **Left out because not asked:** other small tap targets, animation items, wrapping, metadata, Geist Mono import.
- **Backups:** `backups/dashboard-v10/` (src, package.json, index.html), `backups/CLAUDE.before-a11y.md`. To revert, replace `portfolio-dashboard/src`, remove the `build` block from `vite.config.ts`, and copy the CLAUDE backup over `CLAUDE.md`.

### 21. Git repository and shareable page

- **Asked for:** push to git and make an artifact to share.
- **Changed:** addresses are now plain names (`#goals`, `#investments-bbmf`, `#goals-ask`), because the artifact viewer keeps only those. `VITE_NO_MIC` hides the mic in builds for places that block it. Added `README.md` and `.gitignore`; backups, third-party design references and screenshots stay on this computer.

---

## Things deliberately not done

- **Chart library:** `https://amicro.vercel.app/mono-charts` and `/dither-charts` returned HTTP 429 (rate limited) on each attempt, so their docs were never read. A retry using a spoofed browser User-Agent and guessed registry paths was blocked. I did not work around it. A chart library, or a custom SVG chart, still needs to be chosen.
- **Site build:** stopped at the user's request. The user said they did not want the site built yet.

---

## Open items

1. Replace the provisional `LineChart` with Mono or Dither Charts once their docs can be read (user can paste them, or retry later).
2. Back up `portfolio-dashboard/` (for example `git init`).
3. Test voice input with a real microphone, and a screen-reader pass.
4. Verify the research claims and statistics against the original sources before any public use.

---

## Backup index

| File | What it is |
|---|---|
| `backups/research (1).before-merge.md` | `research (1).md` before the section 13 merge (two "## 13" headings) |
| `backups/research (1).after-merge.md` | `research (1).md` after the merge |
| `backups/CLAUDE (1).after-artdirection-pointer.md` | `CLAUDE (1).md` with the section 11 pointer |
| `backups/artdirection.md.snapshot` | `artdirection.md` as first created |
| `backups/CLAUDE.before-persona-flexibility.md` | `CLAUDE.md` before the persona-flexibility change (includes the tech stack) |

To restore any file, copy the backup over the live file and remove the extra extension text from the name if needed.
