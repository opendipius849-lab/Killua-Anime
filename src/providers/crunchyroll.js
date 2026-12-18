export const crunchyrollProvider = Object.freeze({
  id: "crunchyroll",
  name: "Crunchyroll",
  note: "Search its licensed catalogue, then check the title page for available audio and subtitles in your region.",
  buildSearchUrl(title) {
    const url = new URL("https://www.crunchyroll.com/search");
    if (title) url.searchParams.set("q", title);
    return url.toString();
  },
});
