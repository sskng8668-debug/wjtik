// The customer: sign in, pick a plan, transfer the exact amount, say so, wait for the owner's check.
(function () {
  var app = document.getElementById('app'), esc = WJ.esc, money = WJ.money, plans = [], timer = 0, shown = '';
  var DC = 'https://discord.com/users/1478837137158836378', want = new URLSearchParams(location.search).get('plan');
  var I = {ok: '<path d="m5 13 4 4L19 7"/>', wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', no: '<path d="M12 7v6m0 4h.01"/>'};
  function icon(k, c) { return '<div class="state ' + c + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + I[k] + '</svg></div>'; }
  function box(html) { app.innerHTML = '<div class="box">' + html + '</div>'; return app.firstChild; }
  function who() { return '<button type="button" class="link" data-out>خروج من ' + esc(WJ.email()) + '</button>'; }
  function fail(e) { if (e && e.out) return start(); shown = ''; var b = box('<div class="mid">' + icon('no', 'bad') + '<h1>ما قدرنا نفتح طلبك</h1><p class="sub">' + esc(WJ.ar(e && e.message || '')) + '</p><button class="btn btn--main">جرّب مرة ثانية</button></div>'); b.querySelector('.btn').onclick = start; }
  app.addEventListener('click', function (e) {
    if (e.target.closest('[data-out]')) WJ.logout();
    var c = e.target.closest('[data-copy]'); if (!c) return;
    var ok = function () { c.textContent = 'تم النسخ'; setTimeout(function () { c.textContent = 'نسخ'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(ok, function () { c.textContent = 'انسخه يدويًا'; });
  });
  function start() { if (!WJ.signed()) { shown = ''; return WJ.login(box(''), 'استخدم نفس الإيميل اللي تدخل فيه البرنامج، لأن الاشتراك يتفعّل عليه.', start); } return refresh(); }
  function refresh() { return WJ.rpc('wj_order_mine').then(draw, fail); }

  function draw(m) {
    clearTimeout(timer);
    var o = m.order, st = o && o.status, key = st + (o && o.id);
    if (st === 'sent') timer = setTimeout(poll, 20000);
    if (key === shown) return; shown = key;
    if (st === 'open') return pay(m);
    if (st === 'sent') return wait(o);
    if (st === 'paid' && Date.now() - new Date(o.decided_at) < 864e5) return done(m);
    if (st === 'rejected') return refused(o);
    if (st === 'expired') return late(o);
    pick(m);
  }
  function poll() { if (document.hidden) { timer = setTimeout(poll, 20000); return; } WJ.rpc('wj_order_mine').then(draw, function (e) { if (e.out) return start(); timer = setTimeout(poll, 20000); }); }

  function pick(m) {
    if (!m.on) return box('<div class="mid">' + icon('no', '') + '<h1>التحويل البنكي غير متاح الحين</h1><p class="sub">كلمنا على الديسكورد ونساعدك تشترك.</p><a class="btn btn--main" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a>' + who() + '</div>');
    if (m.sub && m.sub.forever) return box('<div class="mid">' + icon('ok', 'good') + '<h1>اشتراكك دائم</h1><p class="sub">ما تحتاج تجدده.</p>' + who() + '</div>');
    if (!plans.length) return WJ.rpc('wj_plans').then(function (p) { if (!p.length) throw {}; plans = p; pick(m); }).catch(fail);
    var active = m.sub && new Date(m.sub.expires_at) > new Date();
    var cur = plans.some(function (p) { return p.id === want; }) ? want : plans[0].id;
    var b = box('<h1>' + (active ? 'جدّد اشتراكك' : 'اشترك في WJ Tik') + '</h1><p class="sub">' + (active ? 'اشتراكك شغّال إلى ' + WJ.day(m.sub.expires_at) + '، والأيام الجديدة تنضاف عليه.' : 'باقة وحدة تفتح لك كل البرامج.') + '</p><form>' +
      '<fieldset class="pick" aria-label="الباقة">' + plans.map(function (p) { return '<label><input type="radio" name="plan" value="' + esc(p.id) + '"' + (p.id === cur ? ' checked' : '') + '>' + esc(p.name) + '<b>' + money(p.price) + '</b><small>ريال · ' + p.days + ' يوم</small></label>'; }).join('') + '</fieldset>' +
      '<label for="cc">كود خصم (اختياري)</label><div class="coupon"><input id="cc" dir="ltr" autocomplete="off" maxlength="30"><button type="button" class="btn btn--line">تطبيق</button></div>' +
      '<p class="msg" role="alert"></p><dl class="sum"><div><dt>الإجمالي</dt><dd id="tot"></dd></div></dl><button class="btn btn--main" id="go">تابع للتحويل</button></form>' + who());
    var f = b.querySelector('form'), msg = f.querySelector('.msg'), tot = f.querySelector('#tot'), code = '';
    function plan() { return f.elements.plan.value; }
    function plain() { code = ''; msg.textContent = ''; tot.textContent = money(plans.find(function (p) { return p.id === plan(); }).price) + ' ريال'; }
    function quote() {
      var asked = plan(), c = f.cc.value.trim(); if (!c) return plain();
      return WJ.rpc('wj_quote', {p_plan: asked, p_code: c}).then(function (q) {
        if (asked !== plan()) return;
        plain(); msg.className = 'msg' + (q.error ? '' : ' ok');
        if (q.error) { msg.textContent = q.error; return; }
        code = c; msg.textContent = 'خصمنا لك ' + money(q.off) + ' ريال.'; tot.textContent = money(q.final) + ' ريال';
      });
    }
    plain();
    f.addEventListener('change', function (e) { if (e.target.name === 'plan') { plain(); quote2(); } });
    function quote2() { if (f.cc.value.trim()) WJ.press(f.querySelector('.coupon .btn'), msg, quote); }
    f.querySelector('.coupon .btn').onclick = quote2;
    f.onsubmit = function (e) { e.preventDefault(); WJ.press(f.querySelector('#go'), msg, function () {
      msg.className = 'msg';
      var typed = f.cc.value.trim();   // a typed code is never dropped in silence: the server refuses a bad one
      return WJ.rpc('wj_order_new', {p_plan: plan(), p_code: typed || code}).then(function (r) { if (r.error) msg.textContent = r.error; else { draw(r); scrollTo(0, 0); } });
    }); };
  }

  function sentForm(o) {
    return '<form><label for="sn">اسم صاحب الحساب اللي حوّلت منه</label><input id="sn" autocomplete="name" required minlength="3" maxlength="60">' +
      '<label class="file"><input id="rc" type="file" accept="image/*"><span>أرفق صورة الإيصال (اختياري)</span></label><p class="msg" role="alert"></p><button class="btn btn--main">حوّلت المبلغ</button></form>';
  }
  function bindSent(b, o) {
    var f = b.querySelector('form'), msg = f.querySelector('.msg');
    f.rc.onchange = function () { f.querySelector('.file span').textContent = f.rc.files[0] ? 'الإيصال: ' + f.rc.files[0].name : 'أرفق صورة الإيصال (اختياري)'; };
    f.onsubmit = function (e) { e.preventDefault(); WJ.press(f.querySelector('.btn'), msg, function () {
      return shrink(f.rc.files[0]).then(function (img) { return WJ.rpc('wj_order_sent', {p_id: o.id, p_sender: f.sn.value, p_receipt: img}); }).then(function (r) { if (r.error) msg.textContent = r.error; else { draw(r); scrollTo(0, 0); } });
    }); };
  }
  // the receipt is redrawn small on the phone itself: a light upload, and the photo's hidden data (place, device) stays behind
  function shrink(file) {
    if (!file) return Promise.resolve('');
    return new Promise(function (ok, no) {
      var i = new Image(), u = URL.createObjectURL(file);
      i.onerror = function () { URL.revokeObjectURL(u); no({message: 'ما قدرنا نقرأ الصورة. اختر صورة ثانية أو كمّل بدونها.'}); };
      i.onload = function () {
        URL.revokeObjectURL(u); var side = 1400, q, d;
        do { var k = Math.min(1, side / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, i.width * k); c.height = Math.max(1, i.height * k);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL('image/jpeg', .72); side *= .7; } while (d.length > 650000);
        ok(d);
      };
      i.src = u;
    });
  }
  function slow(after) { return '<p class="note"><b>تحوّل من محفظة رقمية؟</b> بعض المحافظ مثل يور باي تأخّر التحويل في إجازة نهاية الأسبوع، وما يوصلنا إلا مع بداية الدوام الرسمي يوم الأحد. ' + after + '</p>'; }
  function pay(m) {
    var o = m.order, k = m.bank, b = box('<h1>حوّل المبلغ</h1><p class="sub">طلب رقم ' + o.id + ' · ' + esc(o.name) + ' · ' + o.days + ' يوم</p>' +
      '<div class="amt"><b>' + Number(o.amount).toFixed(2) + ' <small>ريال</small></b><p>حوّله بالضبط مع الهللات، لأنها تعرّفنا على حوالتك.</p><button type="button" class="cp" data-copy="' + Number(o.amount).toFixed(2) + '">نسخ</button></div>' + slow('اشتراكك يتفعّل بعد وصول المبلغ.') +
      '<dl class="sum"><div><dt>البنك</dt><dd>' + esc(k.name) + '</dd></div><div><dt>اسم الحساب</dt><dd>' + esc(k.holder) + '</dd></div><div><dt>الآيبان</dt><dd class="iban"><span dir="ltr">' + esc(k.iban) + '</span><button type="button" class="cp" data-copy="' + esc(k.iban) + '">نسخ</button></dd></div></dl>' +
      '<p class="sub" style="margin:16px 0 0">الطلب محجوز لك إلى ' + new Date(o.expires_at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', {weekday: 'long', hour: 'numeric', minute: '2-digit'}) + '. بعد ما تحوّل، كمّل هنا:</p>' + sentForm(o) + '<button type="button" class="link" data-new>غيّر الباقة</button>' + who());
    bindSent(b, o); b.querySelector('[data-new]').onclick = function () { shown = ''; pick(m); };
  }
  function spam(lead) { return '<p class="note"><b>' + lead + '</b> إذا ما لقيته في الوارد، شوف مجلد الرسائل غير المرغوب فيها (Spam) واضغط «ليس بريدًا غير مرغوب فيه» عشان توصلك رسائلنا الجاية.</p>'; }
  function wait(o) { box('<div class="mid">' + icon('wait', '') + '<h1>طلبك تحت المراجعة</h1><p class="sub">نتأكد من وصول <b>' + Number(o.amount).toFixed(2) + ' ريال</b> باسم <b>' + esc(o.sender) + '</b>، وبعدها يتفعّل اشتراكك ويوصلك إيميل. التأكيد يدوي وممكن ياخذ وقت، وتقدر تقفل الصفحة.</p>' + slow('لا تحوّل مرة ثانية، طلبك محفوظ.') + spam('بيوصلك إيميل من WJ Tik وقت التفعيل.') + '<p class="sub">رقم الطلب: ' + o.id + '</p><a class="btn btn--line" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a>' + who() + '</div>'); }
  function done(m) { var b = box('<div class="mid">' + icon('ok', 'good') + '<h1>تم تفعيل اشتراكك</h1><p class="sub">' + (m.sub && m.sub.forever ? 'اشتراكك دائم.' : 'اشتراكك شغّال إلى ' + WJ.day(m.sub.expires_at) + '.') + ' افتح WJ Tik بنفس الإيميل، ولو كان مفتوح اضغط «تحديث».</p>' + spam('أرسلنا لك إيميل تأكيد.') + '<a class="btn btn--main" href="/#download">تحميل البرنامج</a><button type="button" class="link" data-new>جدّد مدة ثانية</button>' + who() + '</div>'); b.querySelector('[data-new]').onclick = function () { pick(m); }; }
  function refused(o) { var b = box('<div class="mid">' + icon('no', 'bad') + '<h1>ما قدرنا نأكد تحويلك</h1><p class="sub">' + (o.reason ? 'السبب: ' + esc(o.reason) + '. ' : '') + 'إذا كنت حوّلت فعلًا لا تحوّل مرة ثانية، كلمنا ومعك رقم الطلب ' + o.id + '.</p><a class="btn btn--main" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a><button type="button" class="link" data-new>سوّ طلب جديد</button>' + who() + '</div>'); again(b); }
  function late(o) { var b = box('<h1>انتهت مهلة الطلب</h1><p class="sub">طلب رقم ' + o.id + ' بمبلغ ' + Number(o.amount).toFixed(2) + ' ريال. إذا كنت حوّلت لا تحوّل مرة ثانية، أكّد لنا هنا:</p>' + sentForm(o) + '<button type="button" class="link" data-new>ما حوّلت، سوّ طلب جديد</button>' + who()); bindSent(b, o); again(b); }
  function again(b) { b.querySelector('[data-new]').onclick = function () { WJ.rpc('wj_order_mine').then(pick, fail); }; }
  start();
})();
