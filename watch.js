// Notices when the game breaks: an error in its own code, a file that didn't arrive, or a game that never starts.
// Written the old way on purpose, because old browsers are where that happens. It sends the place in the code and the kind of browser, and nothing else.
var Watch = (function () {
  var web = /(^|\.)(onitgame\.com|github\.io)$/.test(location.hostname);
  // programs that say they are one. Cubot is a phone
  var robot = navigator.webdriver === true || /bot|crawl|spider|slurp|headless|lighthouse|claude|puppeteer|playwright/i.test(navigator.userAgent.replace(/cubot/ig, ''));
  var quiet = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || robot;
  var v = +((/v=(\d+)/.exec(document.currentScript ? document.currentScript.src : '') || [])[1] || 0), ua = navigator.userAgent, ok = false, told = {}, n = 0;
  var FILES = /^(watch|config|fonts|content|dilemmas|types|habits|projects|situations|game)\.js$|^style\.css$/, KINDS = /^(Type|Reference|Syntax|Range|Load)Error$/;
  var sys = /iPhone|iPod/.test(ua) ? 'iphone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ipad' : /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : 'other';
  var br = /LinkedInApp|Instagram|FBAN|FBAV|Twitter|; wv\)/.test(ua) ? 'inapp' : /SamsungBrowser/.test(ua) ? 'samsung' : /Edg(e|A|iOS)?\//.test(ua) ? 'edge' : /OPR\/|Opera/.test(ua) ? 'other' : /Firefox|FxiOS/.test(ua) ? 'firefox' : /Chrome|CriOS/.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'other';
  function send(fn, a) {
    if (!web || quiet || typeof DB === 'undefined' || !DB.url) return;
    try { var x = new XMLHttpRequest(); x.open('POST', DB.url + '/rest/v1/rpc/onit_' + fn); x.setRequestHeader('content-type', 'application/json'); x.setRequestHeader('apikey', DB.key); x.send(JSON.stringify(a)); } catch (e) {}
  }
  // true the first time today, false after that, and null when this browser keeps nothing
  function firstToday(k) { try { var d = new Date().toDateString(), was = localStorage.getItem(k); localStorage.setItem(k, d); return was !== d; } catch (e) { return null; } }
  // each place counts once per visit, and five at most
  function broke(f, l, c, k) {
    if (!FILES.test(f) || told[f + l + ':' + c] || n > 4) return; told[f + l + ':' + c] = 1; n++;
    var first = web && !quiet ? firstToday('onit.x') : null; if (first !== null) send('broke', {v: v, f: f, l: l || 0, c: c || 0, k: KINDS.test(k) ? k : 'Error', o: sys, b: br, n: first});
  }
  var name = function (u) { return String(u || '').indexOf(location.origin + '/') ? '' : u.split(/[?#]/)[0].split('/').pop(); };
  addEventListener('error', function (e) {
    var t = e.target; if (t && t !== window && t.tagName) { if (/^(SCRIPT|LINK)$/.test(t.tagName)) broke(name(t.src || t.href), 0, 0, 'LoadError'); return; }
    broke(name(e.filename), e.lineno, e.colno, (e.error && e.error.name) || (/(\w*Error)/.exec(e.message) || [])[1]);
  }, true);
  // a promise that failed. A person who closes a share sheet, or a browser that says no, is not a fault
  addEventListener('unhandledrejection', function (e) {
    var r = e.reason || {}, m = /(https?:\/\/[^\s()]+?):(\d+):(\d+)/.exec(r.stack || ''); if (!m || /^(Abort|NotAllowed)Error$/.test(r.name)) return; broke(name(m[1]), +m[2], +m[3], r.name);
  });
  addEventListener('load', function () { setTimeout(function () {
    if (ok || !web) return; if (!quiet && firstToday('onit.xs')) send('hit', {e: 'xs'});
    var d = document.createElement('div'); d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;z-index:99;left:16px;right:16px;top:50%;transform:translateY(-50%);max-width:420px;margin:auto;background:#fff;color:#0d1546;border-radius:24px;padding:24px;font:18px/1.4 system-ui,sans-serif';
    d.innerHTML = '<b style="font-size:24px">The game didn\'t start</b><p style="margin:8px 0 16px">Reload the page. If that doesn\'t help, open it in another browser, such as Chrome or Safari.</p><button style="font:700 18px system-ui,sans-serif;background:#ff4a32;color:#0d1546;border:0;border-radius:14px;padding:14px 20px;width:100%">Reload</button>';
    d.lastChild.onclick = function () { location.reload(); }; document.body.appendChild(d);
  }, 1500); });
  return {sys: sys, br: br, robot: robot, ok: function () { ok = true; }};
})();
