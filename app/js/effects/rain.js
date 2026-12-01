/* Rain: water beading on the glass (in front of the UI) with drops that
 * grow, merge and run down, plus faint falling streaks behind the UI. */
(function () {
  var R = window.WHFx.rand;

  // One pre-rendered droplet, lit like a bead of water on a dark pane.
  var DROP = window.WHFx.sprite(64, function (g, s) {
    var c = s / 2, r = s / 2 - 3;
    var body = g.createRadialGradient(c, c * 0.9, r * 0.2, c, c, r);
    body.addColorStop(0, 'rgba(255,255,255,0.02)');
    body.addColorStop(0.75, 'rgba(255,255,255,0.06)');
    body.addColorStop(1, 'rgba(255,255,255,0.32)');
    g.fillStyle = body;
    g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
    // bright crescent on the lower edge
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(c, c, r - 2, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    // specular glint
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.ellipse(c - r * 0.35, c - r * 0.4, r * 0.16, r * 0.1, -0.6, 0, Math.PI * 2); g.fill();
  });

  function Rain(o, extra) {
    extra = extra || {};
    this.W = o.W; this.H = o.H;
    this.k = Math.max(0.15, Math.min(o.strength, 1.5));
    this.heavy = !!extra.heavy;
    this.maxBeads = Math.round((this.heavy ? 170 : 130) * this.k);
    this.beads = [];
    this.runners = [];
    this.trails = [];
    this.streaks = [];
    var n = Math.round((this.heavy ? 160 : 90) * this.k);
    for (var i = 0; i < n; i++) this.streaks.push(this.newStreak(true));
    for (var j = 0; j < this.maxBeads * 0.85; j++) this.beads.push(this.newBead(true));
  }

  Rain.prototype.newStreak = function (anyY) {
    var len = R(40, this.heavy ? 120 : 90);
    return { x: R(-100, this.W), y: anyY ? R(-this.H, this.H) : R(-300, -len),
      len: len, v: R(1400, 2200), a: R(0.06, 0.22) };
  };

  Rain.prototype.newBead = function (initial) {
    return { x: R(0, this.W), y: R(0, this.H), r: R(3, 13), grow: R(0.3, 2.2),
      life: R(4, 14), age: initial ? R(0, 6) : 0 };
  };

  Rain.prototype.update = function (dt) {
    var W = this.W, H = this.H, i;
    var slant = this.heavy ? 0.18 : 0.08;

    for (i = 0; i < this.streaks.length; i++) {
      var s = this.streaks[i];
      s.y += s.v * dt; s.x += s.v * slant * dt;
      if (s.y - s.len > H) this.streaks[i] = this.newStreak(false);
    }

    // new beads land on the glass
    var spawn = (this.heavy ? 40 : 26) * this.k * dt;
    while (spawn > 0 && this.beads.length < this.maxBeads) {
      if (Math.random() < spawn) this.beads.push(this.newBead(false));
      spawn -= 1;
    }

    for (i = this.beads.length - 1; i >= 0; i--) {
      var b = this.beads[i];
      b.age += dt;
      b.r = Math.min(b.r + b.grow * dt * 0.6, 24);
      // big enough beads start running down
      if (b.r > 15 && Math.random() < dt * 0.9) {
        this.runners.push({ x: b.x, y: b.y, r: b.r, v: R(60, 140), wob: R(0, 6), lastTrail: b.y });
        this.beads.splice(i, 1);
        continue;
      }
      if (b.age > b.life) this.beads.splice(i, 1);
    }

    for (i = this.runners.length - 1; i >= 0; i--) {
      var d = this.runners[i];
      d.v = Math.min(d.v + 260 * dt, 620);
      d.y += d.v * dt;
      d.wob += dt * 3;
      d.x += Math.sin(d.wob) * 12 * dt;
      // absorb beads in the path
      for (var j = this.beads.length - 1; j >= 0; j--) {
        var b2 = this.beads[j];
        var dx = b2.x - d.x, dy = b2.y - d.y;
        if (dx * dx + dy * dy < (d.r + b2.r) * (d.r + b2.r)) {
          d.r = Math.min(d.r + b2.r * 0.15, 26);
          this.beads.splice(j, 1);
        }
      }
      // leave a wet trail and the odd tiny bead behind
      if (d.y - d.lastTrail > 14) {
        this.trails.push({ x: d.x, y: d.y, r: d.r * 0.32, a: 0.5 });
        if (Math.random() < 0.3 && this.beads.length < this.maxBeads)
          this.beads.push({ x: d.x + R(-3, 3), y: d.y - 6, r: R(2, 5), grow: 0, life: R(2, 6), age: 0 });
        d.lastTrail = d.y;
        d.r *= 0.985;
      }
      if (d.y - d.r > H || d.r < 4) this.runners.splice(i, 1);
    }

    for (i = this.trails.length - 1; i >= 0; i--) {
      this.trails[i].a -= dt * 0.35;
      if (this.trails[i].a <= 0) this.trails.splice(i, 1);
    }
  };

  Rain.prototype.drawStreaks = function (g) {
    var slant = this.heavy ? 0.18 : 0.08;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    for (var i = 0; i < this.streaks.length; i++) {
      var s = this.streaks[i];
      g.strokeStyle = 'rgba(200,215,235,' + (s.a * Math.min(this.k, 1)).toFixed(3) + ')';
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x - s.len * slant, s.y - s.len);
      g.stroke();
    }
  };

  Rain.prototype.drawGlass = function (g) {
    var i, d;
    for (i = 0; i < this.trails.length; i++) {
      var tr = this.trails[i];
      g.globalAlpha = tr.a * 0.6;
      g.drawImage(DROP, tr.x - tr.r, tr.y - tr.r * 1.3, tr.r * 2, tr.r * 2.6);
    }
    for (i = 0; i < this.beads.length; i++) {
      var b = this.beads[i];
      var fade = Math.min(1, b.age * 2, (b.life - b.age) * 0.8);
      g.globalAlpha = Math.max(0, fade);
      g.drawImage(DROP, b.x - b.r, b.y - b.r * 1.1, b.r * 2, b.r * 2.2);
    }
    g.globalAlpha = 0.95;
    for (i = 0; i < this.runners.length; i++) {
      d = this.runners[i];
      // elongated teardrop: a stretched bead with a short tail above it
      g.drawImage(DROP, d.x - d.r, d.y - d.r * 1.5, d.r * 2, d.r * 2.6);
      g.globalAlpha = 0.25;
      g.drawImage(DROP, d.x - d.r * 0.45, d.y - d.r * 3.4, d.r * 0.9, d.r * 2.4);
      g.globalAlpha = 0.95;
    }
    g.globalAlpha = 1;
  };

  Rain.prototype.draw = function (back, front) {
    this.drawStreaks(back);
    this.drawGlass(front);
  };

  window.WHEffects.rain = function (o) { return new Rain(o); };
  window.WHEffects.RainCore = Rain;
})();
