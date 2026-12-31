// Sign-in (email + code) and server calls, shared by subscribe.html and approve.html. The key is public by design; the server decides everything.
(function () {
  var LOCAL = location.hostname === 'localhost';   // the local test server answers on the same address
  var URL_ = LOCAL ? '' : 'https://mptrwihdhmfzcnratunp.supabase.co', KEY = 'sb_publishable_5w76RxIq0zpZXOa1Xnv2Bw_D1HtZFVO', BOX = 'wjtik.session';
  var busy = null;
  function load() { try { return JSON.parse(localStorage.getItem(BOX)) || {}; } catch (e) { return {}; } }
  function save(s) { try { s ? localStorage.setItem(BOX, JSON.stringify(s)) : localStorage.removeItem(BOX); } catch (e) {} }
  function keep(j, email) { var s = {email: email, access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000}; save(s); return s; }
  function req(path, body, token) {
    return fetch(URL_ + path, {method: 'POST', headers: {apikey: KEY, Authorization: 'Bearer ' + (token || KEY), 'Content-Type': 'application/json'}, body: JSON.stringify(body)})
      .catch(function () { throw {net: true, message: 'لا يوجد اتصال بالإنترنت. تحقق منه وحاول مرة أخرى.'}; })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) throw {status: r.status, message: j && (j.msg || j.message || j.error_description) || 'HTTP ' + r.status}; return j; }); });
  }
  function token() {
    var s = load();
    if (!s.refresh) return Promise.reject({out: true});
    if (s.exp > Date.now() + 60000) return Promise.resolve(s.access);
    return busy = busy || req('/auth/v1/token?grant_type=refresh_token', {refresh_token: s.refresh}).then(function (j) { return keep(j, s.email).access; }, function (e) {
      if (e.net || e.status >= 500 || e.status === 429) throw e;
      var n = load(); if (n.refresh && n.refresh !== s.refresh) return n.access;   // another tab has just renewed it
      save(null); throw {out: true};
    }).finally(function () { busy = null; });
  }
  function rpc(fn, body) { return token().then(function (t) { return req('/rest/v1/rpc/' + fn, body || {}, t); }).catch(function (e) { if (e.status === 401) { save(null); throw {out: true}; } throw e; }); }
  function pub(fn, body) { return req('/rest/v1/rpc/' + fn, body || {}); }   // the few calls open before sign-in
  function card(body) { return token().then(function (t) { return req('/functions/v1/pay', body, t); }).catch(function (e) { if (e.status === 401) { save(null); throw {out: true}; } throw e; }); }
  function ar(m) {
    m = String(m).toLowerCase(); var n = m.match(/after (\d+) second/);
    if (n) return 'أُرسل الرمز، انتظر ' + n[1] + ' ثانية قبل طلب رمز آخر.';
    if (/rate limit|too many/.test(m)) return 'طلبات الرمز كثيرة الآن، انتظر قليلًا وحاول مرة أخرى.';
    if (/expired|invalid.*token|token.*invalid|otp/.test(m)) return 'الرمز غير صحيح أو انتهت صلاحيته.';
    if (/email.*(invalid|validate)/.test(m)) return 'البريد الإلكتروني غير صحيح، تأكد من كتابته.';
    return /[\u0600-\u06FF]/.test(m) ? m : 'حدث خلل لدينا، حاول بعد قليل.';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  // press(button, work): one press at a time, and the message of a failure goes under the form
  function press(b, msg, work) {
    if (b.disabled) return; b.disabled = true; msg.textContent = '';
    return Promise.resolve().then(work).catch(function (e) { if (e && e.out) return location.reload(); msg.textContent = ar(e && e.message || ''); }).finally(function () { b.disabled = false; });
  }
  // first = an email already typed: straight to the code; again = where «another email» goes
  function login(el, lead, done, first, again) {
    var mail = first || '';
    function askMail() {
      el.innerHTML = '<h1>سجّل دخولك</h1><p class="sub">' + esc(lead) + '</p><form><label for="lm">البريد الإلكتروني</label><input id="lm" type="email" dir="ltr" autocomplete="email" required maxlength="120">' +
        '<p class="msg" role="alert"></p><button class="btn btn--main">أرسل الرمز</button></form>';
      var f = el.querySelector('form'), i = f.lm; i.value = mail; i.focus();
      f.onsubmit = function (e) { e.preventDefault(); press(f.querySelector('button'), f.querySelector('.msg'), function () { mail = i.value.trim().toLowerCase(); return send(); }); };
    }
    function send() { return req('/auth/v1/otp', {email: mail, create_user: true}).then(askCode); }
    function askCode() {
      el.innerHTML = '<h1>اكتب الرمز</h1><p class="sub">أرسلناه إلى <b dir="ltr">' + esc(mail) + '</b>. إذا لم تجده، فتحقق من البريد غير المهم.</p><form><label for="lc">رمز الدخول</label>' +
        '<input id="lc" class="code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" required maxlength="10"><p class="msg" role="alert"></p><button class="btn btn--main">دخول</button><button type="button" class="link">غيّر البريد الإلكتروني</button></form>';
      var f = el.querySelector('form'); f.lc.focus(); f.querySelector('.link').onclick = again || askMail;
      f.onsubmit = function (e) { e.preventDefault(); press(f.querySelector('.btn'), f.querySelector('.msg'), function () {
        return req('/auth/v1/verify', {type: 'email', email: mail, token: f.lc.value.replace(/\D/g, '')}).then(function (j) { keep(j, mail); done(); }); }); };
    }
    return first ? send() : askMail();
  }
  window.WJ = {rpc: rpc, pub: pub, card: card, forget: function () { save(null); }, login: login, esc: esc, press: press, ar: ar, signed: function () { return !!load().refresh; }, email: function () { return load().email || ''; },
    logout: function () { save(null); location.reload(); },
    money: function (n) { return Number(n).toFixed(2).replace(/\.00$/, ''); }, day: function (d) { return new Date(d).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', {day: 'numeric', month: 'long', year: 'numeric'}); }};
})();
