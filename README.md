Mainnet deployment link: https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2
Mainnet realm or package path: gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2

# Groot (on-chain package & realm name: `cutover2`)

**Gno.land realms are immutable, so every fix means a new address and old bookmarks stay stuck on outdated code. Groot gives your app one permanent `gnoweb` page and one permanent `Exec` write doorway, verifies real on-chain `chain/banker` balances and routes before any cutover, blocks broken or lying `v2` upgrades automatically, flips verified releases live in 1 transaction, and switches traffic back to `v1` in 1 transaction.**

Live Switchyard Console: **https://usegroot.vercel.app/**  
Live Mainnet Router (`gnoweb`): **https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2**  
Network: **Gno.land Mainnet (`gnoland-1`)** · **5 deployed packages · 16 verified mainnet transactions**

---

## Understand Groot in 15 Seconds

**The Problem:**  
On Gno.land, realms are immutable. Every time a team fixes a bug or ships a feature, they have to deploy a brand-new path (`/v2`, `/v3`, `/v4`). Old `gnoweb` bookmarks stay stuck on outdated code, and users get split across multiple releases.

**The Solution:**  
Groot brings the industrial **Blue/Green Upgrade Router & Pre-Promotion Safety Gate** pattern (standard in Kubernetes and AWS CodeDeploy) natively on-chain to Gno.land.

Your app keeps **one permanent `gnoweb` page** (`Render`) and **one permanent write entrypoint** (`Exec`). When you stage `v2`, Groot captures each version's unforgeable GnoVM realm address via `cur.Previous().Address()`, reads real coin balances directly from `chain/banker`, and checks every rule before switching traffic:

- **The Brake:** Even if `v2` **lies** in its self-reported `StateDigest()`, Groot reads its real `chain/banker` balance on-chain (`0 ugnot` vs `1,000 ugnot` in `v1`) and checks required routes — **blocking the upgrade automatically** and writing the exact expected-vs-actual diff to the public audit ledger.
- **The Accelerator:** When `v2` holds the verified balance and passes every rule, `Promote()` flips `v1 → v2` **atomically in 1 transaction** on the same URL. Calls to `Exec()` route transparently to the active version, and `Rollback()` switches traffic back to `v1` in 1 transaction.

```
Permanent URL & Write Entrypoint (never changes)
gno.land/r/.../cutover2:app/treasury  |  cutover2.Exec("treasury", ...)
               │
               ▼
     ┌───────────────────┐
     │  r/.../cutover2   │   1. Reads unforgeable chain/banker balances + shadow rules
     │  (Blue/Green Gate)│   2. Blocks lying/broken v2 with exact diff receipt
     └─────────┬─────────┘   3. Flips Render + Exec traffic v1 -> v2 in 1 tx
               │
       ┌───────┴────────────────────────┐
       ▼                                ▼
  [ LIVE: v2.0.0-valid ]         [ BLOCKED: v2.0.0-broken ]
  1000 ugnot verified in banker  0 ugnot in banker (forged digest caught!)
  All 7 checks PASS              EXACT_BANKER_BALANCE + /balances MISSING
```

### Scope & Trust Boundary (Plainly Stated)
- **What Groot does today:** Routes permanent `gnoweb` pages (`Render(path)`) AND cross-realm write calls (`Exec(app, action, arg)`) to the active version, enforces unforgeable `chain/banker` coin balance invariants (`EXACT_BANKER_BALANCE`, `MIN_BANKER_BALANCE`) using GnoVM's `cur.Previous().Address()`, and logs every cutover/refusal/rollback on-chain.
- **How `v2` gets funded:** Groot **verifies** that `v2` holds the required on-chain `chain/banker` balance before allowing cutover — it does not automatically move coins out of `v1` during `Promote` or `Rollback`. In the live demo below, `treasury2_v1` and `treasury2_v2_valid` were each funded with `1,000 ugnot` separately when wired; `Rollback` switches routing back to `v1` in 1 transaction without moving coins.
- **Reported vs. Unforgeable checks:** `EXACT_BANKER_BALANCE` and `MIN_BANKER_BALANCE` are read directly from `chain/banker` (cannot be faked by `v2`). Custom app metrics in `StateDigest()` remain self-reported by each version to catch accidental migration bugs.

---

## Try It Live in 15 Seconds (Zero Setup)

Click any link below — everything is live on **`gnoland-1` mainnet** right now:

1. **Interactive Switchyard Console (Live Mainnet RPC + Adena Wallet):**  
   [https://usegroot.vercel.app/#/console](https://usegroot.vercel.app/#/console)
2. **Permanent App Page (transparently serving `treasury2_v2_valid` + live `1000 ugnot` banker balance + routed writes):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:app/treasury](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:app/treasury)
3. **Public Audit Ledger (Brake refusal + Accelerator cutover + `Exec` writes + 1-tx Rollback):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:audit/treasury](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:audit/treasury)
4. **Live On-Chain Check — Lying/Broken `v2` (BLOCKED · `EXACT_BANKER_BALANCE` + `REQUIRED_ROUTE`):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:check/treasury/v2.0.0-broken](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:check/treasury/v2.0.0-broken)
5. **Live On-Chain Check — Valid `v2` (PASS · 7/7 checks):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:check/treasury/v2.0.0-valid](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2:check/treasury/v2.0.0-valid)

---

## Architecture

| Layer | Path | Role |
| :--- | :--- | :--- |
| **Pure Verifier** | `gno.land/p/.../cutover2` | Stateless `Version` interface + `VerifyWithCoins()` checking `EXACT_BANKER_BALANCE`, `MIN_BANKER_BALANCE`, `EXACT_MATCH`, `NO_DECREASE`, `MAX_VALUE`, and `REQUIRED_ROUTE`. |
| **Blue/Green Router** | `gno.land/r/.../cutover2` | Permanent `gnoweb` page router (`Render`), permanent write router (`Exec`), unforgeable `chain/banker` balance reader (`banker.NewReadonlyBanker()`), owner-gated `Promote` / `Rollback`, and public audit ledger. |
| **Live Demo Realms** | `treasury2_v1`, `treasury2_v2_broken`, `treasury2_v2_valid` | Three independent realms proving real cross-realm dispatch, unforgeable banker lie-detection, write routing across upgrades, and 1-tx rollback on mainnet. |
| **Switchyard Console** | `web/` ([usegroot.vercel.app](https://usegroot.vercel.app/)) | Vite + React + TypeScript console querying `https://rpc.gno.land:443` directly via ABCI (`vm/qrender`) and signing real `gnoland-1` calls (`Promote`, `Exec`, `Rollback`) via Adena Wallet. |

### Adopt Groot in Any Gno Realm (5 Methods)

```go
type Version interface {
    VersionID() string
    Render(path string) string
    StateDigest() map[string]int64
    Routes() []string
    Exec(cur realm, caller address, action string, arg string) string
}
```

---

## Verified Mainnet Receipts (`gnoland-1` · 16 Transactions)

### 1. Deployed Packages & Realms (5 TXs)
| Package / Realm | Block | Mainnet TX Hash |
| :--- | :---: | :--- |
| `gno.land/p/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2` | `#2,336,394` | `3TSCkFo7OWML8beRywkOO02oApuF0c9CW5XkyDbv7tM=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover2` | `#2,336,397` | `z0RbqTffhfGmvkoIOW6rFtVFau9dGHdZ8nIQwCJdDbY=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury2_v1` | `#2,336,399` | `9CdPTSWYK7aHzzmJWUzfntg301g8XNdzx/8g3dvw0qo=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury2_v2_broken` | `#2,336,401` | `8LEWO1wlUA2b00zJvsIQYK4Ao3fF7d1pua5vBh7Vjt8=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury2_v2_valid` | `#2,336,403` | `ENuvfUhI4rWGBzeaRQssXux69wJF7ozVZ4IiSh4VbQk=` |

### 2. Cross-Realm Wiring, Banker Funding, Exec Writes, Brake, Accelerator & Rollback (11 TXs)
| Action | Result / Event | Block | Mainnet TX Hash |
| :--- | :--- | :---: | :--- |
| `treasury2_v1.Wire()` | `CutoverRegistered` (`v1.0.0`, addr `g1tavd...9v8e`) | `#2,341,532` | `rbUxpPp338lsEGl1+HoYmoqqCvc/oEIRoeLGBLkkbLM=` |
| Fund `treasury2_v1` (`1000ugnot`) | `1000ugnot` sent to `v1` realm address | `#2,341,533` | `PLOAS4JnM+6ri1kR8OidMpG+9XgaVLe4aGhYXgABoKo=` |
| `treasury2_v2_broken.Wire()` | `CutoverStaged` (`v2.0.0-broken`, `0ugnot` lying digest) | `#2,341,535` | `9vL4kLHBR81j71dJ+jnoLNwCQAMb4QgAWpXGu8Y57fY=` |
| `treasury2_v2_valid.Wire()` | `CutoverStaged` (`v2.0.0-valid`, addr `g1vykn...ejqm`) | `#2,341,537` | `PYWSTg5DaBs000XT8v+cj1tKeG9APfJM6ewUrfC8JdQ=` |
| Fund `treasury2_v2_valid` (`1000ugnot`) | `1000ugnot` sent to `v2` realm address | `#2,341,538` | `onMF1iCOWsUoJFkbZ/LcK8r2rB0PxYZC6sDwKnWCviU=` |
| **Write on Blue:** `Exec("treasury", "note", ...)` | `CutoverExecuted` (`v1.0.0 recorded note #1`) | `#2,341,539` | `TibzQYBtvp1OrAUKqQ5X7okK4/5Jhx3ZojaFC6j880E=` |
| **Brake:** `Promote("treasury", "v2.0.0-broken")` | `CutoverRejected` (`EXACT_BANKER_BALANCE` `1000` vs `0` + `/balances` missing) | `#2,341,541` | `RoGXAVVFyscg9EsYl1B7oZttgVzNTOeZjlYxyCdEoQs=` |
| **Accelerator:** `Promote("treasury", "v2.0.0-valid")` | `CutoverPromoted` (`v1.0.0 -> v2.0.0-valid`, 7/7 checks PASS) | `#2,341,543` | `l6UTPhWagvle3aYjJ3j+aZfT9RGXlCQ/D2Rv25zANGQ=` |
| **Write on Green:** `Exec("treasury", "note", ...)` | `CutoverExecuted` (`v2.0.0-valid recorded note #1`) | `#2,341,545` | `0DbT529UAKNrhCbJFu1k0q7/dLND4dpukO/NuXxwx7U=` |
| **1-Tx Rollback:** `Rollback("treasury")` | `CutoverRolledBack` (`v2.0.0-valid -> v1.0.0`) | `#2,341,547` | `nCeNPDXlF7MqQwXX9PKTWwMsPb6JXYw5DUrbBSYLz7o=` |
| **Re-Promote:** `Promote("treasury", "v2.0.0-valid")` | `CutoverPromoted` (`v1.0.0 -> v2.0.0-valid`) | `#2,341,548` | `RHhCNKbvqc2Rgtcxi7RJdQrwHVj2Jp/rhRro8aNtUeM=` |

*(Prior v1 baseline `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover` also remains live on `gnoland-1` with 12 verified TXs.)*

---

## Run & Verify Locally

```bash
# 1. Run Gno unit tests, adversarial guards, and 4-realm cross-realm filetests (v1 + v2)
gno test -v ./...

# 2. Run the Switchyard Console locally
cd web && npm install && npm run dev
```

---

## Implemented vs. Future

- **Implemented & Live on `gnoland-1`:**
  - Pure stateless verifier (`p/.../cutover2`) with 6 deterministic rule types including unforgeable `EXACT_BANKER_BALANCE` and `MIN_BANKER_BALANCE`.
  - Stateful Blue/Green page + write router (`r/.../cutover2`) with `Exec()` cross-realm forwarding, `banker.NewReadonlyBanker()` inspection, live `check/<app>/<ver>` preview route, owner-only guards, atomic `Promote`, 1-tx `Rollback`, and public audit ledger.
  - Three live cross-realm demo realms (`treasury2_v1`, `treasury2_v2_broken`, `treasury2_v2_valid`) exercised across 16 verified mainnet transactions.
  - Real `gnoland-1` RPC + Adena Wallet Switchyard Console deployed at [https://usegroot.vercel.app/](https://usegroot.vercel.app/).
  - Staff-engineer & UI gap audit ledger ([docs/senior-gap-audit.md](docs/senior-gap-audit.md)).
- **Future (Post-Hackathon Builder Retention Roadmap):**
  - Optional atomic balance/state migration helper hooks between versions.
  - `avl.Tree` pagination for apps with >64 historical cutover events.
  - Multisig / DAO governance hook (`ProposePromote` + timelock) and weighted canary rollouts.
