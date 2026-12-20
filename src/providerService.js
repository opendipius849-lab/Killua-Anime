// Synthetiq publishes binary modules for its own native player. These entries are
// catalogue references only; the web app intentionally does not download or run them.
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
  { name: "DW Live", category: "Live", language: "Live TV", formats: "Live television", file: "DW-Live-0.1.0-beta.4.zip" },
  { name: "Public TV Live", category: "Live", language: "Live TV", formats: "Public live channels", file: "Public-TV-Live-0.1.0-beta.5.zip" },
  { name: "Public Sports Live", category: "Live", language: "Live TV", formats: "Live sports channels", file: "Public-Sports-Live-0.1.0-beta.5.zip" },
  { name: "World TV Live", category: "Live", language: "Live TV", formats: "Live channels · multiple languages", file: "World-TV-Live-0.1.0-beta.3.zip" },
];
export const moduleLanguages = ["All languages", "English", "French", "Spanish", "German", "Italian", "Arabic", "Greek"];

// Fixed user-requested source pages. They are rendered only in a sandboxed iframe;
// they are never opened as top-level links or proxied through Killua.
export const inAppChannels = Object.freeze([
  { id: "moviesphere", name: "MovieSphere", type: "Movies", description: "Lionsgate MovieSphere broadcaster page.", url: "https://lionsgatechannels.com/movie-sphere" },
  { id: "movies-tv-network", name: "Movies TV Network", type: "Movies", description: "Movies TV Network page. This source is provided over HTTP.", url: "http://www.moviestvnetwork.com/" },
  { id: "japanim-tv", name: "Japanim TV", type: "Anime channel", description: "Japanim TV broadcaster stream-player page.", url: "https://foxkidstv.be/broadcaster/japanimtv/stream/player" },
  { id: "glorious-times-tv", name: "Glorious Times TV", type: "Live TV", description: "Glorious Times TV broadcaster page.", url: "https://kakandeministries.org/about-us/glorious-times-tv/" },
  { id: "filmrise", name: "FilmRise", type: "Movies", description: "FilmRise official site. Streaming may require its own supported player.", url: "https://filmrise.com/" },
]);
