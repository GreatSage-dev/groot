# Cutover — Project Guardrails (Gnome Tavern Hackathon | Gno.land)

## Step Zero Compliance (Immutable)
- **Target Network:** Gno.land Mainnet (`gnoland-1`, RPC `https://rpc.gno.land/`, `gnoweb: https://gno.land`).
- **Hard Cutoff:** `2026-12-18 01:00 UTC`.
- **Naming Rule:** Project name is **Cutover** (NO `"Gno"` prefix).
- **Mandatory Submission Lines (top of DoraHacks Details):**
  - `Mainnet deployment link: https://gno.land/r/<addr>/cutover`
  - `Mainnet realm or package path: gno.land/r/<addr>/cutover`
- **Verification Mandate:** Every package and realm MUST compile cleanly and pass `gno test ./...` with `exit code === 0` (Zero-Mock Mandate).

## Architecture Invariants
1. **Pure Package (`p/cutover`):** Stateless, zero-dependency, reusable by any Gno realm:
   - `Version` interface: `VersionID() string`, `Render(path string) string`, `StateDigest() map[string]int64`, `Routes() []string`.
   - `Invariant` / `CheckResult` deterministic verifier: checks required routes exist, non-empty render, conservation/monotonicity invariants on `StateDigest()`, and produces an exact human-readable diff report.
2. **Router Realm (`r/cutover`):** Stateful Blue/Green registry & router:
   - Permanent `gnoweb` URL: `Render(path)` delegates transparently to the active version while exposing `/_cutover` control & audit views.
   - **Brake (50%):** `Promote(app, versionID)` runs deterministic shadow-invariant checks against the active Blue version (`v1`). If ANY invariant fails, promotion is **rejected** and logged in the public refusal ledger with exact diff receipts.
   - **Accelerator (50%):** When all invariants pass, `Promote` flips `active` pointer `v1 -> v2` **atomically in 1 transaction** with zero broken links.
   - **Instant Rollback:** `Rollback(app)` restores the previous verified version in 1 transaction.
3. **Live Demo Realms (`r/demo_v1`, `r/demo_v2_valid`, `r/demo_v2_broken`):**
   - Real, stateful treasury/counter realms implementing `p/cutover.Version` so judges can test both the **Brake** (broken `v2` leaking supply / dropping a route) and the **Accelerator** (valid `v2` atomic cutover + rollback) live on `gnoland-1`.
