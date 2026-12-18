# Official streaming provider modules

Each provider is a small local ES module exporting an object with:

- `id` — stable identifier
- `name` — display name
- `note` — a short, honest availability reminder
- `buildSearchUrl(title)` — an HTTPS search link on that provider's official domain
- optional `offlineDownload` — clear instructions to hand off to the provider's own download feature; it must not fetch or expose protected media

Register new modules in `index.js`. The registry validates each link against an HTTPS host allowlist before displaying it.

These modules are outbound discovery links; they do not scrape, proxy, embed, download, or host episode streams. The Crunchyroll offline action is only a handoff to Crunchyroll's search page; any supported offline download must be performed and managed inside Crunchyroll's own app. The language selectors in the app are saved preferences only because catalogues and actual tracks are controlled by each service. YouTube caption preference is requested only for an AniList-listed YouTube trailer, when that trailer has captions available.

The linked Synthetiq repository publishes binary packages for the Synthetiq Player runtime. Those packages are not JavaScript modules for this Vite/React app and cannot be loaded here as-is.
