import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Copy, Check, RefreshCw, Wallet, Terminal } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { MAINNET_GNOWEB_URL, MAINNET_ROUTER_PATH } from "../data/cutoverEngine";
import {
  AdenaAccount,
  buildGnokeyCommand,
  connectAdena,
  executeRealmCall,
  isAdenaInstalled,
  queryActiveVersion,
  queryChainHeight,
  queryRender,
  REALM_PATHS,
  TxReceipt,
} from "../data/gnoClient";

type ConsoleTab = "dashboard" | "app" | "audit";

interface ConsoleViewProps {
  onBack: () => void;
}

export const ConsoleView: React.FC<ConsoleViewProps> = ({ onBack }) => {
  const [appID, setAppID] = useState("treasury");
  const [subRoute, setSubRoute] = useState("");
  const [tab, setTab] = useState<ConsoleTab>("dashboard");

  const [height, setHeight] = useState<string | null>(null);
  const [activeVer, setActiveVer] = useState<string | null>(null);
  const [rendered, setRendered] = useState<string>("Loading live gnoland-1 state...");
  const [renderOk, setRenderOk] = useState(true);
  const [loading, setLoading] = useState(false);

  const [account, setAccount] = useState<AdenaAccount | null>(null);
  const [walletMsg, setWalletMsg] = useState<string | null>(null);
  const [txPending, setTxPending] = useState(false);
  const [lastTx, setLastTx] = useState<TxReceipt | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const refreshChain = useCallback(async () => {
    setLoading(true);
    const [h, ver] = await Promise.all([
      queryChainHeight(),
      queryActiveVersion(appID),
    ]);
    setHeight(h);
    setActiveVer(ver);

    let path = "";
    if (tab === "app") {
      path = subRoute.trim() ? `app/${appID}/${subRoute.trim().replace(/^\/+/, "")}` : `app/${appID}`;
    } else if (tab === "audit") {
      path = `audit/${appID}`;
    }

    const res = await queryRender(MAINNET_ROUTER_PATH, path);
    setRenderOk(res.ok);
    setRendered(res.data || "(empty output)");
    setLoading(false);
  }, [appID, subRoute, tab]);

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
      setWalletMsg("Connect Adena Wallet first to sign and broadcast real gnoland-1 transactions.");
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

  const cliCommands = [
    { id: "broken", label: "Brake: Promote Broken v2", cmd: buildGnokeyCommand("Promote", [appID, "v2.0.0-broken"]) },
    { id: "valid", label: "Accelerator: Promote Valid v2", cmd: buildGnokeyCommand("Promote", [appID, "v2.0.0-valid"]) },
    { id: "rollback", label: "Undo: Rollback 1-Tx", cmd: buildGnokeyCommand("Rollback", [appID]) },
  ];

  return (
    <div className="console-page">
      {/* Top Console Header */}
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
              <span>{isAdenaInstalled() ? "Connect Adena" : "Connect Adena"}</span>
            </button>
          )}
        </div>
      </header>

      <main className="console-main">
        {/* Top Row: Target App + Live On-Chain Actions */}
        <section className="console-panel">
          <div className="console-panel-head">
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em" }}>
                Mainnet Control Plane
              </h1>
              <p className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                {MAINNET_ROUTER_PATH}
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <a
                href={MAINNET_GNOWEB_URL}
                target="_blank"
                rel="noreferrer"
                className="action-tab"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                Open in gnoweb <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                className="action-tab"
                onClick={refreshChain}
                disabled={loading}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <RefreshCw size={14} className={loading ? "spin" : ""} />
                Refresh
              </button>
            </div>
          </div>

          {/* App Selector + Live Active Version */}
          <div className="console-controls">
            <label className="console-field">
              <span>App ID</span>
              <input
                type="text"
                value={appID}
                onChange={(e) => setAppID(e.target.value)}
                placeholder="treasury"
                className="mono"
              />
            </label>

            <label className="console-field">
              <span>Sub-route (for App view)</span>
              <input
                type="text"
                value={subRoute}
                onChange={(e) => setSubRoute(e.target.value)}
                placeholder="balances, stats, about"
                className="mono"
              />
            </label>

            <div className="console-stat">
              <span>Live active version</span>
              <strong className="mono" style={{ color: activeVer ? "var(--accent-lime)" : "var(--ink-secondary)" }}>
                {activeVer || "Not wired yet"}
              </strong>
            </div>
          </div>

          {/* Real Mainnet Transaction Buttons */}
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
              Promote Valid v2 (Accelerator)
            </button>
            <button
              type="button"
              disabled={txPending}
              className="action-tab rollback"
              onClick={() => handleTx("Rollback", [appID])}
            >
              Rollback 1-Tx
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

        {/* Live On-Chain Output Viewer (Real vm/qrender from rpc.gno.land) */}
        <section className="console-panel">
          <div className="console-tabs" role="tablist" aria-label="Live mainnet render views">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "dashboard"}
              className={`console-tab ${tab === "dashboard" ? "active" : ""}`}
              onClick={() => setTab("dashboard")}
            >
              Control Plane (cutover:)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "app"}
              className={`console-tab ${tab === "app" ? "active" : ""}`}
              onClick={() => setTab("app")}
            >
              Permanent Route (:app/{appID}{subRoute ? `/${subRoute}` : ""})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "audit"}
              className={`console-tab ${tab === "audit" ? "active" : ""}`}
              onClick={() => setTab("audit")}
            >
              Audit Ledger (:audit/{appID})
            </button>
          </div>

          <pre className={`console-output mono ${renderOk ? "" : "err"}`}>
            {rendered}
          </pre>
        </section>

        {/* Direct gnokey CLI Commands for Builders / Judges Without Adena */}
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
