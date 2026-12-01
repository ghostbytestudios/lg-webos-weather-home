/* Weather Home – wiring. */
(function () {
  var cfg = window.WH_CONFIG;
  var params = new URLSearchParams(location.search);
  var demo = params.has('demo') || !!window.WH_DEMO;
  var engine, liveFx = { fx: 'none' }, forcedFx = null;

  // ---- fit the 1920x1080 stage to whatever the window is ----
  function fit() {
    var st = document.getElementById('stage');
    var box = st.parentElement === document.body ? { w: window.innerWidth, h: window.innerHeight }
      : { w: st.parentElement.clientWidth, h: st.parentElement.clientHeight };
    var s = Math.min(box.w / 1920, box.h / 1080);
    st.style.transform = 'scale(' + s + ')';
    st.style.left = ((box.w - 1920 * s) / 2) + 'px';
    st.style.top = ((box.h - 1080 * s) / 2) + 'px';
  }

  function applyFx() {
    var f = forcedFx || liveFx;
    engine.set(f.fx, f.strength || 1);
    paintSky();
  }

  // ---- weather ----
  var DEMO_WEATHER = { temp: 72, code: 2, isDay: true };
  var sun = null, clockOverride = null;   // clockOverride: hours (0-24) for previews

  // today's sunrise/sunset as instants; falls back to 7:00 / 17:00 local
  function sunTimes(now) {
    var d = new Date(now);
    var at = function (h) { var x = new Date(d); x.setHours(Math.floor(h), Math.round(h % 1 * 60), 0, 0); return x.getTime(); };
    if (sun && sun.sunrise && sun.sunrise.length) {
      for (var i = 0; i < sun.sunrise.length; i++) {
        if (new Date(sun.sunrise[i]).toDateString() === d.toDateString()) return { rise: sun.sunrise[i], set: sun.sunset[i] };
      }
      // keep the clock times from the nearest day we have
      var r = new Date(sun.sunrise[0]), s2 = new Date(sun.sunset[0]);
      return { rise: at(r.getHours() + r.getMinutes() / 60), set: at(s2.getHours() + s2.getMinutes() / 60) };
    }
    return { rise: at(7), set: at(17) };
  }

  // current time, or the preview's chosen time of day
  window.WHClock = function () {
    if (clockOverride === null) return Date.now();
    var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() + clockOverride * 3600e3;
  };

  function paintSky() {
    var now = window.WHClock();
    var st = sunTimes(now);
    var f = forcedFx || liveFx;
    window.Sky.paint(now, st.rise, st.set, f.fx);
  }

  function showWeather(data) {
    if (data.sunrise) sun = data;
    var d = window.Weather.render(data);
    if (d.fx === 'sunny' && !data.isDay && !cfg.effects.sunnyAtNight) d = { fx: 'night' };
    liveFx = d;
    applyFx();
  }
  function refreshWeather() {
    if (demo) { showWeather(DEMO_WEATHER); return; }
    window.Weather.fetch().then(showWeather).catch(function () {
      var c = window.Weather.cached();
      if (c) showWeather(c);
      else document.getElementById('weather-desc').textContent = 'Weather unavailable';
      document.getElementById('weather-loc').textContent = cfg.location.label;
    });
  }

  // ---- stocks ----
  var DEMO_STOCKS = [
    { label: 'NVDA', price: 181.42, change: 1.32 }, { label: 'ANT', price: 412.67, change: 0.74 },
    { label: 'SPCX', price: 158.85, change: -1.15 }, { label: 'S&P 500', price: 6847.35, change: 0.63 }
  ];
  function refreshStocks() {
    if (demo) { window.Stocks.set(DEMO_STOCKS); return; }
    window.Stocks.fetchAll(cfg.stocks).then(function (q) {
      var anyOk = q.some(function (x) { return x.price !== null; });
      window.Stocks.set(anyOk ? q : (window.Stocks.cached() || q));
    });
  }

  // ---- remote keys ----
  // Colour keys preview an effect; press the same key again (or 0) for live weather.
  var FX_KEYS = { 403: 'rain', 404: 'sunny', 405: 'cloudy', 406: 'thunder',
                  49: 'rain', 50: 'sunny', 51: 'cloudy', 52: 'thunder', 53: 'night' };
  function onKey(e) {
    if (window.Dock.onKey(e)) { e.preventDefault(); return; }
    var name = FX_KEYS[e.keyCode];
    if (name) {
      forcedFx = (forcedFx && forcedFx.fx === name) ? null : { fx: name, strength: 1 };
      window.Dock.toast(forcedFx ? 'Preview: ' + name : 'Live weather');
      applyFx(); e.preventDefault(); return;
    }
    if (e.keyCode === 48) { forcedFx = null; window.Dock.toast('Live weather'); applyFx(); return; }
    if (e.keyCode === 461 || e.keyCode === 8) { e.preventDefault(); } // Back: stay on the home screen
  }

  function init() {
    fit();
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(document.getElementById('stage').parentElement);
    engine = new window.WHEngine(document.getElementById('fx-back'), document.getElementById('fx-front'), cfg.effects);
    window.__whEngine = engine; // handy for debugging from the inspector
    // small API used by the browser preview page
    window.WH = {
      setFx: function (name) { forcedFx = name ? { fx: name, strength: 1 } : null; applyFx(); },
      setStyle: function (st) { window.Dock.setStyle(st); },
      setClock: function (hours) { clockOverride = hours; paintSky(); },
      setSkySpeed: function (x) {
        cfg.effects.skySpeed = x;
        var e = engine.effect;
        if (e && e.speed !== undefined) { e.t0 = Date.now(); e.speed = x; }
      }
    };
    window.Dock.build();
    document.addEventListener('keydown', onKey);
    if (demo) document.getElementById('badge').textContent = 'Demo data';

    var c = window.Weather.cached();
    if (c && !demo) showWeather(c);
    var s = window.Stocks.cached();
    if (s && !demo) window.Stocks.set(s);

    refreshWeather();
    refreshStocks();
    setInterval(refreshWeather, cfg.weatherRefreshMinutes * 60 * 1000);
    setInterval(refreshStocks, cfg.stockRefreshSeconds * 1000);
    setInterval(paintSky, 60 * 1000);

    // forced effect from URL, handy for previews: ?fx=rain
    if (params.get('fx')) { forcedFx = { fx: params.get('fx'), strength: 1 }; applyFx(); }

    // refresh when the app comes back to the foreground
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { refreshWeather(); refreshStocks(); }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
