// Synthetiq publishes binary modules for its own native player. These entries are
// catalogue references only; the web app intentionally does not download or run them.
const repo = "https://github.com/kas021/Synthetiq-Modules";
export const moduleProviders = [
  { name: "Synthetiq Anime", language: "English", formats: "Sub / Dub", file: "Synthetiq-Anime-1.0.5-beta.10.zip", recommended: true },
  { name: "Synthetiq Flux", language: "English", formats: "Sub / Dub", file: "Synthetiq-Flux-1.0.3-beta.14.zip", recommended: true },
  { name: "AniPM", language: "English", formats: "Sub / Dub", file: "AniPM-0.1.0-beta.10.zip", recommended: true },
  { name: "AniKoto", language: "English", formats: "Sub / Dub", file: "AniKoto-5.0.6-beta.3.zip" },
  { name: "Anime-Sama", language: "French", formats: "VOSTFR / VF", file: "Anime-Sama-1.1.2.zip" },
  { name: "An1me", language: "Greek", formats: "Sub / Dub", file: "An1me-1.1.1.zip" },
  { name: "AnimeAV1", language: "Spanish", formats: "Castellano / Latino / VOSE", file: "AnimeAV1-1.3.0-beta.9.zip" },
  { name: "Aniworld", language: "German", formats: "German", file: "Aniworld-1.3.3.zip" },
  { name: "AnimeUnity", language: "Italian", formats: "Italian", file: "AnimeUnity-1.1.0-beta.3.zip" },
  { name: "Shahiid", language: "Arabic", formats: "Sub / Dub", file: "Shahiid-2.1.3-beta.4.zip" },
  { name: "Mugiwara", language: "French", formats: "VOSTFR / VF", file: "Mugiwara-1.1.0-beta.5.zip" },
  { name: "Anime4up", language: "Arabic", formats: "Sub / Dub", file: "Anime4up-1.0.0-beta.10.zip" },
  { name: "FRAnime", language: "French", formats: "VOSTFR / VF", file: "FRAnime-1.1.0-beta.1.zip" },
  { name: "AnimeWorld", language: "Italian", formats: "SUB ITA / ITA", file: "AnimeWorld-1.0.0-beta.1.zip" },
];
export const moduleLanguages = ["All languages", "English", "French", "Spanish", "German", "Italian", "Arabic", "Greek"];
export const moduleFileUrl = (file) => `${repo}/blob/main/modules/${encodeURIComponent(file)}`;
export const moduleRepoUrl = repo;
