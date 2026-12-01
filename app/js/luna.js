/* Minimal Luna service bridge (what webOSTV.js does under the hood). */
(function () {
  var hasBridge = typeof window.PalmServiceBridge !== 'undefined';

  function call(uri, params, onSuccess, onFailure) {
    if (!hasBridge) {
      if (onFailure) onFailure({ returnValue: false, errorText: 'Not running on webOS' });
      return;
    }
    var bridge = new window.PalmServiceBridge();
    bridge.onservicecallback = function (msg) {
      var res;
      try { res = JSON.parse(msg); } catch (e) { res = { returnValue: false, errorText: 'Bad response' }; }
      if (res.returnValue === false || res.errorCode) {
        if (onFailure) onFailure(res);
      } else if (onSuccess) {
        onSuccess(res);
      }
      bridge = null;
    };
    bridge.call(uri, JSON.stringify(params || {}));
  }

  function launchApp(ids, onDone) {
    var list = ids.slice();
    (function next(lastErr) {
      if (!list.length) { if (onDone) onDone(false, lastErr); return; }
      var id = list.shift();
      call('luna://com.webos.applicationManager/launch', { id: id },
        function () { if (onDone) onDone(true, id); },
        function (err) { next(err); });
    })();
  }

  window.Luna = { available: hasBridge, call: call, launchApp: launchApp };
})();
