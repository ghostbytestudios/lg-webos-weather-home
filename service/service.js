/* Weather Home background service.
 * The launcher can't read Yahoo Finance directly from the page because of
 * browser CORS rules, so it asks this service to fetch the quote instead.
 * Only Yahoo's chart endpoint is allowed, so this is not a general proxy.
 */
var Service = require('webos-service');
var https = require('https');
var urlLib = require('url');

var service = new Service('com.ghostbyte.weatherhome.service');
var ALLOWED_HOSTS = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];

service.register('quote', function (msg) {
  var target = msg.payload && msg.payload.url;
  var u;
  try { u = urlLib.parse(target); } catch (e) { u = null; }
  if (!u || u.protocol !== 'https:' || ALLOWED_HOSTS.indexOf(u.hostname) < 0 ||
      u.pathname.indexOf('/v8/finance/chart/') !== 0) {
    msg.respond({ returnValue: false, errorText: 'URL not allowed' });
    return;
  }
  var req = https.get({
    hostname: u.hostname,
    path: u.path,
    headers: { 'User-Agent': 'Mozilla/5.0 (webOS; WeatherHome)', 'Accept': 'application/json' },
    timeout: 10000
  }, function (res) {
    var body = '';
    res.setEncoding('utf8');
    res.on('data', function (c) { body += c; if (body.length > 1e6) req.destroy(); });
    res.on('end', function () {
      if (res.statusCode !== 200) {
        msg.respond({ returnValue: false, errorText: 'HTTP ' + res.statusCode });
      } else {
        msg.respond({ returnValue: true, body: body });
      }
    });
  });
  req.on('timeout', function () { req.destroy(new Error('timeout')); });
  req.on('error', function (e) { msg.respond({ returnValue: false, errorText: String(e.message || e) }); });
});
