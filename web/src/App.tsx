import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Plus, RotateCcw, ShieldAlert, CheckCircle2 } from "lucide-react";
import { BrandMark, BrakeArtifact } from "./components/BrandMark";
import { ConsoleView } from "./components/ConsoleView";
import {
  BROKEN_V2_DIFF,
  GITHUB_URL,
  LiveMainnetState,
  MAINNET_ADDR,
  MAINNET_DEPLOYMENTS,
  MAINNET_GNOWEB_URL,
  MAINNET_ROUTER_PATH,
  probeMainnetRouter,
  VALID_V2_DIFF,
} from "./data/cutoverEngine";

type ProofMode = "broken" | "valid" | "rollback";

export default function App() {
  const prefersReduced = useReducedMotion();

  const [view, setView] = useState<"landing" | "console">(
    typeof window !== "undefined" && window.location.hash === "#/console" ? "console" : "landing"
  );

  useEffect(() => {
    const onHash = () => {
      setView(window.location.hash === "#/console" ? "console" : "landing");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const openConsole = () => {
    window.location.hash = "#/console";
    setView("console");
    window.scrollTo(0, 0);
  };

  const openLanding = () => {
    window.location.hash = "";
    setView("landing");
    window.scrollTo(0, 0);
  };

  const [heroVer, setHeroVer] = useState<"v1" | "v2">("v1");
  const [proofMode, setProofMode] = useState<ProofMode>("broken");
  const [activeRealm, setActiveRealm] = useState<string>("v1.0.0");
  const [auditCount, setAuditCount] = useState<number>(3);
  const [liveState, setLiveState] = useState<LiveMainnetState>({ status: "checking" });

  useEffect(() => {
    probeMainnetRouter().then(setLiveState);
  }, []);

  const handleProofAction = (mode: ProofMode) => {
    setProofMode(mode);
    setAuditCount((c) => c + 1);
    if (mode === "broken") {
      setActiveRealm("v1.0.0");
    } else if (mode === "valid") {
      setActiveRealm("v2.0.0-valid");
    } else {
      setActiveRealm("v1.0.0");
    }
  };

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const leftWordX = useTransform(heroScroll, [0, 1], [0, prefersReduced ? 0 : -36]);
  const rightWordX = useTransform(heroScroll, [0, 1], [0, prefersReduced ? 0 : 36]);
  const deviceRotate = useTransform(heroScroll, [0, 0.7], [prefersReduced ? 0 : -5, 0]);
  const deviceY = useTransform(heroScroll, [0, 1], [0, prefersReduced ? 0 : -24]);

  const proofRef = useRef<HTMLElement>(null);
  const { scrollYProgress: proofScroll } = useScroll({
    target: proofRef,
    offset: ["start end", "end start"],
  });
  const consoleRotate = useTransform(proofScroll, [0.1, 0.5], [prefersReduced ? 0 : 4.5, 0]);
  const cubeY = useTransform(proofScroll, [0, 1], [prefersReduced ? 0 : 32, prefersReduced ? 0 : -32]);
  const brakeY = useTransform(proofScroll, [0, 1], [prefersReduced ? 0 : -28, prefersReduced ? 0 : 28]);

  const auroraRef = useRef<HTMLElement>(null);
  const { scrollYProgress: auroraScroll } = useScroll({
    target: auroraRef,
    offset: ["start end", "end start"],
  });
  const marqueeX = useTransform(auroraScroll, [0, 1], ["2%", prefersReduced ? "2%" : "-16%"]);

  const diffRows = proofMode === "broken" ? BROKEN_V2_DIFF : VALID_V2_DIFF;

  if (view === "console") {
    return <ConsoleView onBack={openLanding} />;
  }

  return (
    <div>
      {/* Centered Floating Pill Navbar */}
      <header className="nav-wrap">
        <nav className="nav-pill" aria-label="Primary navigation">
          <div className="nav-group">
            <a className="nav-link" href="#guarantees">Why Groot</a>
            <a className="nav-link" href="#proof">Try it live</a>
          </div>
          <a className="nav-brand" href="#top" aria-label="Groot home">
            <BrandMark size={24} />
            <span className="nav-brand-text">Groot</span>
          </a>
          <div className="nav-group">
            <a className="nav-link" href="#how">How it works</a>
            <button type="button" className="nav-link" style={{ color: "var(--accent-lime)" }} onClick={openConsole}>
              Console
            </button>
          </div>
        </nav>
      </header>

      {/* Section 1: Monumental Split-Depth Hero */}
      <section id="top" ref={heroRef} className="hero">
        <div className="hero-stage">
          <motion.h1 className="hero-word-left" style={{ x: leftWordX }}>
            Upgrade<br />Realms
          </motion.h1>

          <motion.div className="device-shell" style={{ rotate: deviceRotate, y: deviceY }}>
            <div className="device-screen">
              <div className="device-notch" />
              <div className="device-url-bar mono">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <span
                    className="device-dot"
                    style={{ background: heroVer === "v2" ? "var(--signal-emerald)" : "var(--signal-blue)" }}
                  />
                  gno.land/r/g1ek9u.../cutover
                </span>
                <span className="text-dark-muted">:app/treasury</span>
              </div>

              <div className="device-seg" role="tablist" aria-label="Active version preview">
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroVer === "v1"}
                  className={heroVer === "v1" ? "active" : ""}
                  onClick={() => setHeroVer("v1")}
                >
                  v1.0.0 Live
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroVer === "v2"}
                  className={heroVer === "v2" ? "active" : ""}
                  onClick={() => setHeroVer("v2")}
                >
                  v2.0.0 Upgraded
                </button>
              </div>

              <div className="device-card">
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
                  Community Treasury
                </div>
                <div className="mono text-dark-muted" style={{ fontSize: 12, marginBottom: 10 }}>
                  {heroVer === "v1" ? "Serving: treasury_v1" : "Serving: treasury_v2_valid"}
                </div>
                <div className="device-row">
                  <span className="text-dark-muted">Total balance</span>
                  <span className="mono" style={{ fontWeight: 500 }}>10,000 GNOT</span>
                </div>
                <div className="device-row">
                  <span className="text-dark-muted">Members</span>
                  <span className="mono" style={{ fontWeight: 500 }}>{heroVer === "v1" ? "42" : "45 (+3)"}</span>
                </div>
                <div className="device-row">
                  <span className="text-dark-muted">Fee</span>
                  <span className="mono" style={{ fontWeight: 500 }}>{heroVer === "v1" ? "0.25%" : "0.20%"}</span>
                </div>
                <div className="device-row">
                  <span className="text-dark-muted">Pages</span>
                  <span className="mono" style={{ fontSize: 12 }}>
                    {heroVer === "v1" ? "/balances, /about" : "/balances, /about, /stats"}
                  </span>
                </div>
              </div>

              <div
                className="text-dark-muted"
                style={{
                  fontSize: 12,
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "4px 4px 0",
                }}
              >
                <span>Same permanent link</span>
                <span className="mono" style={{ color: heroVer === "v2" ? "var(--signal-emerald)" : "var(--ink-dark)" }}>
                  {heroVer === "v2" ? "Switched in 1 tx" : "Zero broken links"}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div className="hero-word-right" style={{ x: rightWordX }} aria-hidden="true">
            Zero<br />Breakage
          </motion.div>
        </div>

        <div className="hero-vignette" />

        <div className="hero-cta-wrap">
          <button type="button" className="cta-grad-btn" onClick={openConsole}>
            Open Live Mainnet Console
            <span className="cta-plus">
              <Plus size={16} strokeWidth={1.75} />
            </span>
          </button>
          <p className="hero-sub">
            Update smart contracts on Gno.land without breaking links or losing user data
          </p>
        </div>
      </section>

      {/* Section 2: Fanned 3-Card Guarantee Stack */}
      <section id="guarantees" className="section-values">
        <h2 className="section-heading">Why teams use Groot</h2>
        <p className="section-lead">
          Smart contracts on Gno.land cannot be edited after launch. Normally every bug fix means a brand-new URL. Groot keeps one permanent address and checks every update before it goes live.
        </p>

        <div id="invariants" className="fanned-grid">
          <article className="fan-card photo fan-card-1">
            <img
              src="./images/card-permanent-url.jpg"
              alt="Machined steel parallel rail with smoked optical prism splitting a lime alignment beam"
            />
            <div className="fan-card-body">
              <h3>One link that never changes</h3>
              <p>
                Share one gnoweb address once. Ship v2, v3, or v5 behind it without breaking bookmarks or asking users to migrate.
              </p>
            </div>
          </article>

          <article className="fan-card center-spec fan-card-2">
            <div>
              <h3>
                <span style={{ color: "var(--accent-lime)" }}>Automatic safety checks:</span>{" "}
                Block broken updates on-chain
              </h3>
              <p style={{ marginTop: 10 }}>
                Before switching traffic, Groot compares your new version against your live one and stops anything that loses funds, drops users, or breaks a page.
              </p>
            </div>

            <ul className="rule-list">
              <li className="rule-item">
                <span>Total balance stays exact</span>
                <span className="mono" style={{ color: "var(--accent-lime)", fontSize: 12 }}>EXACT_MATCH</span>
              </li>
              <li className="rule-item">
                <span>Member count never drops</span>
                <span className="mono" style={{ color: "var(--accent-lime)", fontSize: 12 }}>NO_DECREASE</span>
              </li>
              <li className="rule-item">
                <span>Fee stays at or below 1%</span>
                <span className="mono" style={{ color: "var(--accent-amber)", fontSize: 12 }}>MAX &lt;= 100</span>
              </li>
              <li className="rule-item">
                <span>Balances page stays live</span>
                <span className="mono" style={{ color: "var(--accent-orange)", fontSize: 12 }}>REQUIRED</span>
              </li>
            </ul>
          </article>

          <article className="fan-card photo fan-card-3">
            <img
              src="./images/card-atomic-rollback.jpg"
              alt="Brushed titanium mechanical interlocking escapement behind smoked glass with amber glow"
            />
            <div className="fan-card-body">
              <h3>Instant 1-click undo</h3>
              <p>
                Every upgrade remembers your last working version. If anything looks wrong after launch, flip back in one transaction.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Section 3: Interactive Live Proof Stage */}
      <section id="proof" ref={proofRef} className="section-proof">
        <div className="streak" style={{ left: "14%", top: "12%", height: 220 }} />
        <div className="streak" style={{ left: "22%", bottom: "16%", height: 140 }} />
        <div className="streak" style={{ right: "18%", top: "10%", height: 240 }} />
        <div className="streak" style={{ right: "12%", bottom: "18%", height: 160 }} />

        <div className="proof-wrap">
          <h2 className="section-heading">Stop bad updates, ship good ones</h2>
          <p className="section-lead">
            Try both sides right here. Click the broken update to watch Groot block a 500 GNOT leak, then click the fixed update to flip live in one step.
          </p>

          <div className="proof-stage-grid">
            <motion.div className="floating-cube" style={{ y: cubeY }}>
              <img
                src="./images/artifact-verified-pass.jpg"
                alt="Smoked glass and titanium cube with emerald lime core"
              />
            </motion.div>

            <motion.div className="floating-brake" style={{ y: brakeY }}>
              <BrakeArtifact />
            </motion.div>

            <motion.div className="proof-console" style={{ rotate: consoleRotate }}>
              <div className="proof-top">
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>
                    Live Upgrade Simulator
                  </div>
                  <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 2 }}>
                    {MAINNET_ROUTER_PATH}
                  </div>
                </div>
                <div className="mono" style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    className="device-dot"
                    style={{
                      background: liveState.status === "live" ? "var(--accent-lime)" : "var(--accent-amber)",
                    }}
                  />
                  <span>
                    {liveState.status === "live"
                      ? "gnoland-1 live"
                      : liveState.status === "checking"
                        ? "checking gnoland-1..."
                        : "deployed #2,332,645"}
                  </span>
                </div>
              </div>

              <div className="proof-actions" role="tablist" aria-label="Cutover actions">
                <button
                  type="button"
                  role="tab"
                  aria-selected={proofMode === "broken"}
                  className={`action-tab brake ${proofMode === "broken" ? "active" : ""}`}
                  onClick={() => handleProofAction("broken")}
                >
                  Try Broken v2 (Blocked)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={proofMode === "valid"}
                  className={`action-tab accel ${proofMode === "valid" ? "active" : ""}`}
                  onClick={() => handleProofAction("valid")}
                >
                  Ship Valid v2 (Instant Flip)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={proofMode === "rollback"}
                  className={`action-tab rollback ${proofMode === "rollback" ? "active" : ""}`}
                  onClick={() => handleProofAction("rollback")}
                >
                  Undo to v1 (1-Tx Rollback)
                </button>
              </div>

              <div className="proof-body">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    paddingBottom: 14,
                    borderBottom: "1px solid var(--border-hairline)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {proofMode === "broken" ? (
                      <ShieldAlert size={18} className="text-orange" strokeWidth={1.75} />
                    ) : proofMode === "valid" ? (
                      <CheckCircle2 size={18} className="text-lime" strokeWidth={1.75} />
                    ) : (
                      <RotateCcw size={18} strokeWidth={1.75} />
                    )}
                    <span style={{ fontSize: 14, fontWeight: 500 }}>
                      {proofMode === "broken"
                        ? "Blocked: 4 safety checks failed, so live users stay safely on v1.0.0."
                        : proofMode === "valid"
                          ? "Approved: all 4 checks passed and traffic flipped to v2.0.0-valid."
                          : "Rolled back: live traffic is safely back on v1.0.0 in one transaction."}
                    </span>
                  </div>
                  <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    Live now: <strong style={{ color: "#fff" }}>{activeRealm}</strong> · Audit log: {auditCount}
                  </div>
                </div>

                <table className="diff-table mono">
                  <thead>
                    <tr>
                      <th>Check</th>
                      <th>Rule</th>
                      <th>Expected</th>
                      <th>Found</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffRows.map((row) => (
                      <tr key={row.key}>
                        <td>{row.key}</td>
                        <td style={{ color: "var(--ink-muted)" }}>{row.rule}</td>
                        <td>{row.expected}</td>
                        <td style={{ color: row.status === "BLOCKED" ? "var(--accent-orange)" : "#fff" }}>
                          {row.actual}
                        </td>
                        <td
                          style={{
                            color: row.status === "BLOCKED" ? "var(--accent-orange)" : "var(--accent-lime)",
                            fontWeight: 500,
                          }}
                        >
                          {row.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 3.5: Sticky-Left / Flowing-Right 3-Step Hairline Ledger + Mainnet Receipts */}
      <section id="how" className="section-steps">
        <div className="ledger-split">
          <div className="ledger-sticky">
            <h2>How an upgrade works in three steps</h2>
            <p>
              No centralized servers, no manual user migrations, and no guesswork. Everything runs directly inside Gno.land realms and leaves a public record anyone can inspect.
            </p>
          </div>

          <div className="ledger-rows">
            <div className="ledger-row">
              <div className="ledger-num">01</div>
              <div>
                <h3>Set your permanent route and safety rules</h3>
                <p>
                  Register your v1 realm once on Groot and pick the rules that must never break: balance conservation, non-decreasing member counts, fee caps, and required gnoweb pages.
                </p>
              </div>
            </div>

            <div className="ledger-row">
              <div className="ledger-num">02</div>
              <div>
                <h3>Deploy and stage your v2 update safely</h3>
                <p>
                  Upload your upgraded v2 realm to Gno.land and stage it on Groot. Live users continue using v1 with zero interruption while v2 sits ready for inspection.
                </p>
              </div>
            </div>

            <div className="ledger-row">
              <div className="ledger-num">03</div>
              <div>
                <h3>Verify and switch in a single transaction</h3>
                <p>
                  Call <span className="mono">Promote</span>. If any safety rule fails, Groot refuses the switch and logs the exact mismatch on-chain. If all rules pass, your permanent link flips to v2 immediately—with 1-tx rollback always ready.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="receipts-box">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
            <h3 style={{ fontSize: 18, fontWeight: 500 }}>Verified Gno.land Mainnet Deployments (gnoland-1)</h3>
            <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
              Owner: {MAINNET_ADDR}
            </span>
          </div>
          <div className="receipts-grid mono">
            {MAINNET_DEPLOYMENTS.map((d) => (
              <div key={d.pkg} className="receipt-row">
                <span style={{ color: "#ffffff" }}>{d.pkg}</span>
                <span style={{ color: "var(--accent-lime)" }}>{d.block}</span>
                <span style={{ color: "var(--ink-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  tx: {d.txHash}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Full-Bleed Aurora & Kinetic Marquee */}
      <section id="mainnet" ref={auroraRef} className="section-aurora">
        <div className="aurora-beam" aria-hidden="true" />

        <motion.div className="marquee-track" style={{ x: marqueeX }}>
          <span className="marquee-word">Immutable</span>
          <span className="marquee-word" style={{ opacity: 0.55 }}>yet</span>
          <span className="marquee-word">upgradeable</span>
          <span className="marquee-word" style={{ opacity: 0.55 }}>on</span>
          <span className="marquee-word">gnoland-1</span>
        </motion.div>

        <div className="aurora-copy-block">
          <p>
            Built for the Gnome Tavern Hackathon. Five packages compiled, tested across real realm boundaries, and deployed live on Gno.land mainnet.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <a className="cta-grad-btn" href={MAINNET_GNOWEB_URL} target="_blank" rel="noreferrer">
              Inspect on gno.land
              <span className="cta-plus">
                <ArrowUpRight size={15} strokeWidth={1.75} />
              </span>
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "13px 20px",
                fontSize: 14,
                color: "rgba(255,255,255,0.88)",
              }}
            >
              Read source on GitHub <ArrowUpRight size={15} strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </section>

      {/* Quiet Mainnet Receipt Footer */}
      <footer className="footer-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#fff" }}>
          <BrandMark size={18} />
          <span style={{ fontWeight: 500 }}>Groot</span>
          <span style={{ color: "var(--ink-muted)" }}>Gnome Tavern Hackathon · gnoland-1</span>
        </div>
        <div className="mono" style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12 }}>
          <span>p/cutover #2,332,645</span>
          <span>r/cutover #2,332,648</span>
          <span>5 packages live</span>
        </div>
      </footer>
    </div>
  );
}
