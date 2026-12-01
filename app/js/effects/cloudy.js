/* Cloudy: layers of soft grey mist drifting slowly across the upper screen,
 * with a gentle moving shadow. Drawn behind the UI so text stays crisp. */
(function () {
  var R = window.WHFx.rand;

  // A horizontally tileable mist texture built from many soft blobs.
  function mistTexture(w, h, blobs, tint, seedBias) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    for (var i = 0; i < blobs; i++) {
      var x = Math.random() * w;
      // denser toward the top of the texture
      var y = Math.pow(Math.random(), seedBias) * h;
      var r = R(h * 0.12, h * 0.42);
      var a = R(0.04, 0.13);
      for (var dx = -w; dx <= w; dx += w) {   // wrap so the texture tiles
        var grd = g.createRadialGradient(x + dx, y, 0, x + dx, y, r);
        grd.addColorStop(0, 'rgba(' + tint + ',' + a + ')');
        grd.addColorStop(1, 'rgba(' + tint + ',0)');
        g.fillStyle = grd;
        g.beginPath(); g.arc(x + dx, y, r, 0, Math.PI * 2); g.fill();
      }
    }
    // feather the bottom edge so layers never show a hard line
    g.globalCompositeOperation = 'destination-in';
    var fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(0.12, 'rgba(0,0,0,1)');
    fade.addColorStop(0.55, 'rgba(0,0,0,1)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  function Cloudy(o) {
    this.W = o.W; this.H = o.H;
    this.k = Math.max(0.2, Math.min(o.strength, 1.3));
    var tw = 1600, th = 520;   // textures are small and stretched for speed
    this.layers = [
      { tex: mistTexture(tw, th, 70, '120,124,132', 1.4), speed: 14, y: -120, h: 840, a: 0.9, x: 0 },
      { tex: mistTexture(tw, th, 60, '150,154,162', 1.8), speed: 26, y: -140, h: 700, a: 0.7, x: R(0, tw) },
      { tex: mistTexture(tw, th, 45, '95,98,106',   1.2), speed: 8,  y: 260,  h: 700, a: 0.45, x: R(0, tw) }
    ];
  }

  Cloudy.prototype.update = function (dt) {
    for (var i = 0; i < this.layers.length; i++) {
      var L = this.layers[i];
      L.x = (L.x + L.speed * dt) % L.tex.width;
    }
  };

  Cloudy.prototype.draw = function (back, front, t) {
    var g = back, W = this.W;
    for (var i = 0; i < this.layers.length; i++) {
      var L = this.layers[i];
      var scaleX = W / L.tex.width * 1.4;
      var drawW = L.tex.width * scaleX;
      var off = -L.x * scaleX;
      var breathe = 0.85 + 0.15 * Math.sin(t * 0.15 + i * 2);
      g.globalAlpha = L.a * this.k * breathe;
      g.drawImage(L.tex, off, L.y, drawW, L.h);
      g.drawImage(L.tex, off + drawW, L.y, drawW, L.h);
    }
    g.globalAlpha = 1;

    // drifting cloud shadow: a broad dark band sliding across
    var sx = ((t * 22) % (W + 1400)) - 700;
    var sh = g.createRadialGradient(sx, 380, 0, sx, 380, 700);
    sh.addColorStop(0, 'rgba(0,0,0,' + (0.35 * this.k).toFixed(3) + ')');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.fillRect(sx - 700, 0, 1400, this.H);
  };

  window.WHEffects.cloudy = function (o) { return new Cloudy(o); };
})();
