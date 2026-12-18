import assert from "node:assert/strict";
import test from "node:test";
import {
  AUDIO_LANGUAGE_OPTIONS,
  SUBTITLE_LANGUAGE_OPTIONS,
  getOfficialProviderLinks,
  normalizeLanguagePreferences,
} from "../src/providers/index.js";

test("official provider modules produce HTTPS links on their approved service domains", () => {
  const links = getOfficialProviderLinks({ title: "Demon Slayer" });

  assert.equal(links.length, 4);
  for (const link of links) {
    const url = new URL(link.url);
    assert.equal(url.protocol, "https:");
    assert.ok(["www.crunchyroll.com", "www.netflix.com", "www.primevideo.com", "www.youtube.com"].includes(url.hostname));
    assert.ok(link.name);
    assert.ok(link.note);
  }
});

test("provider search parameters safely preserve titles with punctuation", () => {
  const title = "Anime & <script>alert(1)</script>";
  const links = getOfficialProviderLinks({ title });

  for (const link of links) {
    const url = new URL(link.url);
    const searchValue = url.searchParams.get("q") || url.searchParams.get("phrase") || url.searchParams.get("search_query");
    assert.ok(searchValue?.includes(title));
    assert.equal(url.protocol, "https:");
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

test("Crunchyroll offline action stays a provider handoff", () => {
  const crunch = getOfficialProviderLinks({ title: "Demon Slayer" }).find((link) => link.id === "crunchyroll");

  assert.equal(new URL(crunch.url).hostname, "www.crunchyroll.com");
  assert.match(crunch.offlineDownload.heading, /Crunchyroll/);
  assert.match(crunch.offlineDownload.note, /managed by Crunchyroll/);
  assert.equal(crunch.offlineDownload.actionLabel, "Open Crunchyroll");
});
