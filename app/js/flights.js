/* Nearby aircraft from Airplanes.live (https://airplanes.live, free, no key).
 * The API doesn't send CORS headers, so on the TV the request goes through the
 * bundled Luna service (service/), the same way stock quotes do. Only your
 * rounded location (2 decimals, about 1 km) is sent. */
(function () {
  var SERVICE = 'luna://com.ghostbyte.weatherhome.service/flights';

  function apiUrl(lat, lon, radius) {
    return 'https://api.airplanes.live/v2/point/' + lat.toFixed(2) + '/' + lon.toFixed(2) + '/' + Math.round(radius);
  }

  // Keep only what the flyover needs, and only aircraft in the air with a heading.
  function normalize(j) {
    var out = [], list = (j && j.ac) || [];
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (typeof a.alt_baro !== 'number' || typeof a.lat !== 'number' || typeof a.lon !== 'number') continue;
      var track = typeof a.track === 'number' ? a.track : a.true_heading;
      if (typeof track !== 'number' || typeof a.gs !== 'number' || a.gs < 40) continue;
      out.push({
        hex: a.hex,
        cs: String(a.flight || a.r || a.hex || '').trim(),
        reg: a.r || '',
        t: a.t || '',
        desc: a.desc || a.t || 'Aircraft',
        alt: a.alt_baro,
        gs: a.gs,
        track: track,
        lat: a.lat,
        lon: a.lon,
        category: a.category || ''
      });
    }
    return out;
  }

  function viaFetch(lat, lon, radius) {
    return fetch(apiUrl(lat, lon, radius)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function viaService(lat, lon, radius) {
    return new Promise(function (resolve, reject) {
      if (!window.Luna.available) return reject(new Error('No Luna bridge'));
      window.Luna.call(SERVICE, { lat: lat, lon: lon, radius: radius }, function (res) {
        try { resolve(JSON.parse(res.body)); } catch (e) { reject(e); }
      }, function (err) { reject(new Error(err.errorText || 'service failed')); });
    });
  }

  function fetchNear(lat, lon, radius) {
    var p = window.Luna.available ? viaService(lat, lon, radius) : viaFetch(lat, lon, radius);
    return p.then(normalize);
  }

  // Demo: the bundled snapshot, moved so it sits around your configured location.
  function demo(lat, lon) {
    var d = window.WH_FLIGHTS_DEMO;
    if (!d) return [];
    var dl = lat - d.center.lat, dn = lon - d.center.lon;
    return normalize({ ac: d.ac.map(function (a) {
      var c = {}; for (var k in a) c[k] = a[k];
      c.lat = a.lat + dl; c.lon = a.lon + dn;
      return c;
    }) });
  }

  window.Flights = { fetchNear: fetchNear, demo: demo };
})();
