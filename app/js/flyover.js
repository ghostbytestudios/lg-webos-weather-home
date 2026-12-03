/* Flyover: real aircraft near home drift across the screen on their real
 * heading, each with a small tag (drawn picture of its type, callsign, airline,
 * type, altitude) and a misty trail that spreads and fades behind it.
 *
 * Layering (see style.css): sky → (clear-night stars) → planes and trails →
 * clouds, rain and lightning → tags → home UI → glass drops and sun glare.
 *
 * Planes don't fly at map positions: each one makes a calm crossing along its
 * real track, offset to the side of the screen it is actually on relative to
 * home. Closest aircraft are shown first; each is shown once per cooldown. */
(function () {
  var W = 1920, H = 1080;

  // Callsign prefix → airline shown on the tag (owner names in the data are often banks).
  var AIRLINES = {
    AAL: 'American', ASA: 'Alaska', DAL: 'Delta', UAL: 'United', SWA: 'Southwest', JBU: 'JetBlue',
    NKS: 'Spirit', FFT: 'Frontier', AAY: 'Allegiant', HAL: 'Hawaiian', SCX: 'Sun Country', MXY: 'Breeze',
    EDV: 'Delta Connection', SKW: 'SkyWest', RPA: 'Republic', ENY: 'American Eagle', PDT: 'Piedmont',
    JIA: 'PSA', GJS: 'United Express', ASH: 'Mesa', QXE: 'Horizon', CPZ: 'Compass',
    FDX: 'FedEx', UPS: 'UPS', GTI: 'Atlas Air', ABX: 'ABX Air', ACA: 'Air Canada', JZA: 'Air Canada Express',
    WJA: 'WestJet', AMX: 'Aeroméxico', VOI: 'Volaris', BAW: 'British Airways', VIR: 'Virgin Atlantic',
    EIN: 'Aer Lingus', DLH: 'Lufthansa', AFR: 'Air France', KLM: 'KLM', IBE: 'Iberia', SWR: 'Swiss',
    TAP: 'TAP', ICE: 'Icelandair', UAE: 'Emirates', QTR: 'Qatar', ETD: 'Etihad', THY: 'Turkish',
    ELY: 'El Al', JAL: 'Japan Airlines', ANA: 'ANA', KAL: 'Korean Air', CPA: 'Cathay', SIA: 'Singapore',
    AVA: 'Avianca', CMP: 'Copa', LAN: 'LATAM', EJA: 'NetJets', LXJ: 'Flexjet', CKS: 'Kalitta'
  };

  // ICAO type code → silhouette family
  var FAMILY = {
    wide: 'A306 A30B A310 A332 A333 A338 A339 A359 A35K B762 B763 B764 B772 B77L B773 B77W B778 B779 B788 B789 B78X MD11 DC10 IL96',
    quad: 'A388 A343 A346 B741 B742 B743 B744 B748 B74S C17 A400',
    regional: 'CRJ1 CRJ2 CRJ7 CRJ9 CRJX F28 F70 F100',
    ejet: 'E135 E145 E170 E75L E75S E190 E195 E290 E295 BCS1 BCS3 B712 RJ85 BA46 SU95',
    bizjet: 'C25A C25B C25C C510 C525 C550 C560 C56X C650 C680 C68A C700 C750 CL30 CL35 CL60 GL5T GL7T GLEX GLF4 GLF5 GLF6 G150 G280 GALX LJ35 LJ45 LJ60 LJ75 E50P E55P E545 E550 FA50 FA7X FA8X F2TH F900 H25B PRM1 HDJT PC24',
    hiprop: 'C150 C152 C172 C177 C182 C206 C208 C210 PA18 BE10 DHC2 DHC3 DHC6 DH8A DH8B DH8C DH8D AT43 AT45 AT72 AT75 AT76',
    prop: 'P28A P28B P28R P32R PA44 PA46 SR20 SR22 S22T M20P M20T BE35 BE36 BE55 BE58 BE20 BE9L PC12 TBM7 TBM8 TBM9 DA40 DA42 RV7 RV10'
  };
  var CLASS_BY_T = {};
  Object.keys(FAMILY).forEach(function (k) { FAMILY[k].split(' ').forEach(function (t) { CLASS_BY_T[t] = k; }); });
  function classOf(a) {
    if (CLASS_BY_T[a.t]) return CLASS_BY_T[a.t];
    if (a.category === 'A1') return 'prop';
    if (a.category === 'A5') return 'wide';
    return 'narrow';
  }

  // Top-down shape (fractions of length L px) and side-profile shape.
  var SPEC = {
    narrow:   { L: 34, fw: .11,  span: .95, tspan: .34, wx: .1,  sweep: .2,  chord: .2,  taper: .3,  eng: 'wing2', es: 1,    fh: .1,   fin: .2 },
    wide:     { L: 46, fw: .12,  span: 1.0, tspan: .34, wx: .12, sweep: .25, chord: .2,  taper: .25, eng: 'wing2', es: 1.4,  fh: .115, fin: .2 },
    quad:     { L: 50, fw: .12,  span: .95, tspan: .34, wx: .12, sweep: .25, chord: .2,  taper: .25, eng: 'wing4', es: 1.05, fh: .115, fin: .2 },
    regional: { L: 28, fw: .085, span: .75, tspan: .3,  wx: .02, sweep: .16, chord: .16, taper: .35, eng: 'rear',  es: 1,    fh: .085, fin: .21, ttail: 1 },
    ejet:     { L: 30, fw: .1,   span: .88, tspan: .32, wx: .08, sweep: .18, chord: .2,  taper: .3,  eng: 'wing2', es: .85,  fh: .095, fin: .21 },
    bizjet:   { L: 22, fw: .1,   span: .85, tspan: .3,  wx: 0,   sweep: .15, chord: .18, taper: .4,  eng: 'rear',  es: 1,    fh: .09,  fin: .22, ttail: 1 },
    prop:     { L: 17, fw: .12,  span: 1.3, tspan: .4,  wx: .2,  sweep: 0,   chord: .14, taper: .85, eng: 'prop',  es: 1,    fh: .12,  fin: .17 },
    hiprop:   { L: 17, fw: .12,  span: 1.35, tspan: .4, wx: .22, sweep: 0,   chord: .14, taper: .95, eng: 'prop',  es: 1,    fh: .13,  fin: .17, high: 1 }
  };

  // ---------- drawing ----------
  function drawTop(c, s, L) {
    var f = L * s.fw, span = L * s.span, tsp = L * s.tspan, wx = L * s.wx, sw = L * s.sweep, ch = L * s.chord, tc = ch * s.taper;
    c.beginPath();
    c.moveTo(L / 2, 0); c.quadraticCurveTo(L / 2, -f / 2, L / 2 - f, -f / 2); c.lineTo(-L / 2 + f * 1.4, -f * .42);
    c.quadraticCurveTo(-L / 2, -f * .18, -L / 2, 0); c.quadraticCurveTo(-L / 2, f * .18, -L / 2 + f * 1.4, f * .42);
    c.lineTo(L / 2 - f, f / 2); c.quadraticCurveTo(L / 2, f / 2, L / 2, 0); c.fill();
    [-1, 1].forEach(function (g) {
      c.beginPath(); c.moveTo(wx, g * f * .45); c.lineTo(wx - sw, g * span / 2); c.lineTo(wx - sw - tc, g * span / 2); c.lineTo(wx - ch, g * f * .45); c.fill();
      var tx = -L / 2 + L * .15;
      c.beginPath(); c.moveTo(tx, g * f * .3); c.lineTo(tx - sw * .45, g * tsp / 2); c.lineTo(tx - sw * .45 - L * .06, g * tsp / 2); c.lineTo(tx - L * .1, g * f * .3); c.fill();
      function pod(x, y, l, w) { c.beginPath(); c.ellipse(x, y, l / 2, w / 2, 0, 0, 7); c.fill(); }
      if (s.eng === 'wing2' || s.eng === 'wing4') {
        (s.eng === 'wing2' ? [.36] : [.3, .6]).forEach(function (k) { pod(wx - sw * k + L * .05, g * span / 2 * k, L * .1 * s.es, f * .42 * s.es); });
      } else if (s.eng === 'rear') pod(-L * .27, g * f * .82, L * .13, f * .5);
    });
    if (s.eng === 'prop') { c.save(); c.globalAlpha *= .5; c.fillRect(L / 2 + 1, -L * .14, 1.2, L * .28); c.restore(); }
  }

  var sideCache = {};
  function sideImg(cls) {
    if (sideCache[cls]) return sideCache[cls];
    var s = SPEC[cls], Wd = 360, Hd = 120, cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd;
    var c = cv.getContext('2d');
    var x0 = 20, x1 = Wd - 15, L = x1 - x0, fh = L * s.fh, cy = Hd * .6, top = cy - fh / 2, bot = cy + fh / 2, dark = '#5d6878';
    var metal = c.createLinearGradient(0, top, 0, bot);
    metal.addColorStop(0, '#f7f9fc'); metal.addColorStop(.55, '#dfe5ee'); metal.addColorStop(1, '#a9b4c3');
    var finTop = top - L * s.fin;
    c.fillStyle = metal;
    c.beginPath(); c.moveTo(x0 + L * .2, top + 1); c.lineTo(x0 + L * .075, finTop); c.lineTo(x0 + L * .005, finTop); c.lineTo(x0 + L * .02, top + fh * .2); c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(x1, cy + fh * .12);
    c.bezierCurveTo(x1, cy - fh * .25, x1 - fh * .7, top, x1 - fh * 1.7, top);
    c.lineTo(x0 + L * .2, top); c.lineTo(x0, cy - fh * .42); c.lineTo(x0, cy - fh * .2);
    c.lineTo(x0 + L * .24, bot); c.lineTo(x1 - fh * 1.6, bot);
    c.bezierCurveTo(x1 - fh * .6, bot, x1, cy + fh * .4, x1, cy + fh * .12);
    c.fill();
    c.fillStyle = '#c3cbd7';
    c.beginPath();
    if (s.ttail) c.ellipse(x0 + L * .05, finTop + 2, L * .075, 2.5, 0, 0, 7);
    else c.ellipse(x0 + L * .07, cy - fh * .15, L * .08, fh * .1, -.05, 0, 7);
    c.fill();
    if (s.high) {
      c.fillStyle = '#cfd6e0'; c.fillRect(x0 + L * .42, top - 3, L * .28, 4);
      c.strokeStyle = '#9aa5b5'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 + L * .5, top - 1); c.lineTo(x0 + L * .6, bot - 2); c.stroke();
    } else {
      c.fillStyle = '#9aa5b5'; c.beginPath(); c.ellipse(x0 + L * .5, cy + fh * .38, L * .16, fh * .09, 0, 0, 7); c.fill();
    }
    function pod(x, y, l, h) {
      var g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#eef2f7'); g.addColorStop(1, '#97a3b4'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x + l / 2, y - h / 2); c.lineTo(x - l / 2 + h * .3, y - h / 2); c.quadraticCurveTo(x - l / 2, y, x - l / 2 + h * .3, y + h / 2);
      c.lineTo(x + l / 2, y + h / 2); c.closePath(); c.fill();
      c.fillStyle = dark; c.beginPath(); c.ellipse(x + l / 2, y, h * .12, h / 2, 0, 0, 7); c.fill();
    }
    if (s.eng === 'wing2') pod(x0 + L * .58, bot + fh * .22 * s.es, L * .13 * s.es, fh * .42 * s.es);
    if (s.eng === 'wing4') { pod(x0 + L * .5, bot + fh * .05, L * .11, fh * .36); pod(x0 + L * .6, bot + fh * .25, L * .12, fh * .4); }
    if (s.eng === 'rear') pod(x0 + L * .23, cy - fh * .2, L * .15, fh * .5);
    if (s.eng === 'prop') {
      c.fillStyle = 'rgba(200,210,225,.55)'; c.fillRect(x1 + 2, cy - fh * .85, 2, fh * 1.7);
      c.strokeStyle = '#7d8898'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 + L * .62, bot); c.lineTo(x0 + L * .6, bot + 8); c.stroke();
    }
    c.fillStyle = dark;
    if (s.eng !== 'prop') { for (var x = x0 + L * .27; x < x1 - fh * 2; x += 5.5) { c.beginPath(); c.arc(x, cy - fh * .12, 1.3, 0, 7); c.fill(); } }
    else c.fillRect(x0 + L * .45, cy - fh * .32, L * .3, fh * .28);
    c.beginPath(); c.moveTo(x1 - fh * 1.35, cy - fh * .3); c.lineTo(x1 - fh * .55, cy - fh * .3); c.lineTo(x1 - fh * .9, cy - fh * .12); c.lineTo(x1 - fh * 1.35, cy - fh * .12); c.fill();
    return (sideCache[cls] = cv.toDataURL());
  }

  // ---------- text ----------
  function fmtAlt(a) { return a >= 18000 ? 'FL' + ('00' + Math.round(a / 100)).slice(-3) : a.toLocaleString('en-US') + ' ft'; }
  function airlineOf(cs) {
    if (/^N\d/.test(cs)) return 'Private';
    var m = /^([A-Z]{3})\d/.exec(cs);
    return m ? (AIRLINES[m[1]] || '') : '';
  }
  function shortType(d) {
    return d.replace(/^Boeing /i, '').replace(/^Airbus /i, '').replace(/Bombardier Regional Jet /i, '')
      .replace(/ \(long wing\)/i, '').replace(/^Embraer ERJ-170-200/i, 'E175').replace(/^Embraer ERJ-190-100/i, 'E190');
  }
  function titleCase(s) { return s === s.toUpperCase() ? s.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }) : s; }

  // Tags fade out while they would sit on the weather text, stock tiles or dock,
  // so the home screen always stays readable (the planes keep flying behind it).
  var UI_ZONES = [[60, 40, 620, 330], [740, 40, 1900, 210], [60, 640, 1860, 1000]];
  function clearOfUi(x, y) {
    var w = 380, h = 48, k = 1;
    for (var i = 0; i < UI_ZONES.length; i++) {
      var z = UI_ZONES[i];
      var ox = Math.min(x + w, z[2]) - Math.max(x, z[0]), oy = Math.min(y + h, z[3]) - Math.max(y, z[1]);
      if (ox > 0 && oy > 0) k = Math.min(k, Math.max(0, 1 - Math.min(ox, oy) / 40));
    }
    return k;
  }

  // ---------- engine ----------
  var WEATHER_TRAIL = { none: 1, sunny: 1, night: 1, cloudy: .75, rain: .6, thunder: .55 };

  var PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 64;
  (function () {
    var c = PUFF.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  })();

  function Flyover(canvas, tagsEl, opts) {
    this.o = opts;
    this.scale = opts.renderScale || 0.75;
    canvas.width = Math.round(W * this.scale); canvas.height = Math.round(H * this.scale);
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.tagsEl = tagsEl;
    this.planes = []; this.parts = [];
    this.latest = {};        // hex → newest aircraft data
    this.shownAt = {};       // hex → time last shown (cooldown)
    this.home = { lat: 0, lon: 0 };
    this.trailK = 1;
    this.spawnT = 0;
    this.enabled = false;
    this.last = 0;
    this._loop = this.loop.bind(this);
  }

  Flyover.prototype.setHome = function (lat, lon) { this.home = { lat: lat, lon: lon }; };
  Flyover.prototype.setWeather = function (fx) { this.trailK = WEATHER_TRAIL[fx] == null ? 1 : WEATHER_TRAIL[fx]; };

  Flyover.prototype.setEnabled = function (on) {
    if (on === this.enabled) return;
    this.enabled = on;
    this.canvas.style.display = on ? '' : 'none';
    this.tagsEl.style.display = on ? '' : 'none';
    if (!on) { while (this.planes.length) this.remove(this.planes[0]); this.parts = []; }
    else if (!this.running) { this.running = true; this.last = 0; requestAnimationFrame(this._loop); }
  };

  // New poll results. Planes already crossing keep going; their tags pick up new altitudes.
  Flyover.prototype.update = function (list) {
    var now = Date.now(), seen = {};
    for (var i = 0; i < list.length; i++) { seen[list[i].hex] = 1; this.latest[list[i].hex] = { d: list[i], at: now }; }
    for (var h in this.latest) if (!seen[h] && now - this.latest[h].at > 120000) delete this.latest[h];
    for (var j = 0; j < this.planes.length; j++) {
      var p = this.planes[j], n = this.latest[p.d.hex];
      if (n && n.d !== p.d) { var oldAlt = p.d.alt; p.d = n.d; if (Math.abs(oldAlt - p.d.alt) >= 100) this.fillTag(p); }
    }
  };

  // nm east/north of home
  Flyover.prototype.offsetNm = function (d) {
    return { x: (d.lon - this.home.lon) * Math.cos(this.home.lat * Math.PI / 180) * 60, y: (d.lat - this.home.lat) * 60 };
  };

  Flyover.prototype.pickNext = function () {
    var o = this.o, now = Date.now(), best = null, bestD = 1e9, active = {};
    this.planes.forEach(function (p) { active[p.d.hex] = 1; });
    for (var h in this.latest) {
      var d = this.latest[h].d;
      if (active[h] || now - this.latest[h].at > 30000) continue;
      if (this.shownAt[h] && now - this.shownAt[h] < o.cooldownMinutes * 60000) continue;
      if (d.alt < o.minAltitudeFt || d.alt > o.maxAltitudeFt) continue;
      var n = this.offsetNm(d), dist = Math.sqrt(n.x * n.x + n.y * n.y);
      if (classOf(d).indexOf('prop') >= 0) dist += o.radiusNm * 0.5;   // jets first, small planes when it's quiet
      if (dist < bestD) { bestD = dist; best = d; }
    }
    return best;
  };

  Flyover.prototype.spawn = function (d, advance) {
    var s = SPEC[classOf(d)], cls = classOf(d);
    var a = (d.track - 90) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
    // Cross through the side of the screen the aircraft is actually on, relative to home.
    var n = this.offsetNm(d), nx = -dy, ny = dx;
    var side = (n.x * nx + (-n.y) * ny) / Math.max(1, this.o.radiusNm);
    side = Math.max(-1, Math.min(1, side));
    var px = Math.max(260, Math.min(W - 260, W / 2 + nx * side * 420));
    var py = Math.max(200, Math.min(560, 380 + ny * side * 300));   // keep the crossing above the dock
    var t = 0, x = px, y = py;
    while (x > -80 && x < W + 80 && y > -80 && y < H + 80) { t += 10; x = px - dx * t; y = py - dy * t; }
    var p = {
      d: d, cls: cls, s: s, h: a, dx: dx, dy: dy, x: x, y: y, age: 0, emit: 0,
      v: (40 + d.gs * .12) * (this.o.speed || 1), el: document.createElement('div')
    };
    if (advance) { p.x += dx * advance; p.y += dy * advance; }
    var alt = d.alt;
    p.tp = cls.indexOf('prop') >= 0 ? { life: 2.2, grow: 9, alpha: .05, rate: .05 }
      : alt >= 20000 ? { life: 8, grow: 26, alpha: .16, rate: .025 }
      : alt >= 8000 ? { life: 5.5, grow: 20, alpha: .12, rate: .03 }
      : { life: 4, grow: 15, alpha: .085, rate: .035 };
    p.el.className = 'fly-tag';
    p.el.innerHTML = '<img alt=""><div><div class="a"><b></b><span></span></div><div class="b"></div></div>';
    p.el.querySelector('img').src = sideImg(cls);
    if (!this.o.showTags) p.el.style.display = 'none';
    this.fillTag(p);
    this.tagsEl.appendChild(p.el);
    this.planes.push(p);
    this.shownAt[d.hex] = Date.now();
    return p;
  };

  Flyover.prototype.fillTag = function (p) {
    var d = p.d;
    p.el.querySelector('b').textContent = d.cs || d.reg;
    p.el.querySelector('span').textContent = airlineOf(d.cs);
    p.el.querySelector('.b').textContent = shortType(titleCase(d.desc)) + ' · ' + fmtAlt(d.alt);
  };

  Flyover.prototype.remove = function (p) {
    if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
    this.planes.splice(this.planes.indexOf(p), 1);
  };

  Flyover.prototype.step = function (dt) {
    var i, p;
    for (i = this.planes.length - 1; i >= 0; i--) {
      p = this.planes[i];
      p.age += dt; p.x += p.dx * p.v * dt; p.y += p.dy * p.v * dt;
      p.emit += dt;
      while (p.emit > p.tp.rate) {
        p.emit -= p.tp.rate;
        var L = p.s.L, nx = -p.dy, ny = p.dx, lats;
        if (p.s.eng === 'wing2') lats = [-.36, .36].map(function (k) { return k * L * p.s.span / 2; });
        else if (p.s.eng === 'wing4') lats = [-.6, -.3, .3, .6].map(function (k) { return k * L * p.s.span / 2; });
        else if (p.s.eng === 'rear') lats = [-.4, .4].map(function (k) { return k * L * p.s.fw * 2; });
        else lats = [0];
        var back = p.s.eng === 'prop' ? -L * .5 : -L * .25;
        for (var k = 0; k < lats.length; k++) {
          this.parts.push({
            x: p.x + p.dx * back + nx * lats[k], y: p.y + p.dy * back + ny * lats[k], t: 0,
            life: p.tp.life * (.8 + Math.random() * .4), g: p.tp.grow, a: p.tp.alpha * this.trailK,
            vx: (Math.random() - .5) * 4 + 3, vy: (Math.random() - .5) * 4
          });
        }
      }
      if (p.age > 2 && (p.x < -160 || p.x > W + 160 || p.y < -160 || p.y > H + 160)) this.remove(p);
    }
    for (i = this.parts.length - 1; i >= 0; i--) {
      var q = this.parts[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.t > q.life) this.parts.splice(i, 1);
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.planes.length < this.o.maxPlanes) {
      var d = this.pickNext();
      if (d) { this.spawn(d, 0); this.spawnT = this.o.spawnGapSeconds; }
      else this.spawnT = 1;
    }
  };

  Flyover.prototype.draw = function () {
    var c = this.c, i;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    for (i = 0; i < this.parts.length; i++) {
      var q = this.parts[i], k = q.t / q.life, r = 4 + q.g * Math.sqrt(k);
      var a = q.a * Math.pow(1 - k, 1.6) * (k < .08 ? k / .08 : 1);
      if (a < .003) continue;
      c.globalAlpha = a; c.drawImage(PUFF, q.x - r, q.y - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;
    c.fillStyle = '#eef3fa';
    c.shadowColor = 'rgba(160,200,255,.35)'; c.shadowBlur = 6 * this.scale;
    var placed = [];   // tags already shown this frame; a newer tag that would overlap one waits
    for (i = 0; i < this.planes.length; i++) {
      var p = this.planes[i];
      c.save(); c.translate(p.x, p.y); c.rotate(p.h); c.globalAlpha = .92;
      drawTop(c, p.s, p.s.L); c.restore();
      var edge = Math.max(0, Math.min(1, Math.min(p.x - 40, W - 40 - p.x, p.y - 40, H - 40 - p.y) / 120));
      var tx = p.x + 26, ty = p.y + 16, hit = false;
      for (var j = 0; j < placed.length; j++) {
        if (Math.abs(placed[j][0] - tx) < 380 && Math.abs(placed[j][1] - ty) < 52) { hit = true; break; }
      }
      var target = hit ? 0 : edge * clearOfUi(tx, ty);
      p.tv = p.tv == null ? target : p.tv + (target - p.tv) * Math.min(1, (this.dt || .033) * 4);
      if (p.tv > .05) placed.push([tx, ty]);
      p.el.style.opacity = (p.tv * .95).toFixed(3);
      p.el.style.transform = 'translate(' + Math.round(p.x + 26) + 'px,' + Math.round(p.y + 16) + 'px)';
    }
    c.shadowBlur = 0;
  };

  Flyover.prototype.loop = function (t) {
    if (!this.enabled) { this.running = false; return; }
    requestAnimationFrame(this._loop);
    var minDt = 1000 / (this.o.maxFps || 30);
    if (this.last && t - this.last < minDt - 1) return;
    var dt = this.last ? Math.min((t - this.last) / 1000, 0.1) : 1 / 30;
    this.last = t;
    this.dt = dt;
    this.step(dt);
    this.draw();
  };

  // Start with planes already mid-crossing (used by demo so the screen isn't empty).
  Flyover.prototype.prefill = function () {
    var n = this.o.maxPlanes;
    for (var i = 0; i < n; i++) {
      var d = this.pickNext(); if (!d) break;
      this.spawn(d, (i + .5) / n * W * .9);
    }
    for (var j = 0; j < 150; j++) this.step(1 / 30);
    this.spawnT = this.o.spawnGapSeconds;
  };

  window.Flyover = Flyover;
})();
