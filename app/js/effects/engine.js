/* Effect engine: two canvases (behind and in front of the UI), one RAF loop. */
(function () {
  var W = 1920, H = 1080;

  function Engine(backCanvas, frontCanvas, opts) {
    this.opts = opts;
    this.scale = opts.renderScale || 0.6;
    this.back = this.setup(backCanvas);
    this.front = this.setup(frontCanvas);
    this.frontEl = frontCanvas;
    this.effect = null;
    this.name = 'none';
    this.last = 0;
    this.running = false;
    this._loop = this.loop.bind(this);
  }

  Engine.prototype.setup = function (canvas) {
    canvas.width = Math.round(W * this.scale);
    canvas.height = Math.round(H * this.scale);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0); // draw in 1920x1080 units
    return ctx;
  };

  Engine.prototype.clear = function (ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  };

  Engine.prototype.set = function (name, strength) {
    if (!this.opts.enabled) name = 'none';
    var key = name + ':' + (strength || 1);
    if (key === this._key) return;
    this._key = key;
    this.name = name;
    var F = window.WHEffects[name];
    var s = (strength || 1) * (this.opts.intensity == null ? 1 : this.opts.intensity);
    this.effect = F ? new F({ W: W, H: H, strength: s }) : null;
    this.frontEl.classList.toggle('screen', !!(this.effect && this.effect.frontBlend === 'screen'));
    this.clear(this.back); this.clear(this.front);
    if (this.effect && !this.running) { this.running = true; this.last = 0; requestAnimationFrame(this._loop); }
  };

  Engine.prototype.loop = function (t) {
    if (!this.effect) { this.running = false; this.clear(this.back); this.clear(this.front); return; }
    requestAnimationFrame(this._loop);
    var minDt = 1000 / (this.opts.maxFps || 30);
    if (this.last && t - this.last < minDt - 1) return;
    var dt = this.last ? Math.min((t - this.last) / 1000, 0.1) : 1 / 30;
    this.last = t;
    this.effect.update(dt, t / 1000);
    this.clear(this.back); this.clear(this.front);
    this.effect.draw(this.back, this.front, t / 1000);
  };

  // helpers shared by effects
  window.WHFx = {
    rand: function (a, b) { return a + Math.random() * (b - a); },
    sprite: function (size, paint) {
      var c = document.createElement('canvas');
      c.width = c.height = size;
      paint(c.getContext('2d'), size);
      return c;
    }
  };
  window.WHEffects = {};
  window.WHEngine = Engine;
})();
