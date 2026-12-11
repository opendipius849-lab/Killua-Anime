============================================================

import { useEffect, useMemo, useState } from "react";
import {
  Search, Menu, X, Play, Plus, Check, ChevronRight, Flame,
  Sparkles, CalendarDays, Star, ExternalLink, Heart, ArrowUpRight
} from "lucide-react";

const API = "https://api.jikan.moe/v4";

const GENRES = [
  { label: "All Anime", value: "" },
  { label: "Action", value: "1" },
  { label: "Adventure", value: "2" },
  { label: "Comedy", value: "4" },
  { label: "Drama", value: "8" },
  { label: "Fantasy", value: "10" },
  { label: "Romance", value: "22" },
  { label: "Sci-Fi", value: "24" },
  { label: "Thriller", value: "41" }
];

const PROVIDERS = [
  {
    name: "Crunchyroll",
    description: "Official anime streaming service",
    url: "https://www.crunchyroll.com/",
    className: "provider-orange"
  },
  {
    name: "Netflix",
    description: "Anime available in selected regions",
    url: "https://www.netflix.com/",
    className: "provider-red"
  },
  {
    name: "Prime Video",
    description: "Check anime availability in your region",
    url: "https://www.primevideo.com/",
    className: "provider-blue"
  },
  {
    name: "YouTube",
    description: "Look for official anime channels",
    url: "https://www.youtube.com/results?search_query=official+anime",
    className: "provider-white"
  }
];

function imageFor(anime) {
  return anime?.images?.webp?.large_image_url ||
    anime?.images?.jpg?.large_image_url ||
    anime?.images?.jpg?.image_url ||
    "";
}

function yearFor(anime) {
  return anime?.year || anime?.aired?.prop?.from?.year || "—";
}

function scoreFor(anime) {
  return anime?.score ? Number(anime.score).toFixed(1) : "N/A";
}

function AnimeCard({ anime, onSelect, saved, onSave }) {
  const image = imageFor(anime);

  return (
    <article className="anime-card">
      <button className="poster-button" onClick={() => onSelect(anime)} aria-label={`View ${anime.title}`}>
        {image ? <img src={image} alt={anime.title} loading="lazy" /> : <div className="poster-placeholder">K</div>}
        <span className="poster-overlay">
          <span className="poster-play"><Play size={19} fill="currentColor" /></span>
        </span>
        <span className="poster-score"><Star size={12} fill="currentColor" /> {scoreFor(anime)}</span>
      </button>
      <div className="card-info">
        <button className="anime-title" onClick={() => onSelect(anime)}>{anime.title}</button>
        <div className="card-meta">
          <span>{yearFor(anime)}</span>
          <span className="meta-dot">•</span>
          <span>{anime.type || "Anime"}</span>
        </div>
        <button
          className={`save-button ${saved ? "is-saved" : ""}`}
          onClick={() => onSave(anime)}
          aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
          title={saved ? "Remove from watchlist" : "Add to watchlist"}
        >
          {saved ? <Check size={15} /> : <Plus size={15} />}
          <span>{saved ? "Saved" : "Watchlist"}</span>
        </button>
      </div>
    </article>
  );
}

function AnimeModal({ anime, onClose }) {
  if (!anime) return null;
  const image = imageFor(anime);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="anime-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close details"><X /></button>
        <div className="modal-art">
          {image && <img src={image} alt="" />}
          <div className="modal-art-shade" />
        </div>
        <div className="modal-content">
          <div className="eyebrow"><Sparkles size={14} /> ANIME PROFILE</div>
          <h2>{anime.title}</h2>
          {anime.title_japanese && <p className="japanese-title">{anime.title_japanese}</p>}
          <div className="modal-facts">
            <span><Star size={14} /> {scoreFor(anime)} score</span>
            <span><CalendarDays size={14} /> {yearFor(anime)}</span>
            <span>{anime.episodes ? `${anime.episodes} episodes` : "Episodes TBA"}</span>
          </div>
          <p className="synopsis">{anime.synopsis || "No synopsis is available for this title yet."}</p>
          <div className="genre-list">
            {(anime.genres || []).slice(0, 5).map((genre) => <span key={genre.mal_id}>{genre.name}</span>)}
          </div>
          <a className="primary-action" href={anime.url} target="_blank" rel="noreferrer">
            View anime information <ArrowUpRight size={17} />
          </a>
          <div className="watch-note">
            <strong>Where can I watch?</strong>
            <p>Availability depends on your country and subscription. Check the official services below.</p>
            <div className="modal-providers">
              {PROVIDERS.map((provider) => (
                <a key={provider.name} href={provider.url} target="_blank" rel="noreferrer">{provider.name} <ExternalLink size={12} /></a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [anime, setAnime] = useState([]);
  const [topAnime, setTopAnime] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topLoading, setTopLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [activeTab, setActiveTab] = useState("discover");
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem("killua-watchlist") || "[]"); }
    catch { return []; }
  });
  const [selected, setSelected] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchMode, setSearchMode] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadTop() {
      try {
        const response = await fetch(`${API}/top/anime?limit=12&filter=bypopularity`);
        if (!response.ok) throw new Error("Could not load popular anime.");
        const data = await response.json();
        if (active) setTopAnime(data.data || []);
      } catch {
        if (active) setTopAnime([]);
      } finally {
        if (active) setTopLoading(false);
      }
    }
    loadTop();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadAnime() {
      setLoading(true);
      setError("");
      try {
        let url;
        if (query.trim()) {
          url = `${API}/anime?q=${encodeURIComponent(query.trim())}&limit=24&sfw=true`;
        } else if (genre) {
          url = `${API}/anime?genres=${genre}&order_by=popularity&sort=asc&limit=24&sfw=true`;
        } else {
          url = `${API}/seasons/now?limit=24&sfw=true`;
        }
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Anime catalogue is temporarily unavailable. Please try again.");
        const data = await response.json();
        if (active) setAnime(data.data || []);
      } catch (err) {
        if (err.name !== "AbortError" && active) setError(err.message || "Something went wrong.");
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(loadAnime, query.trim() ? 450 : 0);
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, genre]);

  useEffect(() => {
    localStorage.setItem("killua-watchlist", JSON.stringify(saved));
  }, [saved]);

  const savedIds = useMemo(() => new Set(saved.map((item) => item.mal_id)), [saved]);
  const visibleAnime = activeTab === "watchlist" ? saved : anime;

  function toggleSaved(item) {
    setSaved((current) => current.some((entry) => entry.mal_id === item.mal_id)
      ? current.filter((entry) => entry.mal_id !== item.mal_id)
      : [item, ...current]);
  }

  function goTo(tab) {
    setActiveTab(tab);
    setMobileMenu(false);
    if (tab === "discover") {
      setQuery("");
      setGenre("");
    }
  }

  return (
    <div className="app-shell">
      <div className="topline"><span className="live-dot" /> YOUR NEXT ANIME OBSESSION STARTS HERE</div>
      <header className="site-header">
        <a className="brand" href="#" onClick={() => goTo("discover")}>
          <img className="brand-logo" src="https://i.ibb.co/Q3hLxZfY/ERFAN-MD.jpg" alt="Killua Anime logo" />
          <span className="brand-name">KILLUA<span>ANIME</span></span>
        </a>
        <nav className={mobileMenu ? "main-nav nav-open" : "main-nav"}>
          <button className={activeTab === "discover" ? "nav-active" : ""} onClick={() => goTo("discover")}>Discover</button>
          <button className={activeTab === "popular" ? "nav-active" : ""} onClick={() => goTo("popular")}>Popular</button>
          <button className={activeTab === "watchlist" ? "nav-active" : ""} onClick={() => goTo("watchlist")}>My Watchlist</button>
          <a href="#watch-platforms" onClick={() => setMobileMenu(false)}>Watch legally</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" onClick={() => { setSearchMode((value) => !value); document.getElementById("anime-search")?.focus(); }} aria-label="Search"><Search /></button>
          <button className="menu-toggle" onClick={() => setMobileMenu((value) => !value)} aria-label="Toggle menu">{mobileMenu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-grid" />
          <div className="hero-content">
            <div className="hero-kicker"><span /> THE WORLD OF ANIME, ONE CLICK AWAY</div>
            <h1>FIND YOUR<br /><span> NEXT </span>UNIVERSE.</h1>
            <p>Discover legendary stories, explore new worlds, and build your ultimate anime watchlist.</p>
            <div className="hero-actions">
              <button className="primary-action" onClick={() => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" })}>
                Explore anime <ChevronRight size={18} />
              </button>
              <button className="secondary-action" onClick={() => goTo("popular")}><Flame size={17} /> Trending now</button>
            </div>
            <div className="hero-stats">
              <div><strong>01</strong><span>DISCOVER</span></div>
              <div><strong>02</strong><span>ADD TO LIST</span></div>
              <div><strong>03</strong><span>START WATCHING</span></div>
            </div>
          </div>
          <div className="hero-side-label">KILLUA ANIME / EST. 2026</div>
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
        </section>

        <section className="featured-strip">
          <div className="featured-icon"><Flame size={20} /></div>
          <div><strong>THE ANIME RADAR</strong><span>Fresh picks. Iconic classics. Your next favourite.</span></div>
          <span className="featured-tag">UPDATED CATALOGUE</span>
        </section>

        <section className="catalogue section-wrap" id="catalogue">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span /> THE COLLECTION</div>
              <h2>{activeTab === "watchlist" ? "YOUR WATCHLIST" : activeTab === "popular" ? "MOST POPULAR" : "EXPLORE ANIME"}</h2>
              <p>{activeTab === "watchlist" ? "Your saved anime, all in one place." : "Search the catalogue and discover something unforgettable."}</p>
            </div>
            <div className="catalogue-count">{activeTab === "watchlist" ? saved.length : activeTab === "popular" ? topAnime.length : anime.length} <span>TITLES</span></div>
          </div>

          {activeTab !== "watchlist" && activeTab !== "popular" && (
            <div className={`search-bar ${searchMode ? "search-highlight" : ""}`}>
              <Search size={19} />
              <input id="anime-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anime titles..." />
              {query && <button onClick={() => setQuery("")}><X size={17} /></button>}
            </div>
          )}

          {activeTab === "discover" && (
            <div className="genre-row">
              {GENRES.map((item) => (
                <button key={item.value || "all"} className={genre === item.value ? "genre-active" : ""} onClick={() => setGenre(item.value)}>{item.label}</button>
              ))}
            </div>
          )}

          {activeTab === "popular" ? (
            <AnimeGrid items={topAnime} loading={topLoading} savedIds={savedIds} onSelect={setSelected} onSave={toggleSaved} emptyText="Popular anime could not be loaded right now." />
          ) : activeTab === "watchlist" ? (
            <AnimeGrid items={visibleAnime} loading={false} savedIds={savedIds} onSelect={setSelected} onSave={toggleSaved} emptyText="Your watchlist is empty. Explore anime and tap Watchlist to save a title." />
          ) : (
            <AnimeGrid items={anime} loading={loading} savedIds={savedIds} onSelect={setSelected} onSave={toggleSaved} emptyText={error || "No anime found. Try another search."} />
          )}
          {error && activeTab === "discover" && <p className="error-message">{error}</p>}
        </section>

        <section className="platform-section section-wrap" id="watch-platforms">
          <div className="eyebrow"><span /> OFFICIAL STREAMING</div>
          <div className="platform-heading">
            <div><h2>WATCH IT.<br /><span>THE RIGHT WAY.</span></h2></div>
            <p>We help you discover anime and find official streaming platforms. Availability and subscriptions vary by country, including Uganda.</p>
          </div>
          <div className="provider-grid">
            {PROVIDERS.map((provider, index) => (
              <a className="provider-card" href={provider.url} target="_blank" rel="noreferrer" key={provider.name}>
                <span className={`provider-number ${provider.className}`}>0{index + 1}</span>
                <div><strong>{provider.name}</strong><span>{provider.description}</span></div>
                <ExternalLink size={18} />
              </a>
            ))}
          </div>
          <p className="legal-note">KILLUA ANIME does not host, upload, or distribute anime episodes. Always use authorised services and check regional availability.</p>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <img className="brand-logo" src="https://i.ibb.co/Q3hLxZfY/ERFAN-MD.jpg" alt="Killua Anime logo" />
          <span className="brand-name">KILLUA<span>ANIME</span></span>
        </a>
        <p>ENTER THE WORLD. DISCOVER YOUR STORY.</p>
        <div className="footer-bottom">
          <span>© 2026 KILLUA ANIME. ALL RIGHTS RESERVED.</span>
          <span>POWERED BY <strong>PIUS TECH</strong></span>
        </div>
      </footer>

      <AnimeModal anime={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function AnimeGrid({ items, loading, savedIds, onSelect, onSave, emptyText }) {
  if (loading) {
    return <div className="anime-grid">{Array.from({ length: 12 }).map((_, index) => <div className="skeleton-card" key={index}><div /><span /><i /></div>)}</div>;
  }

  if (!items.length) return <div className="empty-state"><div className="empty-mark">K</div><h3>NOTHING HERE YET</h3><p>{emptyText}</p></div>;

  return (
    <div className="anime-grid">
      {items.map((item) => (
        <AnimeCard key={item.mal_id} anime={item} onSelect={onSelect} saved={savedIds.has(item.mal_id)} onSave={onSave} />
      ))}
    </div>
  );
}
