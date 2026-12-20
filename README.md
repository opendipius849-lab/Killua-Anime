KILLUA ANIME — YEAGER FEATURES UPGRADE

Upload these extracted files into your existing Killua-Anime GitHub repository.
Keep the folders and paths exactly as shown. Replace existing matching files.

Render build command: npm install && npm run build
Render publish directory: dist
For Node hosts that require a start command, run `npm start`; it builds the app and serves `dist` on `$PORT` (default 4173).

Includes AniList trending/popular/search/genre catalogue, posters, anime details,
watchlist, profile, local episode progress, in-app provider status cards, responsive
black/crimson design, supplied logo URL and Powered by Pius Tech footer.

Metadata is from AniList. The site does not host or stream episodes.
Watchlist/profile/progress are saved locally in the browser, not cloud-synced.

## Provider and playback additions

- Licensed-service cards are informational only. The Web Channels tab can render the user-selected broadcaster pages in a sandboxed iframe; it does not change Killua's top-level page or launch another app.
- Audio and subtitle preferences include English, Japanese, Spanish, French, Portuguese, German, Italian, Arabic, Swahili, Korean, and Chinese. Preferences are saved locally; no episode source is currently integrated to apply them.
- Eligible AniList-listed YouTube trailer previews play embedded inside Killua and can be enlarged to fullscreen, with the preferred caption language requested when YouTube offers it.
- Anime episodes, live TV, and episode downloads are not currently available inside Killua. They require an authorized, browser-compatible source; no unsupported module is relabeled or run as a web provider.
- Offline storage saves anime metadata and poster art only, not episode files.

The in-app Provider Directory has Anime, Live TV, and Web Channels categories. The supplied broadcaster pages, including FilmRise, open in a sandboxed iframe inside Killua; if a source disallows framing, the browser blocks it and Killua does not bypass that policy. The listed Synthetiq ZIPs are native binaries and are not installed, executed, or adapted as web modules by this Vite/React site. Live TV entries are not anime simulcasts. See `src/providers/README.md` for the in-app-only provider behavior.

## Offline library

Use **Save offline** on a title to store its metadata and, when the image host permits,
poster art in this browser's device-local IndexedDB. The Offline tab lists and removes
these copies. A service worker caches the app shell for offline visits. This does not
download episode video; browser storage may be cleared or limited by the device.
