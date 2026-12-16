Mainnet deployment link: https://gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover
Mainnet realm or package path: gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover

# Groot — Zero-Downtime Blue/Green Upgrades for Immutable Realms

Blue/green canary router for immutable Gno.land realms: verify state invariants on-chain, flip `v1` to `v2` in 1 tx, and roll back instantly.

## Problem
Gno.land realms are immutable. Every bugfix forces teams onto `/v2`–`/v5` paths, breaking `gnoweb` bookmarks and stranding users.

## Mechanism (50% Brake · 50% Accelerator)
- **Pure Verifier (`p/.../cutover`):** Stateless `Version` interface + `Verify(blue, green, rules)` checking conservation (`EXACT_MATCH`), monotonicity (`NO_DECREASE`), risk caps (`MAX_VALUE`), and route liveness (`REQUIRED_ROUTE`).
- **Router Realm (`r/.../cutover`):** Permanent `gnoweb` URL (`/app/<id>`).
  - **Brake:** `Promote` blocks broken Green candidates and logs exact expected-vs-actual diffs in `/audit/<id>`.
  - **Accelerator:** When all invariants pass, `Promote` flips `v1 -> v2` atomically in 1 transaction with zero broken links.
  - **Instant Rollback:** `Rollback` restores the previous verified version in 1 transaction.

## Implemented vs. Future
- **Implemented:** `p/cutover` invariant verifier, `r/cutover` Blue/Green router & audit ledger, 3 independent cross-realm demo realms (`treasury_v1`, `treasury_v2_broken`, `treasury_v2_valid`), adversarial & cross-realm `gno test` suite, `gnoland-1` deploy script.
- **Future:** `avl.Tree` pagination for >64 audit entries, multisig/DAO governance hook for `Promote`.

## Run Locally
```bash
gno test -v ./...
```

## Deploy to Mainnet (`gnoland-1`)
```powershell
.\scripts\deploy-mainnet.ps1
```
