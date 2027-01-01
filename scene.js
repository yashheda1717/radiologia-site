/* The film behind the page: a laptop, a phone and 60,000 points taken from a CT scan, all driven by one number, T.
   T = stage index + progress through that stage (0 desk, 1 workflow, 2 dictate, 3 phone, 4 finale). */
import * as T3 from './vendor/three.module.min.js';
const {sin,cos,PI,min,max,abs}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
/* value along keyframes [[T,value],...], eased between them */
const key=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const s=ss(k[i-1][0],k[i][0],t),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?a.map((x,j)=>mix(x,b[j],s)):mix(a,b,s)}return k.at(-1)[1]};

export async function start(canvas,api){
const small=innerWidth<800,R=new T3.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new T3.Scene(),cam=new T3.PerspectiveCamera(28,1,.1,60);S.background=new T3.Color('#07090c');

/* Studio light: long softboxes, so metal edges catch clean highlights */
{const E=new T3.Scene();E.background=new T3.Color(.10,.11,.13);const box=(w,h,x,y,z,i,c='#fff')=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
box(12,6,0,7,3,7.5);box(1.6,9,-8,1,2,9,'#eaf0ff');box(1.2,9,8,2,1,6,'#fff4e6');box(7,1.2,0,3,9,2.4);box(14,4,0,-7,0,.7);box(10,3,0,1.5,12,1.1);
const P=new T3.PMREMGenerator(R);S.environment=P.fromScene(E,.03).texture}
const keyL=new T3.DirectionalLight('#fff',1.5);keyL.position.set(-3,6,5);S.add(keyL);

/* Helpers */
const TL=new T3.TextureLoader(),tex=u=>new Promise(r=>TL.load(u,t=>{t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;r(t)},0,()=>r(null)));
const rr=(w,h,r)=>{const s=new T3.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};
const slab=(w,h,d,r,b)=>{const g=new T3.ExtrudeGeometry(rr(w-2*b,h-2*b,max(.001,r-b)),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:18});g.translate(0,0,-(d-2*b)/2);return g};
const face=(w,h,r)=>{const g=new T3.ShapeGeometry(rr(w,h,r),18),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
const metal=(c,r=.34)=>new T3.MeshPhysicalMaterial({color:c,metalness:1,roughness:r,envMapIntensity:1}),dark=(c,r=.5)=>new T3.MeshStandardMaterial({color:c,roughness:r,metalness:.1,envMapIntensity:.6});
const M=(g,m,p,x=0,y=0,z=0)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const ctU={ct:{value:null},sl:{value:56}},CT=`uniform sampler2D ct;uniform float sl;
float cell(float n,vec2 p){n=clamp(n,0.,112.);vec2 c=vec2(mod(n,11.),floor(n/11.));p=clamp(p,.004,.996);return texture2D(ct,vec2((c.x+p.x)/11.,1.-(c.y+1.-p.y)/11.)).r;}
float slice(vec2 p){float n=floor(sl);return mix(cell(n,p),cell(n+1.,p),sl-n);}
`;
const screenMat=()=>new T3.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:0},on:{value:1},wipe:{value:0},la:{value:0},lb:{value:0},spot:{value:0},txt:{value:null},...ctU},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:CT+`varying vec2 v;uniform sampler2D a,b,txt;uniform float k,on,wipe,la,lb,spot;
vec3 live(vec3 c){vec2 p=(v-vec2(.2111,.0302))/vec2(.5014,.8395);if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.)c=max(c,vec3(slice(p)));vec2 t=(v-vec2(.166,.035))/vec2(.12,.0625);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)c=max(c,texture2D(txt,t).rgb);return c;}
void main(){float e=mix(k,smoothstep(0.,1.,clamp(k*1.6-(1.-v.y)*.6,0.,1.)),wipe);vec3 x=texture2D(a,v).rgb,y=texture2D(b,v).rgb;if(la>.5)x=live(x);if(lb>.5)y=live(y);vec3 c=mix(x,y,e);
vec2 h=max(vec2(.583,.738)-v,v-vec2(.997,.779));float d=max(h.x,h.y*.6);c*=mix(1.,mix(1.15,.30,smoothstep(0.,.006,d)),spot);c=mix(c,vec3(.03,.22,.85),spot*smoothstep(.005,.0035,abs(d-.004))*.9);gl_FragColor=vec4(c*on,1.);
#include <colorspace_fragment>
}`,toneMapped:false});
const glass=()=>new T3.MeshPhysicalMaterial({color:'#000',metalness:0,roughness:.06,transparent:true,opacity:.03,envMapIntensity:1.6,depthWrite:false});

/* LAPTOP: machined slab, sunk keyboard, glass trackpad, hinged lid */
const lap=new T3.Group(),W=3.12,D=2.16,H=2.04;S.add(lap);
const alu=metal('#d3d6d9',.4),aluD=metal('#a7acb1',.3);
{const base=M(slab(W,D,.1,.13,.022),alu,lap);base.rotation.x=-PI/2;
const well=M(slab(W-.36,.98,.012,.04,.003),dark('#0c0d0f',.75),lap,0,.0495,-.33);well.rotation.x=-PI/2;
const pad=M(slab(1.26,.76,.012,.05,.004),metal('#c4c8cb',.3),lap,0,.0485,.62);pad.rotation.x=-PI/2;
const lip=M(slab(.42,.03,.02,.012,.004),aluD,lap,0,.045,D/2-.012);
/* keys */
const rows=[[...Array(14)].map(()=>1.036),[...Array(13).fill(1),1.5],[1.5,...Array(13).fill(1)],[1.8,...Array(11).fill(1),1.7],[2.3,...Array(10).fill(1),2.2],[1,1,1,1.25,5.25,1.25,1,1,1,.75]];
const lg=['esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻'.split(' '),'` 1 2 3 4 5 6 7 8 9 0 - = delete'.split(' '),'tab Q W E R T Y U I O P [ ] \\'.split(' '),"caps A S D F G H J K L ; ' return".split(' '),'shift Z X C V B N M , . / shift'.split(' '),'fn ctrl opt cmd _ cmd opt ◂ ▾ ▸'.split(' ')];
const u=(W-.42)/14.5,rh=[.1,.158,.158,.158,.158,.158],kg=slab(1,1,.03,.09,.008),km=dark('#17191b',.55),n=rows.flat().length,I=new T3.InstancedMesh(kg,km,n),m4=new T3.Matrix4(),q=new T3.Quaternion().setFromEuler(new T3.Euler(-PI/2,0,0));
const c=document.createElement('canvas');c.width=2048;c.height=744;const x=c.getContext('2d');x.fillStyle='#d9dde0';x.textAlign='center';x.textBaseline='middle';
let i=0,z=-.33-.445;rows.forEach((r,j)=>{let px=-(W-.42)/2;z+=rh[j]/2;r.forEach((w,t)=>{const kw=w*u,cx=px+kw/2;m4.compose(new T3.Vector3(cx,.066,z),q,new T3.Vector3(kw-.022,rh[j]-.022,1));I.setMatrixAt(i++,m4);const s=lg[j][t];if(s!=='_'){x.font=`500 ${s.length>1?19:32}px "Source Sans 3",Arial`;x.fillText(s,(cx/(W-.36)+.5)*2048,((z+.33)/.98+.5)*744)}px+=kw});z+=rh[j]/2});lap.add(I);
const kt=new T3.CanvasTexture(c);kt.colorSpace=T3.SRGBColorSpace;kt.anisotropy=8;const leg=M(new T3.PlaneGeometry(W-.36,.98),new T3.MeshBasicMaterial({map:kt,transparent:true,depthWrite:false,opacity:.85}),lap,0,.0822,-.33);leg.rotation.x=-PI/2;
const hin=M(new T3.CylinderGeometry(.034,.034,W-.7,20),dark('#1b1d20',.4),lap,0,.05,-D/2+.02);hin.rotation.z=PI/2}
const lid=new T3.Group();lid.position.set(0,.07,-D/2+.02);lap.add(lid);
M(slab(W,H,.046,.12,.016),alu,lid,0,H/2,-.02);M(face(W-.035,H-.035,.105),dark('#050607',.25),lid,0,H/2,.0042);
const sm=screenMat(),SW=W-.13,SH=SW*860/1440,scr=M(face(SW,SH,.035),sm,lid,0,H-.06-SH/2,.0062);M(face(W-.05,H-.05,.1),glass(),lid,0,H/2,.008);
const halo=M(new T3.PlaneGeometry(8,6),new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float o;void main(){float d=length(v*vec2(1.,1.15));gl_FragColor=vec4(vec3(.20,.34,.62)*pow(max(0.,1.-d*2.),2.4)*o,1.);}'}),lid,0,H/2,-.5);
/* R. on the lid */
const mark=(px,col)=>{const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.font=`500 ${px*.78}px "Dala Floda"`;x.fillText('R.',px/2,px*.54);return c};
{const t=new T3.CanvasTexture(mark(512,'#fff'));const b=M(new T3.PlaneGeometry(.62,.62),new T3.MeshPhysicalMaterial({alphaMap:null,map:t,transparent:true,color:'#e9edf0',metalness:1,roughness:.12}),lid,0,H/2,-.0435);b.rotation.y=PI}

/* PHONE: titanium band, glass both sides */
const ph=new T3.Group(),pw=1.5,phh=3.14;S.add(ph);
{const ti=metal('#c2bdb4',.3);M(slab(pw,phh,.15,.25,.035),ti,ph);M(face(pw-.05,phh-.05,.228),dark('#030405',.2),ph,0,0,.0762);
const back=M(face(pw-.06,phh-.06,.222),new T3.MeshPhysicalMaterial({color:'#1f3a5f',roughness:.42,metalness:.25,clearcoat:.7,clearcoatRoughness:.35}),ph,0,0,-.0762);back.rotation.y=PI;
const cg=new T3.Group();cg.position.set(.36,1.06,-.08);cg.rotation.y=PI;ph.add(cg);M(slab(.52,.94,.05,.2,.02),metal('#1a3252',.3),cg,0,0,.02);
for(const y of[.23,-.2]){for(const [r,d,mt] of[[.168,.05,metal('#9aa0a6',.2)],[.138,.056,dark('#050608',.1)],[.07,.06,new T3.MeshPhysicalMaterial({color:'#0b1630',roughness:.03,metalness:.4,clearcoat:1})]]){const l=M(new T3.CylinderGeometry(r,r,d,40),mt,cg,0,y,.05);l.rotation.x=PI/2}}
const t=new T3.CanvasTexture(mark(512,'#fff')),b=M(new T3.PlaneGeometry(.5,.5),new T3.MeshPhysicalMaterial({map:t,transparent:true,color:'#dfe6ef',metalness:1,roughness:.15}),ph,0,-.1,-.079);b.rotation.y=PI;
for(const [s,y,l] of[[-1,.72,.13],[-1,.38,.28],[-1,.02,.28],[1,.3,.42]])M(slab(.03,l,.06,.012,.005),ti,ph,s*(pw/2+.004),y,0)}
const pm=screenMat();pm.uniforms.wipe.value=1;const pw2=pw-.1,ps=M(face(pw2,pw2*1694/780,.2),pm,ph,0,0,.0775);M(face(pw-.05,phh-.05,.228),glass(),ph,0,0,.079);M(new T3.CircleGeometry(.038,24),new T3.MeshBasicMaterial({color:'#000'}),ph,0,phh/2-.155,.0782);

/* REPORT SHEET that leaves the screen */
const shM=new T3.ShaderMaterial({side:2,transparent:true,toneMapped:false,uniforms:{m:{value:null},bend:{value:0},o:{value:0}},vertexShader:'varying vec2 v;varying float s;uniform float bend;void main(){v=uv;vec3 p=position;float t=p.y/1.27+.5;p.z+=sin(t*3.1416)*bend+p.x*bend*.35;s=cos(t*3.1416)*bend;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:`varying vec2 v;varying float s;uniform sampler2D m;uniform float o;void main(){vec3 c=texture2D(m,gl_FrontFacing?v:vec2(1.-v.x,v.y)).rgb;if(!gl_FrontFacing)c=vec3(.8);gl_FragColor=vec4(c*(1.-.5*abs(s)),o);
#include <colorspace_fragment>
}`});const sheet=M(new T3.PlaneGeometry(.9,1.273,12,24),shM,S);

/* soft contact shadow */
const shd=M(new T3.PlaneGeometry(1,1),new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:.5}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float o;void main(){float d=length(v);gl_FragColor=vec4(0.,0.,0.,pow(max(0.,1.-d),1.7)*o);}'}),S);shd.rotation.x=-PI/2;

/* PARTICLES */
await document.fonts.load('500 200px "Dala Floda"');
const J=await(await fetch('img/ct-points.json')).json(),raw=Uint8Array.from(atob(J.data),c=>c.charCodeAt(0)),Z=J.count,xyz=new Uint16Array(raw.buffer,0,Z*3),nor=new Int8Array(raw.buffer,Z*6,Z*3),tis=new Uint8Array(raw.buffer,Z*9,Z),N=small?26000:Z,rnd=Math.random;
const bones=[];for(let i=0;i<Z;i++)if(tis[i]===1||tis[i]===2)bones.push(i);
const A={aT:new Float32Array(N*3),aN:new Float32Array(N*3),aB:new Float32Array(N*3),aM:new Float32Array(N*3),aX:new Float32Array(N*3),aR:new Float32Array(N*3),aC:new Float32Array(N),aD:new Float32Array(N),aQ:new Float32Array(N*4)};
const pt=(i,o,n,k)=>{for(let a=0;a<3;a++){o[k*3+a]=xyz[i*3+a]/65535*4-2;n[k*3+a]=nor[i*3+a]/127}};
const sample=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';draw(x);const d=x.getImageData(0,0,w,h).data,o=[];for(let y=0;y<h;y+=2)for(let k=0;k<w;k+=2)if(d[(y*w+k)*4+3]>120)o.push([k/w-.5,.5-y/h]);return o};
const tx=sample(1400,700,x=>{x.font='500 205px "Dala Floda"';x.fillText('Liver measures',700,210);x.fillText('fifteen centimetres.',700,450,1380)}),Rm=sample(1600,420,x=>{x.font='500 310px "Dala Floda"';x.fillText('Radiologia',800,190,1540)});
for(let i=0;i<N;i++){pt(i,A.aT,A.aN,i);A.aC[i]=tis[i];{const b=bones[rnd()*bones.length|0];pt(b,A.aB,A.aM,i);A.aD[i]=tis[b]}const a=tx[rnd()*tx.length|0],b=Rm[rnd()*Rm.length|0];A.aX.set([a[0]*5.4,a[1]*2.7,(rnd()-.5)*.05],i*3);A.aR.set([b[0]*7.4,b[1]*1.94,(rnd()-.5)*.12],i*3);A.aQ.set([rnd(),rnd(),rnd(),rnd()],i*4)}
const pg=new T3.BufferGeometry();pg.setAttribute('position',new T3.BufferAttribute(A.aT,3));for(const k in A)pg.setAttribute(k,new T3.BufferAttribute(A[k],A[k].length/N));
const U={tm:{value:0},fr:{value:0},to:{value:1},k:{value:0},sz:{value:1},al:{value:1},ink:{value:0},scan:{value:9},mT:{value:new T3.Matrix4()},mS:{value:new T3.Matrix4()},mB:{value:new T3.Matrix4()},cen:{value:new T3.Vector3()},fit:{value:1},loud:{value:1}};
const pmat=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`
attribute vec3 aT,aN,aB,aM,aX,aR;attribute float aC,aD;attribute vec4 aQ;uniform float tm,fr,to,k,sz,al,ink,scan,fit,loud;uniform mat4 mT,mS,mB;uniform vec3 cen;varying vec4 vc;
vec3 at(float s){
 if(s<.5){float a=aQ.x*6.283+tm*.03*(.4+aQ.y),r=2.2+aQ.y*7.;return vec3(cos(a)*r*1.3,(aQ.z-.5)*8.+sin(tm*.2+aQ.w*6.)*.3,-2.2-abs(sin(a))*r*.6);}
 if(s<1.5)return (mT*vec4(aT,1.)).xyz;
 if(s<2.5)return (mS*vec4((aQ.x-.5),(aQ.y-.5),.01,1.)).xyz;
 if(s<3.5)return (mB*vec4(aB,1.)).xyz;
 if(s<4.5){float x=aQ.x*2.-1.,e=exp(-x*x*2.6);float w=sin(x*9.+tm*2.1)*.5+sin(x*23.-tm*3.3)*.3+sin(x*47.+tm*5.)*.2;float h=abs(w)*e*1.25*loud+.015;float ln=floor(aQ.z*3.);return cen+vec3(x*4.2*fit,(aQ.y*2.-1.)*h*fit,(ln-1.)*.5+(aQ.w-.5)*.1);}
 if(s<5.5)return cen+aX*fit;
 return cen+aR*fit;}
float sizeOf(float s){return s>1.5&&s<2.5?.35:s<.5?1.25:1.;}
void main(){
 float d=aQ.w*.45,t=clamp((k-d)/(1.-.45),0.,1.);t=t*t*(3.-2.*t);vec3 a=at(fr),b=at(to),p=mix(a,b,t);
 float m=sin(t*3.1416);p+=m*vec3(sin(aQ.x*40.+tm*.6+p.y),cos(aQ.y*40.+tm*.5+p.x),sin(aQ.z*40.+p.y))*.42;
 float isT=mix(fr>.5&&fr<1.5?1.:0.,to>.5&&to<1.5?1.:0.,t),isB=mix(fr>2.5&&fr<3.5?1.:0.,to>2.5&&to<3.5?1.:0.,t),gone=mix(fr>1.5&&fr<2.5?1.:0.,to>1.5&&to<2.5?1.:0.,t),dust=mix(fr<.5?1.:0.,to<.5?1.:0.,t);
 vec3 c;float o;
 {float q=aC;c=q<.5?vec3(.42,.58,.85):q<1.5?vec3(.98,.91,.78):q<2.5?vec3(1.,.20,.16):q<3.5?vec3(.27,.47,1.):q<4.5?vec3(.86,.42,.30):q<5.5?vec3(.62,.25,.20):vec3(.55,.24,.42);o=q<.5?.20:q<1.5?.95:q<2.5?1.:q<3.5?.95:q<4.5?.9:.5;}
 float isT0=isT,plain=1.-max(isT,isB);
 vec3 nT=normalize(mat3(mT)*aN),nB=normalize(mat3(mB)*aM),n=isB>isT?nB:nT,L=normalize(vec3(-.45,.75,.65)),E=normalize(cameraPosition-p);
 float df=max(dot(n,L),0.),fc=dot(n,E),rim=pow(1.-abs(fc),3.);float lit=.34+1.05*df+.35*rim,bk=smoothstep(-.25,.15,fc);
 if(isB>isT){c=aD<1.5?vec3(.98,.91,.78):vec3(1.,.20,.16);o=.95;}
 if(aC<.5&&isT>=isB){o*=.35+1.5*rim;bk=max(bk,.5);lit=max(lit,.6);}
 c=mix(c*lit,mix(vec3(.66,.77,.93),vec3(1.),aQ.z),plain);o=mix(o*mix(.16,1.,bk),.8,plain);
 float s=mix(mix(1.5,2.1,aQ.z),mix(.7,1.5,aQ.z*aQ.z),plain);
 float g=isT*exp(-pow((aT.y-scan)*16.,2.));c=mix(c,vec3(.62,.80,1.),g*.7);if(isT>.5&&scan<8.)o*=aT.y>scan?.05:mix(1.,.3,smoothstep(.02,.1,scan-aT.y));
 o*=mix(1.,.55,dust);o*=1.-gone*.97;c=mix(c,mix(vec3(.12,.23,.37),vec3(.05,.06,.075),aQ.y),ink);
 vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=sz*s*mix(sizeOf(fr),sizeOf(to),t)/-v.z;vc=vec4(c,o*al*smoothstep(1.5,3.,-v.z));}`,
fragmentShader:`varying vec4 vc;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d)*vc.a;if(a<.01)discard;gl_FragColor=vec4(vc.rgb,a);
#include <colorspace_fragment>
}`});
const pts=new T3.Points(pg,pmat);pts.frustumCulled=false;pts.renderOrder=5;S.add(pts);

/* scan plane */
const PW=256/231*2.9,plane=M(new T3.PlaneGeometry(PW,PW),new T3.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{o:{value:0},...ctU},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:CT+`varying vec2 v;uniform float o;void main(){float c=slice(v);vec2 q=abs(v*2.-1.);float m=max(q.x,q.y),l=smoothstep(.988,.994,m);float a=smoothstep(.02,.16,c);gl_FragColor=vec4(mix(pow(vec3(c),vec3(.85))*vec3(.90,.96,1.1),vec3(.35,.6,1.),l),max(a*.93,max(l*.9,.05))*o);
#include <colorspace_fragment>
}`}),S);

/* textures */
const LT=[],PT=[];
const[view,ctT]=await Promise.all([tex('img/suite-viewer.webp'),tex('img/ct.webp')]);ctT.generateMipmaps=false;ctT.minFilter=T3.LinearFilter;ctT.colorSpace=T3.SRGBColorSpace;ctU.ct.value=ctT;
const note=document.createElement('canvas');note.width=346;note.height=108;const nx=note.getContext('2d'),nt=new T3.CanvasTexture(note);nt.colorSpace=T3.SRGBColorSpace;nt.generateMipmaps=false;nt.minFilter=T3.LinearFilter;let ns=-1;
const label=n=>{if(n===ns)return;ns=n;nx.fillStyle='#000';nx.fillRect(0,0,346,108);nx.fillStyle='#e4e4e4';nx.font='23px -apple-system,"Helvetica Neue",Arial';[`${n+1} / 113`,`Position ${(n*1.5).toFixed(1)} mm`,'Thickness 1.5 mm'].forEach((t,i)=>nx.fillText(t,6,28+i*33));nt.needsUpdate=true};label(56);
sm.uniforms.txt.value=nt;sm.uniforms.a.value=sm.uniforms.b.value=view;sm.uniforms.la.value=sm.uniforms.lb.value=1;
const rest=await Promise.all(['suite-library','suite-mpr','suite-write','suite-report','report-page','app-home','app-capture','app-dictate','app-review','app-send'].map(k=>tex(`img/${k}.webp`)));
LT.push(rest[0],view,rest[1],rest[2],rest[3],rest[3]);shM.uniforms.m.value=rest[4];PT.push(...rest.slice(5));pm.uniforms.a.value=pm.uniforms.b.value=PT[0];
for(const t of[view,ctT,nt,...rest])t&&R.initTexture(t);

/* layout */
let vw,vh,asp,wide,bar,dpr=min(devicePixelRatio||1,small?1.6:1.75);
const size=f=>{if(f!==1&&vw===canvas.clientWidth&&vh===canvas.clientHeight)return;vw=canvas.clientWidth;vh=canvas.clientHeight;asp=vw/vh;wide=asp>1.05;R.setPixelRatio(dpr);R.setSize(vw,vh,false);cam.aspect=asp;cam.updateProjectionMatrix()};size();addEventListener('resize',size);

/* THE TIMELINE. Steps inside the workflow stage sit at 1+.03+i*.135 */
const st=i=>1.03+i*.135;
const BG=[[0,'#07090c'],[2,'#0b0e12'],[2.07,'#e6eaec'],[2.9,'#e6eaec'],[3,'#faf8f3'],[3.97,'#faf8f3'],[4.06,'#f3f5f4']].map(([t,c])=>[t,new T3.Color(c).toArray()]);
/* laptop: x, y, scale, yaw, tilt */
const LP=[[.4,[.9,-5,1.2,.5,.25]],[.56,[1.1,-1.25,1.1,.42,.2]],[.74,[1.4,-1.2,1.14,-.3,.11]],[1,[1.42,-1.2,1.16,-.26,.08]],[st(1)-.03,[1.42,-1.2,1.18,-.22,.07]],[st(1)+.06,[1.42,-1.22,1.22,-.14,.05]],[st(2)+.03,[1.4,-1.7,1.08,-.34,.22]],[st(2)+.1,[1.4,-1.7,1.08,-.22,.22]],[st(3)+.03,[1.42,-1.2,1.2,-.18,.06]],[st(4)+.05,[1.1,-1.45,1.5,-.1,.03]],[st(5)+.05,[1.7,-1.3,1.12,-.44,.13]],[1.88,[1.7,-1.3,1.12,-.36,.13]],[1.99,[1.9,-6,1.3,-.7,.4]],[3.96,[-.6,-6,1.1,.5,.2]],[4.22,[-.5,-1.62,.98,.24,.14]],[5,[-.5,-1.5,.98,.14,.12]]];
const LID=[[.5,PI/2],[.68,-.22],[4.02,-.22]];
/* phone: x, y, scale, yaw, pitch */
const PP=[[2.94,[1.5,-5,1.1,PI*2.3,.3]],[3.12,[1.5,.1,1.06,-.34,.04]],[3.28,[1.5,.1,1.06,-.34,.02]],[3.37,[1.55,.1,1.1,.36,0]],[3.47,[1.55,.1,1.1,.3,0]],[3.54,[1.5,.1,1.12,-.28,0]],[3.64,[1.5,.1,1.12,-.2,0]],[3.72,[1.55,.1,1.1,.3,0]],[3.86,[1.55,.1,1.08,.22,0]],[3.99,[2.2,5,1.1,1,0]],[4,[2.05,-5,.72,-.9,0]],[4.24,[1.95,-.72,.62,-.34,0]],[5,[1.95,-.62,.62,-.26,0]]];
const MO=[[0,0,1,-1,0],[.5,1,2,.5,.7],[st(2)-.05,2,3,st(2)-.05,st(2)+.03],[st(3)-.05,3,2,st(3)-.05,st(3)+.03],[1.86,2,4,1.86,2.04],[2.26,4,5,2.26,2.42],[2.8,5,0,2.8,2.98],[3.96,0,6,3.98,4.26]];
let spin=0,sv=0,mx=0,my=0,Tt=0,tm=0,last=performance.now(),born=null,slow=14,frames=0;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
const m=new T3.Matrix4(),e=new T3.Euler(),qq=new T3.Quaternion(),v3=new T3.Vector3(),sc3=new T3.Vector3();let px=0,py=0,lift=0,lb='';
let bad=0,raw_=16;const frame=now=>{requestAnimationFrame(frame);raw_=now-last;const dt=min(.05,raw_/1000);last=now;if(!api.visible()||document.hidden)return;
 if(born===null)born=now;const age=(now-born)/1000,fz=api.frozen();if(!fz)tm+=dt;
 const t=api.T();
 px+=(mx-px)*.05;py+=(my-py)*.05;spin+=sv;sv*=.94;if(!fz&&abs(sv)<.002)spin*=.992;
 const c=key(BG,t);S.background.setRGB(...c);{const b='#'+S.background.getHexString();if(b!==lb)document.body.style.backgroundColor=lb=b}lift+=(api.bar()-lift)*.08;cam.setViewOffset(vw,vh,0,lift*(wide?.42:.3),vw,vh);const light=ss(2,2.07,t);S.environmentIntensity=mix(1,1.55,light);keyL.intensity=mix(1.5,2.6,light);
 /* framing: on narrow screens the models move up and shrink, words go below */
 const X=wide?(v,y)=>[v*min(1.05,asp/1.6),y]:(v,y)=>[v*.06,y+.95-.45*cl(y,-2,2)+(y<-2?(y+2)*1.3:0)],F=wide?min(1.05,max(.72,asp/1.6)):min(.8,asp*.98);
 cam.position.set(px*.5,.35-py*.35,10);cam.lookAt(px*.1,.05,0);
 /* laptop */
 const l=key(LP,t),[lx0,ly]=X(l[0],l[1]);lap.position.set(wide&&t>3.9?l[0]:lx0,ly+(fz?0:sin(tm*.7)*.02),0);lap.scale.setScalar(l[2]*F);lap.rotation.set(l[4],l[3]+spin*.6+px*.18,0);lap.visible=l[1]>-4.6;
 lid.rotation.x=key(LID,t);const on=ss(.6,.68,t);sm.uniforms.on.value=on;halo.material.uniforms.o.value=on*(1-light)*.75;
 if(lap.visible){const s=cl((t-1.03)/.135,-1,5.2),i=Math.floor(s),f=ss(.86,1,s-i);if(s<0||!LT[0]){const k=LT[0]?ss(.9,1,t):0;sm.uniforms.a.value=view;sm.uniforms.b.value=LT[0];sm.uniforms.k.value=t>1?1:k}else{sm.uniforms.a.value=LT[min(5,i)];sm.uniforms.b.value=LT[min(5,i+1)];sm.uniforms.k.value=f}if(t>3.5){sm.uniforms.a.value=sm.uniforms.b.value=LT[2];sm.uniforms.k.value=0}sm.uniforms.la.value=+(sm.uniforms.a.value===view);sm.uniforms.lb.value=+(sm.uniforms.b.value===view);sm.uniforms.spot.value=t<2.5?ss(st(4)+.03,st(4)+.055,t)*(1-ss(st(5)-.02,st(5)+.01,t)):0;label(Math.round(ctU.sl.value))}
 /* sheet */
 {const a=ss(st(5)-.03,st(5)+.07,t),z=ss(1.87,1.97,t);sheet.visible=a>.01&&z<.99&&!!shM.uniforms.m.value;if(sheet.visible){lap.updateMatrixWorld();v3.set(0,0,.05);scr.localToWorld(v3);const[sx,sy]=X(.35,.15);sheet.position.set(mix(v3.x,sx,a),mix(v3.y,sy,a)+z*5,mix(v3.z,2.1,a));sheet.scale.setScalar(mix(.5,1.75*F,a));sheet.rotation.set(mix(.1,-.05,a),mix(-.4,.28,a)+px*.3+spin*.4,mix(0,-.05,a));shM.uniforms.bend.value=sin(a*PI)*.35+.03+z*.3;shM.uniforms.o.value=ss(0,.25,a)}}
 /* phone */
 const p=key(PP,t);{const[x,y]=X(p[0],p[1]);ph.visible=t>2.9&&abs(p[1])<4.8;const fin=t>3.995;ph.position.set(fin?(wide?p[0]:.62):x,(!wide?(fin?.25+p[1]*1.1:y-.2):y)+(fz?0:sin(tm*.8+1)*.03),fin?1.2:0);ph.scale.setScalar(p[2]*(wide?F:fin?.66:min(.74,asp*1.5)));ph.rotation.set(p[4]+py*.1,p[3]+spin+px*.25,0);
 if(ph.visible&&PT.length){const s=cl((t-3.1)/.158,0,4.2),i=Math.floor(s),f=ss(.78,1,s-i);pm.uniforms.a.value=PT[min(4,i)];pm.uniforms.b.value=PT[min(4,i+1)];pm.uniforms.k.value=f;if(fin)pm.uniforms.a.value=pm.uniforms.b.value=PT[0]}}
 /* shadow */
 shd.visible=lap.visible;if(lap.visible){shd.position.set(lap.position.x,lap.position.y-.14*lap.scale.x,0);shd.rotation.set(-PI/2+l[4],0,0);shd.scale.set(5.2*lap.scale.x,3.6*lap.scale.x,1);shd.material.uniforms.o.value=light>.5?.34:.8}
 /* particles */
 let h=MO[0];for(const x of MO)if(t>=x[0])h=x;U.fr.value=h[1];U.to.value=h[2];U.k.value=h===MO[0]?ss(0,1,age/3.4)*1:cl((t-h[3])/(h[4]-h[3]));
 const look=ss(.15,.24,t)*(1-ss(.46,.56,t)),yaw=-.42+sin(tm*.16)*.38*(1-look)+t*1.1+spin,[tx0,ty]=X(1.55,.15);e.set(.06+.42*look+py*.2,yaw,0);qq.setFromEuler(e);m.compose(v3.set(tx0,ty,0),qq,sc3.setScalar(wide?1.3*F:.64));U.mT.value.copy(m);
 const sn=mix(108,4,cl((t-.2)/.27)),scan=(sn-56)*1.6/231*2.9;U.scan.value=t>.17&&t<.56?scan:9;plane.material.uniforms.o.value=ss(.17,.21,t)*(1-ss(.47,.52,t));plane.visible=t>.16&&t<.53;if(plane.visible){m.makeRotationX(PI/2).setPosition((128-118)/231*2.9,scan,0);plane.matrixAutoUpdate=false;plane.matrix.multiplyMatrices(U.mT.value,m)}ctU.sl.value=plane.visible?sn:api.slice();
 if(lap.visible){lap.updateMatrixWorld();U.mS.value.copy(scr.matrixWorld).multiply(m.makeScale(SW,SH,1));const[bx,by]=X(1.4,.42);e.set(.05,tm*.35+spin,0);qq.setFromEuler(e);U.mB.value.compose(v3.set(bx,by+(wide?.35:.1),1.15),qq,sc3.setScalar(wide?.8*F:.46))}
 const end=t>3.9,wv=1-ss(2.26,2.42,t);U.cen.value.set(0,end?(wide?1.28:1.72):wide?mix(.72,.1,wv):mix(.9,.55,wv),end?-.7:0);U.fit.value=wide?min(1,asp/1.5):end?asp*.66:asp*.82;U.loud.value=fz?.7:.75+.35*sin(tm*.9)*sin(tm*.53);
 U.tm.value=tm;U.ink.value=light;U.al.value=(t>2.95&&t<3.97?.4:1);U.sz.value=vh*dpr*(small?.034:.0285);
 R.render(S,cam);
 frames++;if(frames>20&&raw_<120){slow+=(raw_-slow)*.06;if(slow>21&&++bad>45&&dpr>.85){dpr=max(.85,dpr*.86);size(1);bad=0;slow=14}else if(slow<19)bad=max(0,bad-1)}
 if(!canvas.dataset.on){canvas.dataset.on=1;document.documentElement.classList.add('gl')}};
for(const o of[lap,ph,sheet,plane,shd])o.visible=true;await R.compileAsync(S,cam);R.render(S,cam);
requestAnimationFrame(frame);
return{turn:d=>{sv+=d},jump:()=>api.jump()}}
