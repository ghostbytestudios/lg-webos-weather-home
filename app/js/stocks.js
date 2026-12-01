/* Stock carousel.
 * Quotes come from Yahoo Finance's public chart endpoint. Browsers block that
 * endpoint with CORS, so on the TV we fall back to the bundled Luna service
 * (service/), which fetches it from Node where CORS does not apply.
 */
(function () {
  var SERVICE = 'luna://com.ghostbyte.weatherhome.service/quote';
  var CACHE_KEY = 'wh.stocks';

  function yahooUrl(symbol) {
    return 'https://query1.finance.yahoo.com/v8/finance/chart/' +
      encodeURIComponent(symbol) + '?range=1d&interval=1d';
  }

  function parse(symbol, j) {
    var m = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
    if (!m || typeof m.regularMarketPrice !== 'number') throw new Error('No quote for ' + symbol);
    var prev = m.chartPreviousClose || m.previousClose || m.regularMarketPrice;
    return { symbol: symbol, price: m.regularMarketPrice, change: (m.regularMarketPrice - prev) / prev * 100 };
  }

  function viaFetch(symbol) {
    return fetch(yahooUrl(symbol)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) { return parse(symbol, j); });
  }

  function viaService(symbol) {
    return new Promise(function (resolve, reject) {
      if (!window.Luna.available) return reject(new Error('No Luna bridge'));
      window.Luna.call(SERVICE, { url: yahooUrl(symbol) }, function (res) {
        try { resolve(parse(symbol, JSON.parse(res.body))); } catch (e) { reject(e); }
      }, function (err) { reject(new Error(err.errorText || 'service failed')); });
    });
  }

  var preferService = false;
  function quote(symbol) {
    if (preferService) return viaService(symbol);
    return viaFetch(symbol).catch(function () {
      return viaService(symbol).then(function (q) { preferService = true; return q; });
    });
  }

  function fetchAll(list) {
    return Promise.all(list.map(function (s) {
      return quote(s.symbol).then(function (q) { q.label = s.label; return q; })
        .catch(function () { return { symbol: s.symbol, label: s.label, price: null, change: null }; });
    })).then(function (quotes) {
      var anyOk = quotes.some(function (q) { return q.price !== null; });
      if (anyOk) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(quotes)); } catch (e) {} }
      return quotes;
    });
  }

  function cached() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch (e) { return null; }
  }

  function fmtPrice(p) {
    if (p === null || p === undefined) return '—';
    return p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtChange(c) {
    if (c === null || c === undefined) return { text: '', cls: 'flat' };
    var cls = c > 0.005 ? 'up' : (c < -0.005 ? 'down' : 'flat');
    return { text: (c >= 0 ? '+' : '') + c.toFixed(2) + '%', cls: cls };
  }

  // ---- carousel ----
  var quotes = [], page = 0, rotateTimer = null;

  function tileHtml(q) {
    var ch = fmtChange(q.change);
    return '<div class="sym"></div><div class="row"><span class="price"></span><span class="chg ' + ch.cls + '"></span></div>';
  }

  function draw() {
    var cfg = window.WH_CONFIG;
    var host = document.getElementById('stocks');
    var n = cfg.stockTilesVisible;
    var pages = Math.max(1, Math.ceil(quotes.length / n));
    page = page % pages;
    var slice = quotes.slice(page * n, page * n + n);
    host.innerHTML = '';
    slice.forEach(function (q) {
      var el = document.createElement('div');
      var ch = fmtChange(q.change);
      el.className = 'stock ' + ch.cls;
      el.innerHTML = tileHtml(q);
      el.querySelector('.sym').textContent = q.label;
      el.querySelector('.price').textContent = fmtPrice(q.price);
      el.querySelector('.chg').textContent = fmtChange(q.change).text;
      host.appendChild(el);
    });
  }

  function rotate() {
    var cfg = window.WH_CONFIG;
    if (quotes.length <= cfg.stockTilesVisible) return;
    var tiles = document.querySelectorAll('#stocks .stock');
    for (var i = 0; i < tiles.length; i++) tiles[i].classList.add('fade');
    setTimeout(function () { page++; draw(); }, 450);
  }

  function set(q) {
    quotes = q || [];
    draw();
    if (!rotateTimer) rotateTimer = setInterval(rotate, window.WH_CONFIG.stockRotateSeconds * 1000);
  }

  window.Stocks = { fetchAll: fetchAll, cached: cached, set: set };
})();
