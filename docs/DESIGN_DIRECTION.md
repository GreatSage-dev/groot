# Groot — Design Direction (`UI_CRAFT_WORKFLOW` Phase 1)

- **Product:** Blue/green canary router and shadow-invariant gate for immutable Gno.land realms.
- **Character:** Industrial, exact, unhurried.
- **World / Physical Metaphor:** Railroad switchyard interlocking lever frame — crisp architectural signal sheets, machined rail tracks, crimson stop bar, emerald clear semaphore.
- **Opening Format:** Direct-to-workspace Switchyard Console (skip 100vh marketing hero). Opens straight into the live `gnoland-1` permanent route switchboard, invariant verification table, and immutable audit ledger.
- **Moments (Rich Craft):** (1) Interactive Blue/Green interlocking rail diagram switching `/app/treasury` live; (2) Deterministic `tabular-nums` shadow-invariant diff receipt wired to live `rpc.gno.land` ABCI `vm/qrender` + Adena Wallet signing.
- **Signature Detail:** Single machined track-signal dot + `1px` hairline rail connector indicating which deployed realm (`v1.0.0` Blue vs `v2.0.0-valid` Green) owns the permanent route.
- **Palette (Architectural Stone Light — 94% Neutral Chrome):**
  - Canvas `#F5F5F3` · Surface `#FFFFFF` · Subtle `#ECECE8` · Border `rgba(20, 21, 23, 0.10)`
  - Ink Primary `#141517` · Secondary `#52565E` · Muted `#717680`
  - Semantic Signals (<5% area): Cobalt `#1D4ED8` (Blue track / Primary CTA), Emerald `#047857` (Green verified / PASS), Crimson `#B91C1C` (Brake / BLOCKED).
- **Typography (2 Families Max):** `Space Grotesk` (UI, weights 400/500/600, sentence case) + `JetBrains Mono` (realm paths, block heights, state digests, `tabular-nums`). Max 3 body sizes (`13px`, `15px`, `20px`); `>= 13px` everywhere above the fold.
- **Motion (`emil-design-eng` + `animate`):** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `160ms` track switch transition, `scale(0.97)` on `:active`, `@media (hover: hover)` gated hover states, instant snap under `prefers-reduced-motion: reduce`.
- **Anti-Slop Locks:** Zero eyebrow kickers, zero decorative chips/pills, zero emojis, zero em-dashes, zero 3-column icon-box grids, 1 filled primary button per view, segmented control for Green candidate selection.
