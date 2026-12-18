export const netflixProvider = Object.freeze({
  id: "netflix",
  name: "Netflix",
  note: "Search the regional catalogue; audio and subtitle tracks vary by title and country.",
  buildSearchUrl(title) {
    const url = new URL("https://www.netflix.com/search");
    if (title) url.searchParams.set("q", title);
    return url.toString();
  },
});
