/* Sky: a full-screen gradient behind everything that follows the sun.
 * Night is near-black navy, dawn and dusk get a warm horizon glow, midday is
 * a deep (still OLED-friendly) blue. Clouds and rain mute and darken it. */
(function () {
  // Palettes: [top, horizon] colours at key sun elevations (-1 = deep night, 1 = noon)
  var STOPS = [
    { e: -1.00, top: [0, 0, 0],      bot: [4, 6, 14] },     // deep night
    { e: -0.25, top: [3, 4, 12],     bot: [14, 16, 38] },   // late twilight
    { e: -0.06, top: [10, 12, 34],   bot: [70, 34, 52] },   // civil twilight: violet / rose
    { e:  0.05, top: [14, 22, 52],   bot: [120, 62, 40] },  // sunrise / sunset: amber horizon
    { e:  0.25, top: [8, 26, 60],    bot: [40, 70, 110] },  // morning / late afternoon
    { e:  1.00, top: [6, 30, 72],    bot: [30, 78, 132] }   // midday
  ];
  var GREY = [38, 42, 50];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
  function css(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? 1 : a) + ')'; }

  // A rough sun elevation from -1 (midnight) to 1 (solar noon) using
  // today's sunrise and sunset; 0 is the horizon.
  function elevation(now, sunrise, sunset) {
    var day = sunset - sunrise;
    if (now >= sunrise && now <= sunset) return Math.sin(Math.PI * (now - sunrise) / day);
    var night = 24 * 3600e3 - day;
    var since = now > sunset ? now - sunset : now + 24 * 3600e3 - sunset;
    return -Math.sin(Math.PI * Math.min(since, night) / night);
  }

  function colours(e) {
    for (var i = 1; i < STOPS.length; i++) {
      if (e <= STOPS[i].e) {
        var a = STOPS[i - 1], b = STOPS[i], t = (e - a.e) / (b.e - a.e);
        return { top: mix(a.top, b.top, t), bot: mix(a.bot, b.bot, t) };
      }
    }
    return { top: STOPS[STOPS.length - 1].top, bot: STOPS[STOPS.length - 1].bot };
  }

  // how much each weather type mutes (toward grey) and darkens the sky
  var WEATHER = { none: [0, 1], sunny: [0, 1], night: [0, 1], cloudy: [0.6, 0.8], rain: [0.7, 0.65], thunder: [0.75, 0.5] };

  function paint(now, sunrise, sunset, fx) {
    var el = document.getElementById('sky');
    if (!el) return;
    var e = elevation(now, sunrise, sunset);
    var c = colours(e);
    var w = WEATHER[fx] || WEATHER.none;
    var top = mix(c.top, mix(GREY, [0, 0, 0], 0.6), w[0]).map(function (v) { return v * w[1]; });
    var bot = mix(c.bot, GREY, w[0]).map(function (v) { return v * w[1]; });
    el.style.background =
      'radial-gradient(120% 70% at 50% 110%, ' + css(bot, 0.9) + ', transparent 70%),' +
      'linear-gradient(180deg, ' + css(top) + ' 0%, ' + css(mix(top, bot, 0.45)) + ' 62%, ' + css(bot) + ' 100%)';
    return e;
  }

  window.Sky = { paint: paint, elevation: elevation };
})();
