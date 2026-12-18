KILLUA ANIME — YEAGER FEATURES UPGRADE

Upload these extracted files into your existing Killua-Anime GitHub repository.
Keep the folders and paths exactly as shown. Replace existing matching files.

Files:
package.json
index.html
vite.config.js
render.yaml
.gitignore
src/main.jsx
src/App.jsx
src/animeService.js
src/styles.css
public/killua-mark.svg

Render:
Build command: npm install && npm run build
Publish directory: dist

Includes AniList trending/popular/search/genre catalogue, posters, anime details,
watchlist, profile, local episode progress, official viewing links, responsive
black/crimson design, supplied logo URL and Powered by Pius Tech footer.

Metadata is from AniList. The site does not host or stream episodes.
Watchlist/profile/progress are saved locally in the browser, not cloud-synced.

Provider and playback additions:

- Official-provider links are implemented as small local ES modules in `src/providers/`.
- Audio and subtitle preferences (including English, Japanese, Spanish, French, Portuguese, German, Arabic, and Swahili) are saved in the browser. Provider catalogues decide which tracks actually exist for each title and region.
- When AniList supplies a YouTube trailer, it can be enlarged to full screen. A subtitle preference is requested for the trailer when YouTube provides that caption track.
- The app still does not stream or embed anime episodes. It sends viewers to external licensed services; use each service's own player and full-screen controls.
- Crunchyroll has an offline-download handoff to its title search. If its official app offers downloads for a title/account, downloads are managed there; Killua Anime does not fetch or store episode files.

The linked Synthetiq module ZIPs target the Synthetiq Player runtime, not this Vite/React site, so they are not installed or executed by this app. See `src/providers/README.md` for the provider module contract.
