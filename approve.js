// The owner's phone page: orders that wait for a look at the bank. Opening it changes nothing; the server accepts only the owner's sign-in.
(function () {
  var app = document.getElementById('app'), esc = WJ.esc, focus = +new URLSearchParams(location.search).get('o') || 0;
  var ST = {open: 'ما حوّل للحين', sent: 'ينتظرك', paid: 'تم التفعيل', rejected: 'مرفوض', expired: 'انتهت المهلة'};
  function when(d) { return new Date(d).toLocaleString('ar-SA-u-ca-gregory-nu-latn', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}); }
  function amt(o) { return Number(o.amount).toFixed(2); }
  function row(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function fail(e) {
    if (e && e.out) return start();
    var no = /not admin/.test(e && e.message);
    app.innerHTML = '<div class="box mid"><h1>' + (no ? 'هذا الحساب ما له صلاحية' : 'ما قدرنا نفتح الطلبات') + '</h1><p class="sub">' + (no ? 'ادخل بإيميل صاحب البرنامج.' : esc(WJ.ar(e && e.message || ''))) + '</p><button class="btn btn--main">' + (no ? 'خروج من ' + esc(WJ.email()) : 'جرّب مرة ثانية') + '</button></div>';
    app.querySelector('button').onclick = no ? WJ.logout : start;
  }
  function start() {
    if (WJ.signed()) return WJ.rpc('wj_orders').then(draw, fail);
    app.innerHTML = '<div class="box"></div>'; WJ.login(app.firstChild, 'هذي الصفحة لصاحب البرنامج. تدخل مرة ويبقى دخولك على هذا الجوال.', start);
  }
  function card(o) {
    var d = document.createElement('section'); d.className = 'box ord';
    d.innerHTML = '<div class="amt"><b>' + amt(o) + ' <small>ريال</small></b><p>تأكد إن هذا المبلغ وصل حسابك بالضبط</p></div><dl class="sum">' + (o.sender ? row('اسم المحوّل', esc(o.sender)) : '') + row('الإيميل', '<span dir="ltr">' + esc(o.email) + '</span>') +
      row('الباقة', esc(o.plan_name) + ' · ' + o.days + ' يوم') + (o.code ? row('كود الخصم', '<span dir="ltr">' + esc(o.code) + '</span>') : '') + row('رقم الطلب', o.id) + (o.sent_at ? row('قال إنه حوّل', when(o.sent_at)) : '') + (o.status !== 'sent' ? row('الحالة', ST[o.status]) : '') + '</dl>' +
      (o.has_receipt ? '<button type="button" class="link" data-r>اعرض الإيصال (للمساعدة فقط، ممكن يكون مزوّر)</button>' : '') + '<p class="msg" role="alert"></p>' +
      '<div data-main><button type="button" class="btn btn--main" data-ok>وصل المبلغ، فعّل الاشتراك</button>' + (o.status === 'sent' ? '<button type="button" class="link" data-no>ما وصل، ارفض الطلب</button>' : '') + '</div>' +
      '<form hidden><label>السبب اللي يوصل للمشترك<input name="why" value="المبلغ ما وصل الحساب" maxlength="200"></label><div class="two"><button class="btn no">ارفض الطلب</button><button type="button" class="btn btn--line" data-back>رجوع</button></div></form>';
    var q = function (s) { return d.querySelector(s); }, msg = q('.msg'), f = q('form');
    function decide(b, ok, why) {
      return WJ.press(b, msg, function () { return WJ.rpc('wj_order_decide', {p_id: o.id, p_ok: ok, p_reason: why || ''}).then(function (r) {
        if (r.error) { msg.textContent = r.error; return; }
        d.innerHTML = '<div class="mid" tabindex="-1"><h2>' + (r.status === 'paid' ? (r.already ? 'هذا الطلب مفعّل من قبل' : 'تم تفعيل ' + o.days + ' يوم') : 'تم رفض الطلب') + '</h2><p class="sub" style="margin:8px 0 0"><span dir="ltr">' + esc(o.email) + '</span> · طلب ' + o.id + (r.already ? '' : ' · يوصله إيميل') + '</p></div>'; d.firstChild.focus();
      }); });
    }
    q('[data-ok]').onclick = function () { decide(this, true); };
    if (q('[data-no]')) q('[data-no]').onclick = function () { q('[data-main]').hidden = true; f.hidden = false; f.why.focus(); };
    q('[data-back]').onclick = function () { f.hidden = true; q('[data-main]').hidden = false; };
    f.onsubmit = function (e) { e.preventDefault(); decide(f.querySelector('.no'), false, f.why.value); };
    if (q('[data-r]')) q('[data-r]').onclick = function () { var b = this; WJ.press(b, msg, function () { return WJ.rpc('wj_order_receipt', {p_id: o.id}).then(function (s) {
      if (!/^data:image\/jpeg;base64,/.test(s || '')) { msg.textContent = 'الإيصال غير موجود.'; return; } var i = new Image(); i.alt = 'إيصال الطلب ' + o.id; i.src = s; b.replaceWith(i); }); }); };
    return d;
  }
  function draw(list) {
    var wait = list.filter(function (o) { return o.status === 'sent' || o.id === focus && o.status !== 'paid'; }).sort(function (a, b) { return (b.id === focus) - (a.id === focus) || a.id - b.id; });
    var rest = list.filter(function (o) { return wait.indexOf(o) < 0; }), F = list.find(function (o) { return o.id === focus; });
    app.innerHTML = '<h1>مراجعة الحوالات</h1><p class="sub">' + (F && F.status === 'paid' ? 'الطلب ' + focus + ' مفعّل من قبل. ' : '') + (wait.length ? 'افتح تطبيق البنك وتأكد من المبلغ أول.' : 'ما فيه حوالات تنتظرك.') + '</p>';
    wait.forEach(function (o) { app.appendChild(card(o)); });
    var end = document.createElement('div'); end.className = 'box';
    end.innerHTML = '<h2>آخر الطلبات</h2><ul class="old">' + (rest.map(function (o) { return '<li><b>' + amt(o) + ' ريال</b><span>' + ST[o.status] + '</span><small dir="auto">' + esc(o.email) + '</small><small>' + when(o.decided_at || o.created_at) + '</small>' + (o.status === 'paid' ? '' : '<button type="button" class="link" data-id="' + o.id + '">وصل مبلغه متأخر؟ افتحه</button>') + '</li>'; }).join('') || '<li><small>ما فيه طلبات.</small></li>') + '</ul><button type="button" class="link" data-new>تحديث</button><button type="button" class="link" data-out>خروج من ' + esc(WJ.email()) + '</button>';
    app.appendChild(end);
    end.onclick = function (e) { var t = e.target; if (t.matches('[data-out]')) WJ.logout(); if (t.matches('[data-new]')) start(); if (t.dataset.id) { focus = +t.dataset.id; draw(list); scrollTo(0, 0); } };
  }
  start();
})();
