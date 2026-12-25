/* WJ Tik — Copyright (c) 2026 WJ. All rights reserved.
   رابط البايو: draws one streamer's bio page from its saved data. The same file runs in the WJ Tik panel (preview)
   and on the website (the public page). Everything shown is escaped; links must be http(s).
   Platform marks: Simple Icons (CC0), trademarks of their owners. */
(function () {
  const ICONS = {"discord": ["0 0 24 24", "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"], "instagram": ["0 0 24 24", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"], "kick": ["0.853 -0.48 22.294 24.96", "M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z"], "paypal": ["1.34 -0.48 21.318 24.96", "M15.607 4.653H8.941L6.645 19.251H1.82L4.862 0h7.995c3.754 0 6.375 2.294 6.473 5.513-.648-.478-2.105-.86-3.722-.86m6.57 5.546c0 3.41-3.01 6.853-6.958 6.853h-2.493L11.595 24H6.74l1.845-11.538h3.592c4.208 0 7.346-3.634 7.153-6.949a5.24 5.24 0 0 1 2.848 4.686M9.653 5.546h6.408c.907 0 1.942.222 2.363.541-.195 2.741-2.655 5.483-6.441 5.483H8.714Z"], "snapchat": ["-0.495 0.311 24.989 23.377", "M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z"], "telegram": ["0 0 24 24", "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"], "tiktok": ["1.084 -0.481 21.823 25.033", "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"], "twitch": ["1.234 -0.48 21.532 24.96", "M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"], "whatsapp": ["0 0 24 24", "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"], "x": ["0 0 24 24", "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"], "youtube": ["-0.48 3.065 24.96 17.87", "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"]};
  ICONS.link = ['0 0 24 24', 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71', 1];
  ICONS.donation = ['0 0 24 24', 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z', 1];
  ICONS.eye = ['0 0 24 24', 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 1];
  ICONS.play = ['0 0 24 24', 'M7 4v16l13-8z'];
  ICONS.pause = ['0 0 24 24', 'M7 4h4v16H7zM13 4h4v16h-4z'];
  ICONS.arrow = ['0 0 24 24', 'M15 18l-6-6 6-6', 1];

  const TYPES = {tiktok: 'تيك توك', youtube: 'يوتيوب', instagram: 'انستقرام', x: 'إكس', snapchat: 'سناب شات', discord: 'ديسكورد',
    telegram: 'تيليقرام', whatsapp: 'واتساب', twitch: 'تويتش', kick: 'كيك', donation: 'ادعمني', paypal: 'باي بال', link: 'رابط'};
  const BRAND = {tiktok: '#ffffff', youtube: '#FF0033', instagram: '#E4405F', x: '#ffffff', snapchat: '#FFFC00', discord: '#5865F2',
    telegram: '#26A5E4', whatsapp: '#25D366', twitch: '#9146FF', kick: '#53FC18', paypal: '#00457C', donation: '#FF5C7A', link: ''};
  const STYLES = {
    ember: ['جمرة', '#FF7A1A', '#FFC15E'], frost: ['جليد', '#7DE3FF', '#D6F6FF'], neon: ['نيون', '#00F0FF', '#FF2E88'],
    royal: ['ملكي', '#E8C26A', '#F7E3B0'], blossom: ['زهري', '#FF7EB6', '#FFD1E6'], galaxy: ['مجرة', '#6EA8FF', '#B8E1FF'],
    desert: ['رملي', '#B86A2E', '#E9B872'], glass: ['زجاجي', '#FFFFFF', '#7DE3FF'], minimal: ['أبيض', '#111111', '#FF7A1A'],
    gamer: ['قيمر', '#39FF88', '#00D1FF']};

  // every style has its own layout, not only its own colours
  const LAYOUT = {ember: 'center', frost: 'side', neon: 'grid', royal: 'frame', blossom: 'pills', galaxy: 'orbit', desert: 'edit', glass: 'hero', minimal: 'brutal', gamer: 'hud'};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const safeUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  const safeImg = u => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u || '') || /^https:\/\/[^"'<>\s]+$/.test(u || '') ? u : '';
  const safeColor = (c, d) => /^#[0-9a-fA-F]{6}$/.test(c || '') ? c : d;
  const icon = (k, cls = '') => { const i = ICONS[k] || ICONS.link; return `<svg class="${cls}" viewBox="${i[0]}" aria-hidden="true" ${i[2] ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'}><path d="${i[1]}"/></svg>`; };
  const num = n => Number(n || 0).toLocaleString('ar-SA-u-nu-latn');

  const CSS = `
.wjb{--c1:#FF7A1A;--c2:#FFC15E;--tx:#fff;--mu:rgba(255,255,255,.7);--card:rgba(255,255,255,.07);--line:rgba(255,255,255,.12);
  position:relative;min-height:100%;font-family:"Plex","Readex",system-ui,sans-serif;color:var(--tx);overflow:hidden;isolation:isolate;direction:rtl}
.wjb *{box-sizing:border-box}
.wjb .bg{position:absolute;inset:0;z-index:-2;overflow:hidden}
.wjb .bg .cvi{position:absolute;inset:0;background-size:cover;background-position:center}
.wjb .fx{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.wjb main{position:relative;width:100%;max-width:520px;margin:0 auto;padding:0 18px 34px;display:flex;flex-direction:column;align-items:center}
.wjb .cover{width:calc(100% + 36px);margin:0 -18px;height:170px;background-size:cover;background-position:center;-webkit-mask:linear-gradient(#000 55%,transparent);mask:linear-gradient(#000 55%,transparent)}
.wjb .cover.none{height:64px}
.wjb .av{position:relative;width:118px;height:118px;border-radius:50%;margin-top:-62px;padding:4px;background:linear-gradient(135deg,var(--c1),var(--c2))}
.wjb .cover.none+.av{margin-top:0}
.wjb .av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:#111;border:3px solid var(--ring,#0b0d14)}
.wjb .av .ph{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;font:700 44px "Readex";background:var(--ring,#0b0d14);color:var(--c1)}
.wjb h1{margin:14px 0 2px;font:700 26px/1.3 "Readex";text-align:center;word-break:break-word}
.wjb .tag{color:var(--c1);font:600 14.5px "Readex";text-align:center;min-height:0}
.wjb .bio{margin:10px 0 0;color:var(--mu);font-size:15px;line-height:1.8;text-align:center;white-space:pre-line;max-width:440px}
.wjb .mus{margin-top:16px;display:flex;align-items:center;gap:10px;padding:6px 6px 6px 14px;border-radius:99px;background:var(--card);border:1px solid var(--line);max-width:100%;cursor:pointer}
.wjb .mus button{all:unset;flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--c1);color:#000;cursor:pointer}
.wjb .mus button svg{width:15px;height:15px}
.wjb .mus span{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wjb .mus .bars{display:flex;gap:2px;align-items:flex-end;height:14px}.wjb .mus .bars i{width:3px;height:100%;background:var(--c1);border-radius:2px;transform-origin:bottom;transform:scaleY(.3)}
.wjb .mus.on .bars i{animation:wjbEq .9s ease-in-out infinite}.wjb .mus.on .bars i:nth-child(2){animation-delay:-.3s}.wjb .mus.on .bars i:nth-child(3){animation-delay:-.6s}
@keyframes wjbEq{50%{transform:scaleY(1)}}
.wjb .links{width:100%;display:flex;flex-direction:column;gap:11px;margin-top:22px}
.wjb a.lk{position:relative;display:flex;align-items:center;gap:13px;min-height:58px;padding:10px 16px;border-radius:16px;text-decoration:none;color:var(--tx);
  background:var(--card);border:1px solid var(--line);transition:transform .2s,background .2s,border-color .2s,box-shadow .2s}
.wjb a.lk:hover{transform:translateY(-2px);border-color:var(--c1)}
.wjb a.lk:active{transform:scale(.98)}
.wjb a.lk .ic{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.08);color:var(--bc,var(--c1))}
.wjb a.lk .ic svg{width:20px;height:20px}
.wjb a.lk b{flex:1;font:600 15.5px "Readex";text-align:center;padding-inline-end:38px}
.wjb a.lk .go{position:absolute;left:16px;width:16px;height:16px;opacity:.5}
.wjb a.sup{background:linear-gradient(135deg,var(--c1),var(--c2));color:#111;border:0;box-shadow:0 10px 26px -10px var(--c1)}
.wjb a.sup .ic{background:rgba(0,0,0,.14);color:#111}
.wjb .cnt{margin-top:22px;display:flex;align-items:center;gap:7px;color:var(--mu);font:500 13px "Readex"}.wjb .cnt svg{width:16px;height:16px}
.wjb .made{margin-top:26px;color:var(--mu);font:500 12px "Readex";text-decoration:none;opacity:.75}.wjb .made b{color:var(--c1)}
.wjb .words span{position:absolute;white-space:nowrap;font:700 var(--fs,22px) "Readex";color:var(--c1);opacity:0;animation:wjbWord var(--d,14s) linear var(--dl,0s) infinite}
@keyframes wjbWord{0%{opacity:0;transform:translateY(40px)}12%{opacity:var(--o,.22)}85%{opacity:var(--o,.22)}100%{opacity:0;transform:translateY(-160px)}}
.wjb .enter{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;cursor:pointer;
  background:rgba(5,7,12,.78);transition:opacity .6s,visibility .6s}
.wjb .enter.gone{opacity:0;visibility:hidden}
.wjb .enter .av{margin:0}
.wjb .enter p{margin:0;font:600 17px "Readex";animation:wjbPulse 1.8s ease-in-out infinite}
@keyframes wjbPulse{50%{opacity:.45}}
.wjb .pt{position:absolute;border-radius:50%}
@media (prefers-reduced-motion:reduce){.wjb *,.wjb *::before,.wjb *::after{animation:none!important;transition:none!important}}

/* ===== layouts ===== */
.wjb .pf{width:100%;display:flex;flex-direction:column;align-items:center}
.wjb .who{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}
.wjb .xp,.wjb .orb,.wjb a.lk .n{display:none}
/* side: a profile card, picture beside the name */
.wjb.L-side .pf{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;align-items:center;margin-top:26px;padding:16px;border-radius:26px;background:var(--card);border:1px solid var(--line)}
.wjb.L-side .cover{grid-column:1/-1;width:100%;margin:0 0 8px;height:110px;border-radius:18px;-webkit-mask:none;mask:none}.wjb.L-side .cover.none{display:none}
.wjb.L-side .av{margin:0;width:92px;height:92px}.wjb.L-side .who{align-items:flex-start;text-align:right}.wjb.L-side h1{margin:0;font-size:23px}
.wjb.L-side .bio{text-align:right;margin-top:6px;font-size:14px}.wjb.L-side .mus{align-self:stretch;justify-content:space-between}
.wjb.L-side a.lk b{text-align:right;padding:0}
/* grid: big square tiles, two per row */
.wjb.L-grid .links,.wjb.L-hud .links{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.wjb.L-grid a.lk,.wjb.L-hud a.lk{flex-direction:column;justify-content:center;gap:10px;min-height:112px;padding:16px 10px}
.wjb.L-grid a.lk b,.wjb.L-hud a.lk b{padding:0;flex:none;font-size:14.5px}
.wjb.L-grid a.lk .go,.wjb.L-hud a.lk .go{display:none}
.wjb.L-grid a.lk .ic,.wjb.L-hud a.lk .ic{width:50px;height:50px;border-radius:15px}.wjb.L-grid a.lk .ic svg,.wjb.L-hud a.lk .ic svg{width:26px;height:26px}
.wjb.L-grid a.sup,.wjb.L-hud a.sup{grid-column:1/-1;flex-direction:row;min-height:60px}
.wjb.L-grid .links:has(.sup) a.lk:nth-child(even):last-child,.wjb.L-grid .links:not(:has(.sup)) a.lk:nth-child(odd):last-child,.wjb.L-hud .links:has(.sup) a.lk:nth-child(even):last-child,.wjb.L-hud .links:not(:has(.sup)) a.lk:nth-child(odd):last-child{grid-column:1/-1;flex-direction:row;min-height:64px}
/* hud: a game profile panel with a level bar */
.wjb.L-hud .pf{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;align-items:center;margin-top:26px;padding:18px;background:var(--card);border:1px solid var(--line);clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px)}
.wjb.L-hud .cover{display:none}.wjb.L-hud .av{margin:0;width:96px;height:96px}.wjb.L-hud .who{align-items:flex-start;text-align:right}.wjb.L-hud h1{margin:0;font-size:23px}
.wjb.L-hud .xp{display:block;width:100%;height:6px;margin-top:8px;background:rgba(255,255,255,.08);overflow:hidden}.wjb.L-hud .xp i{display:block;height:100%;width:72%;background:linear-gradient(90deg,var(--c2),var(--c1));box-shadow:0 0 10px var(--c1);animation:wjbXp 2.4s cubic-bezier(.2,.8,.2,1) .4s both}
@keyframes wjbXp{from{width:0}}
.wjb.L-hud .bio{text-align:right;font-size:13.5px;margin-top:8px}
/* frame: a framed card, links as rows with thin lines */
.wjb.L-frame main{margin:30px auto;width:calc(100% - 28px);max-width:480px;padding:30px 20px 26px;border:1px solid var(--line);background:rgba(8,11,22,.55);box-shadow:inset 0 0 0 6px rgba(232,194,106,.05),inset 0 0 0 7px var(--line)}
.wjb.L-frame main::before,.wjb.L-frame main::after{content:"";position:absolute;left:50%;width:12px;height:12px;background:var(--c1);transform:translateX(-50%) rotate(45deg);box-shadow:0 0 12px var(--c1)}
.wjb.L-frame main::before{top:-6px}.wjb.L-frame main::after{bottom:-6px}
.wjb.L-frame .who::after{content:"";width:150px;height:1px;margin-top:16px;background:linear-gradient(90deg,transparent,var(--c1),transparent)}
.wjb.L-frame .cover{width:100%;margin:0 0 0;border-radius:2px}.wjb.L-frame .cover.none{height:0}
.wjb.L-frame .links{gap:0}.wjb.L-frame a.lk:not(.sup){background:none;border:0;border-bottom:1px solid rgba(232,194,106,.18);border-radius:0;min-height:56px}
.wjb.L-frame a.lk:not(.sup)::after{display:none}.wjb.L-frame a.lk:not(.sup) b{text-align:right;padding:0}.wjb.L-frame a.lk:not(.sup) .ic{background:none;border:1px solid var(--line);border-radius:50%}
.wjb.L-frame a.sup{margin-bottom:12px;border-radius:4px}
/* pills: soft round chips that wrap */
.wjb.L-pills .links{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:10px}
.wjb.L-pills a.lk{min-height:50px;padding:6px 18px 6px 7px;gap:9px}.wjb.L-pills a.lk b{flex:none;padding:0;font-size:14.5px}.wjb.L-pills a.lk .go{display:none}
.wjb.L-pills a.lk .ic{width:36px;height:36px;border-radius:50%}.wjb.L-pills a.sup{width:100%;justify-content:center;min-height:56px}
.wjb.L-pills .av{width:132px;height:132px;border-radius:44% 56% 52% 48%/50% 46% 54% 50%}.wjb.L-pills .av img,.wjb.L-pills .av .ph{border-radius:inherit}
/* orbit: a big picture with a turning orbit, round icon buttons */
.wjb.L-orbit .av{width:150px;height:150px;margin-top:-50px}.wjb.L-orbit .cover.none+.av{margin-top:40px}
.wjb.L-orbit .orb{display:block;position:absolute;inset:-22px;border-radius:50%;border:1px dashed color-mix(in srgb,var(--c2) 45%,transparent);animation:wjbSpin 14s linear infinite}
.wjb.L-orbit .orb b{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--c2);box-shadow:0 0 12px 3px var(--c2);top:-5px;left:calc(50% - 5px)}
.wjb.L-orbit .orb b+b{top:auto;bottom:-4px;width:7px;height:7px;background:var(--c1);box-shadow:0 0 10px 2px var(--c1)}
.wjb.L-orbit .links{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 8px}
.wjb.L-orbit a.lk:not(.sup){flex-direction:column;background:none;border:0;min-height:0;padding:0;gap:7px}
.wjb.L-orbit a.lk:not(.sup) .ic{width:62px;height:62px;border-radius:50%;background:var(--card);border:1px solid var(--line);box-shadow:0 0 20px -6px var(--c1)}.wjb.L-orbit a.lk:not(.sup) .ic svg{width:26px;height:26px}
.wjb.L-orbit a.lk:not(.sup) b{padding:0;font-size:12px;font-weight:500;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.wjb.L-orbit a.lk:not(.sup) .go{display:none}.wjb.L-orbit a.sup{grid-column:1/-1;margin-bottom:6px}
/* edit: magazine page, big name to the side, numbered rows */
.wjb.L-edit main{align-items:stretch}.wjb.L-edit .pf{align-items:flex-start;margin-top:30px}
.wjb.L-edit .cover{width:100%;margin:0 0 18px;height:150px;border-radius:4px;-webkit-mask:none;mask:none}.wjb.L-edit .cover.none{display:none}
.wjb.L-edit .av{margin:0;width:84px;height:84px;border-radius:22px}.wjb.L-edit .av img,.wjb.L-edit .av .ph{border-radius:18px}
.wjb.L-edit .who{align-items:flex-start;text-align:right}.wjb.L-edit h1{font-size:40px;line-height:1.15;margin-top:16px}
.wjb.L-edit .tag{letter-spacing:.5px;font-size:13px;text-transform:uppercase}.wjb.L-edit .bio{text-align:right;max-width:none}
.wjb.L-edit .mus{align-self:flex-start}
.wjb.L-edit .links{gap:0}.wjb.L-edit a.lk:not(.sup){background:none;border:0;border-top:1px solid var(--line);border-radius:0;min-height:62px;padding:12px 2px}
.wjb.L-edit a.lk:not(.sup):last-child{border-bottom:1px solid var(--line)}
.wjb.L-edit a.lk .n{display:block;font:600 13px "Readex";font-style:normal;color:var(--c1);width:26px}
.wjb.L-edit a.lk:not(.sup) b{text-align:right;padding:0;font-size:17px}.wjb.L-edit a.lk:not(.sup) .ic{background:none;width:30px}
.wjb.L-edit a.sup{margin-bottom:14px;border-radius:6px}
/* hero: a big picture on top, links in a frosted sheet */
.wjb.L-hero main{padding-top:0}
.wjb.L-hero .cover{height:300px;-webkit-mask:linear-gradient(#000 60%,transparent);mask:linear-gradient(#000 60%,transparent)}
.wjb.L-hero .cover.none{height:150px}
.wjb.L-hero .av{width:96px;height:96px;margin-top:-80px;align-self:flex-start}
.wjb.L-hero .pf{align-items:flex-start}.wjb.L-hero .who{align-items:flex-start;text-align:right}.wjb.L-hero h1{font-size:30px;margin-top:10px}.wjb.L-hero .bio{text-align:right}
.wjb.L-hero .mus{align-self:flex-start}
.wjb.L-hero .links{padding:14px;border-radius:30px;background:rgba(255,255,255,.07);border:1px solid var(--line);backdrop-filter:blur(14px)}
/* brutal: black borders and hard shadows, numbered */
.wjb.L-brutal main{align-items:stretch}.wjb.L-brutal .pf{align-items:flex-start;margin-top:30px}
.wjb.L-brutal .cover{width:100%;margin:0 0 18px;height:140px;border:2px solid #111;-webkit-mask:none;mask:none}.wjb.L-brutal .cover.none{display:none}
.wjb.L-brutal .av{margin:0;width:96px;height:96px;border-radius:0;box-shadow:6px 6px 0 var(--c2)}.wjb.L-brutal .av::before{border-radius:0;background:#111;animation:none}.wjb.L-brutal .av::after{display:none}
.wjb.L-brutal .av img,.wjb.L-brutal .av .ph{border-radius:0}
.wjb.L-brutal .who{align-items:flex-start;text-align:right}.wjb.L-brutal h1{font-size:42px;font-weight:800;line-height:1.1;margin-top:18px}
.wjb.L-brutal .tag{background:var(--c2);color:#fff;padding:2px 10px;margin-top:6px}.wjb.L-brutal .bio{text-align:right}
.wjb.L-brutal .mus{align-self:flex-start}
.wjb.L-brutal a.lk{background:#fff;color:#111;border:2px solid #111;border-radius:0;box-shadow:5px 5px 0 #111;transition:transform .15s,box-shadow .15s}
.wjb.L-brutal a.lk:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--c2);border-color:#111}
.wjb.L-brutal a.lk .n{display:block;font:700 14px "Readex";font-style:normal;color:var(--c2);width:24px}
.wjb.L-brutal a.lk b{text-align:right;padding:0}.wjb.L-brutal a.lk .ic{background:#f1f1ee;border-radius:0}
.wjb.L-brutal a.sup{background:var(--c2);color:#fff}.wjb.L-brutal a.sup .ic{background:rgba(255,255,255,.18);color:#fff}
.wjb.L-brutal .t-tiktok,.wjb.L-brutal .t-x{--bc:#111!important}

/* the moving sky (like the website): rings turning, a drifting glow, twinkling stars, shooting stars */
.wjb .sky{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.wjb .sky .aur{position:absolute;width:120vw;height:70vh;left:-10vw;top:-12vh;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c1) 22%,transparent),transparent 72%);animation:wjbDrift 14s ease-in-out infinite alternate}
.wjb .sky .aur.b{top:auto;bottom:-20vh;left:-30vw;background:radial-gradient(closest-side,color-mix(in srgb,var(--c2) 16%,transparent),transparent 72%);animation-duration:18s;animation-direction:alternate-reverse}
@keyframes wjbDrift{to{transform:translate(14vw,8vh) scale(1.18)}}
.wjb .sky svg.rg{position:absolute;width:150vmax;height:150vmax;opacity:.55}
.wjb .sky svg.rg.a{right:-95vmax;top:-95vmax;animation:wjbSpin 90s linear infinite}
.wjb .sky svg.rg.b{left:-100vmax;bottom:-100vmax;animation:wjbSpin 120s linear infinite reverse}
@keyframes wjbSpin{to{transform:rotate(360deg)}}
.wjb .sky .st{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#fff;box-shadow:0 0 6px rgba(255,255,255,.8);animation:wjbStar var(--d) ease-in-out var(--dl) infinite}
.wjb .sky .st.x{width:calc(var(--s)*4);height:calc(var(--s)*4);background:none;box-shadow:none;border-radius:0}
.wjb .sky .st.x::before,.wjb .sky .st.x::after{content:"";position:absolute;left:50%;top:0;width:1px;height:100%;background:linear-gradient(transparent,#fff,transparent);transform:translateX(-50%)}
.wjb .sky .st.x::after{transform:translateX(-50%) rotate(90deg)}
@keyframes wjbStar{0%,100%{opacity:.9;transform:scale(1)}50%{opacity:.15;transform:scale(.55)}}
.wjb .sky .met{position:absolute;width:var(--l);height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--c2) 60%,#fff) 75%,#fff);opacity:0;transform-origin:100% 50%;
  animation:wjbMet var(--d) linear var(--dl) infinite;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--c2) 70%,#fff))}
.wjb .sky .met::after{content:"";position:absolute;right:-2px;top:-2px;width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px color-mix(in srgb,var(--c2) 70%,#fff)}
@keyframes wjbMet{0%{opacity:0;transform:rotate(148deg) translateX(0)}2%{opacity:1}11%{opacity:0;transform:rotate(148deg) translateX(-560px)}100%{opacity:0;transform:rotate(148deg) translateX(-560px)}}
.wjb.light .sky .st:not(.x){background:var(--c1);box-shadow:0 0 6px var(--c1)}.wjb.light .sky .st.x::before,.wjb.light .sky .st.x::after{background:linear-gradient(transparent,var(--c1),transparent)}
.wjb.light .sky .met{background:linear-gradient(90deg,transparent,var(--c1));filter:none}.wjb.light .sky .met::after{background:var(--c1);box-shadow:0 0 8px var(--c1)}
.wjb.light .sky svg.rg{opacity:.4}
/* entrance: everything rises in once, links one after another */
.wjb.in main>*,.wjb.in .links>a{animation:wjbIn .7s cubic-bezier(.2,.8,.2,1) both}
.wjb.in main>.av{animation:wjbPop .8s cubic-bezier(.2,1.4,.3,1) .1s both}
@keyframes wjbIn{from{opacity:0;transform:translateY(18px)}}
@keyframes wjbPop{from{opacity:0;transform:scale(.6)}}
/* the picture ring turns and glows */
.wjb .av{isolation:isolate;background:none!important}
.wjb .av::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:-1;background:conic-gradient(from 0deg,var(--c1),var(--c2),var(--c1));animation:wjbSpin 5s linear infinite}
.wjb .av::after{content:"";position:absolute;inset:-10px;border-radius:inherit;z-index:-2;background:radial-gradient(closest-side,color-mix(in srgb,var(--c1) 45%,transparent),transparent);animation:wjbGlow 3s ease-in-out infinite}
@keyframes wjbGlow{50%{opacity:.35;transform:scale(.92)}}
.wjb.s-minimal .av::before{background:conic-gradient(#111,var(--c2),#111)}
.wjb.s-gamer .av::after{border-radius:18px}
.wjb a.sup{position:relative;overflow:hidden}
.wjb a.sup::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);transform:translateX(110%);animation:wjbShine 3.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.wjb .sky{display:none}}

/* جمرة: charcoal, orange glow, embers rising */
.wjb.s-ember{background:radial-gradient(120% 70% at 50% 110%,#5a1d05 0,#1a0c07 45%,#0b0806 100%);--ring:#0b0806;--card:rgba(38,17,8,.82);--line:rgba(255,140,60,.22)}
.wjb.s-ember a.lk:hover{box-shadow:0 0 22px -6px var(--c1)}
.wjb.s-ember .pt{width:4px;height:4px;background:var(--c2);box-shadow:0 0 8px 2px var(--c1);bottom:-10px;animation:wjbRise var(--d) linear var(--dl) infinite}
@keyframes wjbRise{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(var(--x),-110vh);opacity:0}}
/* جليد: icy glass, snow falling */
.wjb.s-frost{background:linear-gradient(170deg,#0c2234 0,#0a1622 55%,#07101a);--ring:#0a1622;--card:rgba(13,34,50,.78);--line:rgba(160,230,255,.25)}
.wjb.s-frost a.lk{backdrop-filter:blur(6px)}
.wjb.s-frost .pt{width:var(--s);height:var(--s);background:#e9fbff;top:-10px;opacity:.8;animation:wjbFall var(--d) linear var(--dl) infinite}
@keyframes wjbFall{to{transform:translate(var(--x),110vh)}}
/* نيون: black, glowing outlines */
.wjb.s-neon{background:#05060a;--ring:#05060a;--card:rgba(5,6,10,.88);--line:var(--c1)}
.wjb.s-neon h1{text-shadow:0 0 10px var(--c2),0 0 28px var(--c2);animation:wjbFlick 5s infinite}
@keyframes wjbFlick{0%,92%,96%,100%{opacity:1}94%{opacity:.55}}
.wjb.s-neon a.lk{border-width:1.5px;box-shadow:0 0 12px -2px var(--c1),inset 0 0 12px -4px var(--c1)}
.wjb.s-neon a.lk:hover{background:color-mix(in srgb,var(--c1) 14%,#05060a)}
.wjb.s-neon .av{box-shadow:0 0 24px var(--c1)}
.wjb.s-neon .fx{background:linear-gradient(transparent 0 50%,rgba(255,255,255,.025) 50%) 0 0/100% 4px}
/* ملكي: deep navy and gold */
.wjb.s-royal{background:radial-gradient(90% 60% at 50% 0,#1c2440 0,#0c1020 60%,#080a14);--ring:#0c1020;--card:rgba(15,19,35,.88);--line:rgba(232,194,106,.35);--mu:rgba(247,227,176,.72)}
.wjb.s-royal h1{background:linear-gradient(180deg,#fff4d6,var(--c1));-webkit-background-clip:text;background-clip:text;color:transparent}
.wjb.s-royal a.lk{border-radius:6px;overflow:hidden}
.wjb.s-royal a.lk::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,236,180,.16) 50%,transparent 60%);transform:translateX(100%);animation:wjbShine 5s ease-in-out infinite}
@keyframes wjbShine{60%,100%{transform:translateX(-100%)}}
.wjb.s-royal .av{border-radius:50%;box-shadow:0 0 0 1px var(--c1),0 0 0 7px rgba(232,194,106,.12)}
/* زهري: soft pink, hearts floating */
.wjb.s-blossom{background:linear-gradient(180deg,#ffe3ef 0,#ffd0e3 50%,#ffc0da);--tx:#4a1630;--mu:rgba(74,22,48,.7);--ring:#fff0f6;--card:rgba(255,255,255,.82);--line:rgba(255,126,182,.4)}
.wjb.s-blossom a.lk{border-radius:99px;box-shadow:0 6px 18px -10px rgba(214,60,130,.6)}
.wjb.s-blossom a.lk .ic{background:rgba(255,126,182,.16)}
.wjb.s-blossom a.sup{color:#fff}.wjb.s-blossom a.sup .ic{color:#fff;background:rgba(255,255,255,.2)}
.wjb.s-blossom .pt{border-radius:0;width:var(--s);height:var(--s);bottom:-20px;color:var(--c1);opacity:.5;animation:wjbRise var(--d) ease-in var(--dl) infinite}
.wjb.s-blossom .pt svg{width:100%;height:100%}
.wjb.s-blossom .mus button{color:#fff}
.wjb.s-blossom .t-snapchat .ic,.wjb.s-desert .t-snapchat .ic{background:#FFFC00;color:#111!important}
/* مجرة: deep space, twinkling stars */
.wjb.s-galaxy{background:radial-gradient(70% 50% at 20% 10%,rgba(110,168,255,.25),transparent 70%),radial-gradient(60% 50% at 90% 80%,rgba(80,200,255,.16),transparent 70%),#04060f;--ring:#04060f;--card:rgba(9,13,30,.84);--line:rgba(150,190,255,.2)}
.wjb.s-galaxy .pt{width:var(--s);height:var(--s);background:#fff;animation:wjbTw var(--d) ease-in-out var(--dl) infinite}
@keyframes wjbTw{50%{opacity:.15;transform:scale(.5)}}
/* رملي: warm sand, light */
.wjb.s-desert{background:linear-gradient(180deg,#f6ead6 0,#efdcbc 60%,#e6c99b);--tx:#3b2414;--mu:rgba(59,36,20,.72);--ring:#f6ead6;--card:rgba(255,250,240,.88);--line:rgba(184,106,46,.3)}
.wjb.s-desert .fx{background:radial-gradient(140% 40% at 50% 120%,rgba(184,106,46,.28),transparent 70%)}
.wjb.s-desert a.lk{border-radius:10px}.wjb.s-desert a.lk .ic{background:rgba(184,106,46,.12)}
.wjb.s-desert a.sup{color:#fff}.wjb.s-desert a.sup .ic{color:#fff;background:rgba(255,255,255,.2)}
.wjb.s-desert .mus button{color:#fff}
/* زجاجي: the cover blurred behind frosted cards */
.wjb.s-glass{background:#0b0e16;--ring:rgba(255,255,255,.2);--card:rgba(255,255,255,.12);--line:rgba(255,255,255,.22)}
.wjb.s-glass .bg .cvi{filter:blur(38px) saturate(1.4);transform:scale(1.2);opacity:.8}
.wjb.s-glass .bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,20,.25),rgba(10,12,20,.65))}
.wjb.s-glass .bl{position:absolute;width:60vmax;height:60vmax;border-radius:50%;background:var(--c2);opacity:.18;filter:blur(60px);animation:wjbBlob 18s ease-in-out infinite alternate}
.wjb.s-glass .bl+.bl{background:var(--c1);left:40%;top:50%;animation-duration:22s}
@keyframes wjbBlob{to{transform:translate(-20vmax,15vmax)}}
.wjb.s-glass a.lk{backdrop-filter:blur(12px);border-radius:18px}
/* أبيض: clean light, black buttons */
.wjb.s-minimal{background:#f4f3ef;--tx:#111;--mu:rgba(17,17,17,.66);--ring:#f4f3ef;--card:#fff;--line:#111}
.wjb.s-minimal .mus{background:#fff;border:2px solid #111}.wjb.s-minimal .mus button{background:#111;color:#fff}.wjb.s-minimal .mus .bars i{background:#111}
/* قيمر: dark HUD, cut corners, moving grid */
.wjb.s-gamer{background:#06090d;--ring:#06090d;--card:rgba(6,14,10,.88);--line:rgba(57,255,136,.35)}
.wjb.s-gamer .fx{background:linear-gradient(rgba(57,255,136,.07) 1px,transparent 1px) 0 0/100% 34px,linear-gradient(90deg,rgba(57,255,136,.07) 1px,transparent 1px) 0 0/34px 100%;
  -webkit-mask:radial-gradient(80% 60% at 50% 30%,#000,transparent);mask:radial-gradient(80% 60% at 50% 30%,#000,transparent);animation:wjbGrid 6s linear infinite}
@keyframes wjbGrid{to{background-position:0 34px,34px 0}}
.wjb.s-gamer a.lk{border-radius:0;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}
.wjb.s-gamer a.lk:hover{background:rgba(57,255,136,.12)}
.wjb.s-gamer h1{font-family:"Readex";letter-spacing:.5px;text-shadow:2px 0 var(--c2),-2px 0 rgba(255,0,80,.5)}
.wjb.s-gamer .av{border-radius:18px;clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px)}
.wjb.s-gamer .av img,.wjb.s-gamer .av .ph{border-radius:14px}
`;

  const HEART = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.8C19.5 16.4 12 21 12 21z"/></svg>';
  const rnd = (a, b) => a + Math.random() * (b - a);
  function particles(style) {
    const n = {ember: 26, frost: 40, blossom: 14, galaxy: 70}[style] || 0;
    let h = '';
    for (let i = 0; i < n; i++) {
      const v = `left:${rnd(0, 100)}%;--d:${rnd(style === 'galaxy' ? 2 : 6, style === 'galaxy' ? 6 : 14).toFixed(1)}s;--dl:-${rnd(0, 14).toFixed(1)}s;--x:${rnd(-60, 60).toFixed(0)}px;--s:${rnd(style === 'blossom' ? 12 : 2, style === 'blossom' ? 26 : 5).toFixed(1)}px`;
      h += style === 'galaxy' ? `<i class="pt" style="${v};top:${rnd(0, 100)}%"></i>` : `<i class="pt" style="${v}">${style === 'blossom' ? HEART : ''}</i>`;
    }
    if (style === 'glass') h += '<i class="bl"></i><i class="bl"></i>';
    return h;
  }
  function sky(style) {   // stars + shooting stars + the website's turning dashed rings
    let h = `<i class="aur"></i><i class="aur b"></i>`;
    const ring = (cls, col) => `<svg class="rg ${cls}" viewBox="0 0 200 200"><circle cx="100" cy="100" r="60" fill="none" stroke="${col}" stroke-width=".35" opacity=".55"/><circle cx="100" cy="100" r="72" fill="none" stroke="${col}" stroke-width=".25" stroke-dasharray=".6 3" opacity=".8"/></svg>`;
    h += ring('a', 'var(--c1)') + ring('b', 'var(--c2)');
    const n = style === 'galaxy' ? 26 : 46;
    for (let i = 0; i < n; i++) h += `<i class="st${i % 9 === 0 ? ' x' : ''}" style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 100).toFixed(1)}%;--s:${rnd(1, i % 9 === 0 ? 4 : 2.6).toFixed(1)}px;--d:${rnd(2.4, 6).toFixed(1)}s;--dl:-${rnd(0, 6).toFixed(1)}s"></i>`;
    for (let i = 0; i < 4; i++) h += `<i class="met" style="left:${rnd(35, 115).toFixed(0)}%;top:${rnd(-5, 45).toFixed(0)}%;--l:${rnd(90, 170).toFixed(0)}px;--d:${rnd(6, 11).toFixed(1)}s;--dl:-${rnd(0, 11).toFixed(1)}s"></i>`;
    return `<div class="sky">${h}</div>`;
  }
  function words(list, style) {
    list = (list || []).map(w => String(w).trim()).filter(Boolean).slice(0, 8);
    if (!list.length) return '';
    let h = '';
    for (let i = 0; i < 12; i++) {
      const w = list[i % list.length];
      h += `<span style="left:${rnd(2, 80)}%;top:${rnd(20, 95)}%;--fs:${rnd(16, 30).toFixed(0)}px;--d:${rnd(10, 18).toFixed(1)}s;--dl:-${rnd(0, 18).toFixed(1)}s;--o:${['blossom', 'desert', 'minimal'].includes(style) ? .2 : .13}">${esc(w)}</span>`;
    }
    return `<div class="fx words">${h}</div>`;
  }

  function render(el, d, opt = {}) {
    if (!document.getElementById('wjb-css')) { const s = document.createElement('style'); s.id = 'wjb-css'; s.textContent = CSS; document.head.appendChild(s); }
    d = d || {};
    const style = STYLES[d.style] ? d.style : 'ember', def = STYLES[style];
    const c1 = safeColor(d.c1, def[1]), c2 = safeColor(d.c2, def[2]);
    const av = safeImg(d.avatar), cv = safeImg(d.cover), name = String(d.name || '').slice(0, 40);
    const L = LAYOUT[style], hero = style === 'glass' ? '' : (cv || (L === 'hero' ? av : ''));
    const avHtml = `<div class="av"><span class="orb"><b></b><b></b></span>${av ? `<img src="${esc(av)}" alt="">` : `<div class="ph">${esc(name.trim()[0] || 'W')}</div>`}</div>`;
    const music = d.music && safeUrl(d.music.url);
    const links = (d.links || []).slice(0, 15).map(l => ({...l, href: safeUrl(l.url)})).filter(l => l.href);
    const sup = d.support && safeUrl(d.support.url);
    el.className = 'wjb s-' + style + ' L-' + L + (['blossom', 'desert', 'minimal'].includes(style) ? ' light' : '') + (opt.noIntro ? '' : ' in');
    el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2);
    el.innerHTML = `
      <div class="bg">${style === 'glass' && (cv || av) ? `<div class="cvi" style="background-image:url('${esc(cv || av)}')"></div>` : ''}</div>
      ${d.sky === false ? '' : sky(style)}<div class="fx">${particles(style)}</div>${words(d.words, style)}
      <main>
        <header class="pf">
          <div class="cover${hero ? '' : ' none'}"${hero ? ` style="background-image:url('${esc(hero)}')"` : ''}></div>
          ${avHtml}
          <div class="who">
            <h1>${esc(name || 'اسمك هنا')}</h1>
            ${d.tagline ? `<div class="tag">${esc(String(d.tagline).slice(0, 60))}</div>` : ''}
            <div class="xp"><i></i></div>
            ${d.bio ? `<p class="bio">${esc(String(d.bio).slice(0, 300))}</p>` : ''}
          </div>
        </header>
        ${music ? `<div class="mus" role="button" tabindex="0"><button aria-label="تشغيل">${icon('play')}</button><span>${esc(d.music.title || 'استمع إلى الأغنية')}</span><div class="bars"><i></i><i></i><i></i></div></div>` : ''}
        <div class="links">
          ${sup ? `<a class="lk sup" href="${esc(sup)}" target="_blank" rel="noopener nofollow"><span class="ic">${icon('donation')}</span><b>${esc(d.support.label || 'ادعمني')}</b>${icon('arrow', 'go')}</a>` : ''}
          ${links.map((l, i) => { const t = TYPES[l.type] ? l.type : 'link'; return `<a class="lk t-${t}" style="--bc:${BRAND[t] || 'var(--c1)'}" href="${esc(l.href)}" target="_blank" rel="noopener nofollow"><i class="n">${String(i + 1).padStart(2, '0')}</i><span class="ic">${icon(t)}</span><b>${esc(String(l.title || TYPES[t]).slice(0, 40))}</b>${icon('arrow', 'go')}</a>`; }).join('')}
        </div>
        ${d.counter ? `<div class="cnt">${icon('eye')}<span>${num(opt.views)} زيارة</span></div>` : ''}
        <a class="made" href="https://wjtik.pages.dev/" target="_blank" rel="noopener">صُنعت بواسطة <b>WJ Tik</b></a>
      </main>
      ${d.enter && d.enter.on ? `<div class="enter">${avHtml}<p>${esc(d.enter.text || 'اضغط للدخول')}</p></div>` : ''}`;
    el.querySelectorAll('main>*').forEach((x, i) => x.style.animationDelay = (i * .07).toFixed(2) + 's');
    el.querySelectorAll('.links>a').forEach((x, i) => x.style.animationDelay = (.35 + i * .08).toFixed(2) + 's');
    // light themes: the brand white marks (TikTok, X) would vanish on a light card
    if (['blossom', 'desert'].includes(style)) el.querySelectorAll('.t-tiktok,.t-x').forEach(a => a.style.setProperty('--bc', '#111'));
    if (style === 'minimal') el.querySelectorAll('a.lk:not(.sup)').forEach(a => a.style.setProperty('--bc', a.classList.contains('t-tiktok') || a.classList.contains('t-x') ? '#fff' : a.style.getPropertyValue('--bc')));
    // music: plays only after a tap (browsers block sound before one)
    let audio = null;
    const box = el.querySelector('.mus');
    const toggle = () => {
      if (!audio) { audio = new Audio(music); audio.loop = true; audio.onerror = () => box && (box.querySelector('span').textContent = 'تعذّر تشغيل الأغنية'); }
      if (audio.paused) audio.play().then(() => { box.classList.add('on'); box.querySelector('button').innerHTML = icon('pause'); }).catch(() => {});
      else { audio.pause(); box.classList.remove('on'); box.querySelector('button').innerHTML = icon('play'); }
    };
    if (box && !opt.preview) box.onclick = toggle;
    const en = el.querySelector('.enter');
    if (en) en.onclick = () => { en.classList.add('gone'); if (box && !opt.preview) toggle(); };
    if (en && opt.preview && opt.skipEnter) en.classList.add('gone');
    return {stop: () => audio && audio.pause()};
  }

  window.WJBio = {render, STYLES, TYPES, ICONS, icon};
})();
