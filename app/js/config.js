/*
 * Weather Home configuration.
 * Edit this file to change location, tickers, dock apps and effect behaviour.
 */
window.WH_CONFIG = {
  // ---- Weather (Open-Meteo, no API key) ----
  location: {
    label: 'Williamsburg',      // shown under the temperature
    zip: '23185',               // for reference only; lat/lon are what is queried
    latitude: 37.2707,
    longitude: -76.7075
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
  // ids are native webOS app ids. altIds are tried if the first id fails.
  dock: [
    { label: 'Netflix',     icon: 'icons/netflix.svg',  id: 'netflix' },
    { label: 'YouTube',     icon: 'icons/youtube.svg',  id: 'youtube.leanback.v4' },
    { label: 'Prime Video', icon: 'icons/prime.svg',    id: 'amazon' },
    { label: 'HDMI 1',      icon: 'icons/hdmi.svg',     id: 'com.webos.app.hdmi1' },
    { label: 'HDMI 2',      icon: 'icons/hdmi.svg',     id: 'com.webos.app.hdmi2' },
    { label: 'Settings',    icon: 'icons/settings.svg', id: 'com.palm.app.settings',
      altIds: ['com.webos.app.settings', 'com.webos.app.homeconnect'] }
  ],

  // ---- Weather effects ----
  effects: {
    enabled: true,
    intensity: 1.0,             // 0.0 – 1.0 overall strength
    renderScale: 0.6,           // canvas resolution vs 1080p; lower = faster on slow TVs
    maxFps: 30,
    sunnyAtNight: false         // clear nights show no overlay unless true
  }
};
