import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Plus, RotateCcw, ShieldAlert, CheckCircle2 } from "lucide-react";
import { BrandMark, BrakeArtifact } from "./components/BrandMark";
import {
  BROKEN_V2_DIFF,
  GITHUB_URL,
  LiveMainnetState,
  MAINNET_DEPLOYMENTS,
  MAINNET_GNOWEB_URL,
  MAINNET_ROUTER_PATH,
  probeMainnetRouter,
  VALID_V2_DIFF,
} from "./data/cutoverEngine";

type ProofMode = "broken" | "valid" | "rollback";

export default function App() {
  const prefersReduced = useReducedMotion();

  // Interactive Hero Permanent Route toggle
  const [heroVer, setHeroVer] = useState<"v1" | "v2">("v1");

  // Interactive Section 3 Brake vs. Accelerator Proof state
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
      // Brake keeps traffic pinned safely on v1.0.0
      setActiveRealm("v1.0.0");
    } else if (mode === "valid") {
      // Accelerator flips traffic atomically to v2.0.0-valid
      setActiveRealm("v2.0.0-valid");
    } else {
      // 1-tx atomic rollback restores v1.0.0
      setActiveRealm("v1.0.0");
    }
  };

  // Scroll-linked motion refs (reanimate motion-faithful)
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

  return (
    <div>
      {/* Centered Floating Pill Navbar */}
      <header className="nav-wrap">
        <nav className="nav-pill" aria-label="Primary navigation">
          <div className="nav-group">
            <a className="nav-link" href="#guarantees">Guarantees</a>
            <a className="nav-link" href="#invariants">Invariants</a>
          </div>
          <a className="nav-brand" href="#top" aria-label="Groot home">
            <BrandMark size={24} />
            <span className="nav-brand-text">Groot</span>
          </a>
          <div className="nav-group">
            <a className="nav-link" href="#proof">Live proof</a>
            <a className="nav-link" href="#mainnet">Mainnet</a>
          </div>
        </nav>
      </header>

      {/* Section 1: Monumental Split-Depth Hero (Panel 1) */}
      <section id="top" ref={heroRef} className="hero">
        <div className="hero-stage">
          <motion.h1
            className="hero-word-left"
            style={{ x: leftWordX }}
          >
            Upgrade<br />Realms
          </motion.h1>

          <motion.div
            className="device-shell"
            style={{ rotate: deviceRotate, y: deviceY }}
          >
            <div className="device-screen">
              <div className="device-notch" />
              <div className="device-url-bar mono">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <span
                    className="device-dot"
                    style={{ background: heroVer === "v2" ? "#047857" : "#1D4ED8" }}
                  />
                  gno.land/r/g1ek9u.../cutover
                </span>
                <span style={{ color: "#52565e" }}>:app/treasury</span>
              </div>

              <div className="device-seg" role="tablist" aria-label="Active version preview">
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroVer === "v1"}
                  className={heroVer === "v1" ? "active" : ""}
                  onClick={() => setHeroVer("v1")}
                >
                  v1.0.0 Blue
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={heroVer === "v2"}
                  className={heroVer === "v2" ? "active" : ""}
                  onClick={() => setHeroVer("v2")}
                >
                  v2.0.0 Green
                </button>
              </div>

              <div className="device-card">
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
                  Community Treasury
                </div>
                <div className="mono" style={{ fontSize: 12, color: "#52565e", marginBottom: 10 }}>
                  {heroVer === "v1" ? "Active realm: treasury_v1" : "Active realm: treasury_v2_valid"}
                </div>
                <div className="device-row">
                  <span style={{ color: "#52565e" }}>Total supply</span>
                  <span className="mono" style={{ fontWeight: 500 }}>10,000 GNOT</span>
                </div>
                <div className="device-row">
                  <span style={{ color: "#52565e" }}>Members</span>
                  <span className="mono" style={{ fontWeight: 500 }}>{heroVer === "v1" ? "42" : "45 (+3)"}</span>
                </div>
                <div className="device-row">
                  <span style={{ color: "#52565e" }}>Protocol fee</span>
                  <span className="mono" style={{ fontWeight: 500 }}>{heroVer === "v1" ? "25 bps" : "20 bps"}</span>
                </div>
                <div className="device-row">
                  <span style={{ color: "#52565e" }}>Routes</span>
                  <span className="mono" style={{ fontSize: 12 }}>
                    {heroVer === "v1" ? "/balances, /about" : "/balances, /about, /stats"}
                  </span>
                </div>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: "#52565e",
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "4px 4px 0",
                }}
              >
                <span>Permanent gnoweb URL</span>
                <span className="mono" style={{ color: heroVer === "v2" ? "#047857" : "#111214" }}>
                  {heroVer === "v2" ? "Flipped in 1 tx" : "Zero broken links"}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero-word-right"
            style={{ x: rightWordX }}
            aria-hidden="true"
          >
            Zero<br />Breakage
          </motion.div>
        </div>

        <div className="hero-vignette" />

        <div className="hero-cta-wrap">
          <a
            className="cta-grad-btn"
            href={MAINNET_GNOWEB_URL}
            target="_blank"
            rel="noreferrer"
          >
            Open Live Mainnet Realm
            <span className="cta-plus">
              <Plus size={16} strokeWidth={1.75} />
            </span>
          </a>
          <p className="hero-sub">
            Blue/green canary router deployed on Gno.land mainnet (gnoland-1)
          </p>
        </div>
      </section>

      {/* Section 2: Fanned 3-Card Guarantee Stack (Panel 2) */}
      <section id="guarantees" className="section-values">
        <h2 className="section-heading">Immutable code, safe upgrades</h2>
        <p className="section-lead">
          Every Gno realm is immutable by design. Groot keeps one permanent gnoweb address while enforcing deterministic state invariants before traffic ever flips.
        </p>

        <div id="invariants" className="fanned-grid">
          {/* Card 1: Permanent URLs (Studio Rail Prism Image) */}
          <article className="fan-card photo fan-card-1">
            <img
              src="/images/card-permanent-url.jpg"
              alt="Machined steel parallel rail with smoked optical prism splitting a lime alignment beam"
            />
            <div className="fan-card-body">
              <h3>Permanent URLs</h3>
              <p>
                One gnoweb route serves users forever across v1 through v5. No stranded bookmarks or fragmented liquidity.
              </p>
            </div>
          </article>

          {/* Card 2: Center Dark Gradient-Border Invariants Card */}
          <article className="fan-card center-spec fan-card-2">
            <div>
              <h3>
                <span style={{ color: "var(--accent-lime)" }}>Shadow invariants:</span>{" "}
                Block broken upgrades on-chain
              </h3>
              <p style={{ marginTop: 10 }}>
                Before flipping traffic, <span className="mono">p/cutover.Verify</span> checks the Green candidate against live Blue state and logs every violation permanently.
              </p>
            </div>

            <ul className="rule-list mono">
              <li className="rule-item">
                <span>total_supply</span>
                <span style={{ color: "var(--accent-lime)" }}>EXACT_MATCH</span>
              </li>
              <li className="rule-item">
                <span>member_count</span>
                <span style={{ color: "var(--accent-lime)" }}>NO_DECREASE</span>
              </li>
              <li className="rule-item">
                <span>fee_bps</span>
                <span style={{ color: "var(--accent-amber)" }}>MAX_VALUE &lt;= 100</span>
              </li>
              <li className="rule-item">
                <span>/balances</span>
                <span style={{ color: "var(--accent-orange)" }}>REQUIRED_ROUTE</span>
              </li>
            </ul>
          </article>

          {/* Card 3: 1-Tx Atomic Rollback (Studio Escapement Image) */}
          <article className="fan-card photo fan-card-3">
            <img
              src="/images/card-atomic-rollback.jpg"
              alt="Brushed titanium mechanical interlocking escapement behind smoked glass with amber glow"
            />
            <div className="fan-card-body">
              <h3>1-Tx Atomic Rollback</h3>
              <p>
                Every promotion stores the last verified Blue pointer. Restore the prior realm in a single transaction if production behaves unexpectedly.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Section 3: Tilted Live Proof Stage + Vertical Light Streaks (Panel 3) */}
      <section id="proof" ref={proofRef} className="section-proof">
        <div className="streak" style={{ left: "14%", top: "12%", height: 220 }} />
        <div className="streak" style={{ left: "22%", bottom: "16%", height: 140 }} />
        <div className="streak" style={{ right: "18%", top: "10%", height: 240 }} />
        <div className="streak" style={{ right: "12%", bottom: "18%", height: 160 }} />

        <div className="proof-wrap">
          <h2 className="section-heading">Brake the leak, ship the fix</h2>
          <p className="section-lead">
            Test both halves of the mechanism right here. The broken Green realm leaks 500 GNOT and drops /balances; the valid Green realm passes all checks and flips in one transaction.
          </p>

          <div className="proof-stage-grid">
            <motion.div className="floating-cube" style={{ y: cubeY }}>
              <img
                src="/images/artifact-verified-pass.jpg"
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
                    Interactive Invariant Gate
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
                        ? "probing gnoland-1..."
                        : "deployed #2,332,645 (GPAS enabling)"}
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
                  Promote Broken v2 (Brake)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={proofMode === "valid"}
                  className={`action-tab accel ${proofMode === "valid" ? "active" : ""}`}
                  onClick={() => handleProofAction("valid")}
                >
                  Promote Valid v2 (Accelerator)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={proofMode === "rollback"}
                  className={`action-tab rollback ${proofMode === "rollback" ? "active" : ""}`}
                  onClick={() => handleProofAction("rollback")}
                >
                  Rollback 1-Tx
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
                      <ShieldAlert size={18} color="#FF4D1C" strokeWidth={1.75} />
                    ) : proofMode === "valid" ? (
                      <CheckCircle2 size={18} color="#5CE61C" strokeWidth={1.75} />
                    ) : (
                      <RotateCcw size={18} color="#FFFFFF" strokeWidth={1.75} />
                    )}
                    <span className="mono" style={{ fontSize: 13, fontWeight: 500 }}>
                      {proofMode === "broken"
                        ? "BLOCKED: 4 invariant violations (active stays v1.0.0)"
                        : proofMode === "valid"
                          ? "PASS: atomic cutover v1.0.0 -> v2.0.0-valid"
                          : "ROLLED_BACK: restored v1.0.0 in 1 tx"}
                    </span>
                  </div>
                  <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    Active: <strong style={{ color: "#fff" }}>{activeRealm}</strong> · Audit entries: {auditCount}
                  </div>
                </div>

                <table className="diff-table mono">
                  <thead>
                    <tr>
                      <th>Key</th>
                      <th>Rule</th>
                      <th>Expected</th>
                      <th>Actual</th>
                      <th>Verdict</th>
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

      {/* Section 4: Full-Bleed Lime-to-Amber-to-Orange Aurora & Kinetic Marquee (Panel 4) */}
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
            Five packages compiled, tested across real realm boundaries, and deployed live on Gno.land mainnet at blocks #2,332,645 through #2,332,657.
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
              Source on GitHub <ArrowUpRight size={15} strokeWidth={1.75} />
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
          {MAINNET_DEPLOYMENTS.slice(0, 3).map((d) => (
            <span key={d.pkg}>
              {d.pkg} <span style={{ color: "var(--ink-secondary)" }}>{d.block}</span>
            </span>
          ))}
        </div>
      </footer>
    </div>
  );
}
