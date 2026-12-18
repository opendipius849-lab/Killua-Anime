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

## Streaming and module directory additions

The app now shows multilingual module references from the Synthetiq Modules catalogue,
with filters for English, French, Spanish, German, Italian, Arabic, and Greek. These
are binary modules for Synthetiq Player and are not web plug-ins; Killua Anime does
not download or execute them. Follow the module links to review their compatibility
and release information before using them in a compatible player.

Preferred audio and subtitle languages can be selected in Settings or the official
provider section. Those are user preferences only; a service controls whether the
selected tracks and titles are available in your region. Anime details can also show
an AniList-linked YouTube trailer in an expanded player with fullscreen support.
Full episode streaming remains on authorized external services.

Use **Save offline** on a title to store its metadata and, when the image host allows
it, poster art in this browser's device-local IndexedDB. The Offline tab shows and
removes these copies. A service worker caches the app shell for repeat/offline visits.
This does not download episode video; offline access may be removed when browser site
data is cleared, and the browser may limit device storage.
