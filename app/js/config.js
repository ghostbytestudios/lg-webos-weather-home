/*
 * Weather Home configuration.
 * Edit this file to change location, tickers, dock apps and effect behaviour.
 */
window.WH_CONFIG = {
  // ---- Weather (Open-Meteo, no API key) ----
  // Your location lives in js/config.local.js (not committed); this is only a fallback.
  location: {
    label: 'New York',          // shown under the temperature
    latitude: 40.7128,
    longitude: -74.0060
  },
  units: 'fahrenheit',          // 'fahrenheit' or 'celsius'
  weatherRefreshMinutes: 10,

  // ---- Stocks ----
  // symbol: what is requested from the quote source; label: what is shown.
  stocks: [
    { symbol: 'NVDA',  label: 'NVDA' },
    { symbol: 'ANT',   label: 'ANT' },
    { symbol: 'SPCX',  label: 'SPCX' },
    { symbol: '^GSPC', label: 'S&P 500' }
  ],
  stockTilesVisible: 4,         // more symbols than this rotate as a carousel
  stockRotateSeconds: 8,
  stockRefreshSeconds: 120,

  // ---- Dock ----
  // Tile look: 'obsidian' (black glass, champagne edge), 'graphite' (brushed metal,
  // engraved marks) or 'aura' (black glass lit by each app's colour).
  tileStyle: 'aura',

  // Rows: Up/Down on the remote flips between rows of 6.
  dock: [
    // id: native webOS app id. altIds: tried in order if id isn't installed.
    // match: if none of the ids work, the installed app whose title matches is used.
    { label: 'YouTube',     icon: 'youtube', id: 'youtube.leanback.v4', match: 'youtube' },
    { label: 'Prime Video', icon: 'prime',   id: 'amazon', match: 'prime video' },
    { label: 'Netflix',     icon: 'netflix', id: 'netflix', match: 'netflix' },
    { label: 'HBO Max',     icon: 'hbomax',  id: 'com.hbo.hbomax',
      altIds: ['com.wbd.stream', 'com.hbo.hbonow'], match: 'hbo|^max$' },
    { label: 'Apple TV',    icon: 'appletv', id: 'com.apple.appletv', match: 'apple tv' },
    { label: 'Hulu',        icon: 'hulu',    id: 'hulu', match: 'hulu' },

    // ---- Row 2 (press Down). Every 6 entries make a row; add as many as you like. ----
    // No drawn icon for an app? Leave icon out and give it a color: '#rrggbb';
    // the tile then shows the label's initials in that colour.
    { label: 'Disney+',     icon: 'disney', id: 'com.disney.disneyplus-prod', match: 'disney' },
    { label: 'Paramount+',  icon: 'paramount', id: 'com.cbs-all-access.webapp.prod', match: 'paramount' },
    { label: 'Peacock',     icon: 'peacock', id: 'com.peacock.tv', altIds: ['peacocktv'], match: 'peacock' },
    { label: 'Spotify',     icon: 'spotify', id: 'spotify-beehive', match: 'spotify' },
    { label: 'Plex',        icon: 'plex', id: 'cdp-30', match: 'plex' },
    { label: 'Live TV',     icon: 'livetv', id: 'com.webos.app.livetv', match: 'live tv' },

    // ---- Row 3 ----
    { label: 'Homebrew',    color: '#cf5cff', initials: 'HB', id: 'org.webosbrew.hbchannel', match: 'homebrew' }
  ],
  dockRowSize: 6,               // apps per row
  // The round button at the right of the dock: opens LG's own home screen.
  tvHome: { label: 'TV Home', id: 'com.webos.app.home' },

  // ---- Weather effects ----
  effects: {
    enabled: true,
    intensity: 1.0,             // 0.0 – 1.0 overall strength
    renderScale: 0.6,           // canvas resolution vs 1080p; lower = faster on slow TVs
    maxFps: 30,
    skySpeed: 1,                // night sky rotation: 1 = real time; 60 = an hour of sky per minute
    sunnyAtNight: false         // clear nights show the starfield instead of sun rays
  },

  // ---- Flyover: real planes overhead (Airplanes.live, no API key) ----
  // Planes near your location drift across on their real heading with a small tag
  // and a misty trail. Press 6 on the remote to turn it on or off.
  flyover: {
    enabled: true,
    radiusNm: 30,               // look this far around home (nautical miles, max 250)
    pollSeconds: 10,            // how often to ask for new positions (API allows ~1/second)
    maxPlanes: 4,               // planes on screen at once
    spawnGapSeconds: 6,         // minimum gap between new planes appearing
    cooldownMinutes: 15,        // don't show the same aircraft again for this long
    minAltitudeFt: 1000,        // skip planes on approach / in the pattern
    maxAltitudeFt: 45000,
    speed: 1,                   // crossing speed multiplier
    showTags: true,             // picture + callsign tag beside each plane
    renderScale: 0.75,          // canvas resolution vs 1080p; lower = faster
    maxFps: 30
  }
};
