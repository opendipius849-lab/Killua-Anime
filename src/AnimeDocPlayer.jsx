import { useState } from "react";
import { Play, LoaderCircle, AlertCircle } from "lucide-react";

export default function AnimeDocPlayer({ anime }) {
  const [episode, setEpisode] = useState(1);
  const [season, setSeason] = useState(1);
  const [busy, setBusy] = useState(false);
  const [video, setVideo] = useState("");
  const [message, setMessage] = useState("Choose an episode and check whether a playable source is available.");

  async function playEpisode() {
    setBusy(true); setVideo(""); setMessage("Searching AnimeDoc for this title...");
    try {
      const searchRes = await fetch(`/api/anime/search?q=${encodeURIComponent(anime.title)}`);
      const search = await searchRes.json();
      if (!searchRes.ok) throw new Error(search.error || "Anime search failed.");
      const results = search.items || [];
      if (!results.length) throw new Error("AnimeDoc did not find this title. Try another spelling.");
      const match = results[0];
      setMessage("Checking episode source...");
      const sourceRes = await fetch(`/api/anime/sources?${new URLSearchParams({ subjectId: match.subjectId, detailPath: match.detailPath, se: season, ep: episode })}`);
      const source = await sourceRes.json();
      if (!sourceRes.ok) throw new Error(source.error || "Could not retrieve episode sources.");
      if (!source.playable || !source.sources?.length) throw new Error(source.hint || "No playable source was returned for this episode.");
      setVideo(`/api/anime/play/${source.sources[0].token}`);
      setMessage(`Source found${source.resolved ? ` — season ${source.resolved.se}, episode ${source.resolved.ep}` : ""}. If playback is blocked, the current API plan may not include the stream proxy.`);
    } catch (e) { setMessage(e.message); }
    finally { setBusy(false); }
  }

  return <section className="animedoc-player">
    <h3><Play size={16}/> Watch episode</h3>
    <div className="episode-controls">
      <label>Season<input type="number" min="0" max="99" value={season} onChange={e=>setSeason(Math.max(0,Number(e.target.value)||0))}/></label>
      <label>Episode<input type="number" min="0" max="9999" value={episode} onChange={e=>setEpisode(Math.max(0,Number(e.target.value)||1))}/></label>
      <button className="primary" onClick={playEpisode} disabled={busy}>{busy?<LoaderCircle className="spin" size={16}/>:<Play size={15}/>} {busy?"Checking...":"Find & play"}</button>
    </div>
    <p className="player-message"><AlertCircle size={14}/>{message}</p>
    {video && <video className="anime-video" controls playsInline preload="metadata" src={video} onError={()=>setMessage("Playback could not start. AnimeDoc's free plan does not include its in-site stream proxy; check your plan before upgrading.")}/>}
    <small className="muted">Video availability depends on AnimeDoc sources, regional access and your API plan. Only watch content you are authorised to access.</small>
  </section>;
}
