/* App dock with remote (arrow keys / OK) and Magic Remote pointer support. */
(function () {
  var items = [], focus = 0, installed = null;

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

  function setFocus(i) {
    focus = (i + items.length) % items.length;
    for (var k = 0; k < items.length; k++) items[k].el.classList.toggle('focused', k === focus);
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

  function launch(i) {
    var app = items[i].app;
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

  function setStyle(style) {
    // style class lives on the stage so the stock tiles can follow it too
    var stage = document.getElementById('stage');
    stage.className = stage.className.replace(/\bstyle-\w+/g, '').trim() + ' style-' + style;
    items.forEach(function (it) {
      it.el.querySelector('.mark').innerHTML = window.WHIcons.mark(it.app.icon, style);
    });
  }

  function build() {
    var host = document.getElementById('dock');
    window.WH_CONFIG.dock.forEach(function (app, i) {
      var el = document.createElement('div');
      el.className = 'app';
      var g = window.WHIcons.glow[app.icon] || '#888888';
      el.style.setProperty('--glow', g);
      el.style.setProperty('--glow-25', rgba(g, 0.25));
      el.style.setProperty('--glow-40', rgba(g, 0.4));
      el.style.setProperty('--glow-edge', mixWhite(g, 0.3));
      el.innerHTML = '<div class="tile"><div class="mark"></div></div><div class="label"></div>';
      el.querySelector('.label').textContent = app.label;
      el.addEventListener('mouseenter', function () { setFocus(i); });
      el.addEventListener('click', function () { setFocus(i); launch(i); });
      host.appendChild(el);
      items.push({ el: el, app: app });
    });
    setStyle(window.WH_CONFIG.tileStyle || 'obsidian');
    setFocus(0);
  }

  function onKey(e) {
    switch (e.keyCode) {
      case 37: setFocus(focus - 1); return true;   // left
      case 39: setFocus(focus + 1); return true;   // right
      case 13: launch(focus); return true;         // OK
    }
    return false;
  }

  window.Dock = { build: build, onKey: onKey, toast: toast, setStyle: setStyle };
})();
