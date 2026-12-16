export const MAINNET_ADDR = "g1ek9unush6swa0xf5yt5ksecg9hl4x68n5qlr68";
export const MAINNET_ROUTER_PATH = `gno.land/r/${MAINNET_ADDR}/cutover`;
export const MAINNET_GNOWEB_URL = `https://${MAINNET_ROUTER_PATH}`;
export const GITHUB_URL = "https://github.com/GreatSage-dev/groot";

export interface MainnetDeployment {
  pkg: string;
  block: string;
  txHash: string;
}

export const MAINNET_DEPLOYMENTS: MainnetDeployment[] = [
  { pkg: `p/.../cutover`, block: "#2,332,645", txHash: "1oOhzgzz0TGZu2dhd3BlCI+duAPNgLaOOdsekj5neEY=" },
  { pkg: `r/.../cutover`, block: "#2,332,648", txHash: "/2TPd3B3xPB+Zj5FEku6LA1qd2JHgAcfUEFdteojSU0=" },
  { pkg: `r/.../treasury_v1`, block: "#2,332,651", txHash: "aCksKDX+KW9/9blharBkqVS1ln7Dr9PrpUkip8453jw=" },
  { pkg: `r/.../treasury_v2_broken`, block: "#2,332,654", txHash: "wqD4pALnpoDRC36bGyERnqi8aIpgw9KHlPp5gy+rK+s=" },
  { pkg: `r/.../treasury_v2_valid`, block: "#2,332,657", txHash: "ZrJMIduKA3caE3WoHJn6Ba4+DdQcGKJ0V67SQ1wzi5w=" },
];

export interface ViolationRow {
  key: string;
  rule: string;
  expected: string;
  actual: string;
  status: "PASS" | "BLOCKED";
}

export const BROKEN_V2_DIFF: ViolationRow[] = [
  { key: "total_supply", rule: "EXACT_MATCH", expected: "10000", actual: "9500", status: "BLOCKED" },
  { key: "member_count", rule: "NO_DECREASE", expected: ">=42", actual: "40", status: "BLOCKED" },
  { key: "fee_bps", rule: "MAX_VALUE", expected: "<=100", actual: "250", status: "BLOCKED" },
  { key: "balances", rule: "REQUIRED_ROUTE", expected: "present", actual: "MISSING", status: "BLOCKED" },
];

export const VALID_V2_DIFF: ViolationRow[] = [
  { key: "total_supply", rule: "EXACT_MATCH", expected: "10000", actual: "10000", status: "PASS" },
  { key: "member_count", rule: "NO_DECREASE", expected: ">=42", actual: "45", status: "PASS" },
  { key: "fee_bps", rule: "MAX_VALUE", expected: "<=100", actual: "20", status: "PASS" },
  { key: "balances", rule: "REQUIRED_ROUTE", expected: "present", actual: "present", status: "PASS" },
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
