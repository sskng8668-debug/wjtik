// The strip under the header: one request per visit for two numbers and the launch day count (server function wj_stats).
(function () {
  var box = document.getElementById('us'), $ = function (i) { return document.getElementById(i); };
  var KEY = 'sb_publishable_5w76RxIq0zpZXOa1Xnv2Bw_D1HtZFVO';   // public key, read-only use
  function days(n) { return n < 1 ? 'اليوم أطلقنا WJ Tik' : (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n % 100 >= 3 && n % 100 <= 10 ? n + ' أيام' : n + ' يوم') + ' من إطلاق WJ Tik'; }
  function goal(n) { for (var p = 1000; ; p *= 10) for (var i = 0, k = [1, 2, 5]; i < 3; i++) if (n < k[i] * p) return k[i] * p; }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function off() { box.hidden = true; }
  var stop = window.AbortController ? new AbortController() : null;
  if (stop) setTimeout(function () { stop.abort(); }, 8000);
  fetch('https://mptrwihdhmfzcnratunp.supabase.co/rest/v1/rpc/wj_stats', {method: 'POST', signal: stop ? stop.signal : undefined,
    headers: {apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json'}, body: '{}'})
    .then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (!s || !(s.downloads > 0)) return off();
      var d = +s.downloads, top = goal(d), at = function (v) { return 'right:' + v / top * 100 + '%'; }, m = [1, 2, 3, 4].map(function (i) { return top * i / 4; });
      $('usD').textContent = days(+s.days || 0); $('usN').textContent = fmt(d); if (s.subs != null) { $('usS').textContent = fmt(+s.subs); $('usP').hidden = false; }   // the server decides
      $('usG').innerHTML = '<div class="pt"><u style="width:' + d / top * 100 + '%"></u>' + m.map(function (v) { return '<i class="' + (d >= v ? 'ok' : '') + '" style="' + at(v) + '"></i>'; }).join('') +
        '<img src="img/users/gem.webp" alt="" style="' + at(d) + '"></div><div class="ls">' + m.map(function (v) { return '<span style="' + at(v) + '">' + (v < 1000 ? v : v / 1000 + 'K') + '</span>'; }).join('') + '</div>';
      box.classList.add('on');
    }).catch(off);
})();
