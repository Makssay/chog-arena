import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, CalendarBlank, CaretDown, CaretUp,
  ChartLineUp, CrownSimple, IdentificationCard, Info, MagnifyingGlass, Pizza, X,
} from "@phosphor-icons/react";
import { ChogCardPage } from "./ChogCardPage.jsx";

const PAGE_SIZE = 10;
const SORTS = [
  { key: "views", label: "Views" },
  { key: "likes", label: "Likes" },
  { key: "posts", label: "Posts" },
  { key: "reply", label: "Replies" },
  { key: "repost", label: "Reposts" },
];
const columns = [
  { key: "posts", label: "Posts" },
  { key: "likes", label: "Likes" },
  { key: "reply", label: "Replies" },
  { key: "repost", label: "Reposts" },
  { key: "views", label: "Views" },
];
const formatNumber = new Intl.NumberFormat("en-US");

function highResPfp(url) {
  return String(url || "").replace(/_(normal|bigger|mini)(\.(?:jpe?g|png|webp))(\?.*)?$/i, "_400x400$2$3");
}

function Avatar({ user, size = "md" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={"avatar avatar--" + size}>
      {!failed && user.pfp ? (
        <img
          src={highResPfp(user.pfp)}
          alt={"@" + user.username + " profile picture"}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{user.username.slice(0, 1).toUpperCase()}</span>
      )}
    </span>
  );
}

function SortMarker({ active, direction }) {
  if (!active) return null;
  return direction === "desc" ? (
    <CaretDown weight="bold" aria-hidden="true" />
  ) : (
    <CaretUp weight="bold" aria-hidden="true" />
  );
}

function PodiumCard({ user, place }) {
  if (!user) return null;
  const placeLabel = ["first", "second", "third"][place - 1];
  return (
    <article className={"podium-card podium-card--" + placeLabel}>
      <span className="podium-place">{place}</span>
      <Avatar user={user} size={place === 1 ? "hero" : "xl"} />
      <a className="podium-user" href={"https://x.com/" + user.username} target="_blank" rel="noreferrer">
        @{user.username}
      </a>
      <strong>{formatNumber.format(user.views)}</strong>
      <span>views</span>
    </article>
  );
}

export function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("views");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [donationCopied, setDonationCopied] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const updateRoute = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", updateRoute);
    return () => window.removeEventListener("popstate", updateRoute);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/users.json")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load leaderboard data");
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setUsers(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => { cancelled = true; };
  }, []);

  const rankedUsers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...users]
      .filter((user) => !normalized || user.username.toLowerCase().includes(normalized))
      .sort((a, b) => {
        const delta = Number(a[sortKey]) - Number(b[sortKey]);
        if (delta === 0) return a.username.localeCompare(b.username);
        return sortDirection === "desc" ? -delta : delta;
      });
  }, [users, query, sortKey, sortDirection]);

  useEffect(() => setPage(1), [query, sortKey, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(rankedUsers.length / PAGE_SIZE));
  const pageUsers = rankedUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const topThree = useMemo(
    () => [...users].sort((a, b) => b.views - a.views).slice(0, 3),
    [users],
  );
  const totalPosts = useMemo(
    () => users.reduce((total, user) => total + Number(user.posts || 0), 0),
    [users],
  );

  function selectSort(key) {
    if (sortKey === key) {
      setSortDirection((current) => (current === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  }

  function navigate(path) {
    window.history.pushState({}, "", path);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (route === "/chog-card") {
    return <ChogCardPage users={users} status={status} onBack={() => navigate("/")} />;
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar-branding">
          <button className="brand" type="button" onClick={() => searchRef.current?.focus()}>CHOG ARENA</button>

        </div>
        <label className="search-field top-search">
          <MagnifyingGlass size={21} weight="bold" aria-hidden="true" />
          <span className="sr-only">Search username</span>
          <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by username" autoComplete="off" />
        </label>
        <span className="updated"><CalendarBlank aria-hidden="true" /><span>Oct 20, 2025</span> — Aug 19, 2026 <i /></span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-art hero-art--left" src="/assets/chog1.png" alt="Chog meditating" />
        <img className="hero-art hero-art--right" src="/assets/chog2.png" alt="Chog peeking through an opening" />
        <div className="hero-copy">
          <span className="eyebrow"><ChartLineUp aria-hidden="true" /> @ChogNFT community signal</span>
          <h1 id="hero-title"><span>CHOG</span> LEADERBOARD</h1>
          <p>Posts and quote posts mentioning @ChogNFT</p>
        </div>
        <div className="podium" aria-label="Top three users by views">
          <PodiumCard user={topThree[1]} place={2} />
          <PodiumCard user={topThree[0]} place={1} />
          <PodiumCard user={topThree[2]} place={3} />
        </div>
      </section>

<section className="leaderboard" aria-labelledby="leaderboard-title">
        <div className="leaderboard-entry">
          <button className="card-nav" type="button" onClick={() => navigate("/chog-card")}>
            <IdentificationCard weight="fill" aria-hidden="true" /> CHOG CARD
          </button>
          <button className="donate-button" type="button" onClick={() => setDonateOpen((current) => !current)}><Pizza weight="fill" aria-hidden="true" /> DONATE</button>
        </div>
        {donateOpen && (
          <aside className="donate-panel">
            <div><span>Support the arena</span><strong>Buy the builder a pizza :3</strong><p>If you enjoyed this and have a little to spare, you can support my work by sending me something for pizza.</p></div>
            <div className="donate-address"><span>EVM</span><code>0xf337687dD73c1A13EFE39393a000f55a95B1ac54</code><button type="button" onClick={async () => { await navigator.clipboard.writeText("0xf337687dD73c1A13EFE39393a000f55a95B1ac54"); setDonationCopied(true); window.setTimeout(() => setDonationCopied(false), 1600); }}>{donationCopied ? "COPIED" : "COPY"}</button></div>
          </aside>
        )}
        <p className="twitter-note"><Info weight="fill" aria-hidden="true" /> Some posts may be missing due to X/Twitter limitations — not my fault :3</p>
        <div className="table-frame">
          {status === "loading" && <div className="table-message">Loading the Chog timeline...</div>}
          {status === "error" && <div className="table-message table-message--error">The timeline slipped. Refresh to try again.</div>}
          {status === "ready" && rankedUsers.length === 0 && <div className="table-message">No chogger found for "{query}".</div>}
          {status === "ready" && rankedUsers.length > 0 && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th className="rank-column" scope="col">Rank</th>
                    <th className="user-column" scope="col">User</th>
                    {columns.map((column) => (
                      <th key={column.key} scope="col">
                        <button type="button" onClick={() => selectSort(column.key)}>
                          {column.label}
                          <SortMarker active={sortKey === column.key} direction={sortDirection} />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageUsers.map((user, index) => {
                    const rank = (page - 1) * PAGE_SIZE + index + 1;
                    return (
                      <tr key={user.username} className={rank <= 3 && !query ? "top-row" : ""}>
                        <td className="rank-cell">
                          <strong>{rank}</strong>
                          {rank === 1 && !query && <CrownSimple size={22} weight="fill" aria-label="Top ranked" />}
                        </td>
                        <td>
                          <a className="user-cell" href={"https://x.com/" + user.username} target="_blank" rel="noreferrer">
                            <Avatar user={user} />
                            <span>@{user.username}</span>
                          </a>
                        </td>
                        <td>{formatNumber.format(user.posts)}</td>
                        <td>{formatNumber.format(user.likes)}</td>
                        <td>{formatNumber.format(user.reply)}</td>
                        <td>{formatNumber.format(user.repost)}</td>
                        <td className="views-cell">{formatNumber.format(user.views)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <footer className="table-footer">
            <p><img src="/assets/main-chog.jpg" alt="" /> {formatNumber.format(totalPosts)} posts indexed <span>•</span> {formatNumber.format(users.length)} choggers <button className="about-link" type="button" onClick={() => setAboutOpen(true)}>About data</button></p>
            <div className="pagination" aria-label="Pagination">
              <span>Page {page} of {totalPages}</span>
              <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)} aria-label="Previous page"><ArrowLeft /></button>
              <button type="button" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)} aria-label="Next page"><ArrowRight /></button>
            </div>
          </footer>
        </div>
      </section>

      {aboutOpen && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={() => setAboutOpen(false)}>
          <section className="about-dialog" role="dialog" aria-modal="true" aria-labelledby="about-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="dialog-close" type="button" onClick={() => setAboutOpen(false)} aria-label="Close about dialog"><X /></button>
            <img src="/assets/multi-chog.jpg" alt="A crowd of Chog characters flying together" />
            <span className="section-kicker">About the arena</span>
            <h2 id="about-title">Built for the Chog timeline.</h2>
            <p>This leaderboard counts original posts and quote posts mentioning @ChogNFT. Replies and plain reposts are excluded. Choose any metric to rerank the community.</p>
          </section>
        </div>
      )}
    </main>
  );
}
