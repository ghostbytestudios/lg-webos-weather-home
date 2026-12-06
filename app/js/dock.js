/* App dock: rows of apps with remote (arrows / OK) and Magic Remote pointer support.
 * Left/Right move along a row, Up/Down flip to another row, and the round
 * button at the right opens the TV's own home screen. */
(function () {
  var rows = [];            // [{ el, items: [{ el, app }] }]
  var row = 0, col = 0;     // focused tile
  var onHome = false;       // focus is on the TV Home button
  var homeEl = null, dotsEl = null;
  var installed = null, busy = false;

  // colour helpers (avoids CSS color-mix, which older TV browsers lack)
  function hex(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(h, a) { var c = hex(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mixWhite(h, t) { var c = hex(h).map(function (v) { return Math.round(v + (255 - v) * t); }); return 'rgb(' + c.join(',') + ')'; }

  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function paintFocus() {
    rows.forEach(function (r, ri) {
      r.items.forEach(function (it, ci) {
        it.el.classList.toggle('focused', !onHome && ri === row && ci === col);
      });
    });
    if (homeEl) homeEl.classList.toggle('focused', onHome);
    if (dotsEl) {
      for (var i = 0; i < dotsEl.children.length; i++) dotsEl.children[i].classList.toggle('on', i === row);
    }
  }

  function setFocus(c) {
    var n = rows[row].items.length;
    // one step past either end lands on the TV Home button
    if (homeEl && (c >= n || c < 0)) { onHome = true; col = c < 0 ? 0 : n - 1; }
    else { onHome = false; col = (c + n) % n; }
    paintFocus();
  }

  /* Flip to another row. dir +1: the current row rotates away upwards and the
   * next one flips up from the bottom. dir -1 is the mirror image. */
  function setRow(next, dir) {
    if (rows.length < 2 || busy) return;
    next = (next + rows.length) % rows.length;
    if (next === row) return;
    var from = rows[row].el, to = rows[next].el;
    busy = true;
    to.classList.add('no-anim');
    to.className = to.className.replace(/\bis-\w+/g, '').trim() + (dir > 0 ? ' is-below' : ' is-above');
    void to.offsetWidth;                       // commit the start pose before animating
    to.classList.remove('no-anim');
    from.className = from.className.replace(/\bis-\w+/g, '').trim() + (dir > 0 ? ' is-above' : ' is-below');
    to.className = to.className.replace(/\bis-\w+/g, '').trim() + ' is-current';
    row = next;
    col = Math.min(col, rows[row].items.length - 1);
    paintFocus();
    setTimeout(function () { busy = false; }, 420);
  }

  // Ask webOS which apps are installed, so a dock entry can fall back to
  // matching by title when its known ids don't exist on this TV.
  function loadInstalled(cb) {
    if (installed || !window.Luna.available) { cb(installed || []); return; }
    window.Luna.call('luna://com.webos.applicationManager/listApps', {}, function (res) {
      installed = (res.apps || []).map(function (a) { return { id: a.id, title: a.title || '' }; });
      cb(installed);
    }, function () { installed = []; cb(installed); });
  }

  function launch(app) {
    if (!window.Luna.available) { toast('Would open ' + app.label); return; }
    var ids = [app.id].concat(app.altIds || []);
    window.Luna.launchApp(ids, function (ok) {
      if (ok) return;
      if (!app.match) { toast(app.label + " isn't installed"); return; }
      loadInstalled(function (list) {
        var re = new RegExp(app.match, 'i');
        var hit = list.filter(function (a) { return re.test(a.title); })[0];
        if (!hit) { toast(app.label + " isn't installed"); return; }
        window.Luna.launchApp([hit.id], function (ok2) { if (!ok2) toast("Couldn't open " + app.label); });
      });
    });
  }

  function activate() {
    if (onHome) launch(window.WH_CONFIG.tvHome);
    else launch(rows[row].items[col].app);
  }

  function setStyle(style) {
    // style class lives on the stage so the stock tiles can follow it too
    var stage = document.getElementById('stage');
    stage.className = stage.className.replace(/\bstyle-\w+/g, '').trim() + ' style-' + style;
    rows.forEach(function (r) {
      r.items.forEach(function (it) {
        it.el.querySelector('.mark').innerHTML = window.WHIcons.mark(it.app, style);
      });
    });
  }

  function glowVars(el, g) {
    el.style.setProperty('--glow', g);
    el.style.setProperty('--glow-25', rgba(g, 0.25));
    el.style.setProperty('--glow-40', rgba(g, 0.4));
    el.style.setProperty('--glow-edge', mixWhite(g, 0.3));
  }

  function build() {
    var host = document.getElementById('dock');
    var cfg = window.WH_CONFIG, size = cfg.dockRowSize || 6;

    for (var start = 0; start < cfg.dock.length; start += size) {
      (function (ri) {
        var rowEl = document.createElement('div');
        rowEl.className = 'dock-row ' + (ri === 0 ? 'is-current' : 'is-below');
        var r = { el: rowEl, items: [] };
        cfg.dock.slice(start, start + size).forEach(function (app, ci) {
          var el = document.createElement('div');
          el.className = 'app';
          el.style.setProperty('--i', ci);
          el.style.transitionDelay = (ci * 35) + 'ms';
          glowVars(el, window.WHIcons.glow[app.icon] || app.color || '#888888');
          el.innerHTML = '<div class="tile"><div class="mark"></div></div><div class="label"></div>';
          el.querySelector('.label').textContent = app.label;
          el.addEventListener('mouseenter', function () { if (ri === row) setFocus(ci); });
          el.addEventListener('click', function () { if (ri === row) { setFocus(ci); activate(); } });
          rowEl.appendChild(el);
          r.items.push({ el: el, app: app });
        });
        host.appendChild(rowEl);
        rows.push(r);
      })(rows.length);
    }

    // Row indicator (left edge) and the TV Home button (right edge)
    if (rows.length > 1) {
      dotsEl = document.createElement('div');
      dotsEl.className = 'dock-dots';
      rows.forEach(function (_, ri) {
        var d = document.createElement('span');
        d.addEventListener('click', function () { if (ri !== row) setRow(ri, ri > row ? 1 : -1); });
        dotsEl.appendChild(d);
      });
      host.appendChild(dotsEl);
      host.addEventListener('wheel', function (e) { setRow(row + (e.deltaY > 0 ? 1 : -1), e.deltaY > 0 ? 1 : -1); });
    }
    if (cfg.tvHome) {
      homeEl = document.createElement('div');
      homeEl.className = 'tv-home';
      homeEl.innerHTML = '<div class="btn">' + window.WHIcons.house('#f2f2f5') + '</div><div class="label"></div>';
      homeEl.querySelector('.label').textContent = cfg.tvHome.label;
      homeEl.addEventListener('mouseenter', function () { onHome = true; paintFocus(); });
      homeEl.addEventListener('click', function () { onHome = true; paintFocus(); activate(); });
      host.appendChild(homeEl);
    }

    setStyle(cfg.tileStyle || 'obsidian');
    setFocus(0);
  }

  function onKey(e) {
    switch (e.keyCode) {
      case 37: setFocus(onHome ? rows[row].items.length - 1 : col - 1); return true;   // left
      case 39: setFocus(onHome ? 0 : col + 1); return true;                            // right
      case 40: if (rows.length > 1) { setRow(row + 1, 1); return true; } return false; // down
      case 38: if (rows.length > 1) { setRow(row - 1, -1); return true; } return false; // up
      case 13: activate(); return true;                                                 // OK
    }
    return false;
  }

  window.Dock = { build: build, onKey: onKey, toast: toast, setStyle: setStyle,
                  setRow: function (i) { setRow(i, i > row ? 1 : -1); } };
})();
