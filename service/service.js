/* Weather Home background service.
 * The launcher can't read Yahoo Finance directly from the page because of
 * browser CORS rules, so it asks this service to fetch the quote instead.
 * Only Yahoo's chart endpoint and Airplanes.live are allowed, so this is not a general proxy.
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

/* Aircraft near home from Airplanes.live (also blocked by CORS in the page).
 * Only takes numbers, so this can't be used to fetch anything else. Their
 * public API allows about 1 request per second; we cache for a few seconds
 * so a fast poll or two app windows never go over that. */
var flightCache = { key: '', at: 0, body: null }, flightInFlight = null;

service.register('flights', function (msg) {
  var p = msg.payload || {};
  var lat = Number(p.lat), lon = Number(p.lon), radius = Number(p.radius);
  if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    msg.respond({ returnValue: false, errorText: 'Bad location' });
    return;
  }
  radius = Math.max(1, Math.min(250, Math.round(isFinite(radius) ? radius : 30)));
  var path = '/v2/point/' + lat.toFixed(2) + '/' + lon.toFixed(2) + '/' + radius;

  if (flightCache.key === path && Date.now() - flightCache.at < 4000) {
    msg.respond({ returnValue: true, body: flightCache.body, cached: true });
    return;
  }
  if (flightInFlight) { flightInFlight.push(msg); return; }
  flightInFlight = [msg];

  function done(res) {
    var waiting = flightInFlight; flightInFlight = null;
    waiting.forEach(function (m) { m.respond(res); });
  }
  var req = https.get({
    hostname: 'api.airplanes.live',
    path: path,
    headers: { 'User-Agent': 'WeatherHome/0.5 (webOS TV)', 'Accept': 'application/json' },
    timeout: 10000
  }, function (res) {
    var body = '';
    res.setEncoding('utf8');
    res.on('data', function (c) { body += c; if (body.length > 4e6) req.destroy(); });
    res.on('end', function () {
      if (res.statusCode !== 200) { done({ returnValue: false, errorText: 'HTTP ' + res.statusCode }); return; }
      flightCache = { key: path, at: Date.now(), body: body };
      done({ returnValue: true, body: body });
    });
  });
  req.on('timeout', function () { req.destroy(new Error('timeout')); });
  req.on('error', function (e) { done({ returnValue: false, errorText: String(e.message || e) }); });
});
