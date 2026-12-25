// Discord contact: the profile link alone lands on an empty "@me" page for people who aren't friends yet,
// so every Discord link opens a small window with the username to copy and add as a friend.
(function () {
  var USER = 'wj_60', URL = 'https://discord.com/users/1478837137158836378';
  var box = document.createElement('div');
  box.className = 'dcm'; box.hidden = true;
  box.innerHTML = '<div class="dcm-card" role="dialog" aria-modal="true" aria-labelledby="dcmT">' +
    '<button class="dcm-x" type="button" aria-label="إغلاق">×</button>' +
    '<h3 id="dcmT">تواصل معنا على الديسكورد</h3>' +
    '<p>أضف هذا الحساب صديقًا، وأرسل إلينا رسالة خاصة:</p>' +
    '<div class="dcm-user"><b dir="ltr">' + USER + '</b><button type="button" class="btn btn--main dcm-copy">انسخ الاسم</button></div>' +
    '<ol><li>افتح الديسكورد ← «إضافة صديق»</li><li>الصق الاسم وأرسل الطلب</li><li>نرد عليك في أسرع وقت</li></ol>' +
    '<a class="btn btn--line dcm-open" href="' + URL + '" target="_blank" rel="noopener">افتح حسابي في الديسكورد</a></div>';
  document.body.appendChild(box);
  var copyBtn = box.querySelector('.dcm-copy');
  function close() { box.hidden = true; }
  box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.dcm-x')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  copyBtn.addEventListener('click', function () {
    var done = function () { copyBtn.textContent = 'تم النسخ ✔'; setTimeout(function () { copyBtn.textContent = 'انسخ الاسم'; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(USER).then(done, done); else done();
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="discord.com/users"]');
    if (!a || a.classList.contains('dcm-open')) return;
    e.preventDefault(); box.hidden = false; copyBtn.focus();
  });
})();
