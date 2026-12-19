import {
  AUDIO_LANGUAGE_OPTIONS,
  OFFICIAL_PROVIDERS,
  SUBTITLE_LANGUAGE_OPTIONS,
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
  const audioPreference = AUDIO_LANGUAGE_OPTIONS.find((option) => option.value === languagePrefs.audio)?.label || "Provider default";
  const subtitlePreference = SUBTITLE_LANGUAGE_OPTIONS.find((option) => option.value === languagePrefs.subtitles)?.label || "Provider default";

  function updatePreference(key, value) {
    setLanguagePrefs((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="official-watch" aria-labelledby="official-watch-title">
      <div className="watch-heading">
        <div>
          <small className="eyebrow">IN-APP WATCH OPTIONS</small>
          <h3 id="official-watch-title">Keep watching in Killua</h3>
        </div>
        <span className="watch-badge">NO EXTERNAL HANDOFFS</span>
      </div>
      <p className="watch-intro">
        Provider cards below are informational only. Episode playback is not available in Killua yet; an authorized, browser-compatible stream integration is required before it can be enabled.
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
        Saved preference: audio — <strong>{audioPreference}</strong>; subtitles — <strong>{subtitlePreference}</strong>. These preferences are remembered, but cannot be applied to episodes until in-app playback is supported.
      </p>
      <div className="official-provider-grid" aria-label="Streaming services not enabled for in-app playback">
        {OFFICIAL_PROVIDERS.map((provider) => (
          <article className="official-provider-card is-unavailable" key={provider.id}>
            <span className="official-provider-copy">
              <strong>{provider.name}</strong>
              <small>{provider.note}</small>
              <small className="provider-availability">Not playable in Killua yet</small>
            </span>
          </article>
        ))}
      </div>
      <TrailerPlayer
        trailer={anime.trailer}
        title={anime.title}
        subtitleLanguage={languagePrefs.subtitles}
      />
      <small className="muted watch-disclaimer">
        No provider page is opened. Eligible AniList YouTube trailers play in the embedded preview above; anime episodes, live TV, and episode downloads are not currently available inside Killua.
      </small>
    </section>
  );
}
