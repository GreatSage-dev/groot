import { MAINNET_ADDR, MAINNET_ROUTER_PATH } from "./cutoverEngine";

const RPC_BASE = "https://rpc.gno.land";

export interface AdenaAccount {
  address: string;
  coins: string;
  chainId: string;
}

export interface TxReceipt {
  ok: boolean;
  hash?: string;
  message: string;
}

interface AdenaWindow extends Window {
  adena?: {
    AddEstablish: (name: string) => Promise<{ status: string; message?: string }>;
    GetAccount: () => Promise<{ status: string; data?: AdenaAccount; message?: string }>;
    DoContract: (req: {
      messages: Array<{
        type: string;
        value: {
          caller: string;
          send: string;
          pkg_path: string;
          func: string;
          args: string[];
        };
      }>;
      gasFee: number;
      gasWanted: number;
      memo?: string;
    }) => Promise<{ status: string; data?: { hash?: string }; message?: string }>;
  };
}

function encodeHex(str: string): string {
  return Array.from(new TextEncoder().encode(str))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function queryChainHeight(): Promise<string | null> {
  try {
    const res = await fetch(`${RPC_BASE}/status`, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.result?.sync_info?.latest_block_height ?? null;
  } catch {
    return null;
  }
}

export async function queryRender(pkgPath: string, subPath = ""): Promise<{ ok: boolean; data: string }> {
  try {
    const payload = `${pkgPath}:${subPath}`;
    const url = `${RPC_BASE}/abci_query?path=%22vm/qrender%22&data=0x${encodeHex(payload)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { ok: false, data: `RPC HTTP ${res.status}` };
    const json = await res.json();
    const base = json?.result?.response?.ResponseBase;
    if (base?.Error) {
      return { ok: false, data: base?.Log || "Package not yet enabled or route error" };
    }
    if (base?.Data) {
      return { ok: true, data: decodeBase64Utf8(base.Data) };
    }
    return { ok: true, data: "" };
  } catch (e) {
    return { ok: false, data: e instanceof Error ? e.message : "Network error querying rpc.gno.land" };
  }
}

export async function queryActiveVersion(appID: string): Promise<string | null> {
  try {
    const safe = appID.replace(/[^a-zA-Z0-9_-]/g, "");
    const expr = `${MAINNET_ROUTER_PATH}.ActiveVersion("${safe}")`;
    const url = `${RPC_BASE}/abci_query?path=%22vm/qeval%22&data=0x${encodeHex(expr)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const json = await res.json();
    const base = json?.result?.response?.ResponseBase;
    if (base?.Error || !base?.Data) return null;
    const raw = decodeBase64Utf8(base.Data);
    const m = raw.match(/\("([^"]+)"\s+string\)/);
    return m ? m[1] : raw.trim();
  } catch {
    return null;
  }
}

export function isAdenaInstalled(): boolean {
  return typeof window !== "undefined" && Boolean((window as AdenaWindow).adena);
}

export async function connectAdena(): Promise<{ ok: boolean; account?: AdenaAccount; error?: string }> {
  const adena = (window as AdenaWindow).adena;
  if (!adena) {
    return { ok: false, error: "Adena Wallet extension not detected. Install Adena or use the gnokey CLI commands below." };
  }
  try {
    await adena.AddEstablish("Groot");
    const acc = await adena.GetAccount();
    if (acc.status === "success" && acc.data?.address) {
      return { ok: true, account: acc.data };
    }
    return { ok: false, error: acc.message || "Could not read Adena account." };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Adena connection rejected." };
  }
}

export async function executeRealmCall(
  caller: string,
  pkgPath: string,
  func: string,
  args: string[]
): Promise<TxReceipt> {
  const adena = (window as AdenaWindow).adena;
  if (!adena) {
    return { ok: false, message: "Adena Wallet not connected." };
  }
  try {
    const res = await adena.DoContract({
      messages: [
        {
          type: "/vm.m_call",
          value: {
            caller,
            send: "",
            pkg_path: pkgPath,
            func,
            args,
          },
        },
      ],
      gasFee: 300000,
      gasWanted: 25000000,
      memo: `Groot ${func}`,
    });
    if (res.status === "success") {
      return {
        ok: true,
        hash: res.data?.hash,
        message: `Broadcasted ${func}(${args.join(", ")}) on gnoland-1.`,
      };
    }
    return { ok: false, message: res.message || `Transaction ${func} rejected.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Transaction failed." };
  }
}

export function buildGnokeyCommand(func: string, args: string[], pkg = MAINNET_ROUTER_PATH): string {
  const argsStr = args.map((a) => `-args "${a}"`).join(" ");
  return `gnokey maketx call -pkgpath ${pkg} -func ${func} ${argsStr} -gas-fee 300000ugnot -gas-wanted 25000000 -max-deposit 2000000ugnot -broadcast -chainid gnoland-1 -remote https://rpc.gno.land:443 <your-key>`.replace(/\s+/g, " ");
}

export const REALM_PATHS = {
  router: MAINNET_ROUTER_PATH,
  v1: `gno.land/r/${MAINNET_ADDR}/treasury_v1`,
  v2Broken: `gno.land/r/${MAINNET_ADDR}/treasury_v2_broken`,
  v2Valid: `gno.land/r/${MAINNET_ADDR}/treasury_v2_valid`,
};

export interface ParsedAuditEntry {
  seq: string;
  action: string;
  transition: string;
  block: string;
  summary: string;
}

export interface ParsedViolation {
  key: string;
  rule: string;
  expected: string;
  actual: string;
  reason: string;
}

export interface ParsedReport {
  status: "PASS" | "BLOCKED";
  transition: string;
  checks: string;
  violations: ParsedViolation[];
}

export interface ParsedAppRow {
  active: string;
  rollbackTarget: string;
  staged: string[];
  rulesCount: string;
}

function cleanCell(s: string): string {
  return s.replace(/`/g, "").replace(/\*\*/g, "").trim();
}

export function parseAuditEntries(md: string): ParsedAuditEntry[] {
  const out: ParsedAuditEntry[] = [];
  for (const line of md.split(/\r?\n/)) {
    if (!line.startsWith("|")) continue;
    const cols = line.split("|").slice(1, -1).map(cleanCell);
    if (cols.length === 5 && /^\d+$/.test(cols[0])) {
      out.push({
        seq: cols[0],
        action: cols[1],
        transition: cols[2],
        block: cols[3],
        summary: cols[4],
      });
    }
  }
  return out;
}

export function parseLastReport(md: string): ParsedReport | null {
  const m = md.match(/\*\*Status:\*\*\s*`(PASS|BLOCKED)`\s*\|\s*\*\*Transition:\*\*\s*`([^`]+)`\s*\|\s*\*\*Checks:\*\*\s*(\d+)/);
  if (!m) return null;
  const violations: ParsedViolation[] = [];
  const after = md.slice(m.index ?? 0);
  for (const line of after.split(/\r?\n/)) {
    if (!line.startsWith("|")) continue;
    const cols = line.split("|").slice(1, -1).map(cleanCell);
    if (cols.length === 5 && cols[0] !== "Key" && !cols[0].startsWith(":---")) {
      violations.push({
        key: cols[0],
        rule: cols[1],
        expected: cols[2],
        actual: cols[3],
        reason: cols[4],
      });
    }
  }
  return {
    status: m[1] as "PASS" | "BLOCKED",
    transition: m[2],
    checks: m[3],
    violations,
  };
}

export function parseRegisteredApp(dashboardMd: string, appID: string): ParsedAppRow | null {
  for (const line of dashboardMd.split(/\r?\n/)) {
    if (!line.startsWith("|")) continue;
    const cols = line.split("|").slice(1, -1).map(cleanCell);
    if (cols.length >= 5 && cols[0] === appID) {
      const staged = cols[3] === "none" ? [] : cols[3].split(",").map((x) => x.trim()).filter(Boolean);
      return {
        active: cols[1],
        rollbackTarget: cols[2],
        staged,
        rulesCount: cols[4],
      };
    }
  }
  return null;
}
