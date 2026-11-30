# CLAUDE.md — AI-Powered Investment Dashboard

## Project mission

Build a polished, dark-mode, AI-powered investment portfolio dashboard for people with different levels of investing experience.

The product should help users understand what their money is doing without requiring them to understand financial jargon first.

**Product principle:** Know your money. Understand your ownership. Own your decisions.

This is a frontend prototype using realistic mock data. Do not connect real brokerage accounts, execute trades, provide personalised regulated financial advice, or imply that mock data is live market data.

---

## 1. Product problem

Traditional investment dashboards often lead with charts, metrics, and terminology that assume the user already understands investing.

For a beginner, terms such as portfolio, allocation, CAGR, volatility, drawdown, and unrealised gain can create anxiety or confusion. A falling chart may look like a command to sell, even when the user does not understand what changed.

The product should make investing more legible by answering these questions in order:

1. What do I own?
2. What is it worth?
3. What changed?
4. Why might it have changed?
5. What risks should I understand?
6. What, if anything, should I consider doing next?

Do not simply hide complexity. Reveal it progressively when it helps the user.

---

## 2. Target personas

Design for three different user mindsets. These are working personas, not rigid demographic rules.

**Design priority:** the product is built around Persona A, a young adult starting to invest. Persona A is the default experience and the first thing a new user sees. Personas B and C must still be able to use the product efficiently, without feeling that it was made for someone else. See "One product, three ways in" below.

### Persona A — The aspiring investor

- Around 25 years old, living in a tier-1 city.
- Wants to start investing but does not understand stocks or investment products.
- Afraid of losing hard-earned money.
- Wants financial security and personal wealth growth.
- May also enjoy the status, confidence, and social recognition associated with being financially knowledgeable and financially successful.

**Needs:** Beginner-friendly explanations, confidence, visible progress, clear risk communication, and a way to learn without feeling embarrassed.

**AI role:** Teacher and financial translator.

### Persona B — The family provider

- Around 35 years old, with family responsibilities.
- Wants to build a financial safety net for the family.
- Has limited time to research and manage investments.
- Wants to worry less about the future and avoid breaking the family's trust or expectations.

**Needs:** Goal context, time-efficient summaries, clear explanations, liquidity awareness, and honest communication of risk.

**AI role:** Explainer and organiser, not an autonomous decision-maker.

### Persona C — The experienced investor

- Already invests and understands common financial concepts.
- Wants reports, charts, numbers, and detailed progress tracking.
- Values precision and the ability to inspect portfolio performance.

**Needs:** Detailed holdings, allocation, historical performance, comparisons, and advanced metrics.

**AI role:** Portfolio analyst and data interpreter.

### Important persona principle

Investing motivations overlap and change. A young person may invest for security; a parent may also care about status and personal achievement. Do not assume age determines motivation.

Support three broad motivations:
- **Security:** Protecting future financial wellbeing and preparing for uncertainty.
- **Aspiration:** Growing wealth, achieving goals, and enjoying visible progress or recognition.
- **Control:** Monitoring performance and understanding detailed portfolio information.

Do not encourage users to take excessive risks to display wealth or chase short-term returns.

### One product, three ways in

Persona A is the default. Personas B and C get their own fast routes through the same product, using the same data and the same screens. Never build separate dashboards or separate datasets for them.

**Principle:** switching how you view the product changes presentation only. Numbers, definitions and AI answers stay identical in every view. Nobody should be labelled "beginner" or "expert" in the interface.

#### Entry: two short questions, both skippable

On first visit, ask:
1. **What is this money for?** Security, growth, or keeping track of performance (maps to the three motivations above). Allow several, and "not sure yet".
2. **How much detail do you want?** Simple, Standard, or Detailed.

Skipping gives the Persona A defaults. Both settings can be changed at any time from the header, saved in the browser (`localStorage`), and never require an account. Do not infer either answer from age.

#### What each choice changes

| | Persona A: aspiring investor (default) | Persona B: family provider | Persona C: experienced investor |
|---|---|---|---|
| Lands on | Understand level with plain-language summary and a learning cue | Understand level, goal-first | Explore level, with Analyse one step away |
| First screen leads with | What you own and how it is doing, with visible progress | Goal progress and "what changed that matters", visible without scrolling | Value, period return and the holdings table |
| Language | Everyday words, terms explained inline | Short and direct, risk and liquidity stated plainly | Standard financial terms, no inline definitions unless requested |
| Density | Spacious | Compact summary, details collapsed | Dense, tables and metrics expanded |
| AI answers | Teacher tone, short explanation of each term | Brief answer first, a "more detail" expander below | Figures and calculation basis first, minimal commentary |

This table sets defaults. Any single control can be changed without changing the rest.

#### Efficiency requirements

**Persona B (limited time):**
- A "what matters now" summary at the top: goal progress, anything that changed meaningfully since the last visit, and how much is easily accessible. It must be readable in a few seconds.
- Goals are one click from the first screen. Their progress, target date and earmarked holdings need no extra navigation.
- Suggested AI questions favour their needs (liquidity, risk, "am I on track"). Answers lead with a one- or two-line conclusion.
- No required tutorials, tours or multi-step flows.

**Persona C (wants detail):**
- Reach holdings, allocation and advanced metrics in at most two interactions from the first screen.
- Holdings table is sortable and shows quantity, average cost, value, period change and total return. No click-to-expand needed to see them.
- A "Detailed" setting that keeps Level 3 metrics visible, with tooltips for definitions, the period and the calculation basis. Keyboard access to the main tabs and time ranges.
- Time ranges and the benchmark comparison stay selected between visits.
- AI answers show the numbers, period and calculation first, and can be asked in plain text without selecting a suggested question.

**Persona A (new to investing):**
- First screen understandable without a glossary or any prior knowledge.
- Terms are explained where they appear (hover, tap or inline), not on a separate help page.
- Progress is visible and framed honestly: always state what is unrealised and that values can fall.
- Learning is optional and in context, never a gate in front of the dashboard.

#### No dead ends

- A Persona A user can open the Analyse level at any time, and every advanced metric explains itself.
- A Persona C user can ask the AI "explain this simply" on any figure and get the plain-language version.
- A Persona B user can open full holdings and history without leaving their summary flow.
- Motivations change over time. Changing the "What is this money for?" answer re-orders emphasis but never hides data.

#### What must not vary between views

- Disclosures that the data is mock data, the time period, and the calculation basis of any figure shown.
- Honest risk language. No view may imply guaranteed returns or hide downside.
- Accessibility: contrast, keyboard use, focus states, and not relying on colour alone.

---

## 3. Competitive product references

Use these products as pattern references. Do not copy their interfaces wholesale.

| Product | Pattern to learn from | Trade-off to avoid |
|---|---|---|
| Empower | Whole-financial-life overview: net worth, cash flow, investments, fees, goals | Financial density and confusing combined totals |
| Morningstar | Transparent holdings, sectors, geography, fees, and portfolio composition | Exposing too much technical detail too early |
| Kubera | Unified view of assets, liabilities, ownership, and currencies | Making every asset look equally liquid or investable |
| Sharesight | Performance history, dividends, contributions, and transactions | Showing numbers without explaining their meaning |
| Wealthfront | Goal-based investing and reduced decision burden | Hiding the underlying businesses and holdings |
| Betterment | Clear goals, automated allocation, and rebalancing | Making ownership feel abstract |
| Stock Rover | Advanced analytics and research | Bringing power-user complexity into the default experience |

### Product synthesis

Combine:
1. Empower-inspired financial context.
2. Morningstar-inspired ownership transparency.
3. Kubera-inspired asset and liability distinctions.
4. Sharesight-inspired performance storytelling.
5. Wealthfront/Betterment-inspired goal context and reduced decision burden.
6. Optional Stock Rover-inspired analytical depth.
7. A conversational AI layer that explains the same data shown in the dashboard.

---

## 4. Experience architecture: progressive disclosure

Do not build three separate dashboards. Build one dashboard with three levels of depth. Which level a user lands on, and how dense it is, follows their saved settings (see "One product, three ways in" in section 2). Persona A lands on Understand by default.

**Current layout (from the user's sketch, `WhatsApp Image 2026-11-30 at 7.43.16 PM.jpeg`).** This replaces the earlier tabs, collapsible sections and docked chat. Levels 1 to 3 below still define what content belongs at each depth.
- Home is one screen with no scrolling on common sizes: a slim rail with one profile button, three data cards, one slim bar under each card, then "Ask your AI" with an Ask bar and a small square button beside it.
- No dropdowns and no long lists on home. Each deeper topic is its own page, opened from a card, a bar or the menu.
- Cards follow what an investor checks: worth today, profit, what is in loss.
- **Isolation:** exactly one element on a screen uses the filled accent. By default that is the "Worth today" card. Its fill is a solid muted violet (`#2d258d`, the accent token) with no stroke, so the white figure is the only bright thing on it. The large card figures use regular weight. Do not use the bright `#4200ff` as a fill. The orb and the chat glow render in the same hue as the accent. Selected controls use neutral fills. Cards have no borders.
- **Emphasis switch (sketch: `WhatsApp Image 2026-11-30 at 8.06.15 PM.jpeg`):** the AI never gets a separate screen. When the user interacts with the Ask bar, the same cards scale down into one row of chips at the top (the row scrolls sideways when it does not fit), the violet fill moves to the Ask button, and the orb, "Ask your AI" and the bar sit in the middle. After a question the bar moves to the bottom and the thread sits between. Esc or tapping a chip scales the cards back up.
- **Semantic indicators:** profit or a rise is green with an up arrow, loss or a fall is red with a down arrow, something to watch is yellow with a warning triangle. Always an icon, a sign or word, and a colour together. Do not colour fees, totals or amounts put in.
- **User in loss:** the second card says "Loss" and the third switches to what is still in profit, so there are never two red cards. One plain line says how much is on paper and that it can recover or fall further, with "Help me understand". The AI gives things to check, never an instruction to buy, hold or sell, and never false reassurance.
- **SIP and Nifty:** shown only if the user has invested in them. If not, the bar, page, menu item and suggestion must not appear. Do not add gold or silver.
- The first bar is the user's best investment. Best and In loss open straight on that investment's graph: one tap to the answer.
- **Graphs and flexibility:** wherever both exist, offer Graph or Numbers and remember the choice. Investment graphs have 1W, 1M, 1Y and 5Y, with the average price paid as a dashed line. The portfolio itself starts in September 2025, so its graphs end at All. AI answers can show a graph, and remember that choice too.
- **Profit page:** total, graph or numbers, the top three companies, then "View all activity" for every company and transaction.
- **Back:** every screen except home has a Back button naming the previous screen. It matches the browser and phone back. "/" focuses the Ask bar.
- **AI mode:** the chat box is as wide as the row of chips. A violet glow gathers around the chat box only and follows it. It is off-centre and drifts slowly as a soft silhouette. It exists to emphasise the box, never to fill or balance the screen, and it stays still under reduced motion.
- **Consistency:** filters and switches sit on the right edge of the content on every page and size. Worth today, Profit and In loss share one layout: figure on the left, Graph / Numbers on the right, then change on the left and time range on the right.
- **Access rules:** every page has its own hash address and title, and anything that opens a page is a real link. A new screen takes the focus. Focus alone never rearranges the screen: AI mode opens on click, typing or "/". Esc leaves it from anywhere. Terms open on hover, focus and tap. Screens under 640px tall (zoom, landscape) scroll as a page, so nothing is cut off. Screen readers hear one sentence per answer, not each stage. Read screen size with `useMedia`, never once in render.
- **Text sizes:** 12, 14 and 16 for reading text. Do not add 15.
- Before adding anything to home, remove something.

### Level 1 — Understand

Default view for everyone:
- Total invested amount.
- Current investment value.
- Overall gain/loss with a clearly labelled time period and calculation basis.
- Plain-language summary of what the user owns.
- Simple allocation summary.
- Goal context, if configured.
- Clear AI entry point.

Use everyday language first. Avoid unexplained abbreviations.

### Level 2 — Explore

For users who want detail:
- Interactive performance chart with selectable time ranges.
- Individual holdings and their values.
- Sector and geographic allocation.
- Contributions and transaction history.
- Dividends and fees.
- Realised versus unrealised gains/losses.
- Plain-language explanations of changes.

### Level 3 — Analyse

For experienced users:
- CAGR.
- Benchmark comparisons.
- Volatility and drawdowns.
- Sector and concentration exposure.
- Detailed reports and historical analysis.

Advanced metrics must have tooltips or explanations. Do not show a metric without explaining its period, units, or calculation basis.

---

## 5. Core dashboard modules

### A. Portfolio overview

Show:
- Current portfolio value.
- Amount contributed / invested.
- Absolute gain or loss.
- Percentage return.
- Selected performance period.
- Last updated timestamp (mock-data timestamp).

Do not confuse total current value with total contributions or net worth.

### B. Performance chart

Use one chart library from the mission brief:
- Mono Charts: https://amicro.vercel.app/mono-charts
- Dither Charts: https://amicro.vercel.app/dither-charts

Choose the option that best supports legibility and a premium dark interface. Do not use chart decoration at the expense of readability.

Requirements:
- Time-range controls such as 1W, 1M, 3M, 1Y, ALL.
- Clear axis labels and hover/tap details.
- Accessible contrast.
- Do not imply that historical performance predicts future returns.
- Clearly label all data as illustrative mock data.

### C. Holdings and ownership

Show a believable list of stocks or funds with:
- Name and ticker.
- Quantity or units, where relevant.
- Current value.
- Day or period change.
- Overall gain/loss.
- Sector or asset category.

Allow a beginner to understand the business in one short sentence. Advanced details can be expanded.

### D. Allocation

Show sector or asset allocation in a simple visual form. Pair every visual with readable labels and percentages. Avoid relying on colour alone.

### E. Goals

Include optional goals such as:
- Long-term wealth.
- Family security.
- Home purchase.
- Retirement.
- Personal aspiration.

A goal should include a target, a time horizon, and progress only when those values exist in the mock data. Do not invent a guaranteed projection.

### F. Activity and performance history

Show contributions, purchases, sales, dividends, fees, and other relevant transactions.

Clearly distinguish:
- Current value change (unrealised).
- Gain/loss from a completed sale (realised).
- Cash contributed.
- Income received, such as dividends.

---

## 6. AI experience — central to the product

Use the Siri Orb component from SmoothUI:
https://smoothui.dev/docs/components/siri-orb

The AI should feel integrated into the dashboard, not like a chatbot bolted onto a corner.

**One assistant, three motivations, two modes (Mission #006 copy).**
- The user comes from "What is this money for?" (growth: aspiring, security: family, tracking performance: experienced; the first choice leads; none means aspiring). Never from age, and the names never appear on screen.
- Headlines: "Grow with confidence." / "Stay close to your financial goals." / "Go beyond the numbers." Copy lives in `src/lib/assistant.ts`.
- AI mode hierarchy, in this order: orb, headline, description, Chat / Tasks switcher, input, three contextual prompts, small disclaimer. Home still says "Ask your AI".
- **Chat** answers questions. **Tasks** prepares structured reports with tables (`src/lib/tasks.ts`, `ReportView.tsx`). Tasks never place orders, move money or change anything, and refuse when asked to. Neither mode predicts.
- Prompts follow the user and the portfolio: loss leads when there is one, and nobody is asked about a drop that did not happen.

**Chat pattern (Jakob's law).** Inside the chat, follow what people know from ChatGPT, Gemini and WhatsApp: a message thread, the user's messages on the right, answers on the left as plain text, the composer fixed at the bottom, suggestions in an empty chat, follow-ups after an answer, Stop while answering, and New chat. Its position follows the sketch: centred under the data, taking the full stage on interaction.

### Interaction states

Implement and visually distinguish:
1. **Idle** — waiting for a question.
2. **Listening** — user is speaking or entering a question.
3. **Thinking** — analysing the portfolio data.
4. **Responding** — showing an answer with supporting figures.

If actual speech recognition is not implemented, provide a working text-input fallback. Do not display a microphone control that does nothing.

### Suggested questions

- “Explain my portfolio like I'm a beginner.”
- “Why did my portfolio drop this week?”
- “Which holding contributes most to my returns?”
- “What businesses do I own?”
- “Am I too dependent on one sector?”
- “How much have I actually earned?”
- “What is my biggest risk?”
- “What happens if I need this money next year?”

### AI response requirements

- Use the same mock dataset as the dashboard.
- Calculate figures from that data; do not hardcode contradictory answers.
- Show the period and figures used.
- Explain technical terms in plain language when appropriate.
- Separate confirmed data from possible explanations.
- If the mock data does not contain news or causal evidence, say that the exact reason cannot be established from the available data.
- Do not invent market news, earnings results, or company events.
- Do not predict stock prices or promise returns.
- Do not issue personalised buy/sell instructions.
- Communicate uncertainty and downside risk honestly.
- Keep answers concise, structured, and useful.
- Adapt tone and depth to the user's detail setting (Simple, Standard, Detailed) and stated goal, as described in section 2. The figures, period and conclusions must be identical in every setting; only the wording and ordering change.
- Offer "explain this simply" on any answer, and "show the calculation" on any answer.

Example response structure:

**Your portfolio fell by ₹2,100 this week.**

- Technology holdings contributed ₹1,400 of the decline.
- Banking holdings contributed ₹500.
- Other holdings contributed ₹200.

**What this tells us:** Technology had the largest impact on this week's portfolio movement.

**What we cannot confirm:** The mock portfolio data does not contain verified market news explaining the underlying cause.

These numbers are illustrative. Generate the actual values from the mock data.

---

## 7. Visual direction

Create a premium, restrained dark financial interface.

### Visual principles

- Deep charcoal background, not necessarily pure black.
- Subtle tonal separation between cards and page background.
- Restrained accent colour: violet or muted lime; use colour meaningfully.
- Strong typography hierarchy and excellent numeric legibility.
- Precise spacing and alignment.
- Minimal borders and restrained shadows.
- Charts should feel analytical and calm, not decorative.
- Use the Siri Orb as the AI's visual identity.
- Avoid generic crypto-dashboard styling, excessive gradients, glowing borders, and unnecessary glassmorphism.

The interface should feel trustworthy, composed, and understandable.

### Responsive behaviour

- Desktop-first dashboard, but responsive down to mobile.
- Keep essential portfolio information readable on narrow screens.
- Avoid horizontal overflow.
- Adapt tables into compact holding rows/cards on mobile.
- Keep AI interaction accessible on all screen sizes.

---

## 8. Mock data and implementation rules

Create one central, typed mock-data source for:
- Portfolio summary.
- Holdings.
- Historical performance series.
- Transactions.
- Dividends and fees.
- Sector allocation.
- Goals.
- Optional benchmark series.

Use realistic-looking but fictional values and clearly label the prototype as mock data.

### Data integrity

- Dashboard totals must reconcile with the underlying holdings and cash values used.
- AI responses must use the same data source.
- Chart values must correspond to the selected time range.
- Gains/losses must have clear definitions and periods.
- Do not mix daily change with all-time return.
- Do not imply that a sample allocation or goal is suitable for every user.

### Tech stack

| Layer | Technology |
|---|---|
| Framework | React + TypeScript + Vite |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| Charts | Mono Charts or Dither Charts for the performance chart (required by the mission). Recharts is also in the stack: use it only for chart types the chosen library does not cover. |
| Icons | Lucide |
| Animation | Motion |
| Typography | Geist / Inter |
| Data | Typed TypeScript mock-data module (see Mock data above). Not separate JSON files. |
| AI | Deterministic, data-grounded responses for this prototype. An LLM API is a possible later upgrade, not part of this build. |

Decisions on conflicts with the original stack list:
- **Charts:** the performance chart uses Mono Charts or Dither Charts, as the mission requires. Their docs were rate-limited when first fetched, so read them before building.
- **AI:** no real LLM call and no API key. Keep the answer logic behind a single function (`answerQuestion` in `src/lib/ai.ts`) so a model call could replace it later without touching the UI.
- **Data:** keep the existing typed TypeScript module.

Installed in `portfolio-dashboard/`: React, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide, Geist fonts, and the Radix primitives (tabs, tooltip, toggle group) that shadcn/ui wraps. UI primitives are written by hand in the shadcn style in `src/components/ui.tsx`; the shadcn CLI was not used. Not installed: Recharts (not needed yet) and Mono/Dither Charts (docs unreadable; `src/components/LineChart.tsx` is a provisional custom SVG chart behind one interface, to be replaced).

### Technical approach

1. Inspect the existing repository before changing files.
2. Reuse the existing framework, package manager, and conventions.
3. Keep components modular and data-driven.
4. Use TypeScript types for portfolio entities where the project supports TypeScript.
5. Avoid unnecessary dependencies.
6. Implement real interactions for tabs, time filters, expandable holdings, suggested questions, and AI states.
7. Do not add authentication, brokerage integrations, payment flows, or a real trading backend for this mission.
8. Do not spend time building a real generative AI backend. Use deterministic, data-grounded mock responses for the prototype.
9. Keep calculations in reusable functions so the mock dataset can be changed without rewriting the interface.

---

## 9. Suggested build sequence

Build in this order:

1. Inspect the project and identify its current structure.
2. Define the design tokens and typography.
3. Create the central mock portfolio dataset and calculation helpers.
4. Build the overview and holdings.
5. Add performance and allocation visualisations.
6. Add goals and transaction history.
7. Integrate the Siri Orb and AI interaction states.
8. Connect suggested questions to deterministic responses calculated from the dataset.
9. Add responsive behaviour and accessibility.
10. Test calculations, interactions, and visual consistency.

Do not overbuild. Prioritise a coherent end-to-end experience over a large number of unfinished features.

---

## 10. Definition of done

The prototype is complete when:

- A user can understand their current portfolio value and performance.
- A beginner can understand what they own without knowing financial jargon.
- A user can inspect holdings and allocation.
- A user can explore historical performance.
- A user can see contributions and distinguish realised from unrealised gains/losses.
- A user can ask at least four useful portfolio questions.
- AI answers are consistent with the mock dataset.
- AI uncertainty is communicated honestly.
- The Siri Orb has clear idle, listening, thinking, and responding states.
- Suggested questions and controls work.
- A first-time user with no knowledge of investing can understand the first screen without help.
- A family provider can see goal progress and what changed that matters, on the first screen, without scrolling.
- An experienced investor can reach a sortable holdings table and advanced metrics in two interactions or fewer.
- The "what is this money for?" and "how much detail?" settings work, persist between visits, and change presentation only, never the numbers.
- The interface is responsive and visually coherent.
- All financial values are clearly identified as fictional mock data.

## 11. Art direction reference

Visual references live in `artdirection.md` (beside this file). It points to the extracted design systems in `kubera-design/` (primary) and `dribbble-design/` (secondary, layout ideas only).

Read `artdirection.md` before defining design tokens or writing any CSS or JSX. It is supporting guidance, not the main brief: if it conflicts with this file, follow this file.

---

## Final design principle

**Understand first. Explore deeper when curious.**

The goal is not to make every user an active trader. It is to help someone who previously found investing intimidating understand what they own, what happened to their money, what risks exist, and where to look next—while preserving detailed analysis for people who want it.
