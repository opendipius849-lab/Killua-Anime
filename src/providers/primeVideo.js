export const primeVideoProvider = Object.freeze({
  id: "prime-video",
  name: "Prime Video",
  note: "Search Prime Video and confirm the title and its language tracks in your region.",
  buildSearchUrl(title) {
    const url = new URL("https://www.primevideo.com/search/ref=atv_nb_sr");
    if (title) url.searchParams.set("phrase", title);
    return url.toString();
  },
});
