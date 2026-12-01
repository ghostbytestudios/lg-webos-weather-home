/* Clear night: a field of twinkling stars (denser and brighter toward the
 * top), a faint glow band, and the occasional shooting star. */
(function () {
  var R = window.WHFx.rand;

  var GLOW = window.WHFx.sprite(64, function (g, s) {
    var c = s / 2, grd = g.createRadialGradient(c, c, 0, c, c, c);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.18, 'rgba(220,230,255,0.55)');
    grd.addColorStop(1, 'rgba(180,200,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
  });

  function Night(o) {
    this.W = o.W; this.H = o.H;
    this.k = Math.max(0.2, Math.min(o.strength, 1.3));
    this.stars = [];
    var n = Math.round(420 * this.k);
    for (var i = 0; i < n; i++) {
      var y = Math.pow(Math.random(), 1.7) * this.H * 0.95;   // more stars high up
      var big = Math.random() < 0.06;
      this.stars.push({
        x: R(0, this.W), y: y,
        r: big ? R(1.8, 3) : R(0.9, 1.9),
        a: (big ? R(0.8, 1) : R(0.35, 0.9)) * (1 - y / this.H * 0.6),
        tw: R(0.4, 2.2), ph: R(0, Math.PI * 2), big: big,
        tint: Math.random() < 0.2 ? '255,226,200' : (Math.random() < 0.3 ? '200,215,255' : '255,255,255')
      });
    }
    this.meteor = null;
    this.next = R(5, 14);
  }

  Night.prototype.update = function (dt) {
    this.next -= dt;
    if (!this.meteor && this.next <= 0) {
      var x = R(this.W * 0.2, this.W * 0.95), y = R(20, this.H * 0.35);
      var ang = R(2.5, 2.9);   // heading down-left
      this.meteor = { x: x, y: y, vx: Math.cos(ang) * 1300, vy: Math.abs(Math.sin(ang)) * 900, life: 0, max: R(0.6, 1.0) };
      this.next = R(12, 35);
    }
    if (this.meteor) {
      var m = this.meteor;
      m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.life > m.max) this.meteor = null;
    }
  };

  Night.prototype.draw = function (back, front, t) {
    var g = back, i, s;
    // faint diagonal glow band, like a hint of the Milky Way
    var band = g.createLinearGradient(this.W * 0.1, 0, this.W * 0.9, this.H * 0.6);
    band.addColorStop(0, 'rgba(120,130,190,0)');
    band.addColorStop(0.5, 'rgba(120,130,190,' + (0.06 * this.k).toFixed(3) + ')');
    band.addColorStop(1, 'rgba(120,130,190,0)');
    g.fillStyle = band; g.fillRect(0, 0, this.W, this.H * 0.75);

    for (i = 0; i < this.stars.length; i++) {
      s = this.stars[i];
      var tw = 0.65 + 0.35 * Math.sin(t * s.tw + s.ph);
      var a = s.a * tw * this.k;
      if (s.big) {
        g.globalAlpha = Math.min(1, a);
        var d = s.r * 9;
        g.drawImage(GLOW, s.x - d / 2, s.y - d / 2, d, d);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = 'rgba(' + s.tint + ',' + a.toFixed(3) + ')';
        g.fillRect(s.x - s.r / 2, s.y - s.r / 2, s.r, s.r);
      }
    }

    var m = this.meteor;
    if (m) {
      var fade = Math.sin(Math.PI * m.life / m.max);
      var tail = 0.22;
      var grd = g.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
      grd.addColorStop(0, 'rgba(255,255,255,' + (0.9 * fade).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(200,220,255,0)');
      g.strokeStyle = grd; g.lineWidth = 2.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x - m.vx * tail, m.y - m.vy * tail); g.stroke();
      g.globalAlpha = fade; g.drawImage(GLOW, m.x - 10, m.y - 10, 20, 20); g.globalAlpha = 1;
    }
  };

  window.WHEffects.night = function (o) { return new Night(o); };
})();
