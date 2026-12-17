export const MAINNET_ADDR = "g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68";
export const MAINNET_ROUTER_PATH = `gno.land/r/${MAINNET_ADDR}/cutover2`;
export const MAINNET_GNOWEB_URL = `https://${MAINNET_ROUTER_PATH}`;
export const GITHUB_URL = "https://github.com/GreatSage-dev/groot";

export interface MainnetDeployment {
  pkg: string;
  block: string;
  txHash: string;
}

export const MAINNET_DEPLOYMENTS: MainnetDeployment[] = [
  { pkg: `p/.../cutover2`, block: "#2,336,394", txHash: "3TSCkFo7OWML8beRywkOO02oApuF0c9CW5XkyDbv7tM=" },
  { pkg: `r/.../cutover2`, block: "#2,336,397", txHash: "z0RbqTffhfGmvkoIOW6rFtVFau9dGHdZ8nIQwCJdDbY=" },
  { pkg: `r/.../treasury2_v1`, block: "#2,336,399", txHash: "9CdPTSWYK7aHzzmJWUzfntg301g8XNdzx/8g3dvw0qo=" },
  { pkg: `r/.../treasury2_v2_broken`, block: "#2,336,401", txHash: "8LEWO1wlUA2b00zJvsIQYK4Ao3fF7d1pua5vBh7Vjt8=" },
  { pkg: `r/.../treasury2_v2_valid`, block: "#2,336,403", txHash: "ENuvfUhI4rWGBzeaRQssXux69wJF7ozVZ4IiSh4VbQk=" },
];

export interface ViolationRow {
  key: string;
  rule: string;
  expected: string;
  actual: string;
  status: "PASS" | "BLOCKED";
}

export const BROKEN_V2_DIFF: ViolationRow[] = [
  { key: "ugnot", rule: "EXACT_BANKER_BALANCE", expected: "1000 ugnot", actual: "0 ugnot", status: "BLOCKED" },
  { key: "balances", rule: "REQUIRED_ROUTE", expected: "present", actual: "MISSING", status: "BLOCKED" },
  { key: "total_supply", rule: "EXACT_MATCH", expected: "10000", actual: "10000 (forged)", status: "PASS" },
  { key: "fee_bps", rule: "MAX_VALUE", expected: "<=100", actual: "25", status: "PASS" },
];

export const VALID_V2_DIFF: ViolationRow[] = [
  { key: "ugnot", rule: "EXACT_BANKER_BALANCE", expected: "1000 ugnot", actual: "1000 ugnot", status: "PASS" },
  { key: "balances", rule: "REQUIRED_ROUTE", expected: "present", actual: "present", status: "PASS" },
  { key: "total_supply", rule: "EXACT_MATCH", expected: "10000", actual: "10000", status: "PASS" },
  { key: "fee_bps", rule: "MAX_VALUE", expected: "<=100", actual: "20", status: "PASS" },
];

export interface LiveMainnetState {
  status: "checking" | "live" | "gpas-pending";
  height?: string;
  snippet?: string;
}

// Queries live gnoland-1 RPC for vm/qrender on r/.../cutover
export async function probeMainnetRouter(): Promise<LiveMainnetState> {
  try {
    const dataHex = Array.from(new TextEncoder().encode(`${MAINNET_ROUTER_PATH}:`))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const url = `https://rpc.gno.land/abci_query?path=%22vm/qrender%22&data=0x${dataHex}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return { status: "gpas-pending" };
    const json = await res.json();
    const valB64 = json?.result?.response?.ResponseBase?.Data;
    const err = json?.result?.response?.ResponseBase?.Error;
    if (!err && valB64) {
      const decoded = atob(valB64);
      return { status: "live", snippet: decoded.slice(0, 140) };
    }
    return { status: "gpas-pending" };
  } catch {
    return { status: "gpas-pending" };
  }
}
