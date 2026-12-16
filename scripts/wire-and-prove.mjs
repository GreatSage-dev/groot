import { spawnSync } from "child_process";

const ADDR = "g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68";
const CHAIN_ID = "gnoland-1";
const REMOTE = "https://rpc.gno.land:443";
const HOME = ".\\.gnohome";
const PASS = "cutover2026";
const env = { ...process.env, PATH: `${process.env.USERPROFILE}\\go-sdk\\go\\bin;${process.env.USERPROFILE}\\go\\bin;${process.env.PATH}` };

function runGnokey(args, stdinStr = "") {
  const res = spawnSync("gnokey", ["-home", HOME, ...args], { input: stdinStr, encoding: "utf8", env });
  console.log(`\n$ gnokey ${args.join(" ")}`);
  if (res.stdout) console.log(res.stdout.trim());
  if (res.stderr) console.log(res.stderr.trim());
  if (res.status !== 0) throw new Error(`gnokey exited with code ${res.status}`);
}

// Wire all 3 separate deployed realms
for (const r of ["treasury_v1", "treasury_v2_broken", "treasury_v2_valid"]) {
  runGnokey([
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
  ], `${PASS}\n`);
}

// Live proof TXs: Brake -> Accelerator -> Rollback -> Re-Promote
const calls = [
  { fn: "Promote", args: ["-args", "treasury", "-args", "v2.0.0-broken"] },
  { fn: "Promote", args: ["-args", "treasury", "-args", "v2.0.0-valid"] },
  { fn: "Rollback", args: ["-args", "treasury"] },
  { fn: "Promote", args: ["-args", "treasury", "-args", "v2.0.0-valid"] },
];
for (const c of calls) {
  runGnokey([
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
  ], `${PASS}\n`);
}

runGnokey(["query", `bank/balances/${ADDR}`, "-remote", REMOTE]);
runGnokey(["query", "vm/qrender", "-data", `gno.land/r/${ADDR}/cutover:`, "-remote", REMOTE]);
