const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement,body=document.body;
/* مشاهد الرئيسية: [الوضع، الكلمة الكبيرة، العنوان، السطر] */
const tour=[['home','WJ Tik','جميع ما يحتاج إليه الاستريمر من أدوات في تطبيق واحد','سبعة برامج لبث تيك توك باشتراك واحد.'],
['alerts','التنبيهات','التنبيهات','تظهر المتابعة والدعم والهدايا فوق بثّك لحظة وصولها.'],
['words','لحظات البث','لحظات البث','سماء لداعميك، وبطاقة لكل مشاهد، وختام مثل الأفلام.'],
['upscale','رفع الجودة','رفع الجودة','ارفع مقاطعك إلى 4K بستين إطارًا في الثانية.'],
['remover','بلا خلفية','مفرّغ الأليرتات','يزيل خلفية الأليرت ويبقيه شفافًا وجاهزًا للبث.'],
['maker','تصميمك','صانع الأليرتات','حوّل أي فيديو إلى أليرت، ويأخذ الرقم ألوانه من المقطع.'],
['mirror','انعكاس','انعكاس الجوال','اعرض شاشة جوالك داخل بثّك من الكمبيوتر.'],
['phone','من جوالك','لوحة التحكم بالجوال','تابع الشات وشغّل إجراءاتك بلمسة، بلا تحميل تطبيق.']];
const ids=['alerts','maker','upscale','remover','mirror','phone'],names=Object.fromEntries($$('#rail a:not(.brand)').map(e=>[e.hash.slice(1),e.textContent.trim()]));
/* روابط الموقع السابق تبقى تعمل */
const old={pricing:'price',faq:'help',keep:'help/warn',deck:'phone',features:'more',all:'more',boards:'more/tops',donors:'more/panel',bar:'more/bar',adhkar:'more/prayer',sounds:'more/snd',links:'more/links',brand:'more/brand',cam:'only/cam',goal:'only/goal',auto:'only/auto',soon:'only'};
const route=()=>{const h=location.hash.slice(1),[id,sub]=(old[h]||h).split('/');return[names[id]?id:'home',sub]};
const esc=s=>s.split(' ').map((w,i)=>`<w style="--i:${i}"><i>${w}</i></w>`).join(' ');

/* الكلمة الكبيرة خلف الجهاز */
const word=$('#word');function say(t){const old=word.lastElementChild;if(old?.dataset.t===t)return;if(old){old.className='out';setTimeout(()=>old.remove(),700)}
  if(!t)return;const s=document.createElement('span');s.dataset.t=t;s.dir=/[a-z]/i.test(t)?'ltr':'rtl';s.innerHTML=`<i>${t}</i>`;word.append(s);fitWord()}
function fitWord(){const b=$('#p-home .spot').getBoundingClientRect();if(!b.width)return;word.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
  $$('span',word).forEach(s=>{s.style.fontSize='100px';const w=s.firstChild.offsetWidth;s.style.fontSize=Math.min(b.height*(innerWidth<innerHeight?.3:.43),b.width*.94/w*100)+'px'})}

/* العرض يتقدّم وحده */
$('.say').textContent='';let n=0,t0=0,stopped=false,held=0;const LEN=[6500,5200],box=$('.say'),pips=$('.pips');
pips.innerHTML=tour.map((s,i)=>`<button aria-label="${i?s[2]:'البداية'}"><i></i></button>`).join('');
$$('button',pips).forEach((b,i)=>b.onclick=()=>show(i));
function show(i){n=(i+tour.length)%tour.length;t0=performance.now();held=0;const s=tour[n],tag=n?'h2':'h1';const old=$('.on',box);if(old){old.className='out';setTimeout(()=>old.remove(),350)}
  const d=document.createElement('div');d.className='on';d.innerHTML=`<${tag}>${esc(s[2])}</${tag}><p>${esc(s[3])}</p>`;box.append(d);say(s[1]);
  $$('button',pips).forEach((b,j)=>{b.setAttribute('aria-current',j===n);b.style.setProperty('--k',j<n?1:0)});window.Stage?.pose(s[0])}
function tick(now){requestAnimationFrame(tick);if($('#p-home').hidden||!body.classList.contains('ready'))return;if(stopped||document.hidden||calm){t0=now-held;return}
  held=now-t0;const k=held/LEN[n?1:0];pips.children[n].style.setProperty('--k',Math.min(1,k));if(k>=1)show(n+1)}
$('#stop').onclick=e=>{stopped=!stopped;$('use',e.currentTarget).setAttribute('href',stopped?'#i-play':'#i-pause');e.currentTarget.setAttribute('aria-label',stopped?'شغّل العرض':'أوقف العرض')};
$('#p-home .spot').onclick=()=>show(n+1);

/* الصفحات */
const links=$$('#rail a:not(.brand)'),pill=$('#pill');links.forEach(a=>a.setAttribute('aria-label',a.textContent.trim()));
function mark(){let a=$('#rail [aria-current]');if(!a)return;if(!a.offsetParent)a=mb;mb.classList.toggle('on',a===mb);pill.style.cssText=`width:${a.offsetWidth}px;height:${a.offsetHeight}px;transform:translate(${a.offsetLeft}px,${a.offsetTop}px)`}
/* الصفحة السابقة تخرج مع حركة الشاشة بدل أن تختفي فجأة */
function leave(){const p=$$('.page').find(p=>!p.hidden);if(!p||calm||!body.classList.contains('ready'))return;const r=p.getBoundingClientRect(),c=p.cloneNode(true);c.removeAttribute('id');c.className+=' bye '+p.id;c.setAttribute('aria-hidden','true');c.inert=true;c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;$$('.spot',c).forEach(e=>e.remove());body.append(c);setTimeout(()=>c.remove(),520)}
/* مجموعات وعناصر: المفتوح واحد، والشاشة تعرضه */
const opened=p=>$('.items:not([hidden]) [aria-expanded=true]',p)?.dataset.m;
function open(b,quiet){const box=b.closest('.items');$$('[aria-expanded]',box).forEach(x=>x.setAttribute('aria-expanded',x===b));if(!quiet)window.Stage?.put(b.dataset.m)}
function tab(b,quiet){$$('[role=tab]',b.parentNode).forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});$('#main').scrollTop=0;const m=opened(b.closest('.page'));if(m&&!quiet)window.Stage?.put(m)}
$$('.items [data-m]').forEach(b=>b.onclick=()=>open(b));
$$('[role=tablist]').forEach(l=>{const T=$$('[role=tab]',l);T.forEach((b,i)=>{b.tabIndex=i?-1:0;b.onclick=()=>tab(b)});l.onkeydown=e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(!d)return;const b=T[(T.indexOf(document.activeElement)+d+T.length)%T.length];b.focus();tab(b)}});
$$('.picks button').forEach(b=>b.onclick=()=>{$$('.picks button').forEach(x=>x.setAttribute('aria-pressed',x===b));window.Stage?.put(b.dataset.v)});
function go(){menu(false);leave();const[id,sub]=route(),tool=ids.includes(id),page=$(tool?'#p-tool':'#p-'+id);
  links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(tool)$$('#p-tool .side').forEach(e=>e.hidden=e.id!=='t-'+id);
  if(sub){const t=$('#tb-'+sub),b=$$('[data-m]',page).find(x=>x.dataset.m.replace('.webp','')===sub);if(t)tab(t,1);if(b){const g=b.closest('[role=tabpanel]');if(g)tab($('#'+g.getAttribute('aria-labelledby')),1);open(b,1)}}
  $$('.page').forEach(p=>p.hidden=p!==page);page.classList.remove('in');page.offsetHeight;page.classList.add('in');$('#main').scrollTop=0;
  body.dataset.p=id;mark();document.title=id==='home'?title0:names[id]+' - WJ Tik';
  if(id==='home')show(0);else{say('');window.Stage?.pose(id,0,id==='maker'?$('.picks [aria-pressed=true]').dataset.v:opened(page))}if(id==='price')count()}
const title0=document.title;
$$('.side').forEach(s=>[...s.children].forEach((e,i)=>e.style.setProperty('--i',i)));
/* قائمة الجوال: أربعة أقسام ظاهرة، وزر يفتح البقية */
const mb=$('#menu');function menu(on){body.classList.toggle('menu',on);mb.setAttribute('aria-expanded',on);mark()}
mb.onclick=()=>menu(!body.classList.contains('menu'));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});addEventListener('pointerdown',e=>{if(body.classList.contains('menu')&&!e.target.closest('#rail'))menu(false)});links.forEach(a=>a.addEventListener('click',()=>menu(false)));
/* عدد التحميلات من الخادم، ويبقى السطر مخفيًا إن تعذّر */
let asked;function count(){if(asked)return;asked=1;const k='sb_publishable_5w76RxIq0zpZXOa1Xnv2Bw_D1HtZFVO';fetch('https://mptrwihdhmfzcnratunp.supabase.co/rest/v1/rpc/wj_stats',{method:'POST',signal:AbortSignal.timeout?.(8000),headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json'},body:'{}'}).then(r=>r.ok?r.json():0).then(s=>{if(s?.downloads>10){$('#cnt').textContent=`حُمّل البرنامج ${(+s.downloads).toLocaleString('en-US')} مرة.`;$('#cnt').hidden=false}}).catch(()=>{})}
addEventListener('hashchange',go);addEventListener('resize',()=>{mark();fitWord()});
$$('.plans button').forEach(b=>b.onclick=()=>{$$('.plans button').forEach(x=>x.setAttribute('aria-checked',x===b));$('#buy').href='https://wjtik.com/subscribe?plan='+b.dataset.p});

/* الدخول: شرائح ضوء تجتمع فتصير شاشة تحمل شعارك، ثم تلتف فيظهر البرنامج */
const wait=ms=>new Promise(r=>setTimeout(r,ms)),stage=new Promise(r=>addEventListener('stage',r,{once:true}));
Promise.all([Promise.race([stage,wait(8000)]),Promise.race([document.fonts.ready,wait(3000)])]).then(async()=>{
  const home=route()[0]==='home';if(!home){go();body.className='ready';return}
  $$('.page').forEach(p=>p.hidden=p.id!=='p-home');links[0].setAttribute('aria-current','page');mark();body.dataset.p='home';
  if(window.Stage&&!calm){Stage.fast();await wait(150);body.className='lit';Stage.pose('home',1);await wait(1900)}
  body.className='ready';if(route()[0]==='home')show(0);else go()});
requestAnimationFrame(tick);
window.WJ={show,toggle:()=>$('#stop').click(),get n(){return n},get stopped(){return stopped}};
