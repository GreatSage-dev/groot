import fs from "fs";
import { spawnSync } from "child_process";

const ADDR = "g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68";
const CHAIN_ID = "gnoland-1";
const REMOTE = "https://rpc.gno.land:443";
const HOME = ".\\.gnohome";
const PASS = "cutover2026";
const env = { ...process.env, PATH: `${process.env.USERPROFILE}\\go-sdk\\go\\bin;${process.env.USERPROFILE}\\go\\bin;${process.env.PATH}` };

function runGnokey(args, stdinStr = "") {
  const res = spawnSync("gnokey", ["-home", HOME, ...args], {
    input: stdinStr,
    encoding: "utf8",
    env,
  });
  console.log(`\n$ gnokey ${args.join(" ")}`);
  if (res.stdout) console.log(res.stdout.trim());
  if (res.stderr) console.log(res.stderr.trim());
  if (res.status !== 0) {
    throw new Error(`gnokey exited with code ${res.status}`);
  }
  return res.stdout + "\n" + res.stderr;
}

// 1. Ensure clean key in .gnohome from verified mnemonic
const backup = fs.readFileSync("./.cutover-key-backup.txt", "utf8");
const mLine = backup.split(/\r?\n/).find((l) => l.startsWith("MNEMONIC="));
if (!mLine) throw new Error("MNEMONIC not found in .cutover-key-backup.txt");
const mnemonic = mLine.slice("MNEMONIC=".length).trim();

if (!fs.existsSync(HOME)) {
  runGnokey(["add", "cutover", "-recover", "-insecure-password-stdin"], `${mnemonic}\n${PASS}\n${PASS}\n`);
}

// 2. Check balance
runGnokey(["query", `bank/balances/${ADDR}`, "-remote", REMOTE]);

// 3. Deploy all 5 packages in dependency order
const pkgs = [
  { path: `gno.land/p/${ADDR}/cutover`, dir: `.\\gno.land\\p\\${ADDR}\\cutover` },
  { path: `gno.land/r/${ADDR}/cutover`, dir: `.\\gno.land\\r\\${ADDR}\\cutover` },
  { path: `gno.land/r/${ADDR}/treasury_v1`, dir: `.\\gno.land\\r\\${ADDR}\\treasury_v1` },
  { path: `gno.land/r/${ADDR}/treasury_v2_broken`, dir: `.\\gno.land\\r\\${ADDR}\\treasury_v2_broken` },
  { path: `gno.land/r/${ADDR}/treasury_v2_valid`, dir: `.\\gno.land\\r\\${ADDR}\\treasury_v2_valid` },
];

for (const p of pkgs) {
  runGnokey(
    [
      "maketx", "addpkg",
      "-pkgpath", p.path,
      "-pkgdir", p.dir,
      "-gas-fee", "500000ugnot",
      "-gas-wanted", "25000000",
      "-max-deposit", "5000000ugnot",
      "-broadcast",
      "-chainid", CHAIN_ID,
      "-remote", REMOTE,
      "-insecure-password-stdin",
      "cutover",
    ],
    `${PASS}\n`
  );
}

// 4. Wire all 3 separate realms into r/cutover across realm boundaries
for (const r of ["treasury_v1", "treasury_v2_broken", "treasury_v2_valid"]) {
  runGnokey(
    [
      "maketx", "call",
      "-pkgpath", `gno.land/r/${ADDR}/${r}`,
      "-func", "Wire",
      "-gas-fee", "200000ugnot",
      "-gas-wanted", "10000000",
      "-max-deposit", "2000000ugnot",
      "-broadcast",
      "-chainid", CHAIN_ID,
      "-remote", REMOTE,
      "-insecure-password-stdin",
      "cutover",
    ],
    `${PASS}\n`
  );
}

// 5. Execute Live Mainnet Proof TXs (Brake -> Accelerator -> Rollback -> Promote)
const calls = [
  { fn: "Promote", args: ["-args", "treasury", "-args", "v2.0.0-broken"] },
  { fn: "Promote", args: ["-args", "treasury", "-args", "v2.0.0-valid"] },
  { fn: "Rollback", args: ["-args", "treasury"] },
  { fn: "Promote", args: ["-args", "treasury", "-args", "v2.0.0-valid"] },
];

for (const c of calls) {
  runGnokey(
    [
      "maketx", "call",
      "-pkgpath", `gno.land/r/${ADDR}/cutover`,
      "-func", c.fn,
      ...c.args,
      "-gas-fee", "200000ugnot",
      "-gas-wanted", "10000000",
      "-max-deposit", "2000000ugnot",
      "-broadcast",
      "-chainid", CHAIN_ID,
      "-remote", REMOTE,
      "-insecure-password-stdin",
      "cutover",
    ],
    `${PASS}\n`
  );
}

// 6. Final balance & live gnoweb Render query
runGnokey(["query", `bank/balances/${ADDR}`, "-remote", REMOTE]);
runGnokey(["query", "vm/qrender", "-data", `gno.land/r/${ADDR}/cutover:`, "-remote", REMOTE]);

console.log("\n=== MAINNET DEPLOYMENT COMPLETE ===");
console.log(`Mainnet deployment link: https://gno.land/r/${ADDR}/cutover`);
console.log(`Mainnet realm or package path: gno.land/r/${ADDR}/cutover`);
