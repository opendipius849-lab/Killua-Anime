import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Menu, X, Play, Plus, Check, ChevronRight, Flame, Star, Heart, UserRound, Settings, Clock3, Globe2, Download, Trash2, HardDrive } from "lucide-react";
import { getTrending, getPopular, searchAnime, getByGenre } from "./animeService";
import { inAppChannels, moduleLanguages, moduleProviders } from "./providerService";
import { getOfflineStorageEstimate, listOfflineAnime, removeOfflineAnime, requestPersistentStorage, saveAnimeOffline } from "./offlineStore";
import { AUDIO_LANGUAGE_OPTIONS, OFFICIAL_PROVIDERS, SUBTITLE_LANGUAGE_OPTIONS, normalizeLanguagePreferences } from "./providers/index.js";
import EmbeddedChannelViewer from "./components/EmbeddedChannelViewer.jsx";
import { OfficialWatchPanel } from "./components/OfficialWatchPanel.jsx";

const LOGO = "https://i.ibb.co/Q3hLxZfY/ERFAN-MD.jpg";
const GENRES = ["All", "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Romance", "Sci-Fi", "Thriller"];
function stored(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } }

function Card({ anime, saved, toggle, open, isOffline, offlineBusy, saveOffline, removeOffline }) {
  return <article className="card"><button className="poster" onClick={() => open(anime)} aria-label={`View ${anime.title}`}>
    {anime.poster ? <img src={anime.poster} alt={anime.title} loading="lazy" /> : <b className="fallback">K</b>}
    <span className="score"><Star size={12} />{anime.score}</span><span className="play"><Play fill="currentColor" /></span>
  </button><button className="title" onClick={() => open(anime)}>{anime.title}</button><small>{anime.year} · {anime.format}</small>
    <div className="card-actions"><button className={`save ${saved ? "yes" : ""}`} onClick={() => toggle(anime)}>{saved ? <Check size={14} /> : <Plus size={14} />} {saved ? "Saved" : "Watchlist"}</button>
      {isOffline ? <button className="offline-action is-offline" onClick={() => removeOffline(anime.id)} title="Remove from this device"><Check size={13} /> Offline</button> : <button className="offline-action" onClick={() => saveOffline(anime)} disabled={offlineBusy} title="Save details and artwork on this device">{offlineBusy ? <span className="mini-spinner" /> : <Download size={13} />} Save offline</button>}</div>
  </article>;
}
function Grid({ items, loading, savedIds, toggle, open, empty, offlineIds, offlineBusyIds, saveOffline, removeOffline }) {
  if (loading) return <div className="grid">{Array.from({ length: 12 }, (_, i) => <div className="skeleton" key={i} />)}</div>;
  if (!items.length) return <div className="empty">No titles here yet.<small>{empty}</small></div>;
  return <div className="grid">{items.map(anime => <Card key={anime.id} anime={anime} saved={savedIds.has(anime.id)} toggle={toggle} open={open} isOffline={offlineIds.has(String(anime.id))} offlineBusy={offlineBusyIds.has(String(anime.id))} saveOffline={saveOffline} removeOffline={removeOffline} />)}</div>;
}

function Details({ anime, saved, progress, close, toggle, setProgress, languagePrefs, setLanguagePrefs, isOffline, offlineBusy, saveOffline, removeOffline }) {
  if (!anime) return null;
  return <div className="shade" onMouseDown={close}><section className="modal" onMouseDown={event => event.stopPropagation()}>
    <button className="close" onClick={close} aria-label="Close details"><X /></button>
    <div className="banner" style={{ backgroundImage: `linear-gradient(0deg,#111 0%,transparent),url("${anime.banner || anime.poster}")` }} />
    <div className="modalbody"><small className="eyebrow">ANIME PROFILE</small><h2>{anime.title}</h2>
      <p className="muted">{anime.year} · {anime.score} score · {anime.episodes || "?"} episodes · {anime.status}</p><p>{anime.description || "No synopsis available."}</p>
      <div className="tags">{anime.genres.map(genre => <span key={genre}>{genre}</span>)}</div>
      <button className="primary full" onClick={() => toggle(anime)}>{saved ? <Check /> : <Heart />}{saved ? "Remove from watchlist" : "Add to watchlist"}</button>
      {isOffline ? <button className="offline-detail full is-offline" onClick={() => removeOffline(anime.id)}><Trash2 size={16} /> Remove offline copy from this device</button> : <button className="offline-detail full" onClick={() => saveOffline(anime)} disabled={offlineBusy}>{offlineBusy ? <span className="mini-spinner" /> : <Download size={16} />}{offlineBusy ? "Saving to this device…" : "Save details for offline"}</button>}
      <small className="offline-explainer">Offline copy includes anime info and poster art when available—not episode video. Saved only in this browser on this device.</small>
      <div className="progress"><span><Clock3 size={15} /> Episode progress: {progress || 1}</span><div><button onClick={() => setProgress(anime.id, Math.max(1, (progress || 1) - 1))}>−</button><button onClick={() => setProgress(anime.id, (progress || 1) + 1)}>+</button></div></div>
      <OfficialWatchPanel anime={anime} languagePrefs={languagePrefs} setLanguagePrefs={setLanguagePrefs} />
    </div>
  </section></div>;
}

function ProviderLibrary() {
  const [category, setCategory] = useState("Anime");
  const [language, setLanguage] = useState("All languages");
  const [activeChannel, setActiveChannel] = useState(null);
  const moduleCategory = category === "Live" ? "Live" : "Anime";
  const categoryModules = category === "Channels" ? [] : moduleProviders.filter(provider => (provider.category || "Anime") === moduleCategory);
  const visible = category === "Anime" && language !== "All languages"
    ? categoryModules.filter(provider => provider.language === language)
    : categoryModules;

  function chooseCategory(nextCategory) {
    setCategory(nextCategory);
    setLanguage("All languages");
  }

  return <>
    <section className="module-library wrap" id="modules">
      <div className="library-heading"><div><small className="eyebrow">IN-APP PROVIDER DIRECTORY</small><h2>{category === "Channels" ? <>BROADCAST PAGES.<br /><em>OPEN IN KILLUA.</em></> : category === "Live" ? <>LIVE MODULES.<br /><em>CHOOSE A CHANNEL.</em></> : <>EXPLORE MODULES.<br /><em>CHOOSE YOUR LANGUAGE.</em></>}</h2><p>{category === "Channels" ? "Open the broadcaster pages below in a sandboxed viewer without leaving Killua. Availability depends on each source allowing embeds." : category === "Live" ? "Browse live TV modules without leaving Killua. These native-module listings are informational; direct playback is not enabled." : "Browse anime provider modules by language. Provider cards stay in Killua; episode playback is not available yet."}</p></div><Globe2 className="library-globe" /></div>
      <div className="module-filters module-category-filters" aria-label="Choose module category">{[["Anime", "Anime"], ["Live", "Live TV"], ["Channels", "Web channels"]].map(([value, label]) => <button key={value} className={category === value ? "chosen" : ""} onClick={() => chooseCategory(value)}>{label}</button>)}</div>
      {category === "Anime" && <div className="module-filters" aria-label="Filter providers by language">{moduleLanguages.map(option => <button key={option} className={language === option ? "chosen" : ""} onClick={() => setLanguage(option)}>{option}</button>)}</div>}
      {category === "Channels" ? <div className="module-grid channel-grid">{inAppChannels.map(channel => <article className="module-card channel-card" key={channel.id}>
        <div className="module-card-top"><span className="module-icon">{channel.name.slice(0, 2).toUpperCase()}</span><span className="module-language">{channel.type}</span></div>
        <h3>{channel.name}</h3><p>{channel.description}</p>
        <button type="button" className="channel-open-button" onClick={() => setActiveChannel(channel)}><Play size={13} fill="currentColor" /> Open in Killua</button>
      </article>)}</div> : <div className="module-grid">{visible.map(provider => <article className="module-card" key={provider.file}>
        <div className="module-card-top"><span className="module-icon">{provider.language.slice(0, 2).toUpperCase()}</span><span className="module-language">{provider.language}</span></div>
        <h3>{provider.name}{provider.recommended && <span className="recommended">RECOMMENDED</span>}</h3><p>{provider.formats}</p>
        <small className="module-availability">Not playable inside Killua yet</small>
      </article>)}</div>}
      <div className="module-install-guide">
        {category === "Channels" ? <>
          <div className="module-install-copy"><small className="eyebrow">IN-APP WEB VIEW</small><h3>Pages open in a sandboxed frame</h3><p>Killua embeds each source page directly; it does not proxy or extract the stream. Top-level navigation and popups are disabled, and the browser still enforces each site’s frame policy.</p></div>
          <ol className="module-install-steps"><li><b>1</b><span>Choose a broadcaster and open its page here in Killua.</span></li><li><b>2</b><span>If a source blocks framing, the browser will refuse it; Killua will not bypass that rule.</span></li><li><b>3</b><span>The Movies TV Network address uses HTTP and may be blocked on secure HTTPS deployments.</span></li></ol>
          <p className="module-runtime-note">These are embedded source pages, not Killua-hosted streams. Their playback, availability, and content are controlled by each site.</p>
        </> : <>
          <div className="module-install-copy"><small className="eyebrow">IN-APP PLAYBACK STATUS</small><h3>Nothing opens outside Killua</h3><p>These Synthetiq packages target a separate native player, not this browser app. Killua will not launch that player or open package/repository pages. Episodes and live streams need a verified, authorized web integration before they can play here.</p></div>
          <ol className="module-install-steps"><li><b>1</b><span>Anime discovery, title details, and eligible embedded trailers work inside Killua.</span></li><li><b>2</b><span>Episode and Live TV module sources are informational only until web playback is supported.</span></li><li><b>3</b><span>No provider or package link will send you to another app or website.</span></li></ol>
          <p className="module-runtime-note">{category === "Live" ? "Live TV modules are not live anime simulcasts. There is no verified in-app live stream source enabled." : "The listed native modules are not executed by Killua. No in-app episode stream source is enabled."}</p>
        </>}
      </div>
    </section>
    <EmbeddedChannelViewer channel={activeChannel} onClose={() => setActiveChannel(null)} />
  </>;
}

export default function App() {
  const [tab, setTab] = useState("discover"), [items, setItems] = useState([]), [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true), [popularLoading, setPopularLoading] = useState(true), [error, setError] = useState("");
  const [query, setQuery] = useState(""), [genre, setGenre] = useState("All"), [selected, setSelected] = useState(null);
  const [menu, setMenu] = useState(false), [settings, setSettings] = useState(false);
  const [saved, setSaved] = useState(() => stored("killua-watchlist-v2", []));
  const [offlineAnime, setOfflineAnime] = useState([]), [offlineBusyIds, setOfflineBusyIds] = useState(() => new Set());
  const [offlineMessage, setOfflineMessage] = useState(""), [storageEstimate, setStorageEstimate] = useState(null);
  const offlineUrls = useRef(new Map());
  const [progress, setProgress] = useState(() => stored("killua-progress-v2", {}));
  const [profile, setProfile] = useState(() => stored("killua-profile-v2", { name: "Anime Fan", email: "" }));
  const [languagePrefs, setLanguagePrefs] = useState(() => normalizeLanguagePreferences(stored("killua-language-prefs-v1", {})));
  const ids = useMemo(() => new Set(saved.map(anime => anime.id)), [saved]);
  const offlineIds = useMemo(() => new Set(offlineAnime.map(anime => String(anime.id))), [offlineAnime]);
  async function refreshOffline() {
    const records = await listOfflineAnime();
    offlineUrls.current.forEach(url => URL.revokeObjectURL(url));
    offlineUrls.current.clear();
    const viewRecords = records.map(record => {
      if (!record.posterBlob) return record;
      const url = URL.createObjectURL(record.posterBlob);
      offlineUrls.current.set(String(record.id), url);
      return { ...record, poster: url };
    });
    setOfflineAnime(viewRecords);
    setStorageEstimate(await getOfflineStorageEstimate());
  }

  useEffect(() => localStorage.setItem("killua-watchlist-v2", JSON.stringify(saved)), [saved]);
  useEffect(() => localStorage.setItem("killua-progress-v2", JSON.stringify(progress)), [progress]);
  useEffect(() => localStorage.setItem("killua-profile-v2", JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem("killua-language-prefs-v1", JSON.stringify(languagePrefs)), [languagePrefs]);
  useEffect(() => {
    let active = true;
    listOfflineAnime().then(async records => {
      if (!active) return;
      offlineUrls.current.forEach(url => URL.revokeObjectURL(url));
      offlineUrls.current.clear();
      setOfflineAnime(records.map(record => {
        if (!record.posterBlob) return record;
        const url = URL.createObjectURL(record.posterBlob);
        offlineUrls.current.set(String(record.id), url);
        return { ...record, poster: url };
      }));
      setStorageEstimate(await getOfflineStorageEstimate());
      requestPersistentStorage();
    }).catch(error => active && setOfflineMessage(error.message));
    return () => { active = false; offlineUrls.current.forEach(url => URL.revokeObjectURL(url)); offlineUrls.current.clear(); };
  }, []);
  useEffect(() => { let active = true; getPopular(12).then(result => active && setPopular(result.items)).catch(() => {}).finally(() => active && setPopularLoading(false)); return () => { active = false; }; }, []);
  useEffect(() => {
    if (tab === "profile" || tab === "watchlist" || tab === "offline") { setLoading(false); return; }
    let active = true; setLoading(true); setError("");
    const timer = setTimeout(async () => {
      try {
        const result = tab === "popular" ? await getPopular() : query.trim() ? await searchAnime(query.trim()) : genre !== "All" ? await getByGenre(genre) : await getTrending();
        if (active) setItems(result.items);
      } catch { if (active) setError("The live anime catalogue is temporarily unavailable. Please try again."); }
      finally { if (active) setLoading(false); }
    }, query.trim() ? 450 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [tab, query, genre]);

  function toggle(anime) { setSaved(current => current.some(item => item.id === anime.id) ? current.filter(item => item.id !== anime.id) : [anime, ...current]); }
  async function saveOffline(anime) {
    const id = String(anime.id);
    setOfflineMessage("");
    setOfflineBusyIds(current => new Set(current).add(id));
    try {
      const result = await saveAnimeOffline(anime);
      await refreshOffline();
      setOfflineMessage(result.posterSaved ? `${anime.title} saved with its poster on this device.` : `${anime.title} details saved. Poster could not be copied, so it may need internet access.`);
    } catch (error) { setOfflineMessage(error.message || "Could not save this title to device storage."); }
    finally { setOfflineBusyIds(current => { const next = new Set(current); next.delete(id); return next; }); }
  }
  async function removeOffline(id) {
    try {
      await removeOfflineAnime(id);
      await refreshOffline();
      setOfflineMessage("Offline copy removed from this device.");
    } catch (error) { setOfflineMessage(error.message || "Could not remove the offline copy."); }
  }
  function go(nextTab) { setTab(nextTab); setMenu(false); setSettings(false); if (nextTab === "discover") { setQuery(""); setGenre("All"); } }
  function setEpisode(id, number) { setProgress(current => ({ ...current, [id]: number })); }
  const list = tab === "watchlist" ? saved : items;

  return <div className="app">
    <div className="topline">● YOUR NEXT ANIME OBSESSION STARTS HERE</div>
    <header><button className="brand" onClick={() => go("discover")}><img src={LOGO} alt="Killua Anime" /><b>KILLUA <em>ANIME</em></b></button>
      <nav className={menu ? "open" : ""}><button onClick={() => go("discover")}>Discover</button><button onClick={() => go("popular")}>Popular</button><button onClick={() => go("watchlist")}>My Watchlist</button><button onClick={() => go("offline")}>Offline ({offlineAnime.length})</button><button onClick={() => document.getElementById("modules")?.scrollIntoView({ behavior: "smooth" })}>Providers</button><button onClick={() => go("profile")}><UserRound size={15} /> Profile</button></nav>
      <div className="headbuttons"><button onClick={() => setSettings(value => !value)} aria-label="Settings"><Settings /></button><button className="menubtn" onClick={() => setMenu(value => !value)} aria-label="Toggle menu">{menu ? <X /> : <Menu />}</button></div>
    </header>
    {settings && <aside className="settings"><b>Killua Anime settings</b><p>Your watchlist and progress are saved in this browser.</p><label>Preferred audio<select value={languagePrefs.audio} onChange={event => setLanguagePrefs(current => ({ ...current, audio: event.target.value }))}>{AUDIO_LANGUAGE_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><label>Preferred subtitles<select value={languagePrefs.subtitles} onChange={event => setLanguagePrefs(current => ({ ...current, subtitles: event.target.value }))}>{SUBTITLE_LANGUAGE_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><small>Preferences are saved locally. A streaming service may not offer every language.</small><button onClick={() => go("profile")}>Open profile <ChevronRight size={14} /></button></aside>}
    {tab === "profile" ? <section className="profile wrap"><small className="eyebrow">YOUR SPACE</small><h1>MY PROFILE</h1><div className="profilebox"><img src={LOGO} alt="" /><label>Display name<input value={profile.name} onChange={event => setProfile({ ...profile, name: event.target.value })} /></label><label>Email address<input value={profile.email} onChange={event => setProfile({ ...profile, email: event.target.value })} placeholder="you@example.com" /></label><div className="stats"><b>{saved.length}<small>Saved anime</small></b><b>{Object.keys(progress).length}<small>In progress</small></b><b>{offlineAnime.length}<small>Offline titles</small></b></div><small className="muted">Profile is stored on this device. Account sign-in and cloud sync can be added later.</small></div></section> : tab === "offline" ? <section className="offline-library wrap"><small className="eyebrow">ON THIS DEVICE</small><div className="offline-heading"><div><h1>OFFLINE LIBRARY</h1><p>Anime details and poster art saved to this browser’s device storage.</p></div><HardDrive /></div><div className="offline-storage"><b>{offlineAnime.length} {offlineAnime.length === 1 ? "title" : "titles"} saved</b>{storageEstimate?.usage != null && <span>Using {Math.max(1, Math.round(storageEstimate.usage / 1024 / 1024))} MB of device storage</span>}<small>Not episode downloads. Streaming requires an authorized service and internet connection.</small></div>{offlineMessage && <p className="offline-message" role="status">{offlineMessage}</p>}<Grid items={offlineAnime} loading={false} savedIds={ids} toggle={toggle} open={setSelected} empty="Browse anime while online and choose Save offline to keep details on this device." offlineIds={offlineIds} offlineBusyIds={offlineBusyIds} saveOffline={saveOffline} removeOffline={removeOffline} /></section> : <>
      <section className="hero"><div className="hero-copy"><small className="eyebrow">THE WORLD OF ANIME, ONE CLICK AWAY</small><h1>FIND YOUR<br /><em>NEXT</em> UNIVERSE.</h1><p>Discover legendary stories, explore new worlds, and build your ultimate anime watchlist.</p><div className="actions"><button className="primary" onClick={() => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" })}>Explore anime <ChevronRight /></button><button className="secondary" onClick={() => go("popular")}><Flame /> Trending now</button></div><div className="steps">01 <b>DISCOVER</b>　02 <b>SAVE ANIME</b>　03 <b>TRACK PROGRESS</b></div></div><img className="heroimg" src={LOGO} alt="" /></section>
      {tab === "discover" && <div className="ribbon wrap"><b><Flame /> THE ANIME RADAR <small>Fresh picks. Iconic classics. Your next favourite.</small></b><button onClick={() => go("popular")}>VIEW POPULAR →</button></div>}
      <main id="catalogue" className="wrap"><div className="heading"><div><small className="eyebrow">THE COLLECTION</small><h2>{tab === "watchlist" ? "YOUR WATCHLIST" : tab === "popular" ? "MOST POPULAR" : "EXPLORE ANIME"}</h2><p>{tab === "watchlist" ? "Your saved anime, all in one place." : "Search the catalogue and discover something unforgettable."}</p></div><b>{tab === "watchlist" ? saved.length : tab === "popular" ? popular.length : items.length}<small>TITLES</small></b></div>
        {tab === "discover" && <><div className="search"><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search anime titles..." /><button onClick={() => setQuery("")} aria-label="Clear search"><X /></button></div><div className="genres">{GENRES.map(value => <button className={genre === value ? "chosen" : ""} key={value} onClick={() => setGenre(value)}>{value}</button>)}</div></>}
        {error && <p className="error">{error}</p>}<Grid items={tab === "popular" ? popular : list} loading={tab === "popular" ? popularLoading : loading} savedIds={ids} toggle={toggle} open={setSelected} empty={tab === "watchlist" ? "Explore anime and tap Watchlist to save a title." : "Try another search."} offlineIds={offlineIds} offlineBusyIds={offlineBusyIds} saveOffline={saveOffline} removeOffline={removeOffline} />
      </main></>}
    <section className="platform wrap"><small className="eyebrow">IN-APP PLAYBACK STATUS</small><div className="platformhead"><h2>WATCH IT.<br /><em>STAY IN KILLUA.</em></h2><p>Killua does not open external streaming pages. These service cards are informational only; anime episodes and live channels need an authorized browser-compatible source before they can play here. Eligible trailers remain embedded in title details.</p></div><div className="providers">{OFFICIAL_PROVIDERS.map((option, index) => <article key={option.id}><b>0{index + 1}</b><span>{option.name}<small>{option.note}</small><small className="provider-availability">Not playable in Killua yet</small></span></article>)}</div><small className="muted">No provider handoff is launched. The app still uses network access for the anime catalogue, artwork, and embedded trailer previews.</small></section>
    <ProviderLibrary />
    <footer><div className="footbrand"><img src={LOGO} alt="" /> KILLUA <em>ANIME</em></div><p>ENTER THE WORLD. DISCOVER YOUR STORY.</p><div className="footbottom"><span>© 2026 KILLUA ANIME</span><span>POWERED BY <b>PIUS TECH</b></span></div></footer>
    <Details anime={selected} saved={selected ? ids.has(selected.id) : false} progress={selected ? progress[selected.id] : 1} close={() => setSelected(null)} toggle={toggle} setProgress={setEpisode} languagePrefs={languagePrefs} setLanguagePrefs={setLanguagePrefs} isOffline={selected ? offlineIds.has(String(selected.id)) : false} offlineBusy={selected ? offlineBusyIds.has(String(selected.id)) : false} saveOffline={saveOffline} removeOffline={removeOffline} />
  </div>;
}
