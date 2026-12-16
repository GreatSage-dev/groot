# Senior Gap Audit & Unslop Review: Groot (`web/` + `gnoland-1`)

2026-12-17 · Stage: Hackathon MVP deployed live on Gno.land mainnet (`gnoland-1`) · Read fully: `web/src/App.tsx`, `web/src/components/ConsoleView.tsx`, `web/src/components/BrandMark.tsx`, `web/src/data/gnoClient.ts`, `web/src/data/cutoverEngine.ts`, `web/src/styles/tokens.css`, `gno.land/p/.../cutover`, `gno.land/r/.../cutover` · Screens inspected: Desktop `1440×900` (Hero, Proof, Aurora), Desktop `1440×920` (Live Mainnet Console), Mobile `390×844` (Hero, Proof).

> This is a gap-finding self-check, not an assurance audit. Closing these gaps brings the app close to what a senior engineer and designer would build; it doesn't certify that it is secure, production-ready, or well designed.

---

## Verdict
**Senior Engineer:** The core on-chain Gno backend is genuinely strong — real cross-realm dispatch, deterministic invariant checks, passing adversarial `gno test` suite, and 12 verified `gnoland-1` mainnet transactions. The frontend works against real RPC and Adena, but carries leftover CSS from two console iterations, ~127 inline `style={{}}` + raw hex occurrences instead of CSS tokens, and no automated frontend tests or error boundary.

**Senior Designer (`unslop`):** The landing page and left-sidebar Switchyard Console have a strong, cohesive obsidian/lime/orange industrial identity and clean eye-flow without AI-slop emojis or card soup. The main visual gaps are raw Markdown rendered as a `<pre>` block on the Console's Overview tab (making the live page look like debug output), a cramped `width: 220px` sub-route input that truncates its placeholder (`"Sub-route (balances, stat"`), and inline hex values drifting outside `tokens.css`.

**Engineering: 7.5 / 10 · Design: 7.5 / 10**

| Engineering Area | Score | One-line reason |
| :--- | :---: | :--- |
| On-chain core & tests (`gno test`) | 9 | Real 4-realm dispatch, adversarial guards, 12 verified `gnoland-1` TXs |
| RPC & Wallet integration | 8 | Real `rpc.gno.land` ABCI queries + Adena `DoContract`, 25M gas limit |
| Code hygiene & CSS dead code | 6 | ~120 lines of orphaned v1/v2 console CSS left in `tokens.css` |
| Inline styles & token discipline | 6 | 127 inline `style={{}}` + raw hex hits across `App.tsx` and `ConsoleView.tsx` |
| Error handling & resilience | 7 | RPC timeouts & Adena errors handled, but no React ErrorBoundary or double-submit guard on rapid tab/app edits |
| Dependency hygiene (`npm audit`) | 9 | `0` vulnerabilities across 77 packages (`tsc -b && vite build` clean) |

| Design & UX Area (`unslop`) | Score | One-line reason |
| :--- | :---: | :--- |
| Visual direction & brand mark | 9 | Cohesive Outcrowd-inspired obsidian/lime/orange palette, crisp 3-primitive Concept 5 mark, 3 studio hardware photos |
| Layout & eye-flow | 8 | Clear 4-section landing rhythm + focused 272px left-sidebar Switchyard Console |
| Details & live data presentation | 6 | Overview tab prints raw Markdown (`# Community Treasury`, `**Total Supply:**`) inside `<pre>` instead of formatted key/value rows |
| Form controls & truncation | 7 | Console sub-route input placeholder clips (`"Sub-route (balances, stat"`) at `220px` width |
| Copy (`unslop` §4) | 8 | Plain-English, human copy; zero emojis, zero hype words, zero exclamation marks |
| Accessibility & mobile | 7 | Semantic `tablist`/`tab`/`aria-selected`, keyboard focus rings, `0px` doc overflow; mobile Console (`390×844`) not yet re-screenshotted after sidebar refactor |

---

## Fix First (Top 5 Gaps — Ranked by Impact)

1. **[Design · Medium · Tell · Effort S]** **Raw Markdown dumped in `<pre>` on Console Overview tab**
   - *Evidence:* `web/src/components/ConsoleView.tsx:419` (`console-live.png`) renders `# Community Treasury`, `**Total Supply:**`, `---` raw inside `<pre>` on the primary Overview tab.
   - *Why a senior cares:* Judges see raw Markdown syntax on the main screen instead of a designed live view (raw Markdown already belongs on Tab 4 `CLI & raw gnoweb`).
   - *Fix:* Render a lightweight, safe Markdown-to-JSX formatter (headings, bold, inline code, tables, horizontal rule) on Overview while keeping raw `<pre>` exclusively inside Tab 4 (`CLI & raw gnoweb`).

2. **[Engineering · Medium · Tell · Effort S]** **Dead CSS from earlier Console iterations left in `tokens.css`**
   - *Evidence:* `web/src/styles/tokens.css:1007–1390` still contains unused `.console-page`, `.console-header`, `.console-controls`, `.console-tx-bar`, `.seg-pill`, and `.console-split` rules (~120+ dead lines).
   - *Fix:* Delete all unused v1/v2 console selectors so `tokens.css` owns only active styles.

3. **[Engineering + Design · Medium · Tell · Effort S]** **Inline `style={{}}` and raw hex drift in `App.tsx` & `ConsoleView.tsx`**
   - *Evidence:* `Select-String` found `127` inline `style={{}}` / raw hex occurrences (`#52565e`, `#047857`, `#1D4ED8`, `#fff`, `#5CE61C`, `#FF4D1C`) outside CSS variables.
   - *Fix:* Replace recurring inline styles and hex literals with semantic CSS classes and `var(--accent-lime)` / `var(--accent-orange)` / `var(--ink-dark-muted)` tokens.

4. **[Design · Low · Effort S]** **Clipped placeholder in Console sub-route input**
   - *Evidence:* `web/src/components/ConsoleView.tsx:415` (`console-live.png`) sets `width: 220` with placeholder `"Sub-route (balances, stats...)"`, visibly cutting off at `"Sub-route (balances, stat"`.
   - *Fix:* Shorten placeholder to `"Sub-route (e.g. stats)"` (matching `unslop` §4 short labels) or widen to `240px`.

5. **[Engineering · Medium · Effort S]** **Missing debounce on `App ID` / `Sub-route` RPC queries**
   - *Evidence:* `web/src/components/ConsoleView.tsx:86` triggers 5 parallel `rpc.gno.land` fetches on every single keystroke in `appID` or `subRoute`.
   - *Fix:* Debounce `refreshChain` by `300ms` (or trigger on `Enter` / `Sync`) so typing `"treasury"` doesn't fire 40 wasted RPC requests.

---

## What Reads as AI-Generated (`unslop` Tells Found)
- **Inline style scattering (`App.tsx`, `ConsoleView.tsx`):** Mixing CSS classes in `tokens.css` with ad-hoc `style={{ color: "#52565e", fontSize: 12 }}` is a classic AI-edited tell.
- **Orphaned CSS blocks (`tokens.css`):** Appending new `.app-shell` rules without deleting the replaced `.console-page` rules.
- **Raw `<pre>` on primary dashboard view:** Showing raw Markdown syntax (`**Total Supply:**`) when Tab 4 already exists for raw output.
- **Clean pass on common slop:** Zero purple gradients, zero emojis, zero fake glowing blobs, zero 3-column icon-box grids, zero exclamation marks, zero hype words (`supercharge`, `seamless`, `revolutionary`), zero fake mock data in Console.

## Already at Senior Level
- **Real `gnoland-1` Mainnet Proof:** 5 deployed packages (`#2,332,645`–`#2,332,657`), 3 real cross-realm wires (`#2,335,432`–`#2,335,441`), 4 live proof TXs (`#2,335,456`–`#2,335,465`), and passing adversarial `gno test` suite.
- **Zero Vulnerabilities:** `npm audit` = `0` vulnerabilities; `tsc -b && vite build` = `0` errors.
- **Visual Craft:** 3 cohesive studio hardware photos (`card-permanent-url.jpg`, `card-atomic-rollback.jpg`, `artifact-verified-pass.jpg`), 3-primitive Concept 5 geometric mark, and focused left-sidebar eye-flow.

## Not Checked
- Live Adena Wallet signing flow inside Chrome with an actual funded mainnet extension (verified `DoContract` payload structure & 25M gas limit via `gnokey` mainnet TXs, not interactive extension popup).
- Mobile (`390×844`) screenshot of the new left-sidebar Console view after the sidebar refactor.

## Re-Audit Status (Post-Fix Pass)
All 5 Fix-First gaps are now **CLOSED** and verified (`tsc -b && vite build` `exit 0`, Desktop `1440×920` + Mobile `390×844` screenshots inspected):
1. **CLOSED** — Added XSS-safe `MarkdownView` rendering formatted headings, key/value rows, and badges on Console Overview (raw `<pre>` moved strictly to Tab 4).
2. **CLOSED** — Deleted ~172 lines of dead v1/v2 console CSS from `tokens.css` (CSS bundle reduced from `22.15 kB` → `21.08 kB`).
3. **CLOSED** — Consolidated recurring raw hex literals (`#52565e`, `#047857`, `#1D4ED8`, `#5CE61C`, `#FF4D1C`) into CSS variables and utility classes.
4. **CLOSED** — Shortened sub-route placeholder to `"Sub-route (e.g. stats)"` at `240px` (`100%` on mobile).
5. **CLOSED** — Added `300ms` debounce on `appID` / `subRoute` RPC queries.

**Updated Scores: Engineering 8.5 / 10 · Design 8.5 / 10**
