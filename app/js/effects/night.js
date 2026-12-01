/* Clear night: the real sky over the configured location, looking south.
 * Stars, constellations, the Milky Way, the Moon (with its phase) and the
 * bright planets are placed from the actual date, time and latitude, and
 * turn with the Earth in real time. The zodiac path (ecliptic) is traced
 * faintly with its constellations named in gold. */
(function () {
  var R = window.WHFx.rand;
  var A = window.Astro, CAT = window.WHStars;

  // view: azimuth 100°→260° across the screen (south in the middle), altitude 0°→90° bottom→top
  var AZ0 = 100, AZ1 = 260, ALT1 = 90;

  function seeded(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }

  var GLOW = window.WHFx.sprite(64, function (g, s) {
    var c = s / 2, grd = g.createRadialGradient(c, c, 0, c, c, c);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.15, 'rgba(255,255,255,0.6)');
    grd.addColorStop(0.4, 'rgba(255,255,255,0.12)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
  });
  // soft cloud puffs, pre-tinted (drawImage ignores fillStyle)
  function puff(rgb) {
    return window.WHFx.sprite(64, function (g, s) {
      var c = s / 2, grd = g.createRadialGradient(c, c, 0, c, c, c);
      grd.addColorStop(0, 'rgba(' + rgb + ',0.9)');
      grd.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = grd; g.fillRect(0, 0, s, s);
    });
  }
  var PUFFS = { blue: puff('150,165,215'), warm: puff('215,185,160'), violet: puff('175,140,215'), dark: puff('0,0,0') };

  // star colour from a rough spectral hint
  var WARM = { betelgeuse: '255,170,110', aldebaran: '255,190,130', antares: '255,150,100', arcturus: '255,205,150',
               pollux: '255,215,170', capella: '255,240,200', mirach: '255,190,140', schedar: '255,210,160',
               hamal: '255,210,160', enif: '255,200,150', scheat: '255,190,140', dubhe: '255,215,170' };
  var COOL = { rigel: '190,210,255', sirius: '205,220,255', vega: '200,215,255', spica: '185,205,255',
               regulus: '200,215,255', bellatrix: '190,210,255', alnilam: '190,210,255', alcyone: '190,210,255' };

  function magSize(m) { return Math.max(1.3, 4.4 - 0.7 * m); }
  function magAlpha(m) { return Math.max(0.3, Math.min(1, 1.2 - 0.15 * m)); }
  // keep sky labels out of the weather, stock and dock areas
  function clearOfUi(x, y) {
    if (x < 560 && y < 340) return false;
    if (x > 740 && y < 210) return false;
    if (y > 650) return false;
    return true;
  }
  // fade toward the horizon, like the real atmosphere
  function extinction(alt) { return alt > 14 ? 1 : Math.max(0, alt / 14); }

  function Night(o) {
    this.W = o.W; this.H = o.H;
    this.k = Math.max(0.3, Math.min(o.strength, 1.3));
    this.cfg = (window.WH_CONFIG && window.WH_CONFIG.location) || { latitude: 37.27, longitude: -76.71 };
    this.speed = (window.WH_CONFIG && window.WH_CONFIG.effects && window.WH_CONFIG.effects.skySpeed) || 1;
    this.scale = this.W / (AZ1 - AZ0);              // pixels per degree
    this.t0 = Date.now();

    var rnd = seeded(20261201), i;
    this.cat = [];
    for (var key in CAT.stars) {
      var c = CAT.stars[key];
      this.cat.push({ key: key, ra: c[0] * 15, dec: c[1], mag: c[2], rgb: WARM[key] || COOL[key] || '245,245,255' });
    }
    // faint field stars spread evenly over the sphere
    this.field = [];
    for (i = 0; i < 2600; i++) {
      var u = rnd() * 2 - 1;
      var mag = 3.6 + Math.pow(rnd(), 0.55) * 2.8;
      var tint = rnd();
      this.field.push({ ra: rnd() * 360, dec: Math.asin(u) * 180 / Math.PI, mag: mag,
        rgb: tint < 0.15 ? '255,215,180' : (tint < 0.35 ? '200,215,255' : '240,240,255') });
    }
    // Milky Way: glowing clouds along the galactic plane, brighter and wider toward the core
    this.milky = [];
    for (i = 0; i < 2600; i++) {
      var l = rnd() * 360;
      var core = Math.max(0, Math.cos((l > 180 ? l - 360 : l) * Math.PI / 180));
      var spread = 3.5 + 5 * core;
      var b = (rnd() + rnd() + rnd() - 1.5) * spread;
      var eq = A.galToEq(l, b);
      var hue = rnd();
      this.milky.push({ ra: eq.ra, dec: eq.dec, size: 1 + rnd() * 2.6 + 1.5 * core,
        a: (0.035 + 0.04 * rnd()) * (0.7 + 0.6 * core),
        img: hue < 0.55 ? PUFFS.blue : (hue < 0.8 ? PUFFS.warm : PUFFS.violet) });
    }
    // dark dust lanes through Cygnus and toward the core
    this.lanes = [];
    for (i = 0; i < 260; i++) {
      var e2 = A.galToEq(20 + rnd() * 70, (rnd() - 0.5) * 2.4);
      this.lanes.push({ ra: e2.ra, dec: e2.dec, size: 0.6 + rnd() * 1.2 });
    }
    this.ecliptic = [];
    for (i = 0; i <= 360; i += 3) this.ecliptic.push(i);

    this.meteor = null;
    this.next = R(40, 120);
    this.lastRender = -1;
    this.off = null;
  }

  Night.prototype.now = function () {
    var base = window.WHClock ? window.WHClock() : Date.now();
    return base + (Date.now() - this.t0) * (this.speed - 1);
  };

  // RA/Dec → screen; null when below the horizon or outside the view
  Night.prototype.project = function (ra, dec, lst) {
    var p = A.altAz(ra, dec, lst, this.cfg.latitude);
    if (p.alt < -1) return null;
    var x = (p.az - AZ0) * this.scale;
    if (x < -60 || x > this.W + 60) return null;
    return { x: x, y: this.H - p.alt / ALT1 * this.H, alt: p.alt };
  };

  Night.prototype.render = function (g, ms) {
    var lst = A.lst(ms, this.cfg.longitude), i, p, s;
    var k = this.k;

    // Milky Way glow
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < this.milky.length; i++) {
      s = this.milky[i]; p = this.project(s.ra, s.dec, lst);
      if (!p) continue;
      var r = s.size * this.scale;
      g.globalAlpha = s.a * k * extinction(p.alt);
      g.drawImage(s.img, p.x - r, p.y - r, r * 2, r * 2);
    }
    // nebulae and the Andromeda galaxy
    g.globalAlpha = 1;
    for (i = 0; i < CAT.nebulae.length; i++) {
      var n = CAT.nebulae[i]; p = this.project(n[0] * 15, n[1], lst);
      if (!p) continue;
      var nr = n[2] * this.scale;
      var grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, nr);
      grd.addColorStop(0, 'rgba(' + n[3] + ',' + (0.22 * k * extinction(p.alt)).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(' + n[3] + ',0)');
      g.fillStyle = grd;
      g.fillRect(p.x - nr, p.y - nr, nr * 2, nr * 2);
    }
    // carve dust lanes out of the glow
    g.globalCompositeOperation = 'destination-out';
    for (i = 0; i < this.lanes.length; i++) {
      s = this.lanes[i]; p = this.project(s.ra, s.dec, lst);
      if (!p) continue;
      var lr = s.size * this.scale;
      g.globalAlpha = 0.18;
      g.drawImage(PUFFS.dark, p.x - lr, p.y - lr, lr * 2, lr * 2);
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;

    // field stars
    for (i = 0; i < this.field.length; i++) {
      s = this.field[i]; p = this.project(s.ra, s.dec, lst);
      if (!p) continue;
      var sz = magSize(s.mag);
      g.fillStyle = 'rgba(' + s.rgb + ',' + (magAlpha(s.mag) * k * extinction(p.alt)).toFixed(3) + ')';
      g.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
    }

    // ecliptic (the zodiac path)
    g.setLineDash([6, 10]);
    g.lineWidth = 1.4;
    g.strokeStyle = 'rgba(230,195,120,' + (0.22 * k).toFixed(3) + ')';
    g.beginPath();
    var drawing = false;
    for (i = 0; i < this.ecliptic.length; i++) {
      var ep = A.eclipticPoint(this.ecliptic[i], ms);
      p = this.project(ep.ra, ep.dec, lst);
      if (p && p.alt > 0) { if (drawing) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); drawing = true; }
      else drawing = false;
    }
    g.stroke();
    g.setLineDash([]);

    // constellation figures and names
    var pos = {};
    for (i = 0; i < this.cat.length; i++) { s = this.cat[i]; pos[s.key] = this.project(s.ra, s.dec, lst); }
    g.lineWidth = 1.2;
    g.font = '500 22px "LG Smart UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    g.textAlign = 'center';
    for (i = 0; i < CAT.constellations.length; i++) {
      var con = CAT.constellations[i];
      var col = con.zodiac ? '230,195,120' : '150,180,240';
      g.strokeStyle = 'rgba(' + col + ',' + (0.2 * k).toFixed(3) + ')';
      var sx = 0, sy = 0, cnt = 0, minAlt = 90;
      for (var j = 0; j < con.lines.length; j++) {
        var a = pos[con.lines[j][0]], b2 = pos[con.lines[j][1]];
        if (!a || !b2 || a.alt < 2 || b2.alt < 2) continue;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); g.stroke();
        sx += a.x + b2.x; sy += a.y + b2.y; cnt += 2; minAlt = Math.min(minAlt, a.alt, b2.alt);
      }
      if (con.stars) {
        for (var q = 0; q < con.stars.length; q++) {
          var cs = pos[con.stars[q]];
          if (cs && cs.alt > 2) { sx += cs.x; sy += cs.y; cnt++; minAlt = Math.min(minAlt, cs.alt); }
        }
      }
      var lx = sx / cnt, ly = sy / cnt + (con.cluster ? 34 : 46);
      if (cnt && minAlt > 6 && clearOfUi(lx, ly)) {
        g.fillStyle = 'rgba(' + col + ',' + ((con.zodiac ? 0.5 : 0.38) * k).toFixed(3) + ')';
        g.fillText(con.name, lx, ly);
      }
    }

    // catalogue stars (the brightest twinkle and are drawn per frame instead)
    this.bright = [];
    for (i = 0; i < this.cat.length; i++) {
      s = this.cat[i]; p = pos[s.key];
      if (!p) continue;
      var al = magAlpha(s.mag) * k * extinction(p.alt);
      if (s.mag < 2.2) { this.bright.push({ x: p.x, y: p.y, s: s, a: al, ph: i * 1.7 }); continue; }
      var bs = magSize(s.mag) + 0.6;
      g.fillStyle = 'rgba(' + s.rgb + ',' + al.toFixed(3) + ')';
      g.beginPath(); g.arc(p.x, p.y, bs / 2 + 0.3, 0, Math.PI * 2); g.fill();
    }

    // Moon and planets
    var bod = A.bodies(ms);
    this.moon = null;
    var mp = this.project(bod.moon.ra, bod.moon.dec, lst);
    if (mp && mp.alt > 0) {
      var sp = A.altAz(bod.sun.ra, bod.sun.dec, lst, this.cfg.latitude);
      var sunX = (sp.az - AZ0) * this.scale, sunY = this.H - sp.alt / ALT1 * this.H;
      this.moon = { x: mp.x, y: mp.y, alt: mp.alt, illum: bod.moon.illum, angle: Math.atan2(sunY - mp.y, sunX - mp.x) };
    }
    this.planets = [];
    var PL = { Mercury: ['220,210,195', 2.4], Venus: ['255,248,225', 4.4], Mars: ['255,150,110', 3.0],
               Jupiter: ['255,235,200', 3.8], Saturn: ['245,220,150', 3.0] };
    for (var name in PL) {
      var pp = this.project(bod[name].ra, bod[name].dec, lst);
      if (pp && pp.alt > 1) this.planets.push({ name: name, x: pp.x, y: pp.y, alt: pp.alt, rgb: PL[name][0], r: PL[name][1] });
    }
    g.textAlign = 'left';
    for (i = 0; i < this.planets.length; i++) {
      var pl = this.planets[i], ex = extinction(pl.alt);
      g.globalAlpha = 0.9 * k * ex;
      var gr = pl.r * 7;
      g.drawImage(GLOW, pl.x - gr / 2, pl.y - gr / 2, gr, gr);
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(' + pl.rgb + ',' + (k * ex).toFixed(3) + ')';
      g.beginPath(); g.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2); g.fill();
      if (clearOfUi(pl.x + 40, pl.y)) {
        g.fillStyle = 'rgba(' + pl.rgb + ',' + (0.6 * k * ex).toFixed(3) + ')';
        g.fillText(pl.name, pl.x + 14, pl.y + 7);
      }
    }
    g.globalAlpha = 1;
  };

  Night.prototype.drawMoon = function (g) {
    var m = this.moon; if (!m) return;
    var r = 17, k = this.k * extinction(m.alt);
    var halo = g.createRadialGradient(m.x, m.y, r, m.x, m.y, r * 9);
    halo.addColorStop(0, 'rgba(220,228,255,' + (0.18 * m.illum * k).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(220,228,255,0)');
    g.fillStyle = halo; g.fillRect(m.x - r * 9, m.y - r * 9, r * 18, r * 18);
    g.save();
    g.translate(m.x, m.y); g.rotate(m.angle);
    // earthshine on the dark side
    g.fillStyle = 'rgba(70,78,100,' + (0.45 * k).toFixed(3) + ')';
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    // lit part: the sunward half, trimmed by the terminator ellipse
    var f = m.illum, rx = r * Math.abs(1 - 2 * f);
    g.fillStyle = 'rgba(244,240,228,' + (0.95 * k).toFixed(3) + ')';
    g.beginPath();
    g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    g.ellipse(0, 0, Math.max(rx, 0.01), r, 0, Math.PI / 2, -Math.PI / 2, f < 0.5);
    g.closePath(); g.fill();
    g.restore();
  };

  Night.prototype.update = function (dt) {
    this.next -= dt;
    if (!this.meteor && this.next <= 0) {
      var ang = R(2.4, 2.9);
      this.meteor = { x: R(this.W * 0.25, this.W * 0.95), y: R(20, this.H * 0.4),
        vx: Math.cos(ang) * 1300, vy: Math.abs(Math.sin(ang)) * 900, life: 0, max: R(0.5, 0.9) };
      this.next = R(120, 420);  // every few minutes, like a real dark-sky night
    }
    if (this.meteor) {
      var m = this.meteor;
      m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.life > m.max) this.meteor = null;
    }
  };

  Night.prototype.draw = function (back, front, t) {
    var cv = back.canvas;
    if (!this.off || this.off.width !== cv.width) {
      this.off = document.createElement('canvas');
      this.off.width = cv.width; this.off.height = cv.height;
      this.offCtx = this.off.getContext('2d');
      this.lastRender = -1;
    }
    // the sky moves a few pixels a minute in real time, so redraw it twice a second
    var ms = this.now();
    if (this.lastRender < 0 || Math.abs(ms - this.lastSim) > 60000 || t - this.lastRender > 0.5) {
      var o = this.offCtx;
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, this.off.width, this.off.height);
      o.setTransform(cv.width / this.W, 0, 0, cv.height / this.H, 0, 0);
      this.render(o, ms);
      this.lastRender = t; this.lastSim = ms;
    }
    back.save(); back.setTransform(1, 0, 0, 1, 0, 0); back.drawImage(this.off, 0, 0); back.restore();

    // bright stars twinkle every frame
    for (var i = 0; i < (this.bright || []).length; i++) {
      var b = this.bright[i];
      var tw = 0.78 + 0.22 * Math.sin(t * (1.3 + (i % 5) * 0.35) + b.ph);
      var d = magSize(b.s.mag) * 7.5;
      back.globalAlpha = Math.min(1, b.a * tw);
      back.drawImage(GLOW, b.x - d / 2, b.y - d / 2, d, d);
      back.fillStyle = 'rgb(' + b.s.rgb + ')';
      back.beginPath(); back.arc(b.x, b.y, magSize(b.s.mag) / 2 + 0.6, 0, Math.PI * 2); back.fill();
    }
    back.globalAlpha = 1;
    this.drawMoon(back);

    var m = this.meteor;
    if (m) {
      var fade = Math.sin(Math.PI * m.life / m.max), tail = 0.2;
      var grd = back.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
      grd.addColorStop(0, 'rgba(255,255,255,' + (0.85 * fade).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(200,220,255,0)');
      back.strokeStyle = grd; back.lineWidth = 2; back.lineCap = 'round';
      back.beginPath(); back.moveTo(m.x, m.y); back.lineTo(m.x - m.vx * tail, m.y - m.vy * tail); back.stroke();
    }
  };

  window.WHEffects.night = function (o) { return new Night(o); };
})();
