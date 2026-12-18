KILLUA ANIME — YEAGER FEATURES UPGRADE

Upload these extracted files into your existing Killua-Anime GitHub repository.
Keep the folders and paths exactly as shown. Replace existing matching files.

Render build command: npm install && npm run build
Render publish directory: dist

Includes AniList trending/popular/search/genre catalogue, posters, anime details,
watchlist, profile, local episode progress, official viewing links, responsive
black/crimson design, supplied logo URL and Powered by Pius Tech footer.

Metadata is from AniList. The site does not host or stream episodes.
Watchlist/profile/progress are saved locally in the browser, not cloud-synced.

## Provider and playback additions

- Official-provider links are implemented as local ES modules in `src/providers/`, with HTTPS host validation.
- Audio and subtitle preferences include English, Japanese, Spanish, French, Portuguese, German, Italian, Arabic, Swahili, Korean, and Chinese. Provider catalogues control which tracks and titles are available by region.
- AniList-listed YouTube trailer previews can be enlarged to fullscreen, with the preferred caption language requested when YouTube offers it.
- Episode playback remains on external licensed services; this app does not stream or embed episode video.
- Crunchyroll includes an offline-download handoff to its title search. If its official app offers downloads for a title/account, those downloads are managed there; Killua Anime does not fetch or store episode files.

The Provider Directory links to the Synthetiq module packages and shows how to import the repository into a compatible Synthetiq Player (the catalogue lists version 9.0.112 or newer). After installation, browse and stream from that provider in Synthetiq Player. The ZIPs are native binaries and are not installed or executed by this Vite/React site. See `src/providers/README.md` for the local official-provider link contract.

## Offline library

Use **Save offline** on a title to store its metadata and, when the image host permits,
poster art in this browser's device-local IndexedDB. The Offline tab lists and removes
these copies. A service worker caches the app shell for offline visits. This does not
download episode video; browser storage may be cleared or limited by the device.
