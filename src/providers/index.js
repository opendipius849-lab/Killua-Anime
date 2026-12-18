import { crunchyrollProvider } from "./crunchyroll.js";
import { netflixProvider } from "./netflix.js";
import { primeVideoProvider } from "./primeVideo.js";
import { youtubeProvider } from "./youtube.js";

export const AUDIO_LANGUAGE_OPTIONS = Object.freeze([
  { value: "auto", label: "Provider default" },
  { value: "en", label: "English" },
  { value: "ja", label: "Japanese" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "pt", label: "Portuguese" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "ar", label: "Arabic" },
  { value: "sw", label: "Swahili" },
  { value: "ko", label: "Korean" },
  { value: "zh", label: "Chinese" },
]);

export const SUBTITLE_LANGUAGE_OPTIONS = Object.freeze([
  { value: "auto", label: "Provider default" },
  { value: "off", label: "Off" },
  ...AUDIO_LANGUAGE_OPTIONS.filter((option) => option.value !== "auto"),
]);

export const OFFICIAL_PROVIDERS = Object.freeze([
  crunchyrollProvider,
  netflixProvider,
  primeVideoProvider,
  youtubeProvider,
]);

const APPROVED_HOSTS = new Set([
  "www.crunchyroll.com",
  "www.netflix.com",
  "www.primevideo.com",
  "www.youtube.com",
]);

export function normalizeLanguagePreferences(value = {}) {
  const audioValues = new Set(AUDIO_LANGUAGE_OPTIONS.map((option) => option.value));
  const subtitleValues = new Set(SUBTITLE_LANGUAGE_OPTIONS.map((option) => option.value));

  return {
    audio: audioValues.has(value?.audio) ? value.audio : "auto",
    subtitles: subtitleValues.has(value?.subtitles) ? value.subtitles : "auto",
  };
}

export function getOfficialProviderLinks(anime = {}) {
  const title = String(anime?.title || anime?.englishTitle || anime?.romaji || "").trim();

  return OFFICIAL_PROVIDERS.map((provider) => {
    const url = provider.buildSearchUrl(title);
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:" || !APPROVED_HOSTS.has(parsedUrl.hostname)) {
      throw new Error(`Provider ${provider.id} returned an unapproved URL.`);
    }

    return {
      id: provider.id,
      name: provider.name,
      note: provider.note,
      url: parsedUrl.toString(),
      offlineDownload: provider.offlineDownload || null,
    };
  });
}
