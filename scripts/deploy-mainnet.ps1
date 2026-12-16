# Cutover — Mainnet Deployment & Live Proof Script (gnoland-1)
# Usage: .\scripts\deploy-mainnet.ps1 [-KeyName cutover] [-ChainId gnoland-1] [-Remote https://rpc.gno.land:443]
param(
    [string]$KeyName = "cutover",
    [string]$ChainId = "gnoland-1",
    [string]$Remote  = "https://rpc.gno.land:443",
    [string]$GasFee  = "100000ugnot",
    [string]$GasWanted = "5000000"
)

$ErrorActionPreference = "Stop"
$env:PATH = "$env:USERPROFILE\go-sdk\go\bin;$env:USERPROFILE\go\bin;$env:PATH"
$Addr = "g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68"

Write-Host "=== 1. Checking $Addr balance on $ChainId ($Remote) ==="
gnokey query "bank/balances/$Addr" -remote $Remote

$packages = @(
    @{ Path = "gno.land/p/$Addr/cutover";            Dir = ".\gno.land\p\$Addr\cutover" },
    @{ Path = "gno.land/r/$Addr/cutover";            Dir = ".\gno.land\r\$Addr\cutover" },
    @{ Path = "gno.land/r/$Addr/treasury_v1";        Dir = ".\gno.land\r\$Addr\treasury_v1" },
    @{ Path = "gno.land/r/$Addr/treasury_v2_broken"; Dir = ".\gno.land\r\$Addr\treasury_v2_broken" },
    @{ Path = "gno.land/r/$Addr/treasury_v2_valid";  Dir = ".\gno.land\r\$Addr\treasury_v2_valid" }
)

Write-Host "`n=== 2. Deploying 5 packages in dependency order ==="
foreach ($pkg in $packages) {
    Write-Host "--> addpkg $($pkg.Path)"
    gnokey maketx addpkg `
        -pkgpath $pkg.Path `
        -pkgdir $pkg.Dir `
        -gas-fee $GasFee `
        -gas-wanted $GasWanted `
        -broadcast `
        -chainid $ChainId `
        -remote $Remote `
        $KeyName
}

Write-Host "`n=== 3. Wiring 3 separate realms into r/$Addr/cutover ==="
foreach ($r in @("treasury_v1", "treasury_v2_broken", "treasury_v2_valid")) {
    Write-Host "--> Wire $r"
    gnokey maketx call -pkgpath "gno.land/r/$Addr/$r" -func "Wire" `
        -gas-fee "50000ugnot" -gas-wanted "2000000" -broadcast -chainid $ChainId -remote $Remote $KeyName
}

Write-Host "`n=== 4. Running Live Mainnet Proof (Brake -> Accelerator -> Rollback -> Promote) ==="
Write-Host "--> BRAKE: Promote broken v2 (expect BLOCKED receipt logged on-chain)"
gnokey maketx call -pkgpath "gno.land/r/$Addr/cutover" -func "Promote" -args "treasury" -args "v2.0.0-broken" `
    -gas-fee "50000ugnot" -gas-wanted "3000000" -broadcast -chainid $ChainId -remote $Remote $KeyName

Write-Host "--> ACCELERATOR: Promote valid v2 (expect atomic 1-tx flip)"
gnokey maketx call -pkgpath "gno.land/r/$Addr/cutover" -func "Promote" -args "treasury" -args "v2.0.0-valid" `
    -gas-fee "50000ugnot" -gas-wanted "3000000" -broadcast -chainid $ChainId -remote $Remote $KeyName

Write-Host "--> ROLLBACK: 1-tx restore to v1.0.0"
gnokey maketx call -pkgpath "gno.land/r/$Addr/cutover" -func "Rollback" -args "treasury" `
    -gas-fee "50000ugnot" -gas-wanted "2000000" -broadcast -chainid $ChainId -remote $Remote $KeyName

Write-Host "--> RE-PROMOTE: Flip back to v2.0.0-valid as final live state"
gnokey maketx call -pkgpath "gno.land/r/$Addr/cutover" -func "Promote" -args "treasury" -args "v2.0.0-valid" `
    -gas-fee "50000ugnot" -gas-wanted "3000000" -broadcast -chainid $ChainId -remote $Remote $KeyName

Write-Host "`n=== DONE ==="
Write-Host "Mainnet deployment link: https://gno.land/r/$Addr/cutover"
Write-Host "Mainnet realm or package path: gno.land/r/$Addr/cutover"
