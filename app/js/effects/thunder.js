/* Thunderstorm: heavy rain plus branching lightning with a sky flash. */
(function () {
  var R = window.WHFx.rand;

  function makeBolt(W, H) {
    var x0 = R(W * 0.15, W * 0.95), y1 = R(H * 0.55, H * 0.95);
    var main = [{ x: x0, y: -20 }];
    var x = x0, y = -20, branches = [];
    while (y < y1) {
      y += R(18, 46);
      x += R(-38, 38) + (x0 > W / 2 ? -6 : 6);
      main.push({ x: x, y: y });
      if (Math.random() < 0.09) branches.push(fork(x, y));
    }
    return { paths: [main].concat(branches), widths: [3.2].concat(branches.map(function () { return 1.6; })) };
  }

  function fork(x, y) {
    var pts = [{ x: x, y: y }], dir = Math.random() < 0.5 ? -1 : 1, n = Math.floor(R(4, 10));
    for (var i = 0; i < n; i++) {
      x += dir * R(8, 34); y += R(14, 36);
      pts.push({ x: x, y: y });
    }
    return pts;
  }

  function Thunder(o) {
    this.W = o.W; this.H = o.H;
    this.k = Math.max(0.3, Math.min(o.strength, 1.3));
    this.rain = new window.WHEffects.RainCore(o, { heavy: true });
    this.next = R(1.5, 4);
    this.bolt = null;
    this.flash = 0;
  }

  Thunder.prototype.update = function (dt) {
    this.rain.update(dt);
    this.next -= dt;
    if (this.next <= 0) {
      this.bolt = makeBolt(this.W, this.H);
      this.bolt.age = 0;
      // strobe pattern: bright, dip, bright, fade
      this.bolt.pulses = [[0, 0.08, 1], [0.08, 0.14, 0.25], [0.14, 0.24, 0.85], [0.24, 0.7, 0]];
      this.next = R(4, 11);
    }
    if (this.bolt) {
      this.bolt.age += dt;
      if (this.bolt.age > 0.7) this.bolt = null;
    }
    this.flash = this.bolt ? this.intensity(this.bolt.age) : Math.max(0, this.flash - dt * 3);
  };

  Thunder.prototype.intensity = function (age) {
    var p = this.bolt.pulses;
    for (var i = 0; i < p.length; i++) {
      if (age >= p[i][0] && age < p[i][1]) {
        if (p[i][2] === 0) return 0.85 * (1 - (age - p[i][0]) / (p[i][1] - p[i][0]));
        return p[i][2];
      }
    }
    return 0;
  };

  Thunder.prototype.drawBolt = function (g, a) {
    var b = this.bolt;
    g.lineCap = 'round'; g.lineJoin = 'round';
    var passes = [[16, 'rgba(120,150,255,', 0.10], [7, 'rgba(170,190,255,', 0.35], [1, 'rgba(255,255,255,', 1]];
    for (var p = 0; p < passes.length; p++) {
      for (var i = 0; i < b.paths.length; i++) {
        var pts = b.paths[i];
        g.lineWidth = passes[p][0] * (p === 2 ? b.widths[i] : b.widths[i] / 3.2);
        g.strokeStyle = passes[p][1] + (passes[p][2] * a).toFixed(3) + ')';
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (var j = 1; j < pts.length; j++) g.lineTo(pts[j].x, pts[j].y);
        g.stroke();
      }
    }
  };

  Thunder.prototype.draw = function (back, front) {
    var a = this.flash * this.k;
    if (a > 0.01) {
      back.fillStyle = 'rgba(70,85,130,' + (a * 0.25).toFixed(3) + ')';
      back.fillRect(0, 0, this.W, this.H);
    }
    this.rain.drawStreaks(back);
    if (this.bolt && a > 0.01) this.drawBolt(back, Math.min(1, a * 1.1));
    this.rain.drawGlass(front);
  };

  window.WHEffects.thunder = function (o) { return new Thunder(o); };
})();
