export const crunchyrollProvider = Object.freeze({
  id: "crunchyroll",
  name: "Crunchyroll",
  note: "Search its licensed catalogue, then check the title page for available audio and subtitles in your region.",
  offlineDownload: {
    heading: "Download through Crunchyroll",
    note: "If offline viewing is available for this title and account, use Crunchyroll's own app download control. The downloaded episode remains managed by Crunchyroll, not Killua Anime.",
    actionLabel: "Open Crunchyroll",
  },
  buildSearchUrl(title) {
    const url = new URL("https://www.crunchyroll.com/search");
    if (title) url.searchParams.set("q", title);
    return url.toString();
  },
});
