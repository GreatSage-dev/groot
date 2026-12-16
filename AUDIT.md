# Cutover — Second-Pass Staff-Engineer Audit (`AUDIT.md`)

## Scope
- `gno.land/p/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover`
- `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/cutover`
- `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury_v1`
- `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury_v2_broken`
- `gno.land/r/g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68/treasury_v2_valid`

## Findings & Verified Mitigations

| ID | Category | Finding / Threat | Fix & Regression Test | Status |
| :--- | :--- | :--- | :--- | :---: |
| **S1** | Security (Auth) | Unauthorized caller attempting `Promote`, `StageVersion`, or `Rollback` on a private app. | Enforced `cur.Previous().Address() == app.Owner` in `assertAuthorized`; tested with `testing.SetOriginCaller(attacker)` in `TestFullLifecycleAndAdversarialGuards`. | **PASS** |
| **S2** | Security (XSS / Markdown) | Malicious `appID`, `versionID`, or route names injecting HTML `<script>` or breaking Markdown tables in `gnoweb`. | `EscapeMarkdown` strips CR/LF and escapes `|`, `[`, `]`, `<`, `>`; verified in `TestVerifyNilAndEscapeMarkdown`. | **PASS** |
| **S3** | Security (App Hijack) | Re-registering an existing `appID` to overwrite `Owner` or `Active`. | `RegisterApp` rejects existing `appID`, empty IDs, and `/` or space characters; verified in `TestFullLifecycleAndAdversarialGuards`. | **PASS** |
| **B1** | State (Rollback Edge) | Calling `Rollback` before any promotion occurs (`app.Prev == nil`). | Guarded with explicit panic `"no previous version available for rollback"`; verified in `TestFullLifecycleAndAdversarialGuards`. | **PASS** |
| **B2** | State (Unbounded Growth) | Audit log slice growing without bound across many upgrades. | Capped at `maxAuditEntries = 64` FIFO (`shortcut:` comment added for future `avl.Tree` migration). | **PASS** |
| **B3** | Architecture (Cross-Realm) | Verifying `r/cutover` dispatches across genuinely separate deployed realms, not in-package structs. | `treasury_v1`, `treasury_v2_broken`, and `treasury_v2_valid` deployed as independent realms and tested end-to-end in `TestCrossRealmCutoverEndToEnd`. | **PASS** |
| **M1** | Compliance (Gnome Tavern) | Naming rule (no `"Gno"` prefix) + mandatory `gnoland-1` mainnet deployment lines. | Project named **Cutover**; `scripts/deploy-mainnet.ps1` targets `gnoland-1` (`https://rpc.gno.land:443`). | **READY** |
