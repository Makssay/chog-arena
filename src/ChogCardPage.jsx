import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowSquareOut, Check, Copy, MagnifyingGlass, ShareNetwork, Sparkle } from "@phosphor-icons/react";
import { renderChogCardPng } from "./cardPng.js";

const formatNumber = new Intl.NumberFormat("en-US");

function highResPfp(url) {
  return String(url || "").replace(/_(normal|bigger|mini)(\.(?:jpe?g|png|webp))(\?.*)?$/i, "_400x400$2$3");
}

export function ChogCardPage({ users, status, onBack }) {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState("idle");
  const [selected, setSelected] = useState(null);
  const [exportStatus, setExportStatus] = useState("idle");
  const timerRef = useRef(null);

  const ranks = useMemo(
    () => new Map([...users].sort((a, b) => Number(b.views) - Number(a.views)).map((user, index) => [user.username.toLowerCase(), index + 1])),
    [users],
  );

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function summon(event) {
    event.preventDefault();
    const handle = query.trim().replace(/^@/, "").toLowerCase();
    if (!handle || status !== "ready") return;
    setSelected(null);
    setPhase("loading");
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const match = users.find((user) => user.username.toLowerCase() === handle);
      setSelected(match || null);
      setPhase(match ? "ready" : "missing");
    }, 1700);
  }

  async function copyPng() {
    if (!selected || exportStatus === "working") return;
    setExportStatus("working");
    try {
      const rank = ranks.get(selected.username.toLowerCase());
      const blob = await renderChogCardPng(selected, rank);
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setExportStatus("copied");
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${selected.username}-chog-card.png`;
        link.click();
        URL.revokeObjectURL(url);
        setExportStatus("downloaded");
      }
    } catch {
      setExportStatus("error");
    }
    window.setTimeout(() => setExportStatus("idle"), 2200);
  }

  function shareOnX() {
    const text = `Check how many posts and views you collected from posts about @ChogNFT

https://chog-arena.vercel.app

Thanks for the work @Makssay_eth

@1stBenjaNAD @Toadster69`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  const metrics = selected ? [
    ["Posts", selected.posts],
    ["Likes", selected.likes],
    ["Replies", selected.reply],
    ["Reposts", selected.repost],
    ["Views", selected.views],
    ["Rank", `#${ranks.get(selected.username.toLowerCase())}`],
  ] : [];

  return (
    <main className="card-page">
      <header className="card-header">
        <button className="brand" type="button" onClick={onBack}>CHOG ARENA</button>
        <button className="back-link" type="button" onClick={onBack}><ArrowLeft weight="bold" /> Back to leaderboard</button>
      </header>

      <section className={`card-studio card-studio--${phase}`}>
        {(phase === "idle" || phase === "missing") && (
          <div className="card-intro">
            <span className="eyebrow"><Sparkle weight="fill" /> Chog identity machine</span>
            <h1>SUMMON YOUR <span>CHOG CARD</span></h1>
            <p>Enter your X username. We’ll pull your leaderboard stats and forge them into one very serious piece of timeline lore.</p>
            <form className="card-search" onSubmit={summon}>
              <label>
                <span className="sr-only">X username</span>
                <MagnifyingGlass weight="bold" aria-hidden="true" />
                <span className="at-sign">@</span>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="username" autoComplete="off" autoFocus />
              </label>
              <button type="submit" disabled={status !== "ready" || !query.trim()}>Create my card</button>
            </form>
            {status === "loading" && <p className="card-status">Loading the Chog archive...</p>}
            {status === "error" && <p className="card-status card-status--error">The archive is unavailable. Refresh and try again.</p>}
            {phase === "missing" && <p className="card-status card-status--error">No @{query.replace(/^@/, "")} in this leaderboard. Check the spelling or try another handle.</p>}
          </div>
        )}

        {phase === "loading" && (
          <div className="chog-loader" aria-live="polite">
            <img src="/assets/chog1.png" alt="" />
            <strong>Forging your Chog card...</strong>
            <div className="loading-steps" aria-hidden="true">
              <span>Reading the timeline</span>
              <span>Weighing the memes</span>
              <span>Consulting Chog</span>
            </div>
          </div>
        )}

        {phase === "ready" && selected && (
          <div className="card-result" aria-live="polite">
            <article className="chog-card">
              <div className="chog-card-image">
                <img src={highResPfp(selected.pfp)} alt={`@${selected.username} profile picture`} referrerPolicy="no-referrer" />
                <span>CHOG CARD</span>
                <b>#{ranks.get(selected.username.toLowerCase())}</b>
              </div>
              <div className="chog-card-data">
                <span className="chog-card-kicker">@ChogNFT community signal</span>
                <h2>@{selected.username}</h2>
                <div className="card-metrics">
                  {metrics.map(([label, value]) => <div key={label}><span>{label}</span><strong>{typeof value === "number" ? formatNumber.format(value) : value}</strong></div>)}
                </div>
                <a href={`https://x.com/${selected.username}`} target="_blank" rel="noreferrer">Open on X <ArrowSquareOut weight="bold" /></a>
              </div>
            </article>
            <div className="card-result-actions">
              <button className="copy-png" type="button" onClick={copyPng} disabled={exportStatus === "working"}>
                {exportStatus === "copied" || exportStatus === "downloaded" ? <Check weight="bold" /> : <Copy weight="bold" />}
                {exportStatus === "working" ? "CREATING PNG..." : exportStatus === "copied" ? "PNG COPIED" : exportStatus === "downloaded" ? "PNG DOWNLOADED" : exportStatus === "error" ? "TRY AGAIN" : "COPY PNG"}
              </button>
              <button className="share-x" type="button" onClick={shareOnX}><ShareNetwork weight="bold" /> SHARE ON X</button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}