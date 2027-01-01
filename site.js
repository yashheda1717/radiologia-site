{
/* Payment: paste a Razorpay (or other) checkout link for a plan here and its button goes straight there.
   Left empty, the button opens an email to support@radiologia.in. */
const PAY={'suite-monthly':'','suite-yearly':'','suite-5year':'','app-monthly':'','app-yearly':''};
const $=i=>document.getElementById(i),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
$$('[data-buy]').forEach(a=>{const k=a.dataset.buy;a.href=PAY[k]||'mailto:support@radiologia.in?subject='+encodeURIComponent((k.startsWith('app')?'Tell me at launch: ':'Order: ')+k)});
let frozen=matchMedia('(prefers-reduced-motion:reduce)').matches,film=null;

/* Scroll story: every stage has a progress; words appear between data-a and data-b */
const stages=$$('.stage'),beats=stages.map(s=>[...s.querySelectorAll('.beat')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,o:-1})));let box=[],secs=[],T=0,seen=true,sy=scrollY;
const at=e=>{const r=e.getBoundingClientRect();return{t:r.top+scrollY,h:r.height}};
const measure=()=>{box=stages.map(at);secs=$$('.stage,.solid,.foot').map(e=>({e,...at(e),day:e.matches('.day,.dict,.app,.plans')}));chap=C.map(c=>at($(c[0])).t);scr=at($('scrub'));plv=at(document.querySelector('.pel'))};
/* Words and models share one eased scroll position, so they never drift apart */
const tell=()=>{const y=sy,vh=innerHeight;T=0;seen=false;box.forEach((b,i)=>{const p=(y-b.t)/b.h;if(p>=0)T=i+Math.min(1,p);if(scrollY+vh>b.t&&scrollY<b.t+b.h)seen=true;
 if(!root.classList.contains('gl'))return;
 beats[i].forEach(k=>{const inn=k.a<0?1:cl((p-k.a)/.022),out=cl((p-k.b)/.022),e=x=>x*x*(3-2*x),o=e(inn)*(1-e(out));if(o===k.o)return;k.o=o;k.e.style.opacity=o.toFixed(3);k.e.style.visibility=o>.01?'visible':'hidden';k.e.style.transform=`translate3d(0,${((1-e(inn))*40-e(out)*40).toFixed(2)}px,0)`})})};
/* Links land on the moment, not on an empty frame */
const SPOT={desk:['desk',0],workflow:['workflow',.095],dictate:['dictate',.14],phone:['phone',.14],plans:['plans',.42]};
const go=(id,p)=>{const i=stages.findIndex(s=>s.id===id);scrollTo({top:box[i].t+box[i].h*p,behavior:frozen?'instant':'smooth'})};
const land=id=>{if(SPOT[id]&&root.classList.contains('gl'))go(...SPOT[id]);else $(id)?.scrollIntoView({behavior:frozen?'instant':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();const id=a.hash.slice(1);land(id);try{history.replaceState(null,'',a.hash)}catch{}}});

/* Live CT slices, by the clock */
let sl=56,cin=1.4;

/* Dictation examples */
const D=[
['Ultrasound','Ultrasound abdomen. Liver measures 15 centimetres with raised echogenicity. Gallbladder shows a 6 millimetre calculus. No biliary dilatation.','Ultrasound of abdomen',[['Liver','Liver measures <span class="hl">15 cm</span> and shows raised echogenicity.'],['Gall bladder','A <span class="hl">6 mm</span> calculus is seen in the gall bladder.'],['Bile ducts','No biliary dilatation.'],['Kidneys','<span class="sg">Both kidneys are normal. Confirm.</span>'],['Impression','1. Raised liver echogenicity, likely fatty change.<br>2. Cholelithiasis.']]],
['X-ray','X-ray left knee, AP and lateral. Medial joint space is reduced. Small osteophytes at the tibial margins. No fracture. No effusion.','X-ray of left knee, AP and lateral',[['Joint space','<span class="hl">Medial</span> joint space is reduced.'],['Bones','Small marginal osteophytes at the tibia. No fracture.'],['Soft tissues','No joint effusion.'],['Patella','<span class="sg">Patella is normal in position. Confirm.</span>'],['Impression','Early osteoarthritis, medial compartment of the <span class="hl">left</span> knee.']]],
['CT','Plain CT brain. Hypodense area in the left MCA territory, 32 by 18 millimetres. No haemorrhage. No midline shift.','CT scan of brain (plain)',[['Parenchyma','Hypodense area in the <span class="hl">left</span> MCA territory, <span class="hl">32 x 18 mm</span>.'],['Haemorrhage','None seen.'],['Midline','No midline shift.'],['Ventricles','<span class="sg">Ventricles are normal in size. Confirm.</span>'],['Impression','Infarct in the left MCA territory. No haemorrhage.']]]];
let dx=0,wi=0;$('pick').innerHTML=D.map((d,i)=>`<button data-i="${i}">${d[0]}</button>`).join('');
const talk=()=>{const w=$('heard').children,r=$('rep').children;if(wi>=w.length+4){[...r].forEach(x=>x.classList.add('on'));return false}if(w[wi])w[wi].classList.add('on');wi++;const k=Math.floor(wi/(w.length+4)*r.length);[...r].forEach((x,i)=>i<k&&x.classList.add('on'));return true};
const say=n=>{dx=(n+D.length)%D.length;const d=D[dx];[...$('pick').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===dx));$('heard').innerHTML=d[1].split(' ').map(w=>`<span>${w}</span>`).join(' ');$('rT').textContent=d[2];$('rep').innerHTML=d[3].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');wi=0;if(frozen)while(talk());};
$('pick').onclick=e=>{const b=e.target.closest('button');if(b){say(+b.dataset.i);show()}};
let dv=false;new IntersectionObserver(e=>{dv=e[0].isIntersecting},{threshold:.3}).observe($('heard').parentElement.parentElement);
setInterval(()=>{if(dv&&!frozen)talk()},190);

/* Peel: scroll drives it, a hand can take over */
const L=['Muscles','See-through skin','Bone'];let pv=0,hand=-1e4,pt=0;
const peel=v=>{pv=cl(v,0,200);$('peel').value=pv;const a=Math.min(pv,100),b=Math.max(0,pv-100);$('l0').style.clipPath=`inset(0 0 0 ${a}%)`;$('l1').style.clipPath=`inset(0 0 0 ${b}%)`;const e=pv<=100?a:b;$('ln').style.left=e+'%';$('ln').style.opacity=e>0&&e<100?1:0;$('pO').textContent=pv<5?L[0]:pv<95?'Muscles to see-through skin':pv<105?L[1]:pv<195?'See-through skin to bone':L[2]};
$('peel').oninput=()=>{hand=scrollY;pt=+$('peel').value;peel(pt);show()};
let pd=null;$('lay').onpointerdown=e=>{pd=[e.clientX,pv];$('lay').setPointerCapture(e.pointerId)};$('lay').onpointermove=e=>{if(pd){hand=scrollY;pt=cl(pd[1]+(e.clientX-pd[0])/$('lay').clientWidth*200,0,200)}};$('lay').onpointerup=$('lay').onpointercancel=()=>{pd=null};$('lay').ondragstart=e=>e.preventDefault();
let scr={t:0,h:0},plv={t:0,h:0};const pimg=document.querySelector('.pel img');
const scrub=()=>{const vh=innerHeight,run=scr.h-vh;if(run>200&&sy+vh>scr.t&&sy<scr.t+scr.h&&Math.abs(scrollY-hand)>40){hand=-1e4;pt=cl(((sy-scr.t)/run-.08)/.84)*200}if(!frozen&&sy+vh>plv.t&&sy<plv.t+plv.h)pimg.style.transform=`scale(${(1.16-.16*cl((vh+sy-plv.t)/(vh+plv.h)*1.5)).toFixed(4)})`};

/* Console */
var C=[['desk','Desk'],['workflow','Workflow'],['dictate','Dictate'],['render','3D'],['phone','iPhone'],['plans','Plans']];let now='desk',chap=[];
const ST={desk:[['Points',.0],['Scan',.3],['Land',.7]],workflow:['Collect','Read','Rebuild','Report','Check','Dispatch'].map((n,i)=>[n,.03+i*.135+.065]),phone:['Home','Capture','Dictate','Review','Send'].map((n,i)=>[n,.1+i*.158+.07])};
const near=a=>{const i=stages.findIndex(s=>s.id===now),p=(scrollY-box[i].t)/box[i].h;let b=0;a.forEach((x,j)=>{if(Math.abs(x[1]-p)<Math.abs(a[b][1]-p))b=j});return b};
const plans=$$('.pl');let pi=2;
const dial=()=>{const a=ST[now];if(a){const i=near(a);return{t:a[i][0],v:i,m:a.length-1,s:d=>{const j=i+d;if(j<0||j>=a.length){const c=C.findIndex(c=>c[0]===now)+d;if(C[c])land(C[c][0])}else go(now,a[j][1])}}}
 if(now==='dictate')return{t:D[dx][0],v:dx,m:2,s:d=>{say(dx+d);show();if($('pick').getBoundingClientRect().top>innerHeight*.7)document.querySelector('.dict').scrollIntoView()}};
 if(now==='render')return{t:L[Math.round(pt/100)],v:pt,m:200,s:d=>{const n=Math.round(pt/100)+d;if(n<0||n>2)return land(n<0?'dictate':'phone');hand=scrollY;pt=n*100;show()}};
 return{t:(pi<3?'Suite, ':'App, ')+plans[pi].querySelector('span').textContent.toLowerCase(),v:pi,m:4,s:d=>{pi=(pi+d+5)%5;plans.forEach((p,i)=>p.style.boxShadow=i===pi?'inset 0 0 0 3px #2143d6':'');show();if($('prices').getBoundingClientRect().top>innerHeight*.5)$('prices').scrollIntoView({behavior:'smooth'})}}};
const show=()=>{const d=dial();$('dl').textContent=d.t;$('kn').style.transform=`rotate(${-130+260*d.v/d.m}deg)`;const k=$('knob');k.setAttribute('aria-valuemax',d.m);k.setAttribute('aria-valuenow',Math.round(d.v));k.setAttribute('aria-valuetext',d.t)};
$('keys').innerHTML=C.map(c=>`<a class="k" href="#${c[0]}" data-c="${c[0]}">${c[1]}</a>`).join('');
let lastI=-1;const spot=()=>{const y=scrollY+innerHeight*.4;let i=0;chap.forEach((c,j)=>{if(c<=y)i=j});now=C[i][0];if(i!==lastI){lastI=i;$('cn').textContent=C[i][1];$('nx').href='#'+C[(i+1)%6][0];[...$('keys').children].forEach((k,j)=>{k.classList.toggle('on',j===i);j===i?k.setAttribute('aria-current','true'):k.removeAttribute('aria-current')})}$('pg').style.transform=`scaleX(${(scrollY/Math.max(1,docH-innerHeight)).toFixed(4)})`;show()};
let ly=scrollY,docH=1;const head=()=>{const y=scrollY;if(Math.abs(y-ly)>6){$('top').classList.toggle('up',y>ly&&y>90);ly=y}let d=false;for(const s of secs)if(s.t<=y+40&&s.t+s.h>y+40)d=s.day;if(now==='dictate'&&T<2.045)d=false;$('top').classList.toggle('d',d)};
let dirty=true,prev=performance.now();
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-prev)/1000);prev=t;if(document.hidden)return;
 if(!frozen){cin+=dt*.23;sl=66+46*Math.sin(cin)*.95}
 const g=scrollY-sy;if(Math.abs(g)>.25||dirty){sy=frozen||Math.abs(g)<.25?scrollY:sy+g*(1-Math.exp(-dt*10));dirty=Math.abs(scrollY-sy)>.25;tell();scrub()}
 if(Math.abs(pt-pv)>.05){peel(pv+(pt-pv)*(1-Math.exp(-dt*12)));if(now==='render')show()}};
addEventListener('scroll',()=>{dirty=true;if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;spot();head()})}},{passive:true});let tick=0;
const re=()=>{docH=root.scrollHeight;measure();dirty=true;spot();head()};addEventListener('resize',re);addEventListener('load',()=>{re();if(location.hash.length>1)land(location.hash.slice(1))});new ResizeObserver(re).observe(document.body);
$('dm').onclick=()=>dial().s(-1);$('dp').onclick=$('sel').onclick=()=>dial().s(1);
let kd=null,moved=0;const K=$('knob');K.onpointerdown=e=>{kd=e.clientX-e.clientY;moved=0;K.setPointerCapture(e.pointerId)};K.onpointermove=e=>{if(kd===null)return;const v=e.clientX-e.clientY;if(Math.abs(v-kd)>=(now==='render'?10:46)){dial().s(Math.sign(v-kd));kd=v;moved=1}};K.onpointerup=()=>{if(kd!==null&&!moved)dial().s(1);kd=null};K.onpointercancel=()=>{kd=null};
K.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();dial().s(d)}};
const fz=()=>{$('fz').classList.toggle('on',frozen);$('fz').setAttribute('aria-pressed',frozen);$('fz').textContent=frozen?'Frozen':'Freeze'};$('fz').onclick=()=>{frozen=!frozen;fz()};
/* Trackball and drag both turn the model */
const B=$('ball');let bp=null,rx=0,ry=0;const roll=(x,y)=>{rx+=x;ry+=y;B.style.setProperty('--a',`${rx}px ${ry}px`);B.style.setProperty('--b',`${40+rx*.82}px ${30+ry*.82}px`);B.style.setProperty('--c',`${20+rx*1.18}px ${60+ry*1.18}px`);if(now==='render'){hand=scrollY;pt=cl(pt+x*.8,0,200);show()}film?.turn(x*.0022)};
B.onpointerdown=e=>{bp=e;B.setPointerCapture(e.pointerId)};B.onpointermove=e=>{if(bp){roll(e.clientX-bp.clientX,e.clientY-bp.clientY);bp=e}};B.onpointerup=B.onpointercancel=()=>{bp=null};
B.onkeydown=e=>{const d={ArrowRight:[9,0],ArrowLeft:[-9,0],ArrowUp:[0,-9],ArrowDown:[0,9]}[e.key];if(d){e.preventDefault();roll(...d)}};
let gp=null;$$('.pin').forEach(p=>{p.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.target.closest('a,button,p,h1,h2,li,span'))gp=e});p.addEventListener('dragstart',e=>e.preventDefault())});
addEventListener('pointermove',e=>{if(gp){film?.turn((e.clientX-gp.clientX)*.0011);roll((e.clientX-gp.clientX)*.25,0);gp=e}});addEventListener('pointerup',()=>{gp=null});
const stow=v=>{$('con').classList.toggle('st',v);$('stow').textContent=v?'Open console':'Stow';$('stow').setAttribute('aria-expanded',!v)};
$('stow').onclick=()=>stow(!$('con').classList.contains('st'));if(innerHeight<600||innerWidth<=800)stow(true);
say(0);peel(0);fz();re();requestAnimationFrame(loop);
/* The film. If 3D cannot start, the page falls back to still pictures. */
if(root.classList.contains('gl'))import('./scene.js').then(m=>m.start($('film'),{T:()=>T,frozen:()=>frozen,visible:()=>seen,slice:()=>sl,jump:()=>{sy=scrollY;dirty=true;tell();scrub()},bar:()=>$('con').classList.contains('st')?40:150})).then(f=>{film=f;window.__film=f}).catch(e=>{console.warn('3D unavailable',e);root.classList.remove('gl');$$('.beat').forEach(b=>b.removeAttribute('style'));$('film').hidden=true;re()});
}
