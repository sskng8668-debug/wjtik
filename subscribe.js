// The customer: sign in, pick a plan, then pay by card (StreamPay's page, activates by itself) or transfer the exact amount and wait for the owner's check.
(function () {
  var app = document.getElementById('app'), esc = WJ.esc, money = WJ.money, plans = [], timer = 0, shown = '';
  var DC = 'https://discord.com/users/1478837137158836378', qs = new URLSearchParams(location.search), want = app.dataset.plan || qs.get('plan'), back = qs.get('pay'), me = app.dataset.plan === 'me' || qs.has('me'), tries = 0;   // back: ok / no, only which screen to show; the server says whether it is paid
  var I = {ok: '<path d="m5 13 4 4L19 7"/>', wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', no: '<path d="M12 7v6m0 4h.01"/>'};
  function icon(k, c) { return '<div class="state ' + c + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + I[k] + '</svg></div>'; }
  function box(html) { app.innerHTML = '<div class="box">' + html + '</div>'; return app.firstChild; }
  function who() { return '<button type="button" class="link" data-out>خروج من ' + esc(WJ.email()) + '</button>'; }
  function fail(e) { if (e && e.out) return start(); shown = ''; var b = box('<div class="mid">' + icon('no', 'bad') + '<h1>تعذّر فتح طلبك</h1><p class="sub">' + esc(WJ.ar(e && e.message || '')) + '</p><button class="btn btn--main">حاول مرة أخرى</button></div>'); b.querySelector('.btn').onclick = start; }
  app.addEventListener('click', function (e) {
    if (e.target.closest('[data-out]')) { WJ.forget(); sel.mail = ''; shown = ''; clearTimeout(timer); start(); }
    var c = e.target.closest('[data-copy]'); if (!c) return;
    var ok = function () { c.textContent = 'تم النسخ'; setTimeout(function () { c.textContent = 'نسخ'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(ok, function () { c.textContent = 'انسخه يدويًا'; });
  });
  function start() { if (!WJ.signed()) { shown = ''; if (back === 'ok') return elsewhere(); if (!me) return WJ.pub('wj_pay_on').then(function (m) { pick(m); }, fail); return WJ.login(box(''), me ? 'ادخل ببريدك في البرنامج لترى الأيام المتبقية وتجدّد اشتراكك.' : 'استخدم البريد الإلكتروني نفسه الذي تدخل به إلى البرنامج، لأن الاشتراك يُفعَّل عليه.', start); } return refresh(); }
  // paid from the program (browser or phone): this browser does not know him, and he has nothing left to do here
  function elsewhere() {
    var b = box('<div class="mid">' + icon('ok', 'good') + '<h1>عُد إلى البرنامج</h1><p class="sub">إذا اكتمل الدفع، يُفعَّل اشتراكك خلال لحظات ويصلك بريد إلكتروني. يمكنك إغلاق هذه الصفحة.</p><button class="btn btn--line">عرض اشتراكي هنا</button></div>');
    b.querySelector('.btn').onclick = function () { back = ''; me = true; history.replaceState(null, '', location.pathname); start(); };
  }
  function mine() { return WJ.rpc('wj_pay_mine'); }
  function refresh() {
    return mine().then(function (m) {
      // a page he opened and maybe paid: ask StreamPay once, in case its notice did not reach us. The payment buttons wait for the answer, so nobody who has paid is offered to pay again.
      asked1 = back !== 'ok' && ((m.card && m.card.status === 'open') || (m.renew && m.renew.late)) ? WJ.card({do: 'check'}).then(mine).then(function (n) { if (n.card.status !== 'open') { if (m.renew && shown === 'me') shown = ''; draw(n); } }).catch(function () {}) : null;
      draw(m);
    }, fail);
  }

  function draw(m) {
    clearTimeout(timer);
    var c = m.card, o = m.order;
    if (me && back !== 'ok' && !(o && (o.status === 'open' || o.status === 'sent')) && !(c && c.status === 'review')) { if (shown !== 'me') { shown = 'me'; account(m); } return; }
    // money came by card, and no transfer order is newer than it
    if (c && c.status !== 'open' && !(o && (o.status === 'open' || o.status === 'sent' || new Date(o.decided_at || o.expires_at) > new Date(c.paid_at)))) {
      if (shown === 'card' + c.id) return; shown = 'card' + c.id;
      if (Date.now() - new Date(c.paid_at) > 864e5) return pick(m);
      return c.status === 'paid' ? done(m) : review(c);
    }
    if (back === 'ok' && c && c.status === 'open') return checking(m);
    var st = o && o.status, key = st + (o && o.id);
    if (st === 'sent') timer = setTimeout(poll, 20000);
    if (key === shown) return; shown = key;
    if (st === 'open' && back !== 'no') return pay(m);   // a refused card: back to the payment, not to a transfer he had left open
    if (st === 'sent') return wait(o);
    if (st === 'paid' && Date.now() - new Date(o.decided_at) < 864e5) return done(m);
    if (st === 'rejected') return refused(o);
    if (st === 'expired') return late(o);
    pick(m);
  }
  function poll() { if (document.hidden) { timer = setTimeout(poll, 20000); return; } mine().then(draw, function (e) { if (e.out) return start(); timer = setTimeout(poll, 20000); }); }

  // «اشتراكي»: what is left, and renewing
  function daysLeft(m) { return m.sub && !m.sub.forever ? Math.max(0, Math.ceil((new Date(m.sub.expires_at) - Date.now()) / 864e5)) : 0; }
  function dayWord(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n >= 3 && n <= 10 ? n + ' أيام' : n + ' يومًا'; }
  function every(d) { return d === 365 ? 'كل سنة' : d === 90 ? 'كل 3 أشهر' : 'كل شهر'; }
  function sw(id, on, name, text) { return '<label class="sw"><span class="nm">' + name + '<small>' + text + '</small></span><input type="checkbox" role="switch" id="' + id + '"' + (on ? ' checked' : '') + '><i aria-hidden="true"></i></label>'; }
  function renewText(r) {
    if (!r) return 'متوقف. فعّله ليتجدد اشتراكك دون أن تدفع كل مرة.';
    if (r.failed) return 'تعذّر الخصم من بطاقتك في آخر محاولة. جدّد بوسيلة أخرى أو تأكد من بطاقتك.';
    if (r.on) return 'يُخصم ' + money(r.amount) + ' ريالًا في ' + WJ.day(r.next_at) + ' من البطاقة نفسها.';
    return r.can ? 'متوقف، ولن يُخصم منك شيء. يمكنك إعادة تفعيله قبل ' + WJ.day(r.next_at) + ' دون دفع جديد.' : 'متوقف. فعّله ليتجدد اشتراكك دون أن تدفع كل مرة.';
  }
  function account(m) {
    var r = m.renew, on = !!(r && r.on);
    var s = m.sub, ever = s && s.forever, n = daysLeft(m), live = ever || n > 0, soon = live && !ever && n <= 7, from = m.started_at && new Date(m.started_at);
    var part = ever ? 1 : !live ? 0 : from ? Math.min(1, n / Math.max(1, Math.round((new Date(s.expires_at) - from) / 864e5))) : 1, R = 2 * Math.PI * 70;
    var b = box('<h1>اشتراكي</h1><p class="sub" dir="ltr" style="text-align:right">' + esc(WJ.email()) + '</p>' +
      '<div class="acc"><div class="dial"><svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="70"/><circle class="on' + (soon ? ' soon' : '') + '" cx="80" cy="80" r="70" stroke-dasharray="' + (R * part).toFixed(1) + ' ' + (R + 1).toFixed(1) + '"/></svg><p><b>' + (ever ? '∞' : n) + '</b>' + (ever ? 'اشتراك دائم' : 'يوم متبقٍ') + '</p></div>' +
      '<dl class="sum"><div><dt>الحالة</dt><dd><span class="st ' + (live ? soon ? 'soon' : 'good' : 'bad') + '">' + (live ? soon ? 'ينتهي قريبًا' : 'فعّال' : s ? 'منتهٍ' : 'لا يوجد اشتراك') + '</span></dd></div>' +
      (m.agency ? '<div><dt>العضوية</dt><dd>عضو في الوكالة</dd></div>' : '') + (live && from ? '<div><dt>تاريخ البدء</dt><dd>' + WJ.day(from) + '</dd></div>' : '') + (s && !ever ? '<div><dt>تاريخ الانتهاء</dt><dd>' + WJ.day(s.expires_at) + '</dd></div>' : '') + '</dl></div>' +
      (r || (m.renew_on && !ever) ? sw('rn', on, 'التجديد التلقائي', renewText(r)) + '<p class="msg" role="alert"></p>' : '') +
      (ever || (on && !r.failed) ? '' : '<p class="note"><b>' + (live ? 'التجديد لا يضيّع أيامك.' : 'اشترك الآن لفتح جميع البرامج.') + '</b> ' + (live ? 'تُضاف الأيام الجديدة إلى المتبقي لك (' + dayWord(n) + ').' : 'يُفعَّل الاشتراك على هذا البريد.') + '</p><button class="btn btn--main" data-new>' + (live ? 'تجديد الاشتراك' : 'اشترك الآن') + '</button>') + who());
    function buy(auto) { sel.renew = auto; me = false; shown = ''; pick(m); top_(); }
    if (b.querySelector('[data-new]')) b.querySelector('[data-new]').onclick = function () { buy(false); };
    var k = b.querySelector('#rn');
    if (k) k.onchange = function () {
      var to = k.checked; k.checked = !to;   // it moves only when the server says so
      WJ.press(k, b.querySelector('.msg'), function () {
        if (to && !r) return buy(true);
        return WJ.card({do: 'renew', on: to}).then(function (x) { if (x.error) throw {message: x.error}; if (x.need) return buy(true); return mine().then(account); });
      });
    };
  }

  // «ways» = how he pays
  var sel = {plan: '', way: 'card', code: (qs.get('code') || (back === 'no' && kept()) || '').slice(0, 120), mail: '', renew: qs.get('renew') === '1'};
  function kept(c) { try { if (c == null) return sessionStorage['wjtik.code']; sessionStorage['wjtik.code'] = c; } catch (e) {} }   // the bank's page takes him away and back: his code must not be lost
  function logos(l) { return '<span class="marks" aria-hidden="true">' + l.map(function (n) { return '<img src="img/pay/' + n + '.svg" alt="" width="46" height="29">'; }).join('') + '</span>'; }
  function ways(m) {
    var has = String(m.methods || '').split(','), on = function (k) { return m.card_on && has.indexOf(k) >= 0; }, l = [];
    // one choice for all of them: Apple and Samsung open their sheet only from their own button, which is in the payment frame. A button of ours before it would be a second press.
    var marks = (on('apple') ? ['apple'] : []).concat(on('samsung') ? 'samsung' : [], on('card') ? ['mada', 'visa', 'master'] : [], on('amex') ? 'amex' : []);
    if (marks.length) l.push({id: 'card', name: 'دفع إلكتروني', sub: 'بالمحفظة أو البطاقة، ويُفعَّل فورًا', marks: marks, ok: true});
    if (m.on) l.push({id: 'bank', name: 'تحويل بنكي', sub: 'إلى حساب سعودي، ويُفعَّل بعد التحقق', marks: [], ok: true});
    return l;
  }
  function pick(m, say) {
    var W = ways(m);
    if (!W.length) return box('<div class="mid">' + icon('no', '') + '<h1>الدفع غير متاح الآن</h1><p class="sub">تواصل معنا على الديسكورد لنساعدك في الاشتراك.</p><a class="btn btn--main" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a></div>');
    if (m.sub && m.sub.forever) return box('<div class="mid">' + icon('ok', 'good') + '<h1>اشتراكك دائم</h1><p class="sub">لا تحتاج إلى تجديده.</p>' + who() + '</div>');
    if (!plans.length) return WJ.pub('wj_plans').then(function (p) { if (!p.length) throw {}; plans = p; pick(m, say); }).catch(fail);
    // a member of the agency (or whoever has just typed its code): the plans at its prices. The server counts it again.
    var ag = m.agency || sel.join, P = plans.map(function (p) { return ag && ag.prices[p.id] < p.price ? Object.assign({}, p, {price: ag.prices[p.id], was: p.price}) : p; });
    if (back === 'no') { back = ''; refusedCard = true; history.replaceState(null, '', location.pathname); }
    var old = m.order && m.order.status === 'open' && m.bank && m.order;
    var signed = WJ.signed(), active = m.sub && new Date(m.sub.expires_at) > new Date();
    if (!plans.some(function (p) { return p.id === sel.plan; })) sel.plan = plans.some(function (p) { return p.id === want; }) ? want : plans[0].id;
    if (!W.some(function (w) { return w.ok && w.id === sel.way; })) sel.way = W.filter(function (w) { return w.ok; })[0].id;
    var b = box('<form class="co"><div class="co-a"><h1>' + (active ? 'جدّد اشتراكك' : 'اشترك في WJ Tik') + '</h1><p class="sub">' + (active ? 'بقي لك ' + dayWord(daysLeft(m)) + '، وتُضاف إليها الأيام الجديدة.' : 'اشتراك واحد يفتح لك جميع البرامج.') + '</p>' +
      (refusedCard ? '<p class="note" role="alert"><b>لم تكتمل عملية الدفع</b> لم يُفعَّل أي اشتراك. حاول مرة أخرى أو اختر وسيلة أخرى.</p>' : '') +
      (old ? '<p class="note"><b>لديك طلب تحويل بنكي لم يكتمل</b> رقم ' + old.id + ' بمبلغ ' + Number(old.amount).toFixed(2) + ' ريال. <button type="button" class="link" data-old>أكمل التحويل</button></p>' : '') +
      '<fieldset class="pick" aria-label="الاشتراك">' + P.map(function (p) { return '<label><input type="radio" name="plan" value="' + esc(p.id) + '"' + (p.id === sel.plan ? ' checked' : '') + '>' + esc(p.name) + '<b>' + money(p.price) + '</b><small>' + (p.was ? 'سعر الوكالة <s>' + money(p.was) + '</s>' : 'ريال · ' + p.days + ' يوم') + '</small></label>'; }).join('') + '</fieldset>' +
      (signed ? '<p class="lb">البريد الإلكتروني</p><div class="me"><span dir="ltr">' + esc(WJ.email()) + '</span><button type="button" data-out>تغيير</button></div>'
        : '<label for="em">البريد الإلكتروني</label><input id="em" type="email" dir="ltr" autocomplete="email" required maxlength="120" placeholder="name@example.com" aria-describedby="eh"><p class="hint" id="eh">اكتب البريد الذي تدخل به إلى البرنامج، فالاشتراك يُفعَّل عليه.</p>') +
      '<fieldset class="ways"><legend>وسيلة الدفع</legend>' + W.map(function (w) { return '<label' + (w.ok ? '' : ' class="off"') + '><input type="radio" name="way" value="' + w.id + '"' + (w.ok ? '' : ' disabled') + (w.id === sel.way ? ' checked' : '') + '><i aria-hidden="true"></i><span class="nm">' + w.name + '<small>' + w.sub + '</small></span>' + (w.marks.length ? logos(w.marks) : '<svg class="bank" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 4l9 6M5 10v8m4.7-8v8m4.6-8v8M19 10v8M3 20h18"/></svg>') + '</label>' + (w.id === 'card' ? '<div class="frame" id="pf" hidden></div>' : ''); }).join('') + '</fieldset></div>' +
      '<div class="co-b"><h2>ملخص الطلب</h2><dl class="sum"><div><dt id="pn"></dt><dd id="pp"></dd></div><div id="offr" hidden><dt>الخصم</dt><dd id="off"></dd></div>' + (active ? '<div><dt>ينتهي بعد التجديد</dt><dd id="nx"></dd></div>' : '') + '</dl>' +
      '<div id="cpn"><label for="cc">كود خصم (اختياري)</label><div class="coupon"><input id="cc" dir="ltr" autocomplete="off" maxlength="120"><button type="button" class="btn btn--line">تطبيق</button></div><div id="tk" hidden><label for="tt">اسم المستخدم في <span dir="ltr">TikTok</span></label><div class="coupon"><input id="tt" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" placeholder="@username"><button type="button" class="btn btn--line">تأكيد</button></div></div></div>' +
      (m.renew_on ? sw('rn', sel.renew, 'التجديد التلقائي', '') : '') +
      '<div class="tot"><span>الإجمالي</span><b id="tot"></b><small id="usd"></small></div><p class="msg" role="alert"></p><button class="btn btn--main" id="go"></button>' +
      '<p class="fine" id="fine"></p></div></form>');
    var f = b.querySelector('form'), msg = f.querySelector('.msg'), q = function (x) { return f.querySelector(x); };
    // some codes ask for the TikTok name: the box opens only then, and both travel as «code@name»
    function typed() { var c = f.cc.value.trim(); return c && !q('#tk').hidden ? c + '@' + f.tt.value.trim() : c; }
    var at = sel.code.indexOf('@'); f.cc.value = at > 0 ? sel.code.slice(0, at) : sel.code; if (at > 0) { q('#tk').hidden = false; f.tt.value = sel.code.slice(at + 1); }
    if (f.em) f.em.value = sel.mail;
    function price(off) {
      var p = P.find(function (x) { return x.id === sel.plan; }), t = p.price - (off || 0);
      q('#pn').textContent = p.name + ' · ' + p.days + ' يوم'; q('#pp').textContent = money(p.price) + ' ريال'; q('#offr').hidden = !off; q('#off').textContent = '− ' + money(off || 0) + ' ريال';
      if (active) q('#nx').textContent = WJ.day(+new Date(m.sub.expires_at) + p.days * 864e5);
      q('#tot').textContent = money(t) + ' ريال'; q('#usd').textContent = 'نحو ' + (t / 3.75).toFixed(2) + ' دولار';
    }
    function auto() { return !!(m.renew_on && sel.renew && sel.way !== 'bank'); }
    function label() {
      var bank = sel.way === 'bank', p = P.find(function (x) { return x.id === sel.plan; });
      if (f.rn) { f.rn.disabled = bank; f.rn.checked = auto(); f.querySelector('.sw small').textContent = bank ? 'غير متاح مع التحويل البنكي.' : auto() ? 'يُخصم ' + money(p.price) + ' ريالًا ' + every(p.days) + ' من البطاقة نفسها حتى توقفه.' : 'متوقف، تدفع مرة واحدة فقط.'; }
      var j = !!(joined() && sel.join.code); if (j) q('#tk').hidden = true;
      if (j) f.cc.value = sel.join.code.replace('@', ' · '); else if (f.cc.readOnly) f.cc.value = '';   // the agency code stays in sight, with a way out of it
      f.cc.readOnly = j; q('.coupon .btn').textContent = j ? 'إلغاء الكود' : 'تطبيق'; q('[for=cc]').textContent = j ? 'كود الوكالة' : 'كود خصم (اختياري)';
      q('#cpn').hidden = !j && !!((auto() && m.agency) || joined());   // a member needs no code
      q('#go').textContent = bank ? 'تابع إلى التحويل البنكي' : 'تابع إلى الدفع';
      q('#fine').innerHTML = (bank ? 'نعرض لك رقم الحساب والمبلغ، ثم نفعّل اشتراكك بعد التحقق من وصوله.' : 'تدفع داخل هذه الصفحة عبر ستريم باي، ويُفعَّل اشتراكك فورًا.') + (auto() ? ' بمتابعتك توافق على خصم ' + money(p.price) + ' ريالًا ' + every(p.days) + ' تلقائيًا، ويمكنك إيقافه في أي وقت من «اشتراكي»، وعلى' : ' الدفعة لمرة واحدة ولا تتجدد تلقائيًا. بمتابعتك توافق على') + ' <a href="terms.html" target="_blank">الشروط</a> و<a href="refund.html" target="_blank">سياسة الاسترجاع</a>.';
    }
    function quote() {
      var asked = sel.plan, c = f.cc.readOnly ? '' : typed(); sel.code = c; msg.className = 'msg'; msg.textContent = ''; price(); if (!c) return mount();
      return (signed ? WJ.rpc : WJ.pub)('wj_quote', {p_plan: asked, p_code: c}).then(function (r) { if (asked !== sel.plan) return; if (r.error) { msg.textContent = r.error; if (r.ask) { msg.className = 'msg ok'; q('#tk').hidden = false; f.tt.focus(); } } else if (r.agency) { sel.code = ''; sel.join = {prices: r.prices, code: r.code ? c : ''}; if (f.em) sel.mail = f.em.value.trim(); pick(m); app.querySelector('.msg').className = 'msg ok'; app.querySelector('.msg').textContent = 'تم تطبيق سعر الوكالة، ويُحفظ على بريدك بعد أول دفعة.'; } else if (auto()) { f.cc.value = sel.code = ''; q('#tk').hidden = true; msg.textContent = 'كود الخصم للدفع مرة واحدة، فلا يُحسب مع التجديد التلقائي.'; mount(); } else { price(r.off); msg.className = 'msg ok'; msg.textContent = 'تم تطبيق كود الخصم.'; mount(); } });
    }
    function cancel() { sel.join = null; sel.code = ''; if (f.em) sel.mail = f.em.value.trim(); pick(m); app.querySelector('.msg').textContent = 'أُلغي كود الوكالة، والسعر الآن هو السعر الرسمي.'; app.querySelector('.msg').className = 'msg ok'; }
    function apply() { WJ.press(q('.coupon .btn'), msg, quote); }
    // signed in: the real payment buttons stand on this very page in place of «continue», made again whenever the price changes. #go stays for guests, for the transfer, and for when the frame cannot open.
    function unmount() { turn++; if (co) co.destroy(); co = null; if (q('#pf')) q('#pf').hidden = true; q('#go').hidden = false; }
    function mount() {
      unmount(); if (!signed || sel.way === 'bank') return;
      var n = turn, now = function () { return n === turn && f.isConnected; }, no = function (t) { if (now()) { unmount(); msg.className = 'msg'; msg.textContent = t; } };
      q('#go').hidden = true; q('#pf').hidden = false; q('#pf').innerHTML = '<p class="wait">نجهّز الدفع…</p>'; sel.renew = auto(); kept(joined() ? sel.join.code : typed());
      Promise.resolve(asked1).then(function () { return now() && WJ.card({do: 'new', plan: sel.plan, code: joined() ? sel.join.code : typed(), renew: sel.renew}); }).then(function (r) {
        if (!r) return; if (r.error) return no(r.error);
        return sdk().then(function () { if (now()) co = fill(q('#pf'), r.url); }, function () { no(''); });
      }).catch(function (e) { if (e.out) return start(); no(WJ.ar(e.message || '')); });
    }
    price(); label(); if (sel.code) apply(); else mount();
    f.tt.addEventListener('input', unmount); f.tt.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } }; q('#tk .btn').onclick = apply;
    f.cc.addEventListener('input', function () { q('#tk').hidden = true; f.tt.value = ''; if (f.cc.value.trim()) unmount(); else apply(); });   // a code typed and not applied yet: no paying the full price by mistake
    if (old) q('[data-old]').onclick = function () { unmount(); pay(m); top_(); };
    if (say) msg.textContent = say;
    q('.coupon .btn').onclick = function () { f.cc.readOnly ? cancel() : apply(); };
    f.cc.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } };
    f.addEventListener('change', function (e) { if (e.target.name === 'plan') { sel.plan = e.target.value; price(); label(); apply(); } if (e.target.name === 'way') { sel.way = e.target.value; label(); apply(); } if (e.target.id === 'rn') { sel.renew = f.rn.checked; label(); apply(); } });
    f.onsubmit = function (e) { e.preventDefault(); WJ.press(q('#go'), msg, function () {
      msg.className = 'msg'; sel.renew = auto(); sel.code = f.cc.readOnly ? '' : typed();   // a typed code is never dropped in silence: the server refuses a bad one
      if (signed) return pay1().then(function (t) { if (t) msg.textContent = t; });
      sel.mail = f.em.value.trim().toLowerCase();
      var el = document.createElement('div'); el.className = 'box';
      return WJ.login(el, '', verified, sel.mail, function () { pick(m); }).then(function () { app.replaceChildren(el); el.querySelector('input').focus(); });
    }); };
  }
  // the chosen way, for a signed-in customer; gives back an error text, or nothing when the page has moved on
  function joined() { return sel.join && sel.join.prices[sel.plan] != null; }   // the agency code covers the chosen plan
  function pay1() {
    var code = joined() ? sel.join.code : sel.code;
    if (sel.way === 'bank') return WJ.rpc('wj_order_new', {p_plan: sel.plan, p_code: code}).then(function (r) { if (r.error) return r.error; draw(r); top_(); });
    return WJ.card({do: 'new', plan: sel.plan, code: code, renew: sel.renew}).then(function (r) { if (r.error) return r.error; inside(r.url); });
  }
  // the card fields open inside our page (StreamPay's frame: the card never touches our code); if the script cannot load, their own page opens instead
  function inside(url) {
    sdk().then(function () {
      var b = box('<h1>أكمل الدفع</h1><p class="sub">اضغط زر المحفظة لتظهر بطاقاتك، أو اختر البطاقة البنكية. تتم العملية بأمان عبر ستريم باي.</p><div class="frame" id="sc"></div><button type="button" class="link" data-back>رجوع</button>');
      fill(b.querySelector('#sc'), url); top_();
      b.querySelector('[data-back]').onclick = function () { shown = ''; start(); };
    }, function () { location.href = url; });
  }
  var turn = 0, co = null, asked1 = null, full = false, refusedCard = false;   // the frame on the first page: which try it is, and the frame itself
  // StreamPay's frame in our own look: pay.css turns it dark, and only the wallets' buttons (its first 122 px) show until he chooses the card.
  // shortcut: 122 px is where their «or pay by card» line starts today; if they move things, change .pw in pay.css (the card button always shows everything)
  // Samsung Pay opens its own window inside that frame (its QR code on a computer): a press on a wallet while the frame is folded opens it to its full height, or that window would be cut. Apple's sheet is the phone's own, so nothing moves there.
  addEventListener('blur', function () { setTimeout(function () { var i = document.activeElement, el = i && i.tagName === 'IFRAME' && i.closest('.frame'); if (el && !window.ApplePaySession) el.classList.add('full'); }, 0); });
  function fill(el, url) {
    el.innerHTML = '<div class="pw"></div><button type="button" class="more"><span>بطاقة بنكية</span>' + logos(['mada', 'visa', 'master']) + '</button>'; el.classList.toggle('full', full); el.classList.toggle('one', /Android/.test(navigator.userAgent));   // no Apple button there: one wallet, so less to show
    el.querySelector('.more').onclick = function () { full = true; el.classList.add('full'); };
    return window.Stream.Checkout({paymentLink: url, container: el.firstChild, maxHeightPx: 1400});
  }
  function sdk() { return new Promise(function (ok, no) { if (window.Stream && window.Stream.Checkout) return ok(); var s = document.createElement('script'); s.src = 'stream-embed.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function top_() { scrollTo(0, 0); if (app.closest('dialog')) app.closest('dialog').scrollTo(0, 0); }
  function verified() {
    box('<div class="mid">' + icon('wait', '') + '<h1>لحظة…</h1><p class="sub">نجهّز طلبك.</p></div>'); shown = '';
    mine().then(function (m) {
      if ((m.order && m.order.status === 'sent') || (m.sub && m.sub.forever)) return draw(m);
      return pay1().then(function (t) { if (t) pick(m, t); }, function (e) { if (e.out) throw e; pick(m, WJ.ar(e.message || '')); });
    }).catch(fail);
  }

  // back from the payment page: the bank's answer can take a few seconds
  function checking(m) {
    if (shown !== 'checking') { shown = 'checking'; tries = 0; box('<div class="mid">' + icon('wait', '') + '<h1>نتأكد من دفعتك</h1><p class="sub">يستغرق ذلك ثواني. لا تدفع مرة أخرى.</p></div>'); }
    if (++tries > 12) { shown = ''; back = ''; history.replaceState(null, '', location.pathname);
      var b = box('<div class="mid">' + icon('wait', '') + '<h1>لم يصلنا تأكيد الدفع بعد</h1><p class="sub">إذا خُصم المبلغ من بطاقتك، فلا تدفع مرة أخرى. سيُفعَّل اشتراكك تلقائيًا عند وصول التأكيد، ويصلك بريد إلكتروني. وإذا تأخر، فتواصل معنا واذكر طلب البطاقة رقم ' + m.card.id + '.</p><button class="btn btn--main">تحقق مرة أخرى</button><a class="btn btn--line" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a><button type="button" class="link" data-new>لم أدفع، ارجع إلى الباقات</button>' + who() + '</div>');
      b.querySelector('.btn--main').onclick = function () { back = 'ok'; checking(m); }; b.querySelector('[data-new]').onclick = function () { pick(m); }; return; }
    WJ.card({do: 'check'}).catch(function (e) { if (e.out) throw e; }).then(mine).then(function (n) { if (n.card.status !== 'open') return draw(n); timer = setTimeout(function () { checking(n); }, 4000); },
      function (e) { if (e.out) return start(); timer = setTimeout(function () { checking(m); }, 4000); });
  }
  function review(c) { box('<div class="mid">' + icon('no', 'bad') + '<h1>دفعتك تحتاج مراجعة</h1><p class="sub">وصلنا مبلغ لا يطابق سعر الباقة، فلم يُفعَّل الاشتراك بعد. لا تدفع مرة أخرى، وتواصل معنا مع ذكر طلب البطاقة رقم ' + c.id + '.</p><a class="btn btn--main" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a>' + who() + '</div>'); }

  function sentForm(o) {
    return '<form><label for="sn">اسم صاحب الحساب الذي حوّلت منه</label><input id="sn" autocomplete="name" required minlength="3" maxlength="60">' +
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
      i.onerror = function () { URL.revokeObjectURL(u); no({message: 'تعذّرت قراءة الصورة. اختر صورة أخرى أو تابع بدونها.'}); };
      i.onload = function () {
        URL.revokeObjectURL(u); var side = 1400, q, d;
        do { var k = Math.min(1, side / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, i.width * k); c.height = Math.max(1, i.height * k);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL('image/jpeg', .72); side *= .7; } while (d.length > 650000);
        ok(d);
      };
      i.src = u;
    });
  }
  function slow(after) { return '<p class="note"><b>تحوّل من محفظة رقمية؟</b> بعض المحافظ مثل يور باي تؤخّر التحويل في إجازة نهاية الأسبوع، ولا يصلنا إلا مع بداية الدوام الرسمي يوم الأحد. ' + after + '</p>'; }
  function pay(m) {
    var o = m.order, k = m.bank, b = box('<h1>حوّل المبلغ</h1><p class="sub">طلب رقم ' + o.id + ' · ' + esc(o.name) + ' · ' + o.days + ' يوم</p>' +
      '<div class="amt"><b>' + Number(o.amount).toFixed(2) + ' <small>ريال</small></b><p>حوّله بالضبط مع الهللات، لأنها تعرّفنا على حوالتك.</p><button type="button" class="cp" data-copy="' + Number(o.amount).toFixed(2) + '">نسخ</button></div>' + slow('يُفعَّل اشتراكك بعد وصول المبلغ.') +
      '<dl class="sum"><div><dt>البنك</dt><dd>' + esc(k.name) + '</dd></div><div><dt>اسم الحساب</dt><dd>' + esc(k.holder) + '</dd></div><div><dt>الآيبان</dt><dd class="iban"><span dir="ltr">' + esc(k.iban) + '</span><button type="button" class="cp" data-copy="' + esc(k.iban) + '">نسخ</button></dd></div></dl>' +
      '<p class="sub" style="margin:16px 0 0">الطلب محجوز لك حتى ' + new Date(o.expires_at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', {weekday: 'long', hour: 'numeric', minute: '2-digit'}) + '. بعد التحويل، تابع هنا:</p>' + sentForm(o) + '<button type="button" class="btn btn--line" data-new>غيّر الباقة أو وسيلة الدفع</button>' + who());
    bindSent(b, o); b.querySelector('[data-new]').onclick = function () { sel.way = 'card'; mine().then(function (n) { shown = ''; pick(n); top_(); }, fail); };   // asked again: a new order's answer does not say whether the card is on
  }
  function spam(lead) { return '<p class="note"><b>' + lead + '</b> إذا لم تجده في الوارد، فتحقق من مجلد الرسائل غير المرغوب فيها (Spam) واضغط «ليس بريدًا غير مرغوب فيه» لتصلك رسائلنا القادمة.</p>'; }
  function wait(o) { box('<div class="mid">' + icon('wait', '') + '<h1>طلبك قيد المراجعة</h1><p class="sub">نتحقق من وصول <b>' + Number(o.amount).toFixed(2) + ' ريال</b> باسم <b>' + esc(o.sender) + '</b>، ثم يُفعَّل اشتراكك ويصلك بريد إلكتروني. التحقق يدوي وقد يستغرق وقتًا، ويمكنك إغلاق الصفحة.</p>' + slow('لا تحوّل مرة أخرى، فطلبك محفوظ.') + spam('سيصلك بريد إلكتروني من WJ Tik عند التفعيل.') + '<p class="sub">رقم الطلب: ' + o.id + '</p><a class="btn btn--line" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a>' + who() + '</div>'); }
  function done(m) { var b = box('<div class="mid">' + icon('ok', 'good') + '<h1>تم تفعيل اشتراكك</h1><p class="sub">' + (m.sub && m.sub.forever ? 'اشتراكك دائم.' : 'اشتراكك سارٍ حتى ' + WJ.day(m.sub.expires_at) + '.') + (m.renew && m.renew.on ? ' والتجديد التلقائي مفعّل، ويمكنك إيقافه من «اشتراكي».' : '') + ' افتح WJ Tik بالبريد نفسه، وإذا كان مفتوحًا فاضغط «تحديث».</p>' + spam('أرسلنا إليك بريدًا إلكترونيًا للتأكيد.') + '<a class="btn btn--main" href="/#download">تحميل البرنامج</a><button type="button" class="link" data-new>' + (m.renew && m.renew.on ? 'اشتراكي' : 'جدّد مدة أخرى') + '</button>' + who() + '</div>'); b.querySelector('[data-new]').onclick = function () { m.renew && m.renew.on ? account(m) : pick(m); }; }
  function refused(o) { var b = box('<div class="mid">' + icon('no', 'bad') + '<h1>تعذّر تأكيد تحويلك</h1><p class="sub">' + (o.reason ? 'السبب: ' + esc(o.reason) + '. ' : '') + 'إذا كنت قد حوّلت فعلًا، فلا تحوّل مرة أخرى، وتواصل معنا مع ذكر رقم الطلب ' + o.id + '.</p><a class="btn btn--main" href="' + DC + '" target="_blank" rel="noopener">تواصل على الديسكورد</a><button type="button" class="link" data-new>أنشئ طلبًا جديدًا</button>' + who() + '</div>'); again(b); }
  function late(o) { var b = box('<h1>انتهت مهلة الطلب</h1><p class="sub">طلب رقم ' + o.id + ' بمبلغ ' + Number(o.amount).toFixed(2) + ' ريال. إذا كنت قد حوّلت، فلا تحوّل مرة أخرى، وأكّد لنا هنا:</p>' + sentForm(o) + '<button type="button" class="link" data-new>لم أحوّل، أنشئ طلبًا جديدًا</button>' + who()); bindSent(b, o); again(b); }
  function again(b) { b.querySelector('[data-new]').onclick = function () { mine().then(pick, fail); }; }
  addEventListener('pageshow', function (e) { if (e.persisted) { shown = ''; start(); } });   // «back» from the payment page
  // the window on the home page
  WJ.open = function (plan) { me = plan === 'me'; want = plan; sel.plan = ''; shown = ''; start(); }; WJ.stop = function () { clearTimeout(timer); };
  start();
})();
