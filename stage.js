/* المشهد: شاشة عائمة من شرائح تلتف لتكشف الأداة التالية، وجوال بجانبها، وخيوط ضوء في الخلفية. */
import * as T from './three.module.min.js';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('#c'),R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.autoClear=false;
const S=new T.Scene(),cam=new T.PerspectiveCamera(20,1,1,60);cam.position.z=18;

/* إضاءة الاستوديو: لوح علوي أبيض، ثلج من اليسار، ونار من اليمين */
{const e=new T.Scene(),box=(c,p,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(p)}));m.position.set(x,y,z);e.add(m)};
 e.add(new T.Mesh(new T.SphereGeometry(30),new T.MeshBasicMaterial({color:0x0b0807,side:T.BackSide})));
 box('#fff3e6',9,0,9,-5,12,.2,4);box('#ffe9d8',2.4,0,7,7,7,.2,3);box('#8fd0f0',9,-9,2,1,.2,6,3.4);box('#ff8a3c',10,9,2,1,.2,6,3.4);box('#ffe6cf',1.1,0,1,14,9,3,.2);
 const g=new T.PMREMGenerator(R);S.environment=g.fromScene(e,.035).texture;g.dispose()}
const key=new T.PointLight('#ff9a50',0,8,1.6),fill=new T.DirectionalLight('#fff0e0',.5);fill.position.set(-2,6,8);S.add(fill);

/* أشكال بحواف مشطوفة */
const shape=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s};
const slab=(w,h,d,r,b=.018)=>new T.ExtrudeGeometry(shape(w-2*b,h-2*b,r-b),{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:20}).translate(0,0,-d/2+b);
const metal=new T.MeshStandardMaterial({color:'#b5a89f',metalness:1,roughness:.3}),black=new T.MeshStandardMaterial({color:'#050505',metalness:.2,roughness:.22});
const add=(p,g,m,x=0,y=0,z=0,rx=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;p.add(o);return o};

/* شاشة بمادتين: تمسح الجديدة فوق القديمة بحافة ناعمة */
const blank=new T.DataTexture(new Uint8Array([6,5,5,255]),1,1);blank.needsUpdate=true;
const screen=(w,h,r)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({transparent:true,
 uniforms:{a:{value:blank},b:{value:blank},aa:{value:1},ab:{value:1},k:{value:1},on:{value:0},sz:{value:new T.Vector2(w,h)},r:{value:r}},
 vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:`varying vec2 u;varying vec3 n,v;uniform sampler2D a,b;uniform float aa,ab,k,on,r;uniform vec2 sz;
 vec3 pic(sampler2D t,float s,vec2 p){float q=sz.x/sz.y;if(s>q)p.x=(p.x-.5)*q/s+.5;else p.y=1.-(1.-p.y)*s/q;return texture2D(t,p).rgb;}
 void main(){vec2 d=abs((u-.5)*sz)-sz*.5+r;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-r,al=1.-smoothstep(-fwidth(e),0.,e);
 float m=smoothstep(0.,.35,k*1.35-(1.-u.x));vec3 c=mix(pic(a,aa,(u-.5)*(1.-k*.05)+.5),pic(b,ab,(u-.5)*(.9+.1*k)+.5),m);
 vec3 N=normalize(n),V=normalize(-v);float f=pow(1.-max(dot(N,V),0.),3.),g=smoothstep(.45,.7,u.y*.55+u.x*.45)*.035;
 gl_FragColor=vec4(c*on+g+f*.22,al);}`}));

/* الشاشة: شرائح على قوس، وجهها الأداة الحالية وظهرها التالية */
const rig=new T.Group(),lap=new T.Group(),pho=new T.Group();S.add(rig);rig.add(lap,pho);
const N=16,PW=3.9,PH=2.44,BEND=6.2,Ls=screen(PW,PH,.09),Bs=screen(PW,PH,.09),strips=[];
for(let i=0;i<N;i++){const g=new T.Group(),w=PW/N,a=((i+.5)/N-.5)*PW/BEND,end=i===0?1:i===N-1?-1:0;
 const face=()=>{const q=new T.PlaneGeometry(w*1.004,PH),u=q.attributes.uv;for(let j=0;j<u.count;j++)u.setX(j,(i+u.getX(j))/N);return q};
 add(g,new T.BoxGeometry(w-(end?.06:.006),PH-(end?.14:.01),.03),metal,end*.03,0,0);add(g,face(),Ls.material,0,0,.0165);add(g,face(),Bs.material,0,0,-.0165).rotation.y=Math.PI;
 lap.add(g);strips.push({g,a,th:0,hov:0})}
key.position.set(0,1.2,1.1);lap.add(key);
let flip=1;const FL=.85,ST=.048,ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function show(n){const m=media(n),A=Ls.material.uniforms,B=Bs.material.uniforms;if(Ls.now===n)return;if(m.v){m.v.currentTime=0;m.v.play().catch(()=>{})}
 if(flip<1)settle();B.b.value=m.t;B.ab.value=m.asp;Ls.old=Ls.now;Ls.now=n;Ls.cur=m;flip=0;if(!A.b.value||Ls.old===undefined)settle()}
function settle(){const A=Ls.material.uniforms,B=Bs.material.uniforms;A.b.value=B.b.value;A.ab.value=B.ab.value;flip=1;const o=src[Ls.old];if(o?.v&&Ls.old!==Ls.now&&Ps.now!==Ls.old)o.v.pause()}
/* الجوال */
add(pho,slab(.78,1.62,.085,.135,.03),new T.MeshStandardMaterial({color:'#6b5f58',metalness:1,roughness:.26}));add(pho,new T.ShapeGeometry(shape(.75,1.59,.12),24),black,0,0,.0432);
const Ps=screen(.71,1.55,.1);Ps.position.z=.045;pho.add(Ps);add(pho,new T.ShapeGeometry(shape(.2,.058,.0289),16),new T.MeshBasicMaterial({color:'#000'}),0,.7,.0465);
for(const[y,h]of[[.3,.2],[.03,.13],[-.0,0]])if(h)add(pho,new T.BoxGeometry(.012,h,.03),metal,.394,y,0);

/* ظل الأرض وبقعة الضوء */
const spotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=12;i++){const t=i/12;g.addColorStop(t,`rgba(255,255,255,${Math.pow(1-t,2.2)})`)}x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)})();
const pool=new T.Mesh(new T.PlaneGeometry(9,6),new T.MeshBasicMaterial({map:spotTex,transparent:true,depthWrite:false,opacity:0,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.y=-.02;pool.renderOrder=-3;rig.add(pool);

/* انعكاس على أرض مصقولة: المشهد مقلوبًا في نصف الدقة */
const rt=new T.WebGLRenderTarget(4,4,{samples:0}),quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},y:{value:0},h:{value:.3},px:{value:new T.Vector2()},o:{value:1}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float y,h,o;uniform vec2 px;void main(){float d=max(0.,y-u.y)/h;vec4 c=vec4(0.);for(int i=-3;i<=3;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,u+vec2(float(i)*.8,float(j)*1.5)*px*(1.+d*5.));c/=21.;
 c*=.34*o*pow(max(0.,1.-d),2.);gl_FragColor=c.a>0.?vec4(pow(c.rgb/c.a,vec3(.4545)),c.a):vec4(0.);}`})),Q=new T.Scene(),qc=new T.Camera();Q.add(quad);

/* مصادر الشاشات */
const src={};function media(n){if(src[n])return src[n];let t,o={asp:1.6};
 if(n==='boot'){const c=document.createElement('canvas');c.width=1280;c.height=800;const x=c.getContext('2d'),im=new Image;im.onload=()=>{const h=300,w=h*im.width/im.height;x.fillStyle='#060505';x.fillRect(0,0,1280,800);x.drawImage(im,640-w/2,400-h/2,w,h);t.needsUpdate=true};im.src='logo.webp';t=new T.CanvasTexture(c)}
 else if(/webp$/.test(n)){t=new T.TextureLoader().load('s/'+n,x=>{o.asp=x.image.width/x.image.height});o.asp=n==='car.webp'?.4623:1.6}
 else{const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto',src:`s/${n}.mp4`});o.v=v;o.asp=n==='keys'?.4623:1.6;t=new T.VideoTexture(v);v.onloadeddata=()=>o.asp=v.videoWidth/v.videoHeight}
 t.colorSpace=T.NoColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();if(!o.v){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter}else t.minFilter=T.LinearFilter;o.t=t;return src[n]=o}
function put(s,n){if(s===Ls)return show(n);const u=s.material.uniforms,m=media(n);if(s.now===n)return;if(m.v){m.v.currentTime=0;m.v.play().catch(()=>{})}
 if(src[s.now]){u.a.value=u.b.value;u.aa.value=u.ab.value}s.old=s.now;s.now=n;s.cur=m;u.b.value=m.t;u.ab.value=m.asp;u.k.value=0;s.k=0}

/* أوضاع الكاميرا: [x,y,z,rx,ry,rz,حجم] للابتوب ثم الجوال، وفتحة الغطاء، واللون */
const off=[3.6,-.4,-1,0,-1.6,0,.9],F='#f08a3c',I='#8ccbe8';
const P={boot:{l:[0,0,0,0,0,0,1],p:off,o:0,c:F,a:'boot'},home:{l:[0,0,0,0,0,0,1],p:off,o:1,c:F,a:'app'},
 alerts:{l:[0,0,0,0,.34,0,1],p:off,o:1,c:'#e6a560',a:'alert'},upscale:{l:[0,0,0,0,-.34,0,1],p:off,o:1,c:I,a:'up'},
 remover:{l:[0,0,0,0,.26,0,1],p:off,o:1,c:F,a:'remover'},maker:{l:[0,0,0,0,-.26,0,1],p:off,o:1,c:'#d9a25a',a:'m1'},
 mirror:{l:[-.3,.1,-.6,0,.3,0,.92],p:[1.12,.62,1.1,0,-.3,1.5708,1.08],o:1,c:F,a:'mirror.webp',b:'car.webp'},
 phone:{l:[-.62,.1,-1.4,0,.5,0,.84],p:[1.05,1.14,.9,0,-.34,0,1.4],o:1,c:F,a:'app',b:'keys'},
 words:{l:[0,0,0,0,.3,0,1],p:off,o:1,c:F,a:'sky'},only:{l:[0,0,0,0,.3,0,1],p:off,o:1,c:F,a:'sky'},more:{l:[0,0,0,0,-.28,0,1],p:off,o:1,c:F,a:'tops'},
 help:{l:[0,0,0,0,0,0,1],p:off,o:0,c:F,a:'boot',hide:1},
 price:{l:[0,0,0,0,0,0,1],p:off,o:0,c:F,a:'boot',hide:1}};
let cur=P.boot,name='boot',first=true;const col=new T.Color(F),want=new T.Color(F),col2=new T.Color(I),want2=new T.Color(I);
const sp=v=>({x:v,v:0,t:v}),L=P.boot.l.map(sp),H=off.map(sp),O=sp(0),A=sp(0),box=['x','y','w','h','home'].map(()=>sp(0));
const step=(s,k,dt)=>{const w=k,e=Math.exp(-w*dt),d=s.x-s.t,j=(s.v+w*d)*dt;s.v=(s.v-w*j)*e;s.x=s.t+(d+j)*e};
let dive=1,amp=0,turn=1,page='';
function pose(n,keep,a){const pg=document.body.dataset.p||'home',far=page&&pg!==page;amp=calm||n==='boot'||keep?0:far?1:.22;turn=(P[n].l[4]||.3)>=0?1:-1;dive=0;page=pg;name=n;wave=calm?9:0;cur=P[n];L.forEach((s,i)=>s.t=cur.l[i]);H.forEach((s,i)=>s.t=cur.p[i]);O.t=cur.o;A.t=cur.hide?0:1;if(!keep)put(Ls,a||cur.a);if(cur.b)put(Ps,cur.b);root.style.setProperty('--tint',cur.c)}
const root=document.documentElement;

/* المكان: عنصر ‎.spot في الصفحة الظاهرة */
function aim(){const e=[...document.querySelectorAll('.spot')].find(e=>e.offsetParent);if(!e)return;const b=e.getBoundingClientRect(),v=[b.left+b.width/2,b.top+b.height/2,b.width,b.height,e.closest('#p-home')&&W>Hh?1:0];box.forEach((s,i)=>{s.t=v[i];if(first){s.x=v[i];s.v=0}});first=false}
let dpr=Math.min(devicePixelRatio,2),W=0,Hh=0,lite=false;
function size(){W=innerWidth;Hh=innerHeight;R.setPixelRatio(dpr);R.setSize(W,Hh,false);rt.setSize(W*dpr/2|0,Hh*dpr/2|0);quad.material.uniforms.px.value.set(2/(W*dpr),2/(Hh*dpr));cam.aspect=W/Hh;cam.updateProjectionMatrix();first=true;aim()}
addEventListener('resize',size);
let mx=0,my=0,sx=0,sy=0,seen=false;addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){seen=true;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});

/* خلفية: ساتان داكن تتحرك طيّاته، وفي عمقه شعار WJ من زجاج ينكسر فيه الضوء */
const bc=$('#bg'),g=bc.getContext('webgl2',{antialias:false,alpha:false});let bu,wave=9,soft=1,zoom=0;
if(g){const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`));
 g.attachShader(p,sh(g.FRAGMENT_SHADER,`#version 300 es
 precision highp float;uniform vec2 s,q,m,l;uniform float t,a,w,d,z,e;uniform vec3 c,i;uniform sampler2D L;out vec4 o;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float H(vec2 p){p+=.34*vec2(sin(p.y*1.5+t*.19),cos(p.x*1.2-t*.16));p+=.17*vec2(sin(p.y*3.1-t*.23+1.),sin(p.x*2.6+t*.21));
  return .62*sin(p.x*1.5+p.y*3.0+.9*sin(p.x*1.3-t*.14))+.26*sin(p.x*3.6-p.y*2.2+t*.26)+.09*sin(p.x*6.3+p.y*5.1-t*.3);}
 /* إضاءة الطيّات: نار من أعلى اليمين، وثلج من اليسار */
 vec3 satin(vec2 u,vec2 b){vec2 E=vec2(.012,0.);float H0=H(u);vec3 n=normalize(vec3(-(H(u+E)-H0)/E.x*.42+b.x,-(H(u+E.yx)-H0)/E.x*.42+b.y,1.));
  float f=pow(max(dot(n,normalize(vec3(.62,.55,.56))),0.),5.),g=pow(max(dot(n,normalize(vec3(-.72,.22,.66))),0.),8.),v=max(dot(n,normalize(vec3(.1,.5,.86))),0.);
  return vec3(.030,.019,.015)+c*c*(.045*v+.40*f)*smoothstep(-1.5,.5,u.x+u.y*.25)+i*i*(.02*v+.42*g)*smoothstep(.75,-.9,u.x);}
 void main(){vec2 u0=(gl_FragCoord.xy-.5*s)/s.y,u=u0*(1.-.16*z);float near=exp(-4.5*dot(u0-m,u0-m));
 vec3 k=satin(u,vec2(0.));
 /* الشعار */
 vec2 v=(u-l)/e*.5+.5;if(v.x>.0&&v.x<1.&&v.y>.0&&v.y<1.){vec3 x=texture(L,v).rgb;float E=.006;vec2 G=vec2(texture(L,v+vec2(E,0.)).g-texture(L,v-vec2(E,0.)).g,texture(L,v+vec2(0.,E)).g-texture(L,v-vec2(0.,E)).g)/(2.*E);
  float A=x.r,art=abs(x.b-.5)*2.,fire=step(.5,x.b);vec3 tn=mix(mix(vec3(.55,.80,.91),i,.25),mix(vec3(.94,.50,.20),c,.35),fire);vec2 b=-G*.16;
  vec3 gl=satin(u*.72+b*.16+.35,b*.9)*1.25+tn*tn*(.018+.085*art*art);
  float edge=clamp(length(G)*.13,0.,1.),dir=.35+.65*max(0.,dot(normalize(G+1e-5),normalize(vec2(-.6,-.7))));
  float run=dot(u-l,vec2(.78,.62))/e,auto_=mod(t*.16,2.6)*1.5-1.9,sw=exp(-pow((run-auto_)*3.2,2.))*.75+exp(-pow((run+1.3-w*1.9)*3.,2.))*1.5;
  gl+=tn*tn*edge*dir*(.17+.5*sw+.5*near)+tn*tn*(.05+.5*art)*sw*.34;k=mix(k,gl,A*d);}
 float R=length((u0-q)*vec2(.62,1.));k+=c*c*.15*exp(-3.2*R)*a;k+=c*c*near*.035;
 k*=mix(.62,1.,smoothstep(-.5,-.16,u0.y));k*=1.-.32*smoothstep(.45,1.15,length(u0*vec2(.75,1.)));
 k=pow(k,vec3(.84));o=vec4(k+(h(gl_FragCoord.xy+fract(t))-.5)*.016,1.);}`));
 g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const tx=g.createTexture(),im=new Image;g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([0,0,127]));im.onload=()=>{g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)};im.src='s/seal.webp';
 bu=Object.fromEntries([...'sqtacmwdzeli'].map(n=>[n,g.getUniformLocation(p,n)]))}
function back(t,dt){if(!bu)return;const k=lite?.5:1,w=innerWidth*k|0,h=innerHeight*k|0,asp=innerWidth/innerHeight,tall=asp<1;if(bc.width!==w||bc.height!==h){bc.width=w;bc.height=h;g.viewport(0,0,w,h)}wave+=dt;soft+=((document.body.dataset.p==='home'?1:cur.hide?.5:.7)-soft)*Math.min(1,dt*3);
 const cx=(box[0].x-innerWidth/2)/innerHeight,cy=(innerHeight/2-box[1].x)/innerHeight,lin=x=>{const y=x.clone().convertLinearToSRGB();return[y.r,y.g,y.b]};
 g.uniform2f(bu.s,w,h);g.uniform2f(bu.q,cx,cy-.02);g.uniform2f(bu.m,seen?sx*asp:9,-sy);g.uniform2f(bu.l,cx*.55-sx*.05+(calm?0:Math.sin(t*.17)*.012),(tall?-.04:-.03)+sy*.04);g.uniform1f(bu.e,tall?asp*.78:.66);
 g.uniform1f(bu.w,wave);g.uniform1f(bu.t,calm?20:t);g.uniform1f(bu.a,.6+.4*A.x);g.uniform1f(bu.d,soft);g.uniform1f(bu.z,zoom);g.uniform3f(bu.c,...lin(col));g.uniform3f(bu.i,...lin(col2));g.drawArrays(g.TRIANGLES,0,3)}

/* ألوان الخلفية من الشاشة نفسها: لون النصف الأيمن ولون الأيسر، خمس مرات في الثانية */
const pk=document.createElement('canvas'),pc=pk.getContext('2d',{willReadFrequently:true});pk.width=16;pk.height=10;let pt=0;const hs={},tone=(R,G,B,to,base,keep)=>{const k=new T.Color().setRGB(R,G,B,T.SRGBColorSpace);k.getHSL(hs,T.SRGBColorSpace);k.setHSL(hs.h,Math.max(.5,Math.min(.78,hs.s*1.5)),.57,T.SRGBColorSpace);to.copy(k).lerp(base,keep)};
const fireC=new T.Color(F),iceC=new T.Color(I);
function pick(t){if(t-pt<.2)return;pt=t;const m=flip<1&&flip>.45||flip===1?Ls.cur:null,im=m?.v||m?.t?.image;if(!im||name==='boot'||cur.hide||Ls.now==='end'||Ls.now==='brand'||!document.body.classList.contains('ready')){if(im&&Ls.cur){want.copy(fireC);want2.copy(iceC)}return}if(m.v&&m.v.readyState<2)return;
 try{pc.drawImage(im,0,0,16,10)}catch{return}const D=pc.getImageData(0,0,16,10).data,S=Array.from({length:12},()=>[0,0,0,0]);
 /* أكثر لونين حضورًا، لا المتوسط: المتوسط يعطي لونًا باهتًا */
 for(let k=0;k<160;k++){const j=k*4,R=D[j]/255,G=D[j+1]/255,B=D[j+2]/255,hi=Math.max(R,G,B),d=hi-Math.min(R,G,B);if(d<.06||G>.5&&G>R*1.8&&G>B*1.8)continue;const q=d*d,u=(hi===R?(G-B)/d+6:hi===G?(B-R)/d+2:(R-G)/d+4)%6,a=S[u*2|0];a[0]+=R*q;a[1]+=G*q;a[2]+=B*q;a[3]+=q}
 const o=S.map((a,k)=>({a,k})).sort((x,y)=>y.a[3]-x.a[3]),p=o[0],z=o.find(x=>{const d=Math.abs(x.k-p.k);return x.a[3]>p.a[3]*.12&&Math.min(d,12-d)>2}),n=a=>a.slice(0,3).map(v=>v/a[3]);
 if(p.a[3]<.15){want.set('#b9a58f');want2.set('#8b98a3');return}tone(...n(p.a),want,fireC,.12);z?tone(...n(z.a),want2,iceC,.12):want2.copy(iceC)}

let last=0,slow=0,fr=0;const v3=new T.Vector3();
function frame(now){requestAnimationFrame(frame);if(document.hidden){last=now;return}const raw=(now-last)/1000,dt=Math.min(.05,raw||.016),t=now/1000;last=now;
 /* جهاز ضعيف: يخفّ الرسم وحده */
 if(!lite&&t>6&&++fr>90){slow=slow*.96+raw*.04;if(slow>.03){lite=true;dpr=1;size();quad.material.uniforms.o.value=0}}
 const q=calm?60:1;L.forEach((s,i)=>step(s,(i>2&&i<6?3.1:3.6)*q,dt));H.forEach((s,i)=>step(s,(i>2&&i<6?3.3:3.9)*q,dt));step(O,2.5*q,dt);step(A,3*q,dt);box.forEach(s=>step(s,4.2*q,dt));aim();pick(t);col.lerp(want,1-Math.exp(-3.4*dt));col2.lerp(want2,1-Math.exp(-3.4*dt));
 sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);
 const tall=W<Hh,upp=2*18*Math.tan(cam.fov*Math.PI/360)/Hh,home=box[4].x,fit=Math.min(box[2].x/(tall?4:4.15),box[3].x/(3.0+.9*home))*upp,idle=calm?0:1;
 rig.scale.setScalar(Math.max(.001,fit));rig.rotation.set(.1+sy*.06,sx*.16+Math.sin(t*.32)*.035*idle,0);rig.position.set((box[0].x-W/2)*upp,(Hh/2-box[1].x)*upp-fit*(1.16+.5*home+(tall&&document.body.dataset.p==='home'?.42:0)+(1-A.x)*.5),0);
 const set=(o,s)=>{o.position.set(s[0].x,s[1].x,s[2].x);o.rotation.set(s[3].x,s[4].x,s[5].x);o.scale.setScalar(s[6].x)};set(lap,L);set(pho,H);pho.position.y+=Math.sin(t*.9)*.018*idle;
 if(flip<1){flip=Math.min(1,flip+dt/(calm?.01:FL+ST*N));if(flip===1)settle()}
 const px=(mx*W+W/2-box[0].x)*upp/fit,over=seen&&Math.abs((my*Hh+Hh/2-box[1].x)/box[3].x)<.5&&Math.abs(px)<2.3&&name!=='boot';
 strips.forEach((s,i)=>{const k=N-1-i,f=flip<1?ease(Math.max(0,Math.min(1,(flip*(FL+ST*N)-k*ST)/FL))):0,o=ease(Math.max(0,Math.min(1,O.x*1.9-k/N*.9))),x=s.a*BEND;
  s.hov+=((over?Math.exp(-Math.pow((px-x)*1.7,2))*.3*Math.sign(px-x||1)*Math.min(1,Math.abs(px-x)*4):0)-s.hov)*Math.min(1,dt*6);
  const th=f*Math.PI+(1-o)*1.5708+s.hov;s.g.rotation.y=-s.a+th;
  s.g.position.set(Math.sin(s.a)*BEND*(1+(1-o)*.28),1.36+Math.sin(t*.7)*.02*idle+(1-o)*Math.sin(i*1.3)*.16,BEND*(1-Math.cos(s.a))+Math.abs(Math.sin(f*Math.PI))*.42+Math.abs(s.hov)*.5)});
 dive=Math.min(1,dive+dt/1.5);const dv=amp*Math.pow(Math.sin(Math.PI*Math.pow(dive,.72)),2);zoom+=(dv-zoom)*Math.min(1,dt*9);lap.position.z+=dv*5.2;lap.position.y+=dv*.12;lap.rotation.y-=dv*turn*.62;lap.rotation.z+=dv*turn*.05;if(pho.visible)pho.position.z+=dv*2.4;
 lap.visible=A.x>.02;pho.visible=Math.abs(H[0].x-off[0])>.03;cv.style.opacity=Math.min(1,A.x*1.3);
 const open=Math.max(0,Math.min(1,O.x*1.15));Ls.material.uniforms.on.value=Bs.material.uniforms.on.value=open;if(Ls.cur)(flip<1?Bs:Ls).material.uniforms.ab.value=Ls.cur.asp;for(const s of[Ps]){const u=s.material.uniforms;u.on.value=1;if(s.k<1){s.k=Math.min(1,s.k+dt/(calm?.01:1.05));u.k.value=1-Math.pow(1-s.k,3);if(s.k===1&&src[s.old]?.v&&Ls.now!==s.old&&Ps.now!==s.old)src[s.old].v.pause()}if(s.cur)u.ab.value=s.cur.asp}
 key.color.copy(col);key.intensity=1.5*open*fit*fit;pool.material.color.copy(col);pool.material.opacity=.2*open*A.x;
 if(!lite){rig.scale.y*=-1;rig.updateMatrixWorld();pool.visible=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(S,cam);R.setRenderTarget(null);rig.scale.y*=-1;pool.visible=true;rig.updateMatrixWorld();
  v3.set(0,0,.5).applyMatrix4(lap.matrixWorld).project(cam);const u=quad.material.uniforms;u.y.value=v3.y*.5+.52;u.h.value=.24*box[3].x/Hh+.05}
 R.clear();if(!lite)R.render(Q,qc);R.render(S,cam);back(t,dt)}
size();
/* حمّل شيدرات المشهد قبل الدخول */
pose('boot');for(const n of['app','alert'])media(n);R.compile(S,cam);requestAnimationFrame(t=>{last=t;frame(t)});
window.Stage={pose,put:n=>put(Ls,n),get name(){return name},fast:()=>{first=true;aim()},snap:()=>{[...L,...H,O,A,...box].forEach(s=>{s.x=s.t;s.v=0})}};dispatchEvent(new Event('stage'));
