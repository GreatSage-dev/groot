# Cutover — Execution Plan & Cut Order

## Phase 0: Existential Risk Spike (Minutes 0–30) — MUST PASS FIRST
- Prove `gno test` passes for:
  1. `p/cutover` defining the `Version` interface & deterministic `Verify(blue, green, rules)` shadow-invariant engine.
  2. `r/cutover` storing registered `Version` implementations in a realm registry, routing `Render(path)` dynamically, blocking a broken `v2`, atomically promoting a valid `v2`, and rolling back in 1 tx.
- **Kill Switch:** If Gno v1.9.0 forbids storing cross-realm `Version` interface values inside `r/cutover` across packages, immediately pivot to `Adapter` / `Snapshot` registration pattern in Hour 1.

## Phase 1: Core Engine (`p/cutover` + `r/cutover`)
- Full invariant suite: `ExactMatch` (e.g., total treasury supply conservation), `MinValue` (monotonicity / no state loss), `RequiredRoutes` (zero broken `gnoweb` paths), `NonEmptyRender` (no blank/panic pages).
- Public audit log of every `Register`, `Rejected` (with exact invariant diff), `Promoted`, and `RolledBack` event + on-chain Gno events (`chain.Emit`).
- Clean `gnoweb` `Render(path)` UI:
  - Root `/` -> Live Blue/Green status dashboard + 1-click txlink buttons (`Promote Broken v2`, `Promote Valid v2`, `Rollback`).
  - `/app/<name>` -> Transparently renders the currently active version's `Render()`!
  - `/app/<name>/audit` -> Full immutable upgrade & refusal ledger.

## Phase 2: Live Mainnet Demo Realms + Tests
- `r/demo_v1`: Initial Treasury v1 (`supply=10000`, routes `["", "balances", "about"]`).
- `r/demo_v2_broken`: Buggy v2 (`supply=9500` leak + dropped `"balances"` route) -> proves **Brake**.
- `r/demo_v2_valid`: Upgraded v2 (`supply=10000` preserved, adds `"stats"` route) -> proves **Accelerator**.
- Comprehensive `gno test -v ./...` covering happy paths, adversarial attacks (non-owner promote/rollback, duplicate version, broken invariant, XSS-escaped render inputs).

## Phase 3: Endgame Survival (Final 20%)
- Deploy `p/cutover`, `r/cutover`, `r/demo_v1`, `r/demo_v2_broken`, `r/demo_v2_valid` to `gnoland-1` (and Onyx first if waiting on GNOT).
- Execute live mainnet transactions: register `v1`, fail-promote `v2_broken` (recorded on-chain!), promote `v2_valid`, rollback, re-promote.
- Write `AUDIT.md` (Second-Pass Staff-Engineer Security/State/Compliance Audit) + crisp low-token `README.md`.
- Record 2-min demo video + run `submit-audit.mjs` before DoraHacks submission.

## Explicit Cut Order If Behind
1. **Cut First:** Fancy SVG timeline charts (keep crisp Markdown status badges + tables).
2. **Cut Second:** Multi-app wizard UI (focus on 1 rock-solid seeded app `treasury` + clean `RegisterApp` API).
3. **Never Cut:** `p/cutover` invariant verifier, `r/cutover` atomic flip + rollback, `v2_broken` refusal receipt, `gno test` exit 0, live `gnoland-1` mainnet deployment.
