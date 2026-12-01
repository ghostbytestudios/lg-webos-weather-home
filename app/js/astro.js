/* Low-precision astronomy for the night sky: sidereal time, alt/az, and
 * Sun / Moon / planet positions from mean orbital elements (Paul Schlyter's
 * "How to compute planetary positions"). Good to about a degree, which is
 * far finer than a TV pixel at this scale. */
(function () {
  var RAD = Math.PI / 180;
  function rev(x) { return x - Math.floor(x / 360) * 360; }
  function sind(x) { return Math.sin(x * RAD); }
  function cosd(x) { return Math.cos(x * RAD); }
  function atan2d(y, x) { return Math.atan2(y, x) / RAD; }

  function jd(ms) { return ms / 86400000 + 2440587.5; }
  function dayNum(ms) { return jd(ms) - 2451543.5; }   // Schlyter's d

  // Local sidereal time in degrees (lonDeg east-positive)
  function lst(ms, lonDeg) {
    return rev(280.46061837 + 360.98564736629 * (jd(ms) - 2451545.0) + lonDeg);
  }

  // RA/Dec (degrees) → altitude/azimuth (degrees, azimuth from north through east)
  function altAz(raDeg, decDeg, lstDeg, latDeg) {
    var ha = lstDeg - raDeg;
    var x = cosd(ha) * cosd(decDeg), y = sind(ha) * cosd(decDeg), z = sind(decDeg);
    var xh = x * sind(latDeg) - z * cosd(latDeg);
    var zh = x * cosd(latDeg) + z * sind(latDeg);
    return { alt: Math.asin(Math.max(-1, Math.min(1, zh))) / RAD, az: rev(atan2d(y, xh) + 180) };
  }

  var EL = {
    sun:     function (d) { return { N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.0470 + 0.9856002585 * d }; },
    moon:    function (d) { return { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d }; },
    Mercury: function (d) { return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d }; },
    Venus:   function (d) { return { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d }; },
    Mars:    function (d) { return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }; },
    Jupiter: function (d) { return { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d }; },
    Saturn:  function (d) { return { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d }; }
  };

  // position in the orbit's own ecliptic frame
  function orbit(o) {
    var M = rev(o.M), e = o.e;
    var E = M + (e / RAD) * sind(M) * (1 + e * cosd(M));
    for (var k = 0; k < 5; k++) E = E - (E - (e / RAD) * sind(E) - M) / (1 - e * cosd(E));
    var xv = o.a * (cosd(E) - e), yv = o.a * Math.sqrt(1 - e * e) * sind(E);
    var v = atan2d(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var vw = v + o.w;
    return {
      x: r * (cosd(o.N) * cosd(vw) - sind(o.N) * sind(vw) * cosd(o.i)),
      y: r * (sind(o.N) * cosd(vw) + cosd(o.N) * sind(vw) * cosd(o.i)),
      z: r * sind(vw) * sind(o.i)
    };
  }

  function eclToEq(x, y, z, d) {
    var ecl = 23.4393 - 3.563e-7 * d;
    var ye = y * cosd(ecl) - z * sind(ecl), ze = y * sind(ecl) + z * cosd(ecl);
    return { ra: rev(atan2d(ye, x)), dec: atan2d(ze, Math.sqrt(x * x + ye * ye)) };
  }

  // Geocentric RA/Dec of the Sun, Moon and naked-eye planets, plus Moon phase
  function bodies(ms) {
    var d = dayNum(ms);
    var s = orbit(EL.sun(d));                      // Sun as seen from Earth
    var out = { sun: eclToEq(s.x, s.y, s.z, d) };
    var m = orbit(EL.moon(d));
    out.moon = eclToEq(m.x, m.y, m.z, d);
    var sunLon = atan2d(s.y, s.x), moonLon = atan2d(m.y, m.x);
    var elong = rev(moonLon - sunLon);              // 0 new, 180 full
    out.moon.illum = (1 - cosd(elong)) / 2;
    out.moon.waxing = elong < 180;
    ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].forEach(function (n) {
      var h = orbit(EL[n](d));
      out[n] = eclToEq(h.x + s.x, h.y + s.y, h.z + s.z, d);
    });
    return out;
  }

  // Ecliptic longitude → RA/Dec (for drawing the zodiac path)
  function eclipticPoint(lonDeg, ms) {
    return eclToEq(cosd(lonDeg), sind(lonDeg), 0, dayNum(ms));
  }

  // Galactic (l, b) → RA/Dec (J2000), for the Milky Way
  function galToEq(l, b) {
    var raG = 192.85948, decG = 27.12825, lNCP = 122.93192;
    var sinDec = sind(decG) * sind(b) + cosd(decG) * cosd(b) * cosd(lNCP - l);
    var dec = Math.asin(sinDec) / RAD;
    var ra = raG + atan2d(cosd(b) * sind(lNCP - l), cosd(decG) * sind(b) - sind(decG) * cosd(b) * cosd(lNCP - l));
    return { ra: rev(ra), dec: dec };
  }

  window.Astro = { lst: lst, altAz: altAz, bodies: bodies, eclipticPoint: eclipticPoint, galToEq: galToEq };
})();
