// The owner's phone page: orders that wait for a look at the bank. Opening it changes nothing; the server accepts only the owner's sign-in.
(function () {
  var app = document.getElementById('app'), esc = WJ.esc, focus = +new URLSearchParams(location.search).get('o') || 0;
  var ST = {open: 'لم يحوّل بعد', sent: 'ينتظرك', paid: 'تم التفعيل', rejected: 'مرفوض', expired: 'انتهت المهلة'};
  function when(d) { return new Date(d).toLocaleString('ar-SA-u-ca-gregory-nu-latn', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}); }
  function amt(o) { return Number(o.amount).toFixed(2); }
  function row(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function fail(e) {
    if (e && e.out) return start();
    var no = /not admin/.test(e && e.message);
    app.innerHTML = '<div class="box mid"><h1>' + (no ? 'لا يملك هذا الحساب صلاحية' : 'تعذّر فتح الطلبات') + '</h1><p class="sub">' + (no ? 'سجّل الدخول ببريد صاحب البرنامج.' : esc(WJ.ar(e && e.message || ''))) + '</p><button class="btn btn--main">' + (no ? 'خروج من ' + esc(WJ.email()) : 'حاول مرة أخرى') + '</button></div>';
    app.querySelector('button').onclick = no ? WJ.logout : start;
  }
  function start() {
    if (WJ.signed()) return WJ.rpc('wj_orders').then(draw, fail);
    app.innerHTML = '<div class="box"></div>'; WJ.login(app.firstChild, 'هذه الصفحة لصاحب البرنامج. تسجّل الدخول مرة واحدة ويبقى محفوظًا على هذا الجوال.', start);
  }
  function card(o) {
    var d = document.createElement('section'); d.className = 'box ord';
    d.innerHTML = '<div class="amt"><b>' + amt(o) + ' <small>ريال</small></b><p>تأكد من وصول هذا المبلغ إلى حسابك بالضبط</p></div><dl class="sum">' + (o.sender ? row('اسم المحوّل', esc(o.sender)) : '') + row('البريد الإلكتروني', '<span dir="ltr">' + esc(o.email) + '</span>') +
      row('الباقة', esc(o.plan_name) + ' · ' + o.days + ' يوم') + (o.code ? row('كود الخصم', '<span dir="ltr">' + esc(o.code) + '</span>') : '') + row('رقم الطلب', o.id) + (o.sent_at ? row('وقت إبلاغه بالتحويل', when(o.sent_at)) : '') + (o.status !== 'sent' ? row('الحالة', ST[o.status]) : '') + '</dl>' +
      (o.has_receipt ? '<button type="button" class="link" data-r>عرض الإيصال (للمساعدة فقط، وقد يكون مزوّرًا)</button>' : '') + '<p class="msg" role="alert"></p>' +
      '<div data-main><button type="button" class="btn btn--main" data-ok>وصل المبلغ، فعّل الاشتراك</button>' + (o.status === 'sent' ? '<button type="button" class="link" data-no>لم يصل، ارفض الطلب</button>' : '') + '</div>' +
      '<form hidden><label>السبب الذي يصل إلى المشترك<input name="why" value="لم يصل المبلغ إلى الحساب" maxlength="200"></label><div class="two"><button class="btn no">ارفض الطلب</button><button type="button" class="btn btn--line" data-back>رجوع</button></div></form>';
    var q = function (s) { return d.querySelector(s); }, msg = q('.msg'), f = q('form');
    function decide(b, ok, why) {
      return WJ.press(b, msg, function () { return WJ.rpc('wj_order_decide', {p_id: o.id, p_ok: ok, p_reason: why || ''}).then(function (r) {
        if (r.error) { msg.textContent = r.error; return; }
        d.innerHTML = '<div class="mid" tabindex="-1"><h2>' + (r.status === 'paid' ? (r.already ? 'هذا الطلب مفعّل سابقًا' : 'تم تفعيل ' + o.days + ' يوم') : 'تم رفض الطلب') + '</h2><p class="sub" style="margin:8px 0 0"><span dir="ltr">' + esc(o.email) + '</span> · طلب ' + o.id + (r.already ? '' : ' · يصله بريد إلكتروني') + '</p></div>'; d.firstChild.focus();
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
    app.innerHTML = '<h1>مراجعة الحوالات</h1><p class="sub">' + (F && F.status === 'paid' ? 'الطلب ' + focus + ' مفعّل سابقًا. ' : '') + (wait.length ? 'افتح تطبيق البنك وتأكد من المبلغ أولًا.' : 'لا توجد حوالات بانتظارك.') + '</p>';
    wait.forEach(function (o) { app.appendChild(card(o)); });
    var end = document.createElement('div'); end.className = 'box';
    end.innerHTML = '<h2>آخر الطلبات</h2><ul class="old">' + (rest.map(function (o) { return '<li><b>' + amt(o) + ' ريال</b><span>' + ST[o.status] + '</span><small dir="auto">' + esc(o.email) + '</small><small>' + when(o.decided_at || o.created_at) + '</small>' + (o.status === 'paid' ? '' : '<button type="button" class="link" data-id="' + o.id + '">وصل مبلغه متأخرًا؟ افتحه</button>') + '</li>'; }).join('') || '<li><small>لا توجد طلبات.</small></li>') + '</ul><button type="button" class="link" data-new>تحديث</button><button type="button" class="link" data-out>خروج من ' + esc(WJ.email()) + '</button>';
    app.appendChild(end);
    end.onclick = function (e) { var t = e.target; if (t.matches('[data-out]')) WJ.logout(); if (t.matches('[data-new]')) start(); if (t.dataset.id) { focus = +t.dataset.id; draw(list); scrollTo(0, 0); } };
  }
  start();
})();
