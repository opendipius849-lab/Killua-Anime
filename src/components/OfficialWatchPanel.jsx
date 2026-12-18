import { useMemo } from "react";
import { Download, ExternalLink } from "lucide-react";
import {
  AUDIO_LANGUAGE_OPTIONS,
  SUBTITLE_LANGUAGE_OPTIONS,
  getOfficialProviderLinks,
} from "../providers/index.js";
import TrailerPlayer from "./TrailerPlayer.jsx";

function LanguageControl({ label, value, options, onChange }) {
  return (
    <label className="language-control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

export function OfficialWatchPanel({ anime, languagePrefs, setLanguagePrefs }) {
  const providers = useMemo(() => getOfficialProviderLinks(anime), [anime]);
  const audioPreference = AUDIO_LANGUAGE_OPTIONS.find((option) => option.value === languagePrefs.audio)?.label || "Provider default";
  const subtitlePreference = SUBTITLE_LANGUAGE_OPTIONS.find((option) => option.value === languagePrefs.subtitles)?.label || "Provider default";
  const downloadProvider = providers.find((provider) => provider.offlineDownload);

  function updatePreference(key, value) {
    setLanguagePrefs((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="official-watch" aria-labelledby="official-watch-title">
      <div className="watch-heading">
        <div>
          <small className="eyebrow">WATCH OPTIONS</small>
          <h3 id="official-watch-title">Find where to watch</h3>
        </div>
        <span className="watch-badge">External providers</span>
      </div>
      <p className="watch-intro">
        Search a licensed service for this title. On YouTube, use verified publisher channels. Availability and language tracks depend on the service, title, and your region.
      </p>
      <div className="language-controls">
        <LanguageControl
          label="Preferred audio"
          value={languagePrefs.audio}
          options={AUDIO_LANGUAGE_OPTIONS}
          onChange={(value) => updatePreference("audio", value)}
        />
        <LanguageControl
          label="Preferred subtitles"
          value={languagePrefs.subtitles}
          options={SUBTITLE_LANGUAGE_OPTIONS}
          onChange={(value) => updatePreference("subtitles", value)}
        />
      </div>
      <p className="language-note">
        Saved preference: audio — <strong>{audioPreference}</strong>; subtitles — <strong>{subtitlePreference}</strong>. This is a reminder, not an availability filter; choose the tracks offered by each service.
      </p>
      <div className="official-provider-grid">
        {providers.map((provider) => (
          <a
            className="official-provider-card"
            href={provider.url}
            target="_blank"
            rel="noopener noreferrer"
            key={provider.id}
          >
            <span className="official-provider-copy">
              <strong>{provider.name}</strong>
              <small>{provider.note}</small>
            </span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
      {downloadProvider && (
        <div className="offline-download-handoff">
          <div>
            <small className="eyebrow">OFFLINE EPISODES</small>
            <h4>{downloadProvider.offlineDownload.heading}</h4>
            <p>{downloadProvider.offlineDownload.note}</p>
          </div>
          <a
            className="offline-download-action"
            href={downloadProvider.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Download size={15} aria-hidden="true" />
            {downloadProvider.offlineDownload.actionLabel}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      )}
      <TrailerPlayer
        trailer={anime.trailer}
        title={anime.title}
        subtitleLanguage={languagePrefs.subtitles}
      />
      <small className="muted watch-disclaimer">
        Killua Anime only provides discovery links and an optional trailer preview. It does not host, proxy, or distribute episodes.
      </small>
    </section>
  );
}
