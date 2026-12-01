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

  dock: [
    // id: native webOS app id. altIds: tried in order if id isn't installed.
    // match: if none of the ids work, the installed app whose title matches is used.
    { label: 'YouTube',     icon: 'youtube', id: 'youtube.leanback.v4', match: 'youtube' },
    { label: 'Prime Video', icon: 'prime',   id: 'amazon', match: 'prime video' },
    { label: 'Netflix',     icon: 'netflix', id: 'netflix', match: 'netflix' },
    { label: 'HBO Max',     icon: 'hbomax',  id: 'com.hbo.hbomax',
      altIds: ['com.wbd.stream', 'com.hbo.hbonow'], match: 'hbo|^max$' },
    { label: 'Apple TV',    icon: 'appletv', id: 'com.apple.appletv', match: 'apple tv' },
    { label: 'Hulu',        icon: 'hulu',    id: 'hulu', match: 'hulu' }
  ],

  // ---- Weather effects ----
  effects: {
    enabled: true,
    intensity: 1.0,             // 0.0 – 1.0 overall strength
    renderScale: 0.6,           // canvas resolution vs 1080p; lower = faster on slow TVs
    maxFps: 30,
    skySpeed: 1,                // night sky rotation: 1 = real time; 60 = an hour of sky per minute
    sunnyAtNight: false         // clear nights show the starfield instead of sun rays
  }
};
