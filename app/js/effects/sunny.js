/* Sunny: warm light rays fanning in from the top-left corner, a soft bloom
 * at the source and slow-drifting golden bokeh. Drawn with screen blending
 * so it only ever brightens, never hides the UI. */
(function () {
  var R = window.WHFx.rand;

  var BOKEH = window.WHFx.sprite(128, function (g, s) {
    var c = s / 2;
    var grd = g.createRadialGradient(c, c, 0, c, c, c);
    grd.addColorStop(0, 'rgba(255,200,110,0.9)');
    grd.addColorStop(0.55, 'rgba(255,170,60,0.35)');
    grd.addColorStop(1, 'rgba(255,150,40,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
  });

  function Sunny(o) {
    this.W = o.W; this.H = o.H;
    this.k = Math.max(0.2, Math.min(o.strength, 1.3));
    this.frontBlend = 'screen';
    this.src = { x: -60, y: -90 };
    this.rays = [];
    for (var i = 0; i < 9; i++) {
      this.rays.push({
        angle: 0.18 + i * 0.105 + R(-0.03, 0.03),   // radians below horizontal
        width: R(0.025, 0.07),
        len: R(1100, 1900),
        a: R(0.10, 0.24),
        phase: R(0, Math.PI * 2),
        speed: R(0.15, 0.4)
      });
    }
    this.bokeh = [];
    for (var j = 0; j < 26; j++) this.bokeh.push(this.newBokeh(true));
  }

  Sunny.prototype.newBokeh = function (anywhere) {
    // concentrated near the light source, thinning out across the screen
    var d = Math.pow(Math.random(), 1.6);
    return {
      x: anywhere ? d * this.W * 0.9 : R(-40, this.W * 0.4),
      y: anywhere ? R(0, this.H * 0.85) * (0.4 + d) : R(this.H * 0.2, this.H * 0.9),
      r: R(14, 46), a: R(0.15, 0.5), vx: R(4, 16), vy: R(-10, -2),
      tw: R(0, Math.PI * 2), life: R(10, 24), age: anywhere ? R(0, 10) : 0
    };
  };

  Sunny.prototype.update = function (dt) {
    for (var i = 0; i < this.bokeh.length; i++) {
      var b = this.bokeh[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt; b.tw += dt * 0.8;
      if (b.age > b.life || b.x > this.W + 60 || b.y < -60) this.bokeh[i] = this.newBokeh(false);
    }
  };

  Sunny.prototype.draw = function (back, front, t) {
    var g = front, k = this.k, sx = this.src.x, sy = this.src.y;
    g.globalCompositeOperation = 'lighter';

    // rays
    for (var i = 0; i < this.rays.length; i++) {
      var r = this.rays[i];
      var sway = Math.sin(t * r.speed + r.phase);
      var ang = r.angle + sway * 0.012;
      var w = r.width * (1 + 0.25 * Math.sin(t * r.speed * 1.7 + r.phase));
      var a = r.a * k * (0.75 + 0.25 * sway);
      var ex = sx + Math.cos(ang) * r.len, ey = sy + Math.sin(ang) * r.len;
      var grd = g.createLinearGradient(sx, sy, ex, ey);
      grd.addColorStop(0, 'rgba(255,196,96,' + a.toFixed(3) + ')');
      grd.addColorStop(0.45, 'rgba(255,160,50,' + (a * 0.35).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(255,140,40,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(ang - w) * r.len, sy + Math.sin(ang - w) * r.len);
      g.lineTo(sx + Math.cos(ang + w) * r.len, sy + Math.sin(ang + w) * r.len);
      g.closePath();
      g.fill();
    }

    // bloom at the source
    var pulse = 0.9 + 0.1 * Math.sin(t * 0.6);
    var bloom = g.createRadialGradient(sx + 60, sy + 60, 0, sx + 60, sy + 60, 620);
    bloom.addColorStop(0, 'rgba(255,214,140,' + (0.55 * k * pulse).toFixed(3) + ')');
    bloom.addColorStop(0.35, 'rgba(255,170,70,' + (0.16 * k * pulse).toFixed(3) + ')');
    bloom.addColorStop(1, 'rgba(255,150,50,0)');
    g.fillStyle = bloom;
    g.fillRect(0, 0, 900, 800);

    // bokeh
    for (var j = 0; j < this.bokeh.length; j++) {
      var b = this.bokeh[j];
      var life = Math.min(1, b.age / 2, (b.life - b.age) / 2);
      g.globalAlpha = Math.max(0, life) * b.a * k * (0.7 + 0.3 * Math.sin(b.tw));
      g.drawImage(BOKEH, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  };

  window.WHEffects.sunny = function (o) { return new Sunny(o); };
})();
