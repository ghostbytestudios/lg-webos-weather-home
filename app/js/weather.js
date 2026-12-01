/* Weather widget: Open-Meteo current conditions → widget + effect condition. */
(function () {
  var ICONS = {
    sun: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" fill="#fff"/><g stroke="#fff" stroke-width="4" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="13"/><line x1="32" y1="51" x2="32" y2="58"/><line x1="6" y1="32" x2="13" y2="32"/><line x1="51" y1="32" x2="58" y2="32"/><line x1="13.6" y1="13.6" x2="18.5" y2="18.5"/><line x1="45.5" y1="45.5" x2="50.4" y2="50.4"/><line x1="13.6" y1="50.4" x2="18.5" y2="45.5"/><line x1="45.5" y1="18.5" x2="50.4" y2="13.6"/></g></svg>',
    moon: '<svg viewBox="0 0 64 64"><path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z" fill="#fff"/></svg>',
    partly: '<svg viewBox="0 0 64 64"><circle cx="40" cy="22" r="9" fill="#fff"/><g stroke="#fff" stroke-width="3.5" stroke-linecap="round"><line x1="40" y1="4" x2="40" y2="8"/><line x1="56" y1="22" x2="60" y2="22"/><line x1="51.3" y1="10.7" x2="54.1" y2="7.9"/><line x1="28.7" y1="10.7" x2="25.9" y2="7.9"/><line x1="51.3" y1="33.3" x2="54.1" y2="36.1"/></g><path d="M18 54h28a10 10 0 0 0 0-20 14 14 0 0 0-26.5 4A8 8 0 0 0 18 54z" fill="#fff" stroke="#000" stroke-width="2"/></svg>',
    cloud: '<svg viewBox="0 0 64 64"><path d="M16 50h32a12 12 0 0 0 0-24 16 16 0 0 0-30.5 4.5A9.75 9.75 0 0 0 16 50z" fill="#fff"/></svg>',
    fog: '<svg viewBox="0 0 64 64"><path d="M16 38h32a11 11 0 0 0 0-22 15 15 0 0 0-28.6 4A9 9 0 0 0 16 38z" fill="#fff"/><g stroke="#fff" stroke-width="4" stroke-linecap="round"><line x1="10" y1="46" x2="54" y2="46"/><line x1="16" y1="54" x2="48" y2="54"/></g></svg>',
    rain: '<svg viewBox="0 0 64 64"><path d="M16 38h32a11 11 0 0 0 0-22 15 15 0 0 0-28.6 4A9 9 0 0 0 16 38z" fill="#fff"/><g stroke="#7cc4ff" stroke-width="4" stroke-linecap="round"><line x1="22" y1="44" x2="19" y2="54"/><line x1="33" y1="44" x2="30" y2="54"/><line x1="44" y1="44" x2="41" y2="54"/></g></svg>',
    snow: '<svg viewBox="0 0 64 64"><path d="M16 38h32a11 11 0 0 0 0-22 15 15 0 0 0-28.6 4A9 9 0 0 0 16 38z" fill="#fff"/><g fill="#fff"><circle cx="21" cy="48" r="3"/><circle cx="32" cy="54" r="3"/><circle cx="43" cy="48" r="3"/></g></svg>',
    thunder: '<svg viewBox="0 0 64 64"><path d="M16 36h32a11 11 0 0 0 0-22 15 15 0 0 0-28.6 4A9 9 0 0 0 16 36z" fill="#fff"/><path d="M34 38l-10 14h8l-4 10 12-16h-8l4-8z" fill="#ffd60a"/></svg>'
  };

  // WMO weather code → description, icon, effect condition
  function describe(code, isDay) {
    var c = code;
    if (c === 0)  return { text: isDay ? 'Sunny' : 'Clear',    icon: isDay ? 'sun' : 'moon', fx: isDay ? 'sunny' : 'night' };
    if (c === 1)  return { text: isDay ? 'Mostly Sunny' : 'Mostly Clear', icon: isDay ? 'sun' : 'moon', fx: isDay ? 'sunny' : 'night', strength: isDay ? 1 : 0.8 };
    if (c === 2)  return { text: 'Partly Cloudy',              icon: isDay ? 'partly' : 'cloud', fx: 'cloudy' };
    if (c === 3)  return { text: 'Cloudy',                     icon: 'cloud',   fx: 'cloudy' };
    if (c === 45 || c === 48) return { text: 'Fog',            icon: 'fog',     fx: 'cloudy' };
    if (c >= 51 && c <= 57)   return { text: 'Drizzle',        icon: 'rain',    fx: 'rain', strength: 0.5 };
    if (c >= 61 && c <= 67)   return { text: c >= 65 ? 'Heavy Rain' : 'Rain', icon: 'rain', fx: 'rain', strength: c >= 65 ? 1 : 0.75 };
    if (c >= 71 && c <= 77)   return { text: 'Snow',           icon: 'snow',    fx: 'cloudy' };
    if (c >= 80 && c <= 82)   return { text: 'Showers',        icon: 'rain',    fx: 'rain', strength: c === 82 ? 1 : 0.75 };
    if (c === 85 || c === 86) return { text: 'Snow Showers',   icon: 'snow',    fx: 'cloudy' };
    if (c >= 95)              return { text: 'Thunderstorm',   icon: 'thunder', fx: 'thunder' };
    return { text: 'Unknown', icon: 'cloud', fx: 'none' };
  }

  var CACHE_KEY = 'wh.weather';

  function render(data) {
    var cfg = window.WH_CONFIG;
    var d = describe(data.code, data.isDay);
    document.getElementById('weather-icon').innerHTML = ICONS[d.icon];
    document.getElementById('weather-temp').textContent = Math.round(data.temp) + '°';
    document.getElementById('weather-desc').textContent = d.text;
    document.getElementById('weather-loc').textContent = cfg.location.label;
    return d;
  }

  function fetchWeather() {
    var cfg = window.WH_CONFIG;
    var url = 'https://api.open-meteo.com/v1/forecast' +
      '?latitude=' + cfg.location.latitude +
      '&longitude=' + cfg.location.longitude +
      '&current=temperature_2m,weather_code,is_day' +
      '&daily=sunrise,sunset&forecast_days=2' +
      '&temperature_unit=' + cfg.units +
      '&timezone=auto';
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      // daily times are local wall-clock strings; turn them into real instants
      var off = (j.utc_offset_seconds || 0) * 1000;
      var toMs = function (t) { return Date.parse(t + ':00Z') - off; };
      var data = { temp: j.current.temperature_2m, code: j.current.weather_code, isDay: !!j.current.is_day, at: Date.now(),
        sunrise: j.daily.sunrise.map(toMs), sunset: j.daily.sunset.map(toMs) };
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) {}
      return data;
    });
  }

  function cached() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch (e) { return null; }
  }

  window.Weather = { describe: describe, render: render, fetch: fetchWeather, cached: cached, ICONS: ICONS };
})();
