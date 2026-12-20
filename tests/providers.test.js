import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  AUDIO_LANGUAGE_OPTIONS,
  OFFICIAL_PROVIDERS,
  SUBTITLE_LANGUAGE_OPTIONS,
  normalizeLanguagePreferences,
} from "../src/providers/index.js";
import { inAppChannels, moduleProviders } from "../src/providerService.js";

const embeddedViewerSource = readFileSync(new URL("../src/components/EmbeddedChannelViewer.jsx", import.meta.url), "utf8");

test("official service cards remain informational, with no URL or handoff actions", () => {
  assert.deepEqual(OFFICIAL_PROVIDERS.map((provider) => provider.id), [
    "crunchyroll",
    "netflix",
    "prime-video",
    "youtube-official",
  ]);
  for (const provider of OFFICIAL_PROVIDERS) {
    assert.ok(provider.name);
    assert.ok(provider.note);
    assert.equal("url" in provider, false);
    assert.equal("buildSearchUrl" in provider, false);
    assert.equal("offlineDownload" in provider, false);
  }
});

test("language preferences fall back safely and keep supported selections", () => {
  assert.deepEqual(normalizeLanguagePreferences({ audio: "ko", subtitles: "sw" }), {
    audio: "ko",
    subtitles: "sw",
  });
  assert.deepEqual(normalizeLanguagePreferences({ audio: "unknown", subtitles: "unknown" }), {
    audio: "auto",
    subtitles: "auto",
  });
  assert.ok(AUDIO_LANGUAGE_OPTIONS.some((option) => option.value === "sw"));
  assert.ok(SUBTITLE_LANGUAGE_OPTIONS.some((option) => option.value === "off"));
});

test("Live TV modules stay informational and distinct from anime modules", () => {
  const liveModules = moduleProviders.filter((provider) => provider.category === "Live");

  assert.deepEqual(liveModules.map((provider) => provider.name), ["DW Live", "Public TV Live", "Public Sports Live", "World TV Live"]);
  assert.ok(liveModules.every((provider) => provider.file.endsWith(".zip")));
  assert.ok(liveModules.every((provider) => provider.formats.toLowerCase().includes("live")));
  assert.ok(liveModules.every((provider) => !("url" in provider)));
});

test("user-supplied channel pages are fixed iframe sources and stay on their provided origins", () => {
  assert.deepEqual(inAppChannels.map(({ id, url }) => ({ id, url })), [
    { id: "moviesphere", url: "https://lionsgatechannels.com/movie-sphere" },
    { id: "movies-tv-network", url: "http://www.moviestvnetwork.com/" },
    { id: "japanim-tv", url: "https://foxkidstv.be/broadcaster/japanimtv/stream/player" },
    { id: "glorious-times-tv", url: "https://kakandeministries.org/about-us/glorious-times-tv/" },
    { id: "filmrise", url: "https://filmrise.com/" },
  ]);
  assert.ok(inAppChannels.every((channel) => ["https:", "http:"].includes(new URL(channel.url).protocol)));
  assert.match(embeddedViewerSource, /sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"/);
  assert.doesNotMatch(embeddedViewerSource, /allow-popups|allow-top-navigation/);
});
