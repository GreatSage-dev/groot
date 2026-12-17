import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  GitBranch,
  History,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Wallet,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { MarkdownView } from "./MarkdownView";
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
  TxReceipt,
} from "../data/gnoClient";

type NavSection = "overview" | "checks" | "history" | "cli";
type RawTab = "dashboard" | "app" | "audit";

interface ConsoleViewProps {
  onBack: () => void;
}

export const ConsoleView: React.FC<ConsoleViewProps> = ({ onBack }) => {
  const [appID, setAppID] = useState("treasury");
  const [subRoute, setSubRoute] = useState("");
  const [section, setSection] = useState<NavSection>("overview");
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
    const timer = window.setTimeout(() => {
      refreshChain();
    }, 300);
    return () => window.clearTimeout(timer);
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
      setWalletMsg("Connect Adena Wallet first to broadcast real gnoland-1 transactions.");
      return;
    }
    setWalletMsg(null);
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
    { id: "broken", label: "Brake: Promote Lying/Broken v2", cmd: buildGnokeyCommand("Promote", [appID, "v2.0.0-broken"]) },
    { id: "valid", label: "Accelerator: Promote Valid v2", cmd: buildGnokeyCommand("Promote", [appID, "v2.0.0-valid"]) },
    { id: "exec", label: "Write Route: Exec Note on Active Realm", cmd: buildGnokeyCommand("Exec", [appID, "note", "Verified via Groot"]) },
    { id: "rollback", label: "Undo: Rollback 1-Tx", cmd: buildGnokeyCommand("Rollback", [appID]) },
  ];

  const actionColor = (action: string) => {
    if (action === "PROMOTED") return "var(--accent-lime)";
    if (action === "REJECTED") return "var(--accent-orange)";
    if (action === "EXECUTED") return "var(--signal-blue)";
    if (action === "ROLLED_BACK") return "var(--ink-primary)";
    return "var(--ink-muted)";
  };

  return (
    <div className="app-shell">
      {/* Left Sidebar: Where You Click & Do Things */}
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BrandMark size={22} />
            <span style={{ fontWeight: 600, fontSize: 16, letterSpacing: "-0.03em" }}>Groot</span>
          </div>
          <button type="button" className="console-back" onClick={onBack} title="Back to landing page">
            <ArrowLeft size={14} strokeWidth={1.75} />
            <span>Home</span>
          </button>
        </div>

        {/* Target App Selector */}
        <div className="sidebar-group">
          <label className="sidebar-label" htmlFor="app-id-input">Active app</label>
          <input
            id="app-id-input"
            type="text"
            value={appID}
            onChange={(e) => setAppID(e.target.value)}
            placeholder="treasury"
            className="sidebar-input mono"
          />
        </div>

        {/* Guided Navigation Tabs */}
        <nav className="sidebar-nav" aria-label="Console views">
          <div className="sidebar-label">Views</div>
          <button
            type="button"
            className={`sidebar-nav-item ${section === "overview" ? "active" : ""}`}
            onClick={() => setSection("overview")}
          >
            <GitBranch size={16} strokeWidth={1.6} />
            <span>Overview & switch</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${section === "checks" ? "active" : ""}`}
            onClick={() => setSection("checks")}
          >
            <ShieldCheck size={16} strokeWidth={1.6} />
            <span>Safety checks</span>
            {lastReport && (
              <span
                className="mono sidebar-count"
                style={{ color: lastReport.status === "PASS" ? "var(--accent-lime)" : "var(--accent-orange)" }}
              >
                {lastReport.status}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${section === "history" ? "active" : ""}`}
            onClick={() => setSection("history")}
          >
            <History size={16} strokeWidth={1.6} />
            <span>Revision history</span>
            <span className="mono sidebar-count">{auditEntries.length}</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item ${section === "cli" ? "active" : ""}`}
            onClick={() => setSection("cli")}
          >
            <Terminal size={16} strokeWidth={1.6} />
            <span>CLI & raw gnoweb</span>
          </button>
        </nav>

        {/* Pinned On-Chain Action Dock */}
        <div className="sidebar-actions">
          <div className="sidebar-label">Run on gnoland-1</div>
          <button
            type="button"
            disabled={txPending}
            className="sidebar-btn-primary"
            onClick={() => handleTx("Promote", [appID, "v2.0.0-valid"])}
          >
            Ship Valid v2 (100% live)
          </button>
          <button
            type="button"
            disabled={txPending}
            className="sidebar-btn-danger"
            onClick={() => handleTx("Promote", [appID, "v2.0.0-broken"])}
          >
            Test Broken v2 (Brake)
          </button>
          <button
            type="button"
            disabled={txPending}
            className="sidebar-btn-neutral"
            onClick={() => handleTx("Exec", [appID, "note", "Routed via Groot Console"])}
          >
            Send Write via Exec
          </button>
          <button
            type="button"
            disabled={txPending}
            className="sidebar-btn-neutral"
            onClick={() => handleTx("Rollback", [appID])}
          >
            Undo to v1 (Rollback)
          </button>
        </div>

        {/* Bottom Wallet Status */}
        <div className="sidebar-footer">
          {account ? (
            <div className="mono sidebar-wallet-connected">
              <span className="device-dot" style={{ background: "var(--accent-lime)" }} />
              <span>{account.address.slice(0, 8)}...{account.address.slice(-6)}</span>
            </div>
          ) : (
            <button type="button" className="sidebar-wallet-btn" onClick={handleConnect}>
              <Wallet size={14} strokeWidth={1.75} />
              <span>Connect Adena Wallet</span>
            </button>
          )}
        </div>
      </aside>

      {/* Right Main Stage: Focused Single-View Content */}
      <main className="app-content">
        <div className="content-topbar">
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.025em" }}>
              {section === "overview" && "Blue/Green Switchboard"}
              {section === "checks" && "On-Chain Safety Checks"}
              {section === "history" && "Revision & Refusal History"}
              {section === "cli" && "CLI Commands & Raw gnoweb"}
            </h1>
            <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 3 }}>
              {section === "overview" && "See which realm version is serving your permanent URL right now."}
              {section === "checks" && "Every rule Groot verified before allowing or blocking the last upgrade."}
              {section === "history" && "Permanent on-chain log of every upgrade, refusal, and rollback."}
              {section === "cli" && "Run transactions directly with gnokey or inspect raw gnoweb output."}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="mono console-chain-status">
              <span className="device-dot" style={{ background: height ? "var(--accent-lime)" : "var(--accent-amber)" }} />
              <span>gnoland-1 {height ? `#${Number(height).toLocaleString()}` : "connecting"}</span>
            </div>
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
            <a
              href={MAINNET_GNOWEB_URL}
              target="_blank"
              rel="noreferrer"
              className="action-tab"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              gno.land <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        {/* Inline Wallet / TX Notices */}
        {walletMsg && (
          <div className="console-notice warn" style={{ margin: "0 0 16px" }}>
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
          <div className={`console-notice ${lastTx.ok ? "ok" : "err"} mono`} style={{ margin: "0 0 16px" }}>
            <span>{lastTx.message}</span>
            {lastTx.hash && <span style={{ opacity: 0.85 }}>TX: {lastTx.hash}</span>}
          </div>
        )}

        {/* TAB 1: Overview & Switchboard */}
        {section === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <section className="console-panel">
              <div className="topo-grid">
                <div className="topo-node">
                  <div className="topo-label">Permanent link</div>
                  <div className="mono topo-title">:app/{appID}</div>
                  <div className="mono topo-meta">Never breaks on upgrade</div>
                </div>

                <div className="topo-connector" aria-hidden="true">
                  <div className="topo-line" style={{ background: isWired ? "var(--accent-lime)" : "var(--border-strong)" }} />
                </div>

                <div className="topo-node gate">
                  <div className="topo-label">Safety gate</div>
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
            </section>

            {/* Live Permanent Route Preview */}
            <section className="console-panel">
              <div className="console-panel-head">
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 500 }}>Live page served at :app/{appID}</h2>
                  <p className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 2 }}>
                    Active version: {activeVer || "Not wired yet"}
                  </p>
                </div>
                <input
                  type="text"
                  value={subRoute}
                  onChange={(e) => setSubRoute(e.target.value)}
                  placeholder="Sub-route (e.g. stats)"
                  className="sidebar-input mono subroute-input"
                />
              </div>
              <MarkdownView content={rawPages.app} />
            </section>
          </div>
        )}

        {/* TAB 2: On-Chain Safety Checks */}
        {section === "checks" && (
          <section className="console-panel">
            <div className="console-panel-head">
              <h2 style={{ fontSize: 16, fontWeight: 500 }}>Latest Verification Receipt</h2>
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
                    <span>All {lastReport.checks} safety checks passed on gnoland-1. Traffic flipped cleanly.</span>
                  </div>
                ) : (
                  <table className="diff-table mono" style={{ marginTop: 0 }}>
                    <thead>
                      <tr>
                        <th>Check</th>
                        <th>Rule</th>
                        <th>Expected</th>
                        <th>Found</th>
                        <th>Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lastReport.violations.map((v) => (
                        <tr key={v.key}>
                          <td>{v.key}</td>
                          <td style={{ color: "var(--ink-muted)" }}>{v.rule}</td>
                          <td>{v.expected}</td>
                          <td style={{ color: "var(--accent-orange)" }}>{v.actual}</td>
                          <td style={{ color: "var(--ink-secondary)" }}>{v.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              ) : (
                <p style={{ fontSize: 14, color: "var(--ink-muted)" }}>
                  No upgrade check recorded yet for <span className="mono">{appID}</span>. Use the left sidebar to run{" "}
                  <strong>Test Broken v2 (Brake)</strong> or <strong>Ship Valid v2</strong>.
                </p>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: Revision & Refusal History */}
        {section === "history" && (
          <section className="console-panel">
            <div className="console-panel-head">
              <h2 style={{ fontSize: 16, fontWeight: 500 }}>Immutable On-Chain Audit Log</h2>
              <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                {auditEntries.length} events
              </span>
            </div>
            <div className="timeline-list">
              {auditEntries.length === 0 ? (
                <div style={{ padding: 24, fontSize: 14, color: "var(--ink-muted)" }}>
                  No audit events yet for <span className="mono">{appID}</span>.
                </div>
              ) : (
                auditEntries.map((entry) => (
                  <div key={`${entry.seq}-${entry.action}`} className="timeline-item">
                    <span className="timeline-dot" style={{ background: actionColor(entry.action) }} />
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
        )}

        {/* TAB 4: CLI & Raw gnoweb */}
        {section === "cli" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <section className="console-panel">
              <div className="console-panel-head">
                <h2 style={{ fontSize: 16, fontWeight: 500 }}>Direct gnokey CLI commands (gnoland-1)</h2>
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
                      {copiedCmd === item.id ? <Check size={14} className="text-lime" /> : <Copy size={14} />}
                      {copiedCmd === item.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                ))}
              </div>
            </section>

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
                  :app/{appID}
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
          </div>
        )}
      </main>
    </div>
  );
};
