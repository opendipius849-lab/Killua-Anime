# In-app provider and channel behavior

The provider definitions in this directory are informational catalogue entries only. Killua renders licensed-service cards as non-clickable status cards; they do not construct or open provider URLs, scrape catalogues, or stream episode media.

The four fixed source pages in `src/providerService.js` are shown in a sandboxed iframe in Killua's Web Channels tab. The iframe has no permission to open popups or navigate the top-level Killua page, and Killua does not proxy or extract its media. The browser and source site retain control of whether framing and playback are allowed; do not bypass `X-Frame-Options`, CSP `frame-ancestors`, CORS, DRM, or access controls. One supplied page uses HTTP and may be blocked as mixed content on a secure deployment.

A provider can be enabled for native in-app episode playback only after an authorized browser integration is available and verified. That includes a supported web API/embed or compatible browser-side module contract, approved origins, CORS-accessible media resources, and any required content rights. Do not change a native module's contract label or remove required headers to make it appear web-compatible.

The Synthetiq packages listed in `src/providerService.js` are native packages for a separate player and are not executed or installed by this web app. In title details, an eligible AniList-listed YouTube trailer is also embedded in Killua. Episode playback and downloads are not enabled. Audio and subtitle preferences are saved locally but cannot be applied to episodes until a supported in-app stream is integrated; the Offline library stores metadata and artwork only.
