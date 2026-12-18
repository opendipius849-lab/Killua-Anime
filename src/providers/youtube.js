export const youtubeProvider = Object.freeze({
  id: "youtube-official",
  name: "YouTube search",
  note: "Search for licensed uploads and verify the publisher's official channel before watching.",
  buildSearchUrl(title) {
    const url = new URL("https://www.youtube.com/results");
    url.searchParams.set("search_query", title ? `${title} official anime` : "official anime");
    return url.toString();
  },
});
