/* App dock with remote (arrow keys / OK) and Magic Remote pointer support. */
(function () {
  var items = [], focus = 0;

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

  function launch(i) {
    var app = items[i].app;
    if (!window.Luna.available) { toast('Would launch ' + app.label + ' (' + app.id + ')'); return; }
    window.Luna.launchApp([app.id].concat(app.altIds || []), function (ok) {
      if (!ok) toast("Couldn't open " + app.label);
    });
  }

  function build() {
    var host = document.getElementById('dock');
    window.WH_CONFIG.dock.forEach(function (app, i) {
      var el = document.createElement('div');
      el.className = 'app';
      el.innerHTML = '<div class="tile"><img alt=""></div><div class="label"></div>';
      el.querySelector('img').src = app.icon;
      el.querySelector('.label').textContent = app.label;
      el.addEventListener('mouseenter', function () { setFocus(i); });
      el.addEventListener('click', function () { setFocus(i); launch(i); });
      host.appendChild(el);
      items.push({ el: el, app: app });
    });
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

  window.Dock = { build: build, onKey: onKey, toast: toast };
})();
