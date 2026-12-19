import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

function getEmbedUrl(trailerId, subtitleLanguage) {
  const query = new URLSearchParams({ rel: "0", playsinline: "1" });

  if (subtitleLanguage === "off") {
    query.set("cc_load_policy", "0");
  } else if (subtitleLanguage && subtitleLanguage !== "auto") {
    query.set("cc_load_policy", "1");
    query.set("cc_lang_pref", subtitleLanguage);
  }

  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerId)}?${query.toString()}`;
}

export default function TrailerPlayer({ trailer, title, subtitleLanguage = "auto" }) {
  const playerRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");

  useEffect(() => {
    const syncFullscreenState = () => {
      setFullscreen(document.fullscreenElement === playerRef.current);
    };

    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () => document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  if (trailer?.site?.toLowerCase() !== "youtube" || !/^[\w-]{11}$/.test(trailer?.id || "")) {
    return null;
  }

  async function toggleFullscreen() {
    setFullscreenError("");

    try {
      if (document.fullscreenElement === playerRef.current) {
        await document.exitFullscreen();
      } else if (playerRef.current?.requestFullscreen) {
        await playerRef.current.requestFullscreen();
      } else {
        setFullscreenError("Use the video player's full-screen control in this browser.");
      }
    } catch {
      setFullscreenError("Fullscreen was blocked. Use the video player's full-screen control.");
    }
  }

  return (
    <section className="trailer-section" aria-label="Trailer preview">
      <div className="trailer-heading">
        <div>
          <h4>Trailer preview</h4>
          <p>Preview only. Episode availability is provided by the licensed services above.</p>
        </div>
        <button
          className="trailer-fullscreen"
          type="button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? "Exit full screen" : "Enlarge trailer"}
          aria-pressed={fullscreen}
        >
          {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          {fullscreen ? "Exit full screen" : "Enlarge"}
        </button>
      </div>
      <div className="trailer-player" ref={playerRef}>
        <div className="trailer-frame">
          <iframe
            src={getEmbedUrl(trailer.id, subtitleLanguage)}
            title={`${title || "Anime"} trailer preview`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
      <small className="trailer-language-hint">
        Trailer captions are requested in your subtitle preference when YouTube has that track. Episode audio and captions are selected on the streaming service.
      </small>
      {fullscreenError && <small className="trailer-error" role="status">{fullscreenError}</small>}
    </section>
  );
}
