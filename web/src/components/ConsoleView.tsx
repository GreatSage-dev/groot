import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  RefreshCw,
  Terminal,
  Wallet,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { MAINNET_GNOWEB_URL, MAINNET_ROUTER_PATH } from "../data/cutoverEngine";
import {
  AdenaAccount,
  buildGnokeyCommand,
  connectAdena,
  executeRealmCall,
  isAdenaInstalled,
  parseAuditEntries,
  ParsedAppRow,
  ParsedAuditEntry,
  ParsedReport,
  parseLastReport,
  parseRegisteredApp,
  queryActiveVersion,
  queryChainHeight,
  queryRender,
  REALM_PATHS,
  TxReceipt,
} from "../data/gnoClient";

type ViewMode = "structured" | "raw";
type RawTab = "dashboard" | "app" | "audit";

interface ConsoleViewProps {
  onBack: () => void;
}

export const ConsoleView: React.FC<ConsoleViewProps> = ({ onBack }) => {
  const [appID, setAppID] = useState("treasury");
  const [subRoute, setSubRoute] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("structured");
  const [rawTab, setRawTab] = useState<RawTab>("dashboard");

  const [height, setHeight] = useState<string | null>(null);
  const [activeVer, setActiveVer] = useState<string | null>(null);
  const [appRow, setAppRow] = useState<ParsedAppRow | null>(null);
  const [auditEntries, setAuditEntries] = useState<ParsedAuditEntry[]>([]);
  const [lastReport, setLastReport] = useState<ParsedReport | null>(null);
  const [rawPages, setRawPages] = useState<{ dashboard: string; app: string; audit: string }>({
    dashboard: "Loading live gnoland-1 state...",
    app: "Loading...",
    audit: "Loading...",
  });
  const [loading, setLoading] = useState(false);

  const [account, setAccount] = useState<AdenaAccount | null>(null);
  const [walletMsg, setWalletMsg] = useState<string | null>(null);
  const [txPending, setTxPending] = useState(false);
  const [lastTx, setLastTx] = useState<TxReceipt | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const refreshChain = useCallback(async () => {
    setLoading(true);
    const appPath = subRoute.trim()
      ? `app/${appID}/${subRoute.trim().replace(/^\/+/, "")}`
      : `app/${appID}`;

    const [h, ver, dashRes, appRes, auditRes] = await Promise.all([
      queryChainHeight(),
      queryActiveVersion(appID),
      queryRender(MAINNET_ROUTER_PATH, ""),
      queryRender(MAINNET_ROUTER_PATH, appPath),
      queryRender(MAINNET_ROUTER_PATH, `audit/${appID}`),
    ]);

    setHeight(h);
    setActiveVer(ver);
    setRawPages({
      dashboard: dashRes.data || "(empty)",
      app: appRes.data || "(empty)",
      audit: auditRes.data || "(empty)",
    });

    if (dashRes.ok) {
      setAppRow(parseRegisteredApp(dashRes.data, appID));
    }
    if (auditRes.ok) {
      setAuditEntries(parseAuditEntries(auditRes.data));
      setLastReport(parseLastReport(auditRes.data) || parseLastReport(dashRes.data));
    } else {
      setAuditEntries([]);
      setLastReport(null);
    }
    setLoading(false);
  }, [appID, subRoute]);

  useEffect(() => {
    refreshChain();
  }, [refreshChain]);

  const handleConnect = async () => {
    setWalletMsg(null);
    const res = await connectAdena();
    if (res.ok && res.account) {
      setAccount(res.account);
    } else {
      setWalletMsg(res.error || "Unable to connect Adena.");
    }
  };

  const handleTx = async (func: string, args: string[], pkg = MAINNET_ROUTER_PATH) => {
    if (!account) {
      setWalletMsg("Connect Adena Wallet to sign and broadcast real gnoland-1 transactions.");
      return;
    }
    setTxPending(true);
    setLastTx(null);
    const receipt = await executeRealmCall(account.address, pkg, func, args);
    setLastTx(receipt);
    setTxPending(false);
    if (receipt.ok) {
      setTimeout(() => refreshChain(), 2500);
    }
  };

  const copyCommand = (id: string, cmd: string) => {
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 1800);
  };

  const isV1Live = activeVer === "v1.0.0";
  const isV2Live = activeVer === "v2.0.0-valid";
  const isWired = Boolean(activeVer);

  const cliCommands = [
    { id: "broken", label: "Brake: Promote Broken v2", cmd: buildGnokeyCommand("Promote", [appID, "v2.0.0-broken"]) },
    { id: "valid", label: "Accelerator: Promote Valid v2", cmd: buildGnokeyCommand("Promote", [appID, "v2.0.0-valid"]) },
    { id: "rollback", label: "Undo: Rollback 1-Tx", cmd: buildGnokeyCommand("Rollback", [appID]) },
  ];

  const actionColor = (action: string) => {
    if (action === "PROMOTED") return "var(--accent-lime)";
    if (action === "REJECTED") return "var(--accent-orange)";
    if (action === "ROLLED_BACK") return "#ffffff";
    return "var(--ink-muted)";
  };

  return (
    <div className="console-page">
      {/* Top Control Plane Header */}
      <header className="console-header">
        <div className="console-header-left">
          <button type="button" className="console-back" onClick={onBack}>
            <ArrowLeft size={15} strokeWidth={1.75} />
            <span>Landing</span>
          </button>
          <span className="console-divider" />
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
            <BrandMark size={20} />
            <span>Groot Switchyard</span>
          </div>
        </div>

        <div className="console-header-right">
          <div className="mono console-chain-status">
            <span className="device-dot" style={{ background: height ? "var(--accent-lime)" : "var(--accent-amber)" }} />
            <span>gnoland-1 {height ? `#${Number(height).toLocaleString()}` : "connecting"}</span>
          </div>

          {account ? (
            <div className="mono console-wallet-pill">
              <Wallet size={14} strokeWidth={1.75} />
              <span>{account.address.slice(0, 8)}...{account.address.slice(-6)}</span>
            </div>
          ) : (
            <button type="button" className="console-primary-btn" onClick={handleConnect}>
              <Wallet size={14} strokeWidth={1.75} />
              <span>Connect Adena</span>
            </button>
          )}
        </div>
      </header>

      <main className="console-main">
        {/* 1. Visual Blue/Green Traffic-Switch Topology (Argo Rollouts + Cloudflare pattern) */}
        <section className="console-panel">
          <div className="console-panel-head">
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em" }}>
                Blue/Green Traffic Topology
              </h1>
              <p className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                {MAINNET_ROUTER_PATH}:app/{appID}
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div className="seg-pill" role="tablist" aria-label="Console view mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "structured"}
                  className={viewMode === "structured" ? "active" : ""}
                  onClick={() => setViewMode("structured")}
                >
                  Structured view
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "raw"}
                  className={viewMode === "raw" ? "active" : ""}
                  onClick={() => setViewMode("raw")}
                >
                  Raw gnoweb
                </button>
              </div>

              <a
                href={MAINNET_GNOWEB_URL}
                target="_blank"
                rel="noreferrer"
                className="action-tab"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                gno.land <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                className="action-tab"
                onClick={refreshChain}
                disabled={loading}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <RefreshCw size={14} className={loading ? "spin" : ""} />
                Sync
              </button>
            </div>
          </div>

          {/* Topology Rail Diagram */}
          <div className="topo-grid">
            <div className="topo-node">
              <div className="topo-label">Permanent URL</div>
              <div className="mono topo-title">:app/{appID}</div>
              <div className="mono topo-meta">Zero broken links</div>
            </div>

            <div className="topo-connector" aria-hidden="true">
              <div className="topo-line" style={{ background: isWired ? "var(--accent-lime)" : "var(--border-strong)" }} />
            </div>

            <div className="topo-node gate">
              <div className="topo-label">Invariant Gate</div>
              <div className="mono topo-title">p/cutover.Verify</div>
              <div className="mono topo-meta">
                {appRow ? `${appRow.rulesCount} rules active` : "Awaiting realm wire"}
              </div>
            </div>

            <div className="topo-connector" aria-hidden="true">
              <div className="topo-line" style={{ background: isWired ? "var(--accent-lime)" : "var(--border-strong)" }} />
            </div>

            <div className="topo-targets">
              <div className={`topo-target ${isV1Live ? "live-blue" : ""}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className="mono" style={{ fontWeight: 500 }}>v1.0.0 · Blue</span>
                  <span className="mono topo-weight" style={{ color: isV1Live ? "var(--accent-lime)" : "var(--ink-muted)" }}>
                    {isV1Live ? "100% LIVE" : appRow?.rollbackTarget === "v1.0.0" ? "0% ROLLBACK" : "0% STANDBY"}
                  </span>
                </div>
                <div className="mono topo-meta">treasury_v1 · #2,332,651</div>
              </div>

              <div className={`topo-target ${isV2Live ? "live-green" : ""}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className="mono" style={{ fontWeight: 500 }}>v2.0.0-valid · Green</span>
                  <span className="mono topo-weight" style={{ color: isV2Live ? "var(--accent-lime)" : "var(--ink-muted)" }}>
                    {isV2Live ? "100% LIVE" : "0% STAGED"}
                  </span>
                </div>
                <div className="mono topo-meta">treasury_v2_valid · #2,332,657</div>
              </div>

              <div className="topo-target broken">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className="mono" style={{ fontWeight: 500 }}>v2.0.0-broken · Test</span>
                  <span className="mono topo-weight" style={{ color: "var(--accent-orange)" }}>
                    0% BLOCKED
                  </span>
                </div>
                <div className="mono topo-meta">treasury_v2_broken · #2,332,654</div>
              </div>
            </div>
          </div>

          {/* App Selector + Real Adena Action Bar */}
          <div className="console-controls">
            <label className="console-field">
              <span>Inspect App ID</span>
              <input
                type="text"
                value={appID}
                onChange={(e) => setAppID(e.target.value)}
                placeholder="treasury"
                className="mono"
              />
            </label>

            <label className="console-field">
              <span>Permanent Sub-route</span>
              <input
                type="text"
                value={subRoute}
                onChange={(e) => setSubRoute(e.target.value)}
                placeholder="balances, stats, about"
                className="mono"
              />
            </label>

            <div className="console-stat">
              <span>Active on gnoland-1</span>
              <strong className="mono" style={{ color: activeVer ? "var(--accent-lime)" : "var(--ink-secondary)" }}>
                {activeVer || "Awaiting 23:01 UTC GPAS wire"}
              </strong>
            </div>
          </div>

          <div className="console-tx-bar">
            <button
              type="button"
              disabled={txPending}
              className="action-tab brake active"
              onClick={() => handleTx("Promote", [appID, "v2.0.0-broken"])}
            >
              Promote Broken v2 (Brake)
            </button>
            <button
              type="button"
              disabled={txPending}
              className="action-tab accel active"
              onClick={() => handleTx("Promote", [appID, "v2.0.0-valid"])}
            >
              Promote Valid v2 (100% Cutover)
            </button>
            <button
              type="button"
              disabled={txPending}
              className="action-tab rollback"
              onClick={() => handleTx("Rollback", [appID])}
            >
              Instant Rollback (1-Tx)
            </button>
            <button
              type="button"
              disabled={txPending}
              className="action-tab"
              onClick={() => handleTx("Wire", [], REALM_PATHS.v1)}
            >
              Wire treasury_v1
            </button>
          </div>

          {walletMsg && (
            <div className="console-notice warn">
              <span>{walletMsg}</span>
              {!isAdenaInstalled() && (
                <a
                  href="https://adena.app"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "#fff", textDecoration: "underline", marginLeft: 8 }}
                >
                  Install Adena
                </a>
              )}
            </div>
          )}

          {lastTx && (
            <div className={`console-notice ${lastTx.ok ? "ok" : "err"} mono`}>
              <span>{lastTx.message}</span>
              {lastTx.hash && <span style={{ opacity: 0.85 }}>TX: {lastTx.hash}</span>}
            </div>
          )}
        </section>

        {/* 2. Structured View (Pre-Flight Checks + Revision Timeline + Live App Output) OR Raw gnoweb View */}
        {viewMode === "structured" ? (
          <div className="console-split">
            {/* Left: Pre-Flight Check Matrix + Live Permanent Route Preview */}
            <section className="console-panel">
              <div className="console-panel-head">
                <h2 style={{ fontSize: 16, fontWeight: 500 }}>Latest On-Chain Verification Receipt</h2>
                {lastReport && (
                  <span
                    className="mono"
                    style={{
                      fontSize: 12,
                      color: lastReport.status === "PASS" ? "var(--accent-lime)" : "var(--accent-orange)",
                      fontWeight: 500,
                    }}
                  >
                    {lastReport.status} · {lastReport.transition}
                  </span>
                )}
              </div>

              <div className="proof-body">
                {lastReport ? (
                  lastReport.violations.length === 0 ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--accent-lime)" }}>
                      <CheckCircle2 size={18} strokeWidth={1.75} />
                      <span>All {lastReport.checks} shadow invariants passed on gnoland-1.</span>
                    </div>
                  ) : (
                    <table className="diff-table mono" style={{ marginTop: 0 }}>
                      <thead>
                        <tr>
                          <th>Key</th>
                          <th>Expected</th>
                          <th>Found</th>
                          <th>Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lastReport.violations.map((v) => (
                          <tr key={v.key}>
                            <td>{v.key}</td>
                            <td>{v.expected}</td>
                            <td style={{ color: "var(--accent-orange)" }}>{v.actual}</td>
                            <td style={{ color: "var(--ink-secondary)" }}>{v.reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                ) : (
                  <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>
                    No promotion receipt recorded yet for <span className="mono">{appID}</span>. Once wired, run Promote Broken v2 or Promote Valid v2 to populate live receipts.
                  </p>
                )}

                <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--border-hairline)" }}>
                  <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 8 }}>
                    Live permanent route output (:app/{appID}{subRoute ? `/${subRoute}` : ""})
                  </div>
                  <pre className="console-output mono" style={{ padding: 14, minHeight: 110, background: "#0b0b0c", borderRadius: 12, border: "1px solid var(--border-hairline)" }}>
                    {rawPages.app}
                  </pre>
                </div>
              </div>
            </section>

            {/* Right: Vertical Revision & Refusal Timeline (Vercel Deployments pattern) */}
            <section className="console-panel">
              <div className="console-panel-head">
                <h2 style={{ fontSize: 16, fontWeight: 500 }}>Revision & Refusal Timeline</h2>
                <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                  {auditEntries.length} events
                </span>
              </div>

              <div className="timeline-list">
                {auditEntries.length === 0 ? (
                  <div style={{ padding: 24, fontSize: 13, color: "var(--ink-muted)" }}>
                    No on-chain audit entries yet for <span className="mono">{appID}</span>.
                  </div>
                ) : (
                  auditEntries.map((entry) => (
                    <div key={`${entry.seq}-${entry.action}`} className="timeline-item">
                      <span
                        className="timeline-dot"
                        style={{ background: actionColor(entry.action) }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                          <span className="mono" style={{ fontSize: 13, fontWeight: 500, color: actionColor(entry.action) }}>
                            {entry.action}
                          </span>
                          <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                            block #{entry.block}
                          </span>
                        </div>
                        <div className="mono" style={{ fontSize: 12, color: "#fff", marginTop: 2 }}>
                          {entry.transition}
                        </div>
                        <div style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 4 }}>
                          {entry.summary}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        ) : (
          <section className="console-panel">
            <div className="console-tabs" role="tablist" aria-label="Raw gnoweb views">
              <button
                type="button"
                role="tab"
                aria-selected={rawTab === "dashboard"}
                className={`console-tab ${rawTab === "dashboard" ? "active" : ""}`}
                onClick={() => setRawTab("dashboard")}
              >
                cutover:
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rawTab === "app"}
                className={`console-tab ${rawTab === "app" ? "active" : ""}`}
                onClick={() => setRawTab("app")}
              >
                :app/{appID}{subRoute ? `/${subRoute}` : ""}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rawTab === "audit"}
                className={`console-tab ${rawTab === "audit" ? "active" : ""}`}
                onClick={() => setRawTab("audit")}
              >
                :audit/{appID}
              </button>
            </div>
            <pre className="console-output mono">{rawPages[rawTab]}</pre>
          </section>
        )}

        {/* 3. Direct gnokey CLI Commands */}
        <section className="console-panel">
          <div className="console-panel-head" style={{ paddingBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Terminal size={16} strokeWidth={1.75} color="#8a8f98" />
              <h2 style={{ fontSize: 16, fontWeight: 500 }}>Direct gnokey CLI commands (gnoland-1)</h2>
            </div>
          </div>
          <div className="cli-list">
            {cliCommands.map((item) => (
              <div key={item.id} className="cli-row">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{item.label}</div>
                  <code className="mono cli-code">{item.cmd}</code>
                </div>
                <button
                  type="button"
                  className="action-tab"
                  onClick={() => copyCommand(item.id, item.cmd)}
                  style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  {copiedCmd === item.id ? <Check size={14} color="#5CE61C" /> : <Copy size={14} />}
                  {copiedCmd === item.id ? "Copied" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
