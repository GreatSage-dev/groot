Mainnet deployment link: https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover
Mainnet realm or package path: gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover

# Groot

**Immutable Gno.land realms break URLs on every upgrade — Groot gives any realm one permanent `gnoweb` address, automatically blocks broken `v2` releases on-chain, flips verified upgrades live in 1 transaction, and rolls back in 1 click.**

Live Switchyard Console: **https://usegroot.vercel.app/**  
Live Mainnet Router (`gnoweb`): **https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover**  
Network: **Gno.land Mainnet (`gnoland-1`)** · **5 deployed packages · 12 verified mainnet transactions**

---

## Understand Groot in 15 Seconds

**The Problem:**  
On Gno.land, realms are immutable. Every time a team fixes a bug or ships a new feature, they have to deploy a brand-new path (`/v2`, `/v3`, `/v4`). Every `gnoweb` bookmark breaks, integrations point at stale code, and users get split across old versions.

**The Solution:**  
Groot brings the industrial **Blue/Green Canary Rollout & Shadow Invariant Gate** pattern (standard in Kubernetes and AWS CodeDeploy) natively on-chain to Gno.land.

Your app keeps **one permanent `gnoweb` URL forever**. When you stage a new version (`v2`), Groot checks its live state and routes against your running version (`v1`) on-chain before switching traffic:

- **The Brake (50%):** If `v2` leaks supply, drops a route, or breaks a cap, `Promote()` **blocks the upgrade automatically** and writes the exact expected-vs-actual diff to the public on-chain audit ledger.
- **The Accelerator (50%):** When every rule passes, `Promote()` flips `v1 → v2` **atomically in 1 transaction** with zero broken links — and `Rollback()` restores `v1` in 1 transaction if you ever need to undo it.

```
Permanent URL (never changes)
gno.land/r/.../cutover:app/treasury
               │
               ▼
     ┌───────────────────┐
     │  r/.../cutover    │   1. Shadow-checks candidate via p/.../cutover
     │  (Blue/Green Gate)│   2. Rejects broken v2 with exact diff receipt
     └─────────┬─────────┘   3. Flips pointer v1 -> v2 atomically in 1 tx
               │
       ┌───────┴────────────────────────┐
       ▼                                ▼
  [ LIVE: v2.0.0-valid ]         [ BLOCKED: v2.0.0-broken ]
  All 5 invariants PASS          4 violations caught on-chain
  (Rollback ready -> v1.0.0)     (Supply leak, balance drop, dead route)
```

---

## Try It Live in 15 Seconds (Zero Setup)

Click any link below — everything is live on **`gnoland-1` mainnet** right now:

1. **Interactive Switchyard Console (Live Mainnet RPC + Adena Wallet):**  
   [https://usegroot.vercel.app/#/console](https://usegroot.vercel.app/#/console)
2. **Permanent App URL (transparently serving `treasury_v2_valid`):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:app/treasury](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:app/treasury)
3. **Public Audit Ledger (Brake refusal + Accelerator cutover + 1-tx Rollback):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:audit/treasury](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:audit/treasury)
4. **Live On-Chain Shadow Check — Broken `v2` (FAIL · 4 violations):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:check/treasury/v2.0.0-broken](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:check/treasury/v2.0.0-broken)
5. **Live On-Chain Shadow Check — Valid `v2` (PASS · 5/5 rules):**  
   [https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:check/treasury/v2.0.0-valid](https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover:check/treasury/v2.0.0-valid)

---

## Architecture

Groot is intentionally small, pure Gno, and zero-dependency so any realm can adopt it without lock-in:

| Layer | Path | Role |
| :--- | :--- | :--- |
| **Pure Verifier** | `gno.land/p/.../cutover` | Stateless `Version` interface + deterministic `Verify(blue, green, rules)` engine (`EXACT_MATCH`, `NO_DECREASE`, `MAX_VALUE`, `REQUIRED_ROUTE`). |
| **Blue/Green Router** | `gno.land/r/.../cutover` | Permanent `gnoweb` URL router, owner-gated `Register` / `Stage` / `Promote` / `Rollback`, event emission, and public refusal + promotion ledger. |
| **Live Demo Realms** | `treasury_v1`, `treasury_v2_broken`, `treasury_v2_valid` | Three independent realms implementing `cutover.Version` to prove real cross-realm dispatch, invariant blocking, atomic upgrade, and 1-tx rollback on mainnet. |
| **Switchyard Console** | `web/` ([usegroot.vercel.app](https://usegroot.vercel.app/)) | Vite + React + TypeScript console querying `https://rpc.gno.land:443` directly via ABCI (`vm/qrender`) and signing real `gnoland-1` calls via Adena Wallet (`DoContract`). |

### Adopt Groot in Any Gno Realm (4 Methods)

Any Gno realm can plug into Groot by implementing the `cutover.Version` interface and calling `Register` / `Stage`:

```go
type Version interface {
    VersionID() string
    Render(path string) string
    StateDigest() map[string]int64
    Routes() []string
}
```

Once registered, you define your safety rules once (`EXACT_MATCH` on `total_supply`, `NO_DECREASE` on `reserve_balance`, `REQUIRED_ROUTE` on `stats`, etc.) and every future upgrade is verified on-chain before it can ever touch live users.

---

## Verified Mainnet Receipts (`gnoland-1`)

All 5 packages are deployed, GPAS-approved, wired across realms, and exercised live on `gnoland-1`:

### 1. Deployed Packages & Realms
| Package / Realm | Block | Mainnet TX Hash |
| :--- | :---: | :--- |
| `gno.land/p/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover` | `#2,332,645` | `1oOhzgzz0TGZu2dhd3BlCI+duAPNgLaOOdsekj5neEY=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover` | `#2,332,648` | `/2TPd3B3xPB+Zj5FEku6LA1qd2JHgAcfUEFdteojSU0=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury_v1` | `#2,332,651` | `aCksKDX+KW9/9blharBkqVS1ln7Dr9PrpUkip8453jw=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury_v2_broken` | `#2,332,654` | `wqD4pALnpoDRC36bGyERnqi8aIpgw9KHlPp5gy+rK+s=` |
| `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury_v2_valid` | `#2,332,657` | `ZrJMIduKA3caE3WoHJn6Ba4+DdQcGKJ0V67SQ1wzi5w=` |

### 2. Cross-Realm Wiring & Live Brake / Accelerator / Rollback Proof
| Action | Result / Event | Block | Mainnet TX Hash |
| :--- | :--- | :---: | :--- |
| `treasury_v1.Wire()` | `CutoverRegistered` (`v1.0.0` live) | `#2,335,432` | `R+aBjCd0Oshw4be7JtD7NTt5RhABROUIw2pwol1dzY8=` |
| `treasury_v2_broken.Wire()` | `CutoverStaged` (`v2.0.0-broken`) | `#2,335,436` | `en144cnJ7YM6NFn59afhWNqjJRRoEWQ/IV9A0Zyl4Yg=` |
| `treasury_v2_valid.Wire()` | `CutoverStaged` (`v2.0.0-valid`) | `#2,335,441` | `zmlissYWioQxH2RUFlAmqIStSYXdxbEstHQq/mtPEEg=` |
| **Brake:** `Promote("treasury", "v2.0.0-broken")` | `CutoverRejected` (`4` invariant violations blocked) | `#2,335,456` | `3vQRvPmy+bpb67FpCc44g+R8IsdC09by2OWG+cyaVtk=` |
| **Accelerator:** `Promote("treasury", "v2.0.0-valid")` | `CutoverPromoted` (`v1.0.0 -> v2.0.0-valid` in 1 tx) | `#2,335,459` | `vF2YPczTPpVhzc1XR/+VcQzgHq19dDYbMuLVsQrUYSU=` |
| **1-Tx Rollback:** `Rollback("treasury")` | `CutoverRolledBack` (`v2.0.0-valid -> v1.0.0`) | `#2,335,462` | `WXrA3HE6VJnBSxxIfHpUk9F578w3fFJV+T0QiUsJza0=` |
| **Re-Promote:** `Promote("treasury", "v2.0.0-valid")` | `CutoverPromoted` (`v1.0.0 -> v2.0.0-valid`) | `#2,335,465` | `TEL2A1FmFI6rCUtct5d2nv2FOteisiAC5EeUWcHIjsI=` |

---

## Run & Verify Locally

### 1. Gno Contracts & Cross-Realm Adversarial Tests
```bash
gno test -v ./...
```
Runs unit tests for `p/cutover`, adversarial owner/guard tests for `r/cutover`, and full 4-realm cross-realm filetests (`cross_realm_filetest.gno`).

### 2. Switchyard Frontend (`web/`)
```bash
cd web
npm install
npm run dev
```

### 3. Deploy to Mainnet (`gnoland-1`)
```powershell
.\scripts\deploy-mainnet.ps1
```

---

## Implemented vs. Future

- **Implemented & Live on `gnoland-1`:**
  - Pure stateless invariant engine (`p/.../cutover`) with 4 deterministic rule types (`EXACT_MATCH`, `NO_DECREASE`, `MAX_VALUE`, `REQUIRED_ROUTE`).
  - Stateful Blue/Green router & public audit ledger (`r/.../cutover`) with owner-only guards, atomic `Promote`, 1-tx `Rollback`, and chain events (`CutoverRegistered`, `CutoverStaged`, `CutoverRejected`, `CutoverPromoted`, `CutoverRolledBack`).
  - Three live cross-realm demo contracts (`treasury_v1`, `treasury_v2_broken`, `treasury_v2_valid`) proving both the Brake and the Accelerator on mainnet.
  - Real `gnoland-1` RPC + Adena Wallet Switchyard Console deployed at [https://usegroot.vercel.app/](https://usegroot.vercel.app/).
  - Staff-engineer & UI gap audit ledger ([docs/senior-gap-audit.md](docs/senior-gap-audit.md)) with all 5 fix-first findings closed.
- **Future (Post-Hackathon Builder Retention Roadmap):**
  - `avl.Tree` pagination for apps with >64 historical cutover events.
  - Multisig / DAO governance hook (`ProposePromote` + timelock) for protocol-owned realms.
  - Weighted canary traffic splitting and CLI helper (`groot stage` / `groot promote`) for CI pipelines.
