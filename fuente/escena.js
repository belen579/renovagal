// Escena 3D de Renovagal: un piso viejo que se reforma por oficios.
// Cada oficio tiene un avance de 0 (como estaba) a 1 (terminado). El scroll, el comparador
// de la portada y el configurador solo cambian esos avances.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lin=(a,b,v)=>cl((v-a)/(b-a)),ss=(a,b,v)=>{v=lin(a,b,v);return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const sale=u=>1-Math.pow(1-u,3),bota=u=>{const c=1.4;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647; // azar repetible
const C={tinta:'#10263b',yeso:'#f4f7f8',butano:'#f26b1d',celeste:'#8fc9ee',petrol:'#1f5a73',madera:'#c08b57',roble:'#d3a36c',hormigon:'#b9bdbf',ladrillo:'#c6714a',salmon:'#dd9c8b',marron:'#7a4a2c',negro:'#1c232b',blanco:'#fbfcfc',cromo:'#dfe5e9',planta:'#4f8a5b',teja:'#c25f3c'};
const X0=-6.4,X1=6.4,Z0=-2.6,Z1=2.6,HT=2.7,XA=-2.9,XP=1.6,ZP=.2; // medidas del piso en metros
const V3=(...a)=>new T.Vector3(...a);

function start(){
const cv=$('#escena'),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
r.setClearColor(0,0);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.localClippingEnabled=true;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;r.autoClear=false;
const sc=new T.Scene,cam=new T.PerspectiveCamera(14,1,5,200),chico=innerWidth<760;
{const p=new T.PMREMGenerator(r);sc.environment=p.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.42}
const sol=new T.DirectionalLight('#fff3e2',2.5),cielo=new T.HemisphereLight('#ffffff','#cdbfae',.95);
sol.position.set(6,15,12);sol.castShadow=true;sol.shadow.mapSize.set(chico?1024:2048,chico?1024:2048);sol.shadow.radius=4;sol.shadow.bias=-.0004;sol.shadow.normalBias=.03;
Object.assign(sol.shadow.camera,{left:-10,right:10,top:9,bottom:-8,near:1,far:40});sc.add(sol,sol.target,cielo);
const lamp1=new T.PointLight('#ffd9a0',0,7,1.6),lamp2=new T.PointLight('#ffd9a0',0,7,1.6);lamp1.position.set(-.3,2,-1.5);lamp2.position.set(4,2,-1.5);sc.add(lamp1,lamp2);
const G=p=>{const g=new T.Group;(p||sc).add(g);return g};
const base=G(),viejo=G(),nuevo=G();

/* ---------- materiales y constructor de piezas ---------- */
const std=o=>new T.MeshStandardMaterial(o);
const MA={mate:std({vertexColors:true,roughness:.92}),sat:std({vertexColors:true,roughness:.48}),bri:std({vertexColors:true,roughness:.13}),met:std({vertexColors:true,roughness:.3,metalness:.95}),luz:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})};
class K{
  constructor(){this.g={}}
  add(geo,c,m='mate',mt){geo=geo.index?geo.toNonIndexed():geo;if(mt)geo.applyMatrix4(mt);geo.deleteAttribute('uv');const n=geo.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);geo.setAttribute('color',new T.BufferAttribute(a,3));(this.g[m]??=[]).push(geo);return this}
  // caja apoyada en y; r redondea los cantos
  b(x,y,z,w,h,d,c,m,r=0,ry=0,rz=0){const g=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d);return this.add(g,c,m,new T.Matrix4().compose(V3(x,y+h/2,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz)),V3(1,1,1)))}
  c(x,y,z,ra,h,c,m,ra2=ra,n=20,eje=0){const q=new T.Quaternion().setFromEuler(new T.Euler(eje==2?Math.PI/2:0,0,eje==1?Math.PI/2:0));return this.add(new T.CylinderGeometry(ra2,ra,h,n),c,m,new T.Matrix4().compose(eje?V3(x,y,z):V3(x,y+h/2,z),q,V3(1,1,1)))}
  s(x,y,z,ra,c,m,sy=1){return this.add(new T.SphereGeometry(ra,18,14),c,m,new T.Matrix4().compose(V3(x,y,z),new T.Quaternion,V3(1,sy,1)))}
  cap(x,y,z,ra,l,c,m,rx=0,rz=0){return this.add(new T.CapsuleGeometry(ra,l,6,14),c,m,new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),V3(1,1,1)))}
  t(a,b,ra,c,m){a=V3(...a);b=V3(...b);const d=b.clone().sub(a),l=d.length();return this.add(new T.CylinderGeometry(ra,ra,l,10),c,m,new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()),V3(1,1,1)))}
  fin(p,sombra=true){const g=G(p);for(const k in this.g){const m=new T.Mesh(mergeGeometries(this.g[k]),MA[k]);m.castShadow=sombra&&k!='luz';m.receiveShadow=k!='luz';g.add(m)}return g}
}
const lienzo=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const tono=(c,d)=>'#'+new T.Color(c).offsetHSL(0,0,d).getHexString();
const mota=(x,w,h,n,cs,a,b)=>{for(let i=0;i<n;i++){x.fillStyle=cs[Math.floor(az()*cs.length)];const s=mix(a,b,az());x.fillRect(az()*w,az()*h,s,s)}};
const TX={
  ladrillo:lienzo(512,512,(x,w,h)=>{x.fillStyle='#b3a79c';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const X=i*128+(j%2)*64,Y=j*64;x.fillStyle=tono(C.ladrillo,(az()-.5)*.1);const s=az;x.fillRect(X+4,Y+4,120,56);x.fillStyle='#0000000d';for(let k=1;k<5;k++)x.fillRect(X+4,Y+4+k*11,120,3)}mota(x,w,h,500,['#ffffff18','#00000014'],2,7)}),
  solera:lienzo(512,512,(x,w,h)=>{x.fillStyle='#b7b5b0';x.fillRect(0,0,w,h);mota(x,w,h,1400,['#ffffff1c','#00000012','#8d877e30'],2,10);x.strokeStyle='#8e898140';x.lineWidth=3;for(let i=0;i<=4;i++){x.strokeRect(i*128,-5,128,600);x.strokeRect(-5,i*128,600,128)}}),
  papel:lienzo(256,256,(x,w,h)=>{x.fillStyle='#d9b36a';x.fillRect(0,0,w,h);for(const[a,b]of[[64,64],[192,64],[64,192],[192,192]]){[[58,'#a8622d'],[46,'#e7cf95'],[32,'#8a4a24'],[17,'#e08a35']].forEach(([s,c])=>{x.fillStyle=c;x.beginPath();x.arc(a,b,s,0,7);x.fill()})}x.fillStyle='#e7cf95';for(const a of[0,128,256])for(const b of[0,128,256]){x.beginPath();x.arc(a,b,14,0,7);x.fill()}}),
  azulejoV:lienzo(256,256,(x,w,h)=>{x.fillStyle='#b9ab8f';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.fillStyle=tono('#efe3c4',(az()-.5)*.03);x.fillRect(i*64+2,j*64+2,60,60);if((i*3+j*5)%8==0){x.fillStyle='#c9752c';for(let k=0;k<6;k++){x.beginPath();x.arc(i*64+32+Math.cos(k*1.05)*10,j*64+32+Math.sin(k*1.05)*10,7,0,7);x.fill()}x.fillStyle='#6d7f3c';x.beginPath();x.arc(i*64+32,j*64+32,6,0,7);x.fill()}}}),
  placa:c=>lienzo(256,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='#00000022';for(let i=0;i<=2;i++)for(let j=0;j<14;j++){x.beginPath();x.arc(10+i*118,18+j*36,3,0,7);x.fill()}x.fillStyle='#ffffff50';x.fillRect(0,0,9,h);x.fillRect(w-9,0,9,h);x.fillStyle='#0000000c';x.font='bold 22px sans-serif';for(let j=0;j<3;j++){x.save();x.translate(150,h*(.2+j*.33));x.rotate(-Math.PI/2);x.fillText('13 mm',0,0);x.restore()}},false),
  ria:lienzo(1280,270,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#69b4e6');g.addColorStop(.62,'#d8effb');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle='#7ba4b8';x.beginPath();x.moveTo(0,168);for(let i=0;i<=w;i+=10)x.lineTo(i,168-26*Math.max(0,Math.sin(i/150+1))-10*Math.sin(i/47)*Math.sin(i/90));x.lineTo(w,172);x.lineTo(0,172);x.fill();
    x.fillStyle='#3e6f7f';x.beginPath();x.moveTo(960,172);x.quadraticCurveTo(1000,120,1040,150);x.quadraticCurveTo(1075,112,1120,172);x.fill();
    const m=x.createLinearGradient(0,170,0,h);m.addColorStop(0,'#4f9fcb');m.addColorStop(1,'#2a6f9e');x.fillStyle=m;x.fillRect(0,170,w,h);x.fillStyle='#ffffff55';for(let i=0;i<120;i++)x.fillRect(az()*w,174+az()*90,6+az()*26,1.6);
    x.fillStyle='#4a3a30';for(const[a,b]of[[1015,190],[1078,200],[560,186],[610,196]]){x.fillRect(a,b,34,3);x.fillRect(a+4,b-3,4,3);x.fillRect(a+24,b-3,4,3)}},false),
  brillo:lienzo(128,128,(x)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,226,165,1)');g.addColorStop(.25,'rgba(255,210,130,.45)');g.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=g;x.fillRect(0,0,128,128)},false),
  ao:lienzo(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(20,28,40,0)');g.addColorStop(1,'rgba(20,28,40,.34)');x.fillStyle=g;x.fillRect(0,0,w,h)},false)
};

/* ---------- paramentos con huecos ---------- */
const HU=[{x0:-6,x1:-5.2,y0:1.55,y1:2.25},{x0:-1.1,x1:.3,y0:1.2,y1:2.25},{x0:3.5,x1:5.7,y0:.08,y1:2.32}];
const trozos=(x0,x1,y0,y1,hs=[])=>{const xs=[...new Set([x0,x1,...hs.flatMap(h=>[cl(h.x0,x0,x1),cl(h.x1,x0,x1)])])].sort((a,b)=>a-b),o=[];
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=(a+b)/2,h=hs.find(h=>m>h.x0&&m<h.x1);if(!h)o.push([a,b,y0,y1]);else{if(h.y0>y0)o.push([a,b,y0,Math.min(h.y0,y1)]);if(h.y1<y1)o.push([a,b,Math.max(h.y1,y0),y1])}}return o};
// eje 'z': pared del fondo; 'x+'/'x-': pared lateral mirando a derecha/izquierda; 'y': suelo
const plano=(rs,eje,q,mat,esc=1,p=base)=>{const P=[],U=[],Nn=[];for(const[a,b,c,d]of rs){const f=(u,v)=>eje=='z'?[u,v,q]:eje=='y'?[u,q,v]:[q,v,u],n=eje=='z'?[0,0,1]:eje=='y'?[0,1,0]:eje=='x+'?[1,0,0]:[-1,0,0];
    const o=eje=='z'||eje=='x-'?[[a,c],[b,c],[b,d],[a,c],[b,d],[a,d]]:[[b,c],[a,c],[a,d],[b,c],[a,d],[b,d]];for(const[u,v]of o){P.push(...f(u,v));U.push(u/esc,v/esc);Nn.push(...n)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));const m=new T.Mesh(g,mat);m.receiveShadow=true;p.add(m);return m};
const corte=(x,y,z,c)=>new T.Plane(V3(x,y,z),c);

/* ---------- estructura ---------- */
{const k=new K;
 k.b(0,-.34,0,13.3,.34,5.7,'#e3e7ea').b(0,-.42,0,13.5,.1,5.9,C.tinta);
 for(const[a,b,c,d]of trozos(X0-.24,X1,0,HT,HU))k.b((a+b)/2,c,Z0-.13,b-a,d-c,.24,'#d5dadd');
 k.b(X0-.13,0,0,.24,HT,5.2,'#d5dadd').b(XA,0,-1.05,.1,1.05,3.1,'#c9b9ae');
 // canto cortado en tinta, como en un plano
 k.b(0-.12,HT,Z0-.13,12.8+.26,.03,.26,C.tinta).b(X0-.13,HT,0,.26,.03,5.2,C.tinta).b(XA,1.05,-1.05,.13,.025,3.12,C.tinta);
 k.fin(base);
 const lad=std({map:TX.ladrillo,roughness:.95}),sol=std({map:TX.solera,roughness:.95});
 plano(trozos(X0,X1,0,HT,HU),'z',Z0,lad);plano([[Z0,Z1,0,HT]],'x+',X0,lad);plano([[Z0,.5,0,1.05]],'x+',XA+.055,lad);plano([[Z0,.5,0,1.05]],'x-',XA-.055,lad);
 plano([[X0,X1,Z0,Z1]],'y',.002,sol,1.4);
 const ao=new T.MeshBasicMaterial({map:TX.ao,transparent:true,depthWrite:false,toneMapped:false});
 const tira=(w,x,y,z,rx,ry,rz,h=.5)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),ao);m.rotation.set(rx,ry,rz,'YXZ');m.position.set(x,y,z);m.renderOrder=3;base.add(m)};
 tira(12.8,0,.25,Z0+.045,0,0,0);tira(5.2,X0+.045,.25,0,0,Math.PI/2,0);
 tira(12.8,0,.078,Z0+.25,-Math.PI/2,0,Math.PI);
 {const m=new T.Mesh(new T.PlaneGeometry(5.2,.5),ao);m.rotation.set(-Math.PI/2,0,-Math.PI/2);m.position.set(X0+.25,.079,0);m.renderOrder=3;base.add(m)}
}
const suelo=new T.Mesh(new T.PlaneGeometry(80,60),new T.ShadowMaterial({opacity:.2}));suelo.rotation.x=-Math.PI/2;suelo.position.y=-.42;suelo.receiveShadow=true;base.add(suelo);
const riaM=new T.MeshBasicMaterial({map:TX.ria,toneMapped:false}),riaV=new T.Color('#a39a86'),riaN=new T.Color('#ffffff');
{const g=new T.PlaneGeometry(12.8,2.7),m=new T.Mesh(g,riaM);m.position.set(0,1.35,Z0-.3);base.add(m)}

/* ---------- muchas piezas iguales ---------- */
const tmpO=new T.Object3D,qq=new T.Quaternion,vv=V3();
function lote(geo,mat,items,padre,modo,W=.3){const m=new T.InstancedMesh(geo,mat,items.length);m.castShadow=modo!='pega';m.receiveShadow=true;m.frustumCulled=false;padre.add(m);
  const c=new T.Color;items.forEach((it,i)=>m.setColorAt(i,c.set(it.c)));let ant=-1;const viejo=modo=='cae';
  return p=>{if(p===ant)return;ant=p;m.visible=viejo?p<1:p>0;if(!m.visible)return;
   for(let i=0;i<items.length;i++){const it=items[i],u=cl((p*(1+W)-it.d)/W);tmpO.position.copy(it.p);if(it.q)tmpO.quaternion.copy(it.q);else tmpO.quaternion.identity();let s=1;
    if(viejo){if(u>0){tmpO.position.addScaledVector(it.n,u*it.v);tmpO.position.y=Math.max(.04,it.p.y+u*.5-u*u*(it.g||3.4));tmpO.quaternion.premultiply(qq.setFromAxisAngle(it.e,u*5));s=1-ss(.72,1,u)}}
    else{const e=sale(u);s=ss(0,.3,u);if(modo=='baja'){tmpO.position.y+=(1-e)*(it.h||1.5);tmpO.quaternion.multiply(qq.setFromAxisAngle(vv.set(1,0,0),(1-e)*1.1))}else{tmpO.position.addScaledVector(it.n,(1-e)*.8);tmpO.quaternion.multiply(qq.setFromAxisAngle(vv.set(0,1,0),(1-e)*1.9))}}
    tmpO.scale.setScalar(s);tmpO.updateMatrix();m.setMatrixAt(i,tmpO.matrix)}
   m.instanceMatrix.needsUpdate=true}}
const eje=()=>V3(az()-.5,az()-.5,az()-.5).normalize();
const hueco=(x,y,m=0)=>HU.some(h=>x>h.x0-m&&x<h.x1+m&&y>h.y0-m&&y<h.y1+m);

/* ==================== LO VIEJO ==================== */
const L={},cosas=[]; // cosas: muebles viejos que salen volando al contenedor
const fuera=(k,clave,d,x,y,z)=>{const g=k.fin(viejo);g.children.forEach(m=>m.geometry.translate(-x,-y,-z));cosas.push({g,clave,d,p:V3(x,y,z),e:eje()})};
// suelos
{const f=(x0,x1,cs)=>{const o=[];for(let x=x0+.2;x<x1;x+=.4)for(let z=Z0+.2;z<Z1;z+=.4){const i=Math.round(x/.4)+Math.round(z/.4);o.push({p:V3(x,.025,z),c:tono(cs[Math.abs(i)%2],(az()-.5)*.05),n:V3((az()-.5),0,(az()-.3)),v:1.4,g:1.4,e:eje(),d:cl((x-x0)/(x1-x0)*.8+az()*.2)})}return o};
 const g=new T.BoxGeometry(.392,.045,.392),m=std({roughness:.55});
 L.sueloB=lote(g,m,f(X0,XA,['#a9745a','#d9c4a4']),viejo,'cae');L.suelo=lote(g,m,f(XA+.1,X1,['#8a5a3d','#cfae7c']),viejo,'cae')}
// alicatado salmón del baño
{const o=[],s=.25,qx=new T.Quaternion().setFromAxisAngle(V3(0,1,0),Math.PI/2);
 for(let y=s/2;y<2;y+=s){for(let x=X0+s/2;x<XA-.05;x+=s)if(!hueco(x,y,.1))o.push({p:V3(x,y,Z0+.02),n:V3(0,0,1),c:Math.abs(y-1.375)<.1?'#8d5a45':tono(C.salmon,(az()-.5)*.05),v:.7,e:eje(),d:cl((2-y)/2*.6+az()*.4)});
  for(let z=Z0+s/2;z<Z1;z+=s)o.push({p:V3(X0+.02,y,z),q:qx,n:V3(1,0,0),c:Math.abs(y-1.375)<.1?'#8d5a45':tono(C.salmon,(az()-.5)*.05),v:.7,e:eje(),d:cl((2-y)/2*.6+az()*.4)})}
 L.azulejo=lote(new T.BoxGeometry(.243,.243,.025),std({roughness:.25}),o,viejo,'cae')}
// pinturas y papeles viejos: se arrancan de arriba abajo
const capa=(rs,ejeP,q,o,esc,p)=>{const c=corte(0,-1,0,3);const m=plano(rs,ejeP,q,std({...o,clippingPlanes:[c]}),esc,p);return k=>{m.visible=k<1;c.constant=mix(3,-.02,k)}};
const viejas={B:[capa(trozos(X0,XA-.05,1.95,HT,HU),'z',Z0+.012,{color:'#cdbb9d',roughness:.95},1,viejo),capa([[Z0,Z1,1.95,HT]],'x+',X0+.012,{color:'#cdbb9d',roughness:.95},1,viejo),capa([[Z0,.5,0,1.05]],'x-',XA-.07,{color:C.salmon,roughness:.3},1,viejo)],
 C:[capa(trozos(XA+.05,XP,0,1.6,HU),'z',Z0+.014,{map:TX.azulejoV,roughness:.35},.8,viejo),capa(trozos(XA+.05,XP,1.6,HT,HU),'z',Z0+.013,{color:'#dccb9c',roughness:.95},1,viejo),capa([[Z0,.5,0,1.05]],'x+',XA+.07,{map:TX.azulejoV,roughness:.35},.8,viejo)],
 W:[capa(trozos(XP,X1,0,HT,HU),'z',Z0+.014,{map:TX.papel,roughness:.9},.62,viejo)],
 P:[capa([[Z0,ZP,0,HT]],'x+',XP+.075,{map:TX.papel,roughness:.9},.62,viejo),capa([[Z0,ZP,0,HT]],'x-',XP-.075,{color:'#dccb9c',roughness:.95},1,viejo)]};
// tabique viejo de ladrillo
{const o=[];for(let j=0;j<12;j++)for(let i=0;i<12;i++){const z=Z0+.117+i*.2333+(j%2?.05:-.02);if(z>ZP)continue;o.push({p:V3(XP,j*.225+.112,z),c:tono(C.ladrillo,(az()-.5)*.1),n:V3(az()-.35,0,az()*.6),v:1.5,g:3.6,e:eje(),d:cl((1-j/12)*.75+az()*.25)})}
 L.tabique=lote(new T.BoxGeometry(.13,.215,.226),std({roughness:.95}),o,viejo,'cae')}
const tapaTab=new K().b(XP,HT,(Z0+ZP)/2,.17,.03,ZP-Z0,C.tinta).fin(viejo);
const pintaTab=plano([[Z0,ZP,0,HT]],'x+',XP+.082,std({color:C.yeso,roughness:.9}),1,viejo);
// baño viejo
fuera(new K().b(-5.5,.05,-2.18,1.7,.52,.74,C.salmon,'bri',.07).b(-5.5,.5,-2.18,1.5,.08,.54,'#b87868','bri',.04).c(-6.2,.62,-2.4,.03,.26,C.cromo,'met'),'B',.1,-5.5,.3,-2.18);
fuera(new K().b(-3.75,.78,-2.3,.62,.2,.5,C.salmon,'bri',.07).c(-3.75,.05,-2.32,.1,.75,C.salmon,'bri',.13).c(-3.75,.96,-2.45,.02,.14,C.cromo,'met'),'B',.25,-3.75,.6,-2.3);
fuera(new K().b(-3.75,1.45,-2.5,.6,.62,.14,'#8a5a3a','sat',.01).b(-3.75,1.5,-2.425,.5,.52,.01,'#9fb1b5','bri').b(-3.75,2.1,-2.45,.5,.08,.1,'#fff3cf','luz'),'B',.05,-3.75,1.7,-2.5);
fuera(new K().b(-5.95,.05,-.7,.5,.36,.36,C.salmon,'bri',.1).b(-5.85,.4,-.7,.56,.06,.42,'#e8d9c8','sat',.03).b(-6.24,.42,-.7,.22,.42,.46,C.salmon,'bri',.04),'B',.4,-6,.4,-.7);
// cocina vieja
{const k=new K;for(let i=0;i<5;i++){const x=-1.85+i*.6;k.b(x,.12,-2.28,.585,.74,.58,C.marron,'sat').b(x,.2,-1.985,.47,.58,.012,'#8f5a36','sat').s(x+.18,.76,-1.97,.022,'#d9b45c','met')}k.b(-.65,.05,-2.28,3,.08,.5,'#3f2a1c').b(-.65,.86,-2.26,3.02,.04,.64,'#d8cdb4','sat').b(-.4,.88,-2.25,.7,.03,.44,C.cromo,'met');fuera(k,'C',.15,-.65,.5,-2.28);
 const a=new K;for(const x of[-1.85,-1.35])a.b(x,1.7,-2.42,.485,.7,.34,C.marron,'sat').b(x,1.76,-2.245,.38,.58,.012,'#8f5a36','sat');a.b(.75,1.7,-2.42,.7,.7,.34,C.marron,'sat').b(.75,1.76,-2.245,.58,.58,.012,'#8f5a36','sat');fuera(a,'C',.05,-.6,2,-2.4);
 fuera(new K().b(-2.45,.05,-2.24,.6,1.55,.62,'#efe9da','bri',.09).b(-2.45,1.12,-1.925,.56,.015,.01,'#b9b19c').b(-2.24,1.2,-1.91,.03,.26,.03,C.cromo,'met'),'C',.35,-2.45,.8,-2.24);
 fuera(new K().b(1.13,.05,-2.24,.54,.84,.58,'#f0ece2','bri',.02).b(1.13,.3,-1.945,.42,.34,.01,'#3b3b3b','bri').c(1,.89,-2.35,.09,.02,'#222').c(1.26,.89,-2.35,.09,.02,'#222').c(1,.89,-2.1,.09,.02,'#222').c(1.26,.89,-2.1,.09,.02,'#222').b(1.13,.89,-2.52,.54,.4,.02,'#f0ece2','bri'),'C',.45,1.13,.45,-2.24);
 fuera(new K().c(1.12,.05,-1.55,.155,.44,C.butano,'sat',.155,24).s(1.12,.49,-1.55,.155,C.butano,'sat',.5).c(1.12,.55,-1.55,.05,.1,'#8a8f94','met').t([1.03,.68,-1.55],[1.21,.68,-1.55],.014,C.butano,'sat'),'C',.6,1.12,.3,-1.55)}
// salón viejo
fuera(new K().b(5.35,.08,.15,.95,.36,2.1,C.marron,'mate',.08).b(5.72,.3,.15,.26,.62,2.1,C.marron,'mate',.1).b(5.3,.3,-.82,.9,.42,.2,'#6a3f25','mate',.08).b(5.3,.3,1.12,.9,.42,.2,'#6a3f25','mate',.08).b(5.2,.44,-.28,.72,.13,.8,'#8c5835','mate',.06).b(5.2,.44,.58,.72,.13,.8,'#8c5835','mate',.06),'M',.2,5.4,.4,.15);
fuera(new K().b(2,.05,-1.1,.5,.55,1.7,'#5f3820','sat',.02).b(2.255,.12,-1.5,.01,.4,.7,'#74482b','sat').b(2.255,.12,-.7,.01,.4,.7,'#74482b','sat').b(1.98,.6,-1.1,.5,.56,.72,'#3a3431','sat',.06).b(2.235,.68,-1.14,.012,.4,.5,'#7f9a94','bri',.005).t([1.95,1.16,-1.1],[1.9,1.6,-1.35],.008,'#999','met').t([1.95,1.16,-1.1],[1.9,1.6,-.85],.008,'#999','met'),'M',.35,2,.5,-1.1);
fuera(new K().b(3.8,.05,.2,.7,.06,1.1,'#5f3820','sat',.02).c(3.8,.05,.2,.05,.34,'#4a2b18').b(3.8,.4,.2,.72,.05,1.15,'#74482b','sat',.02).c(3.8,.45,.2,.13,.06,'#c9a36b','bri',.2),'M',.5,3.8,.3,.2);
fuera(new K().b(2.6,1.35,-2.56,.8,.6,.04,'#8a6a3a','sat').b(2.6,1.4,-2.535,.68,.5,.01,'#5d7a5a').b(2.75,1.5,-2.53,.3,.2,.01,'#c9a878'),'M',.0,2.6,1.65,-2.55);
// electricidad vieja: cable grapado, fluorescente y aplique
fuera(new K().t([2.1,2.45,-2.57],[6.2,2.45,-2.57],.012,'#e8dcc0').t([3.2,2.45,-2.57],[3.2,1.1,-2.57],.012,'#e8dcc0').b(3.2,1,-2.56,.09,.13,.04,'#e8dcc0').b(2.1,1.9,-2.54,.3,.4,.09,'#4a4038','sat',.02).b(2.1,2.02,-2.49,.2,.1,.02,'#d9cfb8'),'E',.2,3.5,2.2,-2.55);
fuera(new K().b(-.4,2.46,-2.5,1.3,.07,.12,'#e8e4d4').b(-.4,2.42,-2.48,1.2,.04,.04,'#f6f3d8','luz').t([-2.8,2.56,-2.57],[1.4,2.56,-2.57],.012,'#e8dcc0'),'E',.35,-.4,2.45,-2.5);
fuera(new K().b(6.1,1.7,-2.55,.12,.2,.06,'#b08a3e','met').s(6.1,1.98,-2.47,.12,'#ffe2a8','luz').t([6.1,1.84,-2.5],[6.1,1.92,-2.47],.012,'#b08a3e','met'),'E',.1,6.1,1.85,-2.5);
// tubería vista vieja
fuera(new K().t([-6.33,1,-2.5],[-6.33,1,2.2],.022,'#8d6b4a','met').t([-6.33,1,-2.5],[-6.33,1.5,-2.5],.022,'#8d6b4a','met').t([-6.33,.05,2.2],[-6.33,1,2.2],.022,'#8d6b4a','met'),'F',.2,-6.33,1,0);
// ventanas viejas
const cristalV=std({color:'#8d9a92',transparent:true,opacity:.42,roughness:.3}),cristalN=std({color:'#dff1fb',transparent:true,opacity:.14,roughness:.02,metalness:.1});
HU.forEach((h,i)=>{const w=h.x1-h.x0,a=h.y1-h.y0,x=(h.x0+h.x1)/2,z=Z0-.06,k=new K,c='#b7b1a4';
 k.b(x,h.y0,z,w,.05,.08,c,'met').b(x,h.y1-.05,z,w,.05,.08,c,'met').b(h.x0+.025,h.y0,z,.05,a,.08,c,'met').b(h.x1-.025,h.y0,z,.05,a,.08,c,'met').b(x,h.y0,z,.06,a,.06,c,'met');
 const n=Math.round(a*.42/.055);for(let j=0;j<n;j++)k.b(x,h.y1-.05-(j+1)*.055,z-.05,w-.06,.048,.03,j%2?'#a5825a':'#99774f');
 k.b(x,h.y1,Z0+.09,w+.2,.24,.2,'#8a6238','sat',.01);
 const g=k.fin(viejo),v=new T.Mesh(new T.PlaneGeometry(w-.08,a-.08),cristalV);v.position.set(x,(h.y0+h.y1)/2,z);g.add(v);g.children.forEach(m=>{m.isMesh&&m.geometry.translate(m.position.x-x,m.position.y-h.y0-a/2,m.position.z-z);m.position.set(0,0,0)});cosas.push({g,clave:'V',d:i*.25,p:V3(x,h.y0+a/2,z),e:eje(),sube:true})});

/* ==================== LO NUEVO ==================== */
const pop=[]; // piezas nuevas que se colocan
const pon=(k,clave,d,w=.3,alto=1.1)=>{const g=k.fin(nuevo);pop.push({g,clave,d,w,alto});return g};
// recorridos de tubos y cables
const mudo={fria:std({color:'#2d8fe0',roughness:.35}),cal:std({color:'#e2402f',roughness:.35}),des:std({color:'#8b98a3',roughness:.5}),cor:std({color:'#f2a51d',roughness:.55})};
const trazos=[];
const trazo=(pts,ra,mat,clave,d,w=.5)=>{const P=pts.map(p=>V3(...p)),cp=new T.CurvePath;let a=P[0];for(let i=1;i<P.length;i++){const b=P[i];if(i<P.length-1){const l1=b.distanceTo(a),l2=b.distanceTo(P[i+1]),q=Math.min(.12,l1/2.2,l2/2.2),e=b.clone().lerp(a,q/l1),f=b.clone().lerp(P[i+1],q/l2);cp.add(new T.LineCurve3(a,e));cp.add(new T.QuadraticBezierCurve3(e,b,f));a=f}else cp.add(new T.LineCurve3(a,b))}
 const seg=Math.max(24,Math.round(cp.getLength()*26)),g=new T.TubeGeometry(cp,seg,ra,8),m=new T.Mesh(g,mat);m.castShadow=true;nuevo.add(m);trazos.push({m,seg,clave,d,w,cp,l:cp.getLength()});return cp};
const zP=Z0+.015,xP=X0+.015;
{const f=mudo.fria,c=mudo.cal,s=mudo.des;
 trazo([[xP,.62,1.9],[xP,.62,-2.55],[X0+.05,.62,zP],[.25,.62,zP]],.026,f,'F',0,.8);
 trazo([[xP,.76,1.9],[xP,.76,-2.5],[X0+.1,.76,zP],[-.25,.76,zP]],.026,c,'F',.08,.8);
 trazo([[xP,.62,-.7],[xP,1.02,-.7]],.02,f,'F',.3,.2);
 trazo([[xP,.62,-1.95],[xP,1.12,-1.95]],.02,f,'F',.42,.2);trazo([[xP,.76,-2.12],[xP,1.12,-2.12],[xP,2.1,-2.12]],.02,c,'F',.42,.3);
 trazo([[-3.68,.62,zP],[-3.68,.95,zP]],.02,f,'F',.55,.2);trazo([[-3.86,.76,zP],[-3.86,.95,zP]],.02,c,'F',.55,.2);
 trazo([[-.3,.62,zP],[-.3,.98,zP]],.02,f,'F',.72,.2);trazo([[-.5,.76,zP],[-.5,.98,zP]],.02,c,'F',.72,.2);trazo([[.25,.62,zP],[.25,.3,zP]],.02,f,'F',.8,.2);
 trazo([[-.4,.5,zP],[-.4,.02,Z0+.12],[-.4,0,-1.5],[-3.2,0,-1.5]],.055,s,'F',.2,.5);trazo([[-3.77,.5,zP],[-3.77,.02,Z0+.12],[-3.77,0,-1.5]],.05,s,'F',.35,.3);
 trazo([[-5.4,0,-2.1],[-5.4,0,-1.5],[-3.2,0,-1.5]],.05,s,'F',.3,.4);trazo([[xP,.25,-.7],[X0+.2,0,-.7],[-3.2,0,-.7],[-3.2,0,-1.55]],.055,s,'F',.25,.5);
 const k=new K().b(X0+.03,.5,2,.08,.4,.36,C.cromo,'sat',.02).c(X0+.1,.62,1.94,.03,.05,'#2d8fe0','sat',.03,12,1).c(X0+.1,.76,1.94,.03,.05,'#e2402f','sat',.03,12,1);pon(k,'F',0,.2)}
{const m=mudo.cor,t=2.55,q=[6.1,1.62,zP];
 trazo([[...q],[6.1,t,zP],[-6.1,t,zP]],.02,m,'E',0,.95);trazo([[6.02,1.62,zP],[6.02,t-.07,zP],[1.95,t-.07,zP]],.02,m,'E',.05,.6);
 for(const[x,y,d]of[[1.15,1.12,.15],[.55,2.3,.2],[-1.65,1.12,.4],[-2.45,.45,.5],[-3.25,1.2,.6],[-3.77,2.15,.7]])trazo([[x,t,zP],[x,y,zP]],.017,m,'E',d,.25);
 for(const[x,y,d]of[[3.25,1.15,.4],[2.95,.35,.42]])trazo([[x,t-.07,zP],[x,y,zP]],.017,m,'E',d,.25);
 trazo([[6.18,1.62,zP],[6.18,.35,zP],[5.95,.35,zP]],.017,m,'E',.2,.3);trazo([[1.95,t-.07,zP],[1.95,.4,zP],[1.75,.4,zP]],.017,m,'E',.5,.3);
 const k=new K().b(6.1,1.42,Z0+.05,.42,.5,.1,C.blanco,'sat',.02).b(6.1,1.6,Z0+.105,.34,.12,.01,'#d3dade','sat');for(let i=0;i<7;i++)k.b(5.96+i*.047,1.63,Z0+.115,.018,.05,.012,i==0?C.butano:C.tinta,'sat');pon(k,'E',.02,.2,.5);
 const e=new K;for(const[x,y]of[[1.15,1.12],[-1.65,1.12],[-3.25,1.2],[3.25,1.15],[2.95,.35],[5.95,.35]])e.b(x-.045,y-.045,Z0+.055,.09,.09,.02,C.blanco,'sat',.005).b(x-.045,y-.045+.02,Z0+.067,.045,.045,.004,'#b9c3ca');pon(e,'E',.75,.2,0)}
// carriles de luz y lámparas
const bom=[];
{const riel=(x0,x1,xs,d)=>{const z=-2.3,k=new K().b((x0+x1)/2,2.52,z,x1-x0,.045,.045,C.negro,'sat');for(const x of[x0+.15,x1-.15])k.b(x,2.53,(z+Z0)/2+.02,.03,.03,Z0*-1+z,C.negro,'sat');
  for(const x of xs)k.c(x,2.33,z,.06,.17,C.negro,'sat',.06,18).c(x,2.322,z,.05,.012,'#fff0c8','luz'),bom.push([x,2.3,z]);pon(k,'E',d,.25,.6)};
 riel(-1.95,1.35,[-1.6,-.3,1],.68);riel(2.2,5.8,[2.7,4,5.3],.75)}
const brillo=new T.SpriteMaterial({map:TX.brillo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false}),halos=G(nuevo);
for(const[x,y,z]of bom){const s=new T.Sprite(brillo);s.position.set(x,y,z+.05);s.scale.setScalar(1.15);halos.add(s)}

// tabique nuevo de pladur y mueble de la tele
const perf=[];{const pf=C.cromo;for(let i=0;i<5;i++){const z=Z0+.05+i*.675;const k=new K().b(XP-.03,0,z,.012,HT,.05,pf,'met').b(XP+.03,0,z,.012,HT,.05,pf,'met').b(XP,0,z-.022,.06,HT,.012,pf,'met');const g=k.fin(nuevo);perf.push(g)}
 const g=new K().b(XP,0,(Z0+ZP)/2,.075,.04,ZP-Z0,pf,'met').b(XP,HT-.04,(Z0+ZP)/2,.075,.04,ZP-Z0,pf,'met').fin(nuevo);perf.push(g)}
const lana=new K().b(XP,.05,(Z0+ZP)/2,.05,HT-.1,ZP-Z0-.06,'#e6c25a').fin(nuevo);
const placas=[];{const f=(z0,z1,s,c)=>{const t=TX.placa(c),m=new T.Mesh(new T.BoxGeometry(.016,HT-.02,z1-z0-.006),std({map:t,roughness:.9}));m.position.set(XP+s*.046,HT/2,(z0+z1)/2);m.castShadow=m.receiveShadow=true;nuevo.add(m);placas.push({m,z:m.position.z})};
 for(const[a,b]of[[Z0,Z0+1.2],[Z0+1.2,Z0+2.4],[Z0+2.4,ZP]]){f(a,b,-1,'#a9c7b2');f(a,b,1,'#d5dbdb')}}
const cPP=corte(0,1,0,0),matPP=std({color:C.yeso,roughness:.88,clippingPlanes:[cPP]});
const pintP=[plano([[Z0,ZP,0,HT]],'x+',XP+.058,matPP,1,nuevo),plano([[Z0,ZP,0,HT]],'x-',XP-.058,matPP,1,nuevo)];
const cantoP=new K().b(XP,0,ZP+.004,.115,HT,.008,C.yeso).b(XP,HT,(Z0+ZP)/2,.14,.03,ZP-Z0+.02,C.tinta).fin(nuevo);
{const k=new K,x=XP+.06,p=.32,c='#dfeaf0',q=(z0,z1,y0,y1,d=p,cc=c)=>k.b(x+d/2,y0,(z0+z1)/2,d,y1-y0,z1-z0,cc);
 q(-2.3,.1,.07,.55);q(-2.3,.1,2.05,HT-.02);q(-2.3,-2.2,.55,2.05);q(-.55,-.45,.55,2.05);q(0,.1,.55,2.05);q(-.45,0,1.02,1.07);q(-.45,0,1.53,1.58);q(-2.2,-.55,.55,2.05,.03,'#b5cad6');
 k.b(x+.06,.78,-1.38,.05,.86,1.46,C.negro,'bri',.01).b(x+.1,2.02,-1.38,.03,.02,1.6,'#ffe3b0','luz').b(x+.05,1.99,-.22,.03,.02,.42,'#ffe3b0','luz');
 k.b(x+.16,1.07,-.3,.14,.22,.1,C.butano,'sat',.01).b(x+.16,1.07,-.17,.14,.19,.06,C.petrol,'sat',.01).c(x+.16,1.58,-.22,.06,.2,'#e9b872','bri',.035).b(x+.16,.55,-.24,.2,.2,.24,'#c9d6dd','sat',.02);
 pon(k,'P',.8,.25,.5)}

// ventanas nuevas
HU.forEach((h,i)=>{const w=h.x1-h.x0,a=h.y1-h.y0,x=(h.x0+h.x1)/2,z=Z0-.05,k=new K,c='#2b3842',t=.075;
 k.b(x,h.y0,z,w,t,.1,c,'sat',.008).b(x,h.y1-t,z,w,t,.1,c,'sat',.008).b(h.x0+t/2,h.y0,z,t,a,.1,c,'sat',.008).b(h.x1-t/2,h.y0,z,t,a,.1,c,'sat',.008);
 if(i)k.b(x,h.y0,z+.01,.1,a,.1,c,'sat',.008).b(x+.075,h.y0+a*.45,z+.075,.02,.14,.02,C.cromo,'met',.005);
 k.b(x,h.y0-.035,Z0+.05,w+.1,.035,.16,C.blanco,'sat',.006);
 const g=k.fin(nuevo),v=new T.Mesh(new T.PlaneGeometry(w-.1,a-.1),cristalN);v.position.set(x,(h.y0+h.y1)/2,z);g.add(v);pop.push({g,clave:'V',d:.05+i*.3,w:.35,alto:0,frente:2.2})});
const hazM=new T.MeshBasicMaterial({color:'#fff1c9',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false}),haces=G(nuevo);
{const P=[];for(const h of HU.slice(1)){const f=.95,dx=.26,z=Z0+.05,q=(a,b,c,d)=>P.push(...a,...b,...c,...a,...c,...d),A=[h.x0+.08,h.y1-.08,z],Bb=[h.x1-.08,h.y1-.08,z],D=[h.x0+.08,h.y0+.05,z],E=[h.x1-.08,h.y0+.05,z],s=p=>[p[0]+p[1]*dx,.085,p[2]+p[1]*f];q(s(A),s(Bb),s(E),s(D));q(A,Bb,s(Bb),s(A));q(D,E,s(E),s(D))}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.Mesh(g,hazM);m.renderOrder=6;haces.add(m)}

// baño nuevo
{const o=[],w=.1,h=.3,qx=new T.Quaternion().setFromAxisAngle(V3(0,1,0),Math.PI/2),col=()=>tono('#2f8791',(az()-.5)*.13);
 for(let y=h/2;y<HT;y+=h){for(let x=X0+.05;x<XA-.06;x+=w)if(!hueco(x,y,.03))o.push({p:V3(x,y,Z0+.055),n:V3(0,0,1),c:col(),d:cl((x-X0)/3.5*.45+.4+y/HT*.15)});
  for(let z=Z0+.1;z<1.15;z+=w)o.push({p:V3(X0+.055,y,z),q:qx,n:V3(1,0,0),c:col(),d:cl((1.15-z)/3.7*.45+y/HT*.12)})}
 const t=lote(new RoundedBoxGeometry(.094,.294,.022,1,.006),std({roughness:.16}),o,nuevo,'pega',.22);L.azulejoN=t;
 const g=[];for(let x=X0+.25;x<XA;x+=.5)for(let z=Z0+.26;z<Z1;z+=.52)g.push({p:V3(Math.min(x,XA-.25),.045,z),c:tono('#c9d2d6',(az()-.5)*.03),d:cl((z-Z0)/5.2*.8+az()*.1),h:.9});
 L.sueloBN=lote(new T.BoxGeometry(.492,.05,.512),std({roughness:.4}),g,nuevo,'baja')}
const cPB=corte(1,0,0,0),pintaB=[plano([[1.15,Z1,0,HT]],'x+',X0+.05,std({color:C.yeso,roughness:.9}),1,nuevo),plano([[Z0,.5,0,1.05]],'x-',XA-.075,std({color:'#2f8791',roughness:.25}),1,nuevo)];
pon(new K().b(-5.62,.07,-2.1,1.45,.045,.88,C.blanco,'sat',.015).b(-5.62,.112,-2.1,.5,.006,.06,C.cromo,'met'),'B',.5,.2,.6);
{const k=new K,v=new T.Mesh(new T.BoxGeometry(.012,1.95,.9),std({color:'#cfeaf2',transparent:true,opacity:.22,roughness:.03}));k.b(-4.88,.1,-2.52,.03,1.98,.03,C.negro,'sat').b(-4.88,2.06,-2.1,.022,.022,.9,C.negro,'sat');const g=pon(k,'B',.68,.2,.9);v.position.set(-4.88,1.08,-2.1);g.add(v)}
pon(new K().t([X0+.12,1,-2.05],[X0+.12,2.2,-2.05],.016,C.negro,'sat').t([X0+.12,2.2,-2.05],[X0+.5,2.2,-2.05],.016,C.negro,'sat').c(X0+.52,2.16,-2.05,.14,.025,C.negro,'sat').b(X0+.13,1.04,-2.05,.1,.05,.26,C.negro,'sat',.015),'B',.74,.18,.3);
pon(new K().b(-3.77,.42,-2.3,1.02,.42,.46,C.roble,'sat',.012).b(-3.77,.62,-2.068,1,.008,.006,'#8a6238').b(-3.77,.84,-2.29,1.06,.05,.5,C.blanco,'bri',.015).b(-3.77,.885,-2.27,.5,.012,.3,'#dfe6e9','bri',.005).t([-3.77,.88,-2.46],[-3.77,1.1,-2.46],.014,C.negro,'sat').t([-3.77,1.1,-2.46],[-3.77,1.1,-2.32],.014,C.negro,'sat'),'B',.6,.2,.5);
pon(new K().c(-3.77,1.62,Z0+.085,.41,.02,'#ffe9c2','luz',.41,48,2).c(-3.77,1.62,Z0+.1,.37,.03,'#cfe2ea','bri',.37,48,2),'B',.8,.18,.3);
pon(new K().b(X0+.32,.3,-.7,.52,.3,.36,C.blanco,'bri',.12).b(X0+.32,.59,-.7,.53,.035,.38,C.blanco,'bri',.017).b(X0+.075,1.02,-.7,.02,.16,.25,C.cromo,'met',.008),'B',.66,.2,.5);
pon(new K().t([X0+.12,1.2,.3],[X0+.12,1.2,.9],.013,C.negro,'sat').b(X0+.13,.72,.6,.035,.5,.42,C.butano,'mate',.015).c(-3.15,.07,.9,.17,.3,'#dce5e8','sat',.21).s(-3.15,.62,.9,.27,C.planta,'mate',1.15).s(-3.05,.85,.8,.16,'#66a06f','mate',1.1),'B',.85,.15,.6);

// suelo en espiga
{const o=[],w=.15,n=6,c45=Math.SQRT1_2,cx=1.8;const mete=(a,b,rot)=>{const x=(a-b)*c45*w+cx,z=(a+b)*c45*w;if(x<XA-.4||x>X1+.4||z<Z0-.4||z>Z1+.4)return;const q=new T.Quaternion().setFromAxisAngle(V3(0,1,0),rot?-Math.PI/4+Math.PI/2:-Math.PI/4);o.push({p:V3(x,.045,z),q,c:tono(C.roble,(az()-.5)*.12),d:cl((X1-x)/9.3*.7+(z-Z0)/5.2*.25+az()*.05),h:1.3})};
 for(let s=-90;s<90;s++)for(let m=-8;m<8;m++){mete(s+n/2+2*n*m,s+.5,false);mete(s+n+.5+2*n*m,s-n/2+1,true)}
 const cp=[corte(1,0,0,-(XA+.06)),corte(-1,0,0,X1),corte(0,0,1,-Z0),corte(0,0,-1,Z1)];
 L.espiga=lote(new T.BoxGeometry(.895,.05,.146),std({roughness:.42,clippingPlanes:cp,clipShadows:true}),o,nuevo,'baja')}
const rodap=pon(new K().b((XP+HU[2].x0)/2+.05,.07,Z0+.06,HU[2].x0-XP-.1,.09,.02,C.blanco,'sat').b((X1+HU[2].x1)/2,.07,Z0+.06,X1-HU[2].x1,.09,.02,C.blanco,'sat'),'W',.85,.15,0);
// pintura nueva del salón, con rodillo
const cPW=corte(-1,0,0,0),pintW=plano(trozos(XP,X1,0,HT,HU),'z',Z0+.05,std({color:C.yeso,roughness:.88,clippingPlanes:[cPW]}),1,nuevo);
const rodillo=new K().c(0,0,0,.055,.34,C.yeso,'mate',.055,18,1).t([.2,0,0],[.2,0,.12],.01,'#666','met').t([.2,0,.12],[0,-.1,.12],.01,'#666','met').t([0,-.1,.12],[0,-1.15,.62],.016,C.butano,'sat').fin(nuevo);
// cocina nueva
const cPC=corte(-1,0,0,0),pintC=plano(trozos(XA+.05,XP-.06,0,HT,HU),'z',Z0+.05,std({color:C.yeso,roughness:.88,clippingPlanes:[cPC]}),1,nuevo),pintCA=plano([[Z0,.5,0,1.05]],'x+',XA+.075,std({color:C.yeso,roughness:.88}),1,nuevo);
{const o=[];for(let x=-2.05;x<1.5;x+=.1)for(let y=.98;y<1.56;y+=.1)if(!hueco(x,y,.05))o.push({p:V3(x,y,Z0+.07),n:V3(0,0,1),q:new T.Quaternion().setFromEuler(new T.Euler((az()-.5)*.05,(az()-.5)*.05,0)),c:tono('#eef4f3',(az()-.6)*.07),d:cl((x+2.05)/3.6*.8+.1)});
 const f=lote(new RoundedBoxGeometry(.095,.095,.02,1,.006),std({roughness:.12}),o,nuevo,'pega');L.zellige=f}
{const y=.07,fr=C.petrol;[-1.8,-1.2,-.6,0,.6].forEach((x,i)=>{const k=new K().b(x+.05,y,-2.26,.6,.08,.5,C.tinta).b(x+.05,y+.08,-2.27,.598,.76,.58,fr,'sat',.004).b(x+.05,y+.1,-1.975,.584,i%2?.36:.72,.018,tono(fr,.02),'sat',.006);if(i%2)k.b(x+.05,y+.47,-1.975,.584,.35,.018,tono(fr,.02),'sat',.006);k.b(x+.05,y+.795,-1.962,.3,.012,.02,C.cromo,'met');pon(k,'C',.12+i*.06,.2,1.2)});
 pon(new K().b(1.27,y,-2.27,.6,.08,.5,C.tinta).b(1.27,y+.08,-2.27,.598,.76,.58,C.negro,'bri',.006).b(1.27,y+.2,-1.972,.48,.42,.012,'#39444e','bri',.004).b(1.27,y+.69,-1.955,.46,.018,.03,C.cromo,'met',.006),'C',.44,.2,1.2);
 pon(new K().b(-2.46,y,-2.26,.66,2.12,.64,'#d9e0e4','met',.02).b(-2.46,y+.82,-1.935,.64,.012,.012,'#8d989f').b(-2.72,y+.95,-1.92,.02,.6,.025,'#8d989f','met').b(-2.72,y+.2,-1.92,.02,.5,.025,'#8d989f','met'),'C',.06,.2,1.4);
 pon(new K().b(-.27,y+.845,-2.265,3.72,.045,.66,C.roble,'sat',.008).b(-.4,y+.875,-2.25,.62,.018,.42,'#c3ccd1','met',.02).t([-.4,y+.88,-2.5],[-.4,y+1.18,-2.5],.014,C.cromo,'met').t([-.4,y+1.18,-2.5],[-.4,y+1.16,-2.3],.014,C.cromo,'met').b(1.22,y+.888,-2.26,.56,.01,.46,C.negro,'bri',.004),'C',.52,.2,.9);
 const a=new K;for(const x of[-1.85,-1.38])a.b(x,1.6,-2.38,.462,.78,.36,C.blanco,'sat',.006);a.b(.55,1.6,-2.38,.42,.78,.36,C.blanco,'sat',.006).b(1.17,1.75,-2.36,.62,.63,.4,C.blanco,'sat',.006).b(1.17,1.68,-2.34,.62,.07,.44,C.negro,'sat',.006).b(-1.62,1.585,-2.42,.9,.012,.03,'#ffe3b0','luz').b(.55,1.585,-2.42,.38,.012,.03,'#ffe3b0','luz');pon(a,'C',.62,.2,.8);
 pon(new K().b(-.4,y,.55,1.9,.88,.62,C.blanco,'sat',.008).b(-.4,y+.88,.55,2.06,.05,.82,C.roble,'sat',.01).c(-.9,y+.93,.5,.17,.05,'#dfe9ee','bri',.21).s(-.95,y+1,.46,.07,C.butano,'sat').s(-.83,y+1,.5,.07,'#f2a51d','sat').s(-.9,y+1.01,.6,.065,C.butano,'sat').b(.2,y+.93,.5,.34,.03,.24,'#8a5a36','sat',.01),'C',.74,.2,.9);
 for(const x of[-.85,0]){const k=new K().c(x,y+.62,1.2,.19,.06,C.butano,'sat',.19,28);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])k.t([x+a*.13,y+.62,1.2+b*.13],[x+a*.18,y,1.2+b*.18],.013,C.negro,'sat');pon(k,'C',.86,.14,.8)}}
// salón nuevo
pon(new K().b(3.95,.072,.1,1.9,.018,2.3,'#e8eef1','mate',.009).b(3.95,.075,.1,1.6,.02,2,'#cfdfe8','mate',.009),'M',.1,.25,.5);
pon(new K().b(5.35,.17,.1,.92,.26,2.2,C.celeste,'mate',.08).b(5.72,.3,.1,.24,.5,2.2,C.celeste,'mate',.1).b(5.32,.3,-.94,.86,.28,.18,C.celeste,'mate',.08).b(5.32,.3,1.14,.86,.28,.18,C.celeste,'mate',.08).b(5.2,.41,-.42,.68,.13,.9,'#a5d5f3','mate',.05).b(5.2,.41,.6,.68,.13,.9,'#a5d5f3','mate',.05).b(5.48,.55,-.6,.14,.36,.38,C.butano,'mate',.07,.2).b(5.48,.55,.75,.14,.36,.38,C.yeso,'mate',.07,-.2).c(4.98,.07,-.85,.02,.1,C.negro).c(4.98,.07,1.05,.02,.1,C.negro),'M',.3,.3,1);
pon(new K().c(3.85,.38,.1,.42,.035,C.roble,'sat',.42,40).c(3.85,.09,.1,.05,.3,C.negro,'sat',.05).c(3.85,.09,.1,.22,.02,C.negro,'sat',.22,30).b(3.9,.415,.15,.26,.03,.19,C.petrol,'sat',.005,.4).c(3.7,.415,-.05,.05,.11,C.blanco,'bri',.06),'M',.5,.25,.8);
pon(new K().c(6.05,.07,-2.15,.17,.32,C.yeso,'sat',.21).c(6.05,.38,-2.15,.02,.7,'#6d5236').s(6.05,1.25,-2.15,.32,C.planta,'mate',1.15).s(5.92,1,-2.02,.2,'#66a06f','mate').s(6.16,1.05,-2.0,.2,'#427a50','mate').s(6.02,1.58,-2.2,.2,'#66a06f','mate'),'M',.65,.25,.8);
pon(new K().b(2.75,1.4,Z0+.075,.5,.66,.03,C.tinta,'sat',.004).b(2.75,1.43,Z0+.092,.44,.6,.004,C.celeste).c(2.82,1.82,Z0+.096,.09,.004,C.butano,'mate',.09,30,2).b(2.75,1.43,Z0+.095,.44,.2,.004,C.petrol),'M',.75,.2,.3);

/* ---------- cubierta ---------- */
const techo=G(nuevo);const hx=6.9,hz=3.35,al=1.55,pend=Math.atan2(al,hz),lar=Math.hypot(al,hz);
const vigas=[],faldon=[];
{for(let i=0;i<=10;i++){const x=-hx+.15+i*(hx*2-.3)/10,k=new K;for(const s of[-1,1])k.t([x,0,s*hz],[x,al,0],.05,C.madera);k.t([x,.02,-hz+.1],[x,.02,hz-.1],.04,C.madera);vigas.push(k.fin(techo))}
 const k=new K;k.b(0,al-.06,0,hx*2,.14,.1,C.madera);vigas.push(k.fin(techo));
 const cT1=corte(-1,0,0,0);faldon.push(cT1);const g=G(techo);for(const s of[-1,1]){const a=new T.Mesh(new T.BoxGeometry(hx*2,.04,lar),std({color:'#d8b27c',roughness:.9,clippingPlanes:[cT1]})),cT2=faldon[1]||(faldon[1]=corte(-1,0,0,0)),b=new T.Mesh(new T.BoxGeometry(hx*2-.02,.02,lar-.02),std({color:'#2c3f55',roughness:.7,clippingPlanes:[cT2]}));
  for(const[m,h]of[[a,.07],[b,.1]]){m.rotation.x=s*pend;m.position.set(0,al/2+h*Math.cos(pend),s*hz/2+s*h*Math.sin(pend));m.castShadow=m.receiveShadow=true;g.add(m)}}
 const o=[],qa=s=>new T.Quaternion().setFromEuler(new T.Euler(s*pend-Math.PI/2,0,0)),nx=54,nl=9;for(const s of[1,-1])for(let j=0;j<nl;j++)for(let i=0;i<nx;i++){const u=(j+.5)/nl,x=-hx+.13+i*(hx*2-.26)/(nx-1);const y=al*u+.115*Math.cos(pend),z=s*(hz*(1-u)+.115*Math.sin(pend)+.03);
  if(s>0&&x>1.4&&x<3&&u>.33&&u<.8)continue;o.push({p:V3(x,y,z),q:qa(s),c:tono(C.teja,(az()-.5)*.13),d:cl(u*.55+(x+hx)/(2*hx)*.4),h:2})}
 const cg=new T.CylinderGeometry(.112,.125,lar/nl+.07,8,1,true,-Math.PI/2,Math.PI);
 L.teja=lote(cg,std({roughness:.8,side:T.DoubleSide}),o,techo,'baja',.25)}
const remate=G(techo);{const k=new K;k.t([-hx,al+.17,0],[hx,al+.17,0],.13,tono(C.teja,-.05)).t([-hx,.02,hz+.1],[hx,.02,hz+.1],.07,C.cromo,'met').t([hx-.1,.02,hz+.1],[hx-.1,-.55,hz-.2],.04,C.cromo,'met').b(-4.2,al-.2,-.9,.7,1.25,.6,'#e8e2dc').b(-4.2,al+1.05,-.9,.86,.08,.76,C.tinta);
 const g=k.fin(remate),v=new T.Mesh(new T.BoxGeometry(1.3,.1,1.1),std({color:C.negro,roughness:.4})),c=new T.Mesh(new T.BoxGeometry(1.14,.11,.94),std({color:'#9fd0ee',roughness:.05,metalness:.3}));const u=.55;for(const m of[v,c]){m.rotation.x=pend;m.position.set(2.2,al*u+.17*Math.cos(pend),hz*(1-u)+.17*Math.sin(pend));m.castShadow=true;remate.add(m)}c.position.y+=.012;c.position.z+=.004}

/* ---------- contenedor de escombro y operario ---------- */
const cont=G();{const k=new K,c=C.butano,w=3.1,d=1.5,h=1;for(const s of[-1,1])k.b(0,0,s*d/2,w,h,.07,c,'sat').b(0,h-.02,s*d/2,w+.2,.08,.12,tono(c,-.06),'sat');for(const s of[-1,1]){k.b(s*(w/2),0,0,.07,h,d,c,'sat',0,0,-s*.12).b(s*(w/2+.06),h-.02,0,.12,.08,d+.12,tono(c,-.06),'sat')}k.b(0,.02,0,w,.06,d,tono(c,-.1),'sat');for(let i=-2;i<=2;i++)k.b(i*.62,.05,d/2+.05,.07,h-.1,.05,tono(c,-.05),'sat');k.fin(cont);
 const t=lienzo(512,96,(x,w,h)=>{x.fillStyle=C.butano;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 84px "Sofia XC",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('RENOVAGAL',w/2,h/2+4)},false),m=new T.Mesh(new T.PlaneGeometry(1.8,.34),std({map:t,roughness:.6}));m.position.set(0,.52,d/2+.082);cont.add(m)}
const monton=G(cont);{const k=new K;for(let i=0;i<46;i++){const a=(az()-.5)*2.7,b=(az()-.5)*1.15,y=.45+(1-Math.abs(a)/1.6)*.55*az();k.b(a,y,b,.16+az()*.3,.08+az()*.14,.14+az()*.24,[C.ladrillo,C.salmon,'#d9c4a4','#b7b5b0',C.marron,'#a9745a'][i%6],'mate',0,az()*3,az()-.5)}k.b(0,.1,0,2.8,.5,1.3,'#a89c90');k.fin(monton)}
const oper=G();{const k=new K,o=C.butano,p='#27465e',pi='#d9a27e';for(const s of[-1,1])k.cap(s*.1,.42,0,.085,.58,p).b(s*.1,0,.04,.14,.1,.27,C.negro,'mate',.03);k.cap(0,1.12,0,.19,.34,o).b(0,.82,.0,.36,.12,.27,p,'mate',.05).b(0,1.02,.17,.24,.26,.05,p,'mate',.02).s(0,1.58,0,.135,pi).s(0,1.63,0,.155,'#f4f7f8','sat',.85).c(0,1.615,.05,.175,.02,'#f4f7f8','sat',.175,24).cap(.27,1.17,.12,.06,.36,o,'mate',-1,.25).cap(-.26,1.05,.04,.06,.38,o,'mate',-.25,-.15).s(.31,1.06,.36,.065,pi).s(-.29,.82,.1,.065,pi);k.fin(oper)}

/* ==================== AVANCES ==================== */
const CL=['F','E','P','V','B','S','W','C','T','M'];
const q=Object.fromEntries(CL.map(k=>[k,0])); // estado actual
const obra=t=>{const D=(a,b)=>lin(a,b,t),n={F:[1.58,2.3],E:[2.58,3.3],P:[3.52,4.32],B:[5.5,6.35],S:[6.5,7.2],W:[6.9,7.38],C:[7.5,8.3],M:[8.2,8.6]},v={};
  const d={F:[.9,1.3],E:[.72,1.1],P:[1,1.45],B:[.72,1.35],S:[.95,1.42],W:[.72,1.1],C:[.78,1.3],M:[.7,1.15]};
  for(const k in n)v[k]=.45*D(...d[k])+.55*D(...n[k]);v.V=.45*D(4.45,4.72)+.55*D(4.7,5.28);v.T=t<8.5?0:.45+.55*D(8.5,9.32);return v};
const destino=V3(),pc=V3();
function pose(v,o={}){ // v: avances · o.partido: lo viejo entero y lo nuevo entero (comparador)
 const O=k=>o.partido?0:cl(v[k]/.45),N=k=>o.partido?1:cl((v[k]-.45)/.55);
 // viejo
 L.sueloB(O('B'));L.suelo(O('S'));L.azulejo(O('B'));L.tabique(ss(.2,1,O('P')));tapaTab.visible=O('P')<=0;pintaTab.visible=!o.partido&&N('W')>.9&&O('P')<=0;
 for(const k in viejas)viejas[k].forEach(f=>f(k=='P'?ss(0,.35,O(k)):k=='B'||k=='C'?ss(0,.6,O(k)):ss(0,.9,O(k))));
 for(const c of cosas){const u=cl((O(c.clave)-c.d*.55)/.45);c.g.visible=u<1;if(!c.g.visible)continue;c.g.position.copy(c.p);c.g.quaternion.identity();c.g.scale.setScalar(1);if(u>0){const e=u*u*(3-2*u);if(o.cont&&!c.sube)destino.copy(cont.position).setY(.9);else destino.copy(c.p).add(tmpV.set(0,c.sube?2.4:1.3,c.sube?1.2:1));c.g.position.lerp(destino,e);c.g.position.y+=Math.sin(u*Math.PI)*(o.cont?2.6:.6);c.g.quaternion.setFromAxisAngle(c.e,e*(o.cont?3.2:1.4));c.g.scale.setScalar(o.cont&&!c.sube?mix(1,.32,ss(.55,1,u)):1-ss(.45,1,u))}}
 // tubos y cables
 for(const z of trazos){const u=ss(0,1,cl((N(z.clave)*(1+z.w)-z.d)/z.w));z.m.visible=u>0;z.m.geometry.setDrawRange(0,Math.floor(z.seg*u)*48)}
 // piezas que se colocan
 for(const p of pop){const u=cl((N(p.clave)*1.001-p.d*(1-p.w*.0))/p.w);p.g.visible=u>0;if(u>0){const e=u<1?bota(u):1;p.g.position.set(0,(1-e)*p.alto,(1-e)*(p.frente||0));const s=ss(0,.35,u);p.g.scale.set(1,1,1);if(s<1)p.g.scale.setScalar(Math.max(.001,s))}}
 halos.visible=N('E')>.92;
 // pladur
 const p=N('P');perf.forEach((g,i)=>{const u=sale(lin(.02+i*.05,.16+i*.05,p));g.visible=u>0;g.scale.y=u||.001});lana.visible=p>.36&&p<.75;
 placas.forEach((c,i)=>{const a=i%2?.42+(i>>1)*.06:.28+(i>>1)*.05,u=sale(lin(a,a+.13,p));c.m.visible=u>0;c.m.position.z=c.z+(1-u)*4;c.m.position.y=HT/2+(1-u)*.3;c.m.rotation.x=(1-u)*.25});
 const pp=o.partido?1:ss(.72,.88,p);pintP.forEach(m=>m.visible=pp>0);cPP.normal.set(0,-1,0);cPP.constant=pp*HT+.001;cantoP.visible=p>.9;
 // baño, suelo, pintura, cocina
 const b=N('B');L.sueloBN(lin(0,.4,b));L.azulejoN(lin(.05,.68,b));pintaB.forEach(m=>m.visible=b>.3);
 L.espiga(N('S'));
 const w=o.partido?1:ss(0,.85,N('W'));pintW.visible=w>0;cPW.constant=mix(XP,X1+.05,w);rodillo.visible=w>.01&&w<.99&&!o.partido;if(rodillo.visible)rodillo.position.set(mix(XP,X1,w)-.12,1.45+Math.sin(w*42)*.85,Z0+.12);
 const c=N('C'),cp=o.partido?1:ss(0,.22,c);pintC.visible=pintCA.visible=cp>0;cPC.constant=mix(XA,XP,cp);L.zellige(lin(.48,.8,c));
 // ventanas: entra la ría y la luz
 const vn=N('V');riaM.color.copy(riaV).lerp(riaN,ss(.1,.7,vn));hazM.opacity=ss(.55,1,vn)*(o.dia??1)*.17;haces.visible=hazM.opacity>.004;
 // cubierta
 const t=N('T');techo.visible=t>0&&!o.partido;if(techo.visible){techo.position.set(0,HT+.1+(o.alza||0)+(1-sale(lin(0,.25,t)))*3,0);vigas.forEach((g,i)=>{const u=sale(lin(i*.012,.1+i*.012,t));g.visible=u>0;g.position.y=(1-u)*2});
  faldon[0].constant=mix(-hx-.1,hx+.1,ss(.22,.4,t));faldon[1].constant=mix(-hx-.1,hx+.1,ss(.32,.5,t));L.teja(lin(.42,.95,t));const u=ss(.9,1,t);remate.visible=u>0;remate.position.y=(1-u)*1.2}
}
const tmpV=V3();

/* ---------- cámara ---------- */
// p punto de interés · H metros de alto en pantalla · a giro · e elevación · f/g posición en pantalla · m: móvil
const KC=[{p:[0,.9,0],H:9.3,a:11,e:23,f:.5,g:.665,mH:14.2,mg:.715,mp:[-1.2,.9,0]},{p:[0,.8,1.2],H:12,a:18,e:27,f:.6,g:.68,mH:20,mg:.45},{p:[-3.2,1,-.4],H:7.9,a:13,e:23,f:.62,g:.7,mH:11.5,mg:.44,mp:[-4,1,-.4]},{p:[1.3,1.25,-.6],H:8.7,a:9,e:15,f:.62,g:.68,mH:13.5,mg:.42,mp:[1.6,1.25,-.6]},{p:[2.7,1.2,-.7],H:8,a:30,e:18,f:.63,g:.75,mH:10.8,mg:.465,mp:[2.6,1.25,-.7]},
 {p:[2.6,1.15,-.8],H:8.2,a:-8,e:17,f:.62,g:.7,mH:11,mg:.42,mp:[3.2,1.15,-.8]},{p:[-4.3,1.05,-1],H:6.6,a:12,e:23,f:.62,g:.71,mH:9.6,mg:.48},{p:[2.3,.6,0],H:9.2,a:-13,e:35,f:.62,g:.7,mH:13.6,mg:.475,mp:[3,.6,0]},{p:[-.5,1.05,-.8],H:6.8,a:-9,e:20,f:.62,g:.71,mH:10,mg:.47},{p:[0,1.9,0],H:13.4,a:20,e:25,f:.6,g:.68,mH:21,mg:.42},{p:[0,1.7,0],H:15.6,a:13,e:25,f:.735,g:.56,mH:24,mg:.23}];
let W=1,H=1,movil=false,sucio=true;const dir=V3(),arr=V3(),der=V3(),obj=V3(),raton={x:0,y:0,sx:0,sy:0};
const talla=()=>{W=cv.clientWidth;H=cv.clientHeight;movil=W<760||W/H<.8;r.setPixelRatio(Math.min(devicePixelRatio,movil?1.75:1.8));r.setSize(W,H,false);cam.aspect=W/H;if(!movil){const p=Math.min(W*.45,620);KC[10].f=(W+p)/2/W;KC[10].H=14.8*H/(W-p)}sucio=true;letras()};
const EP=.62,camT=t=>{const i=cl(Math.floor(t),0,KC.length-1),A=KC[i],Z=KC[Math.min(i+1,KC.length-1)],k=ss(1-EP,.97,t-i),n=(o,c)=>movil&&o['m'+c]!=null?o['m'+c]:o[c],m=c=>mix(n(A,c),n(Z,c),k);
 const an=o=>movil||o===KC[10]?1:Math.pow(Math.max(1,1.62*H/W),.75),Hh=Math.exp(mix(Math.log(n(A,'H')*an(A)),Math.log(n(Z,'H')*an(Z)),k)),e=(m('e')+raton.sy*2.5)*Math.PI/180,a=(m('a')+raton.sx*4)*Math.PI/180;
 dir.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));der.set(Math.cos(a),0,-Math.sin(a));arr.crossVectors(dir,der);obj.set(...n(A,'p')).lerp(tmpV.set(...n(Z,'p')),k);
 obj.addScaledVector(der,(.5-(movil?.5:m('f')))*Hh*W/H).addScaledVector(arr,(m('g')-.5)*Hh);const d=Hh/(2*Math.tan(7*Math.PI/180));cam.position.copy(obj).addScaledVector(dir,d);cam.up.copy(arr);cam.lookAt(obj);cam.near=Math.max(1,d-30);cam.far=d+40;cam.updateProjectionMatrix()};

/* ---------- fondo y rótulos ---------- */
const FON=[['#8fc9ee','#10263b'],['#dbe0e3','#f26b1d'],['#123f5e','#8fc9ee'],['#10263b','#ffc545'],['#bcd8c6','#2f6e58'],['#6db8e8','#ffffff'],['#f8cdb9','#d9512a'],['#eaeff2','#b67a45'],['#f26b1d','#ffffff'],['#8fc9ee','#b5472a'],['#e2eef5','#10263b']].map(p=>p.map(c=>new T.Color(c)));
const hojas=$$('.hoja'),pals=$$('#rotulo span'),cA=new T.Color,cB=new T.Color,cv0=new T.Color('#c8c0ae');
let fs=[];const letras=()=>{fs=pals.map(s=>{s.style.fontSize='100px';const w=s.offsetWidth;const f=Math.min((W*(movil?.92:.95))/w*100,H*(movil?.3:.4));s.style.fontSize=f+'px';return f})};
const fondo=t=>{const i=cl(Math.floor(t),0,10),k=ss(.45,.8,t-i),j=Math.min(i+1,10);cA.copy(FON[i][0]).lerp(FON[j][0],k);const h='#'+cA.getHexString();document.body.style.backgroundColor=h;document.documentElement.style.setProperty('--fondo',h);
 document.body.classList.toggle('claro',t>1.62&&t<3.62);
 hojas.forEach((h,n)=>{const o=1-ss(.44,.62,t-(n+1));h.style.opacity=o;h.style.visibility=o<.02?'hidden':'visible'});
 pals.forEach((s,n)=>{const d=t-(n+1),y=d<0?1-ss(-.55,-.12,d):-ss(.38,.8,d);s.style.visibility=Math.abs(y)>=1?'hidden':'visible';s.style.transform=`translateY(${y*108}%)`;s.style.color='#'+cB.copy(FON[n+1][1]).getHexString()})};

/* ---------- scroll, comparador y configurador ---------- */
const st=$$('.et'),corteEl=$('#corte'),rango=$('#comparar'),conf=$('#tuobra'),fin=$('#claro'),antesF=$('#antes');
let sCorte=quieto?.5:.94,sObj=.47;
const meta=()=>{const y=scrollY;let t=0;for(let i=0;i<st.length;i++){const a=st[i].offsetTop,h=st[i].offsetHeight;if(y>=a)t=i+cl((y-a)/h)}return Math.min(t,10)};
const enConf=t=>t>9.62;
const quiero=()=>{const v={},s=window.renovagal?.elegido||new Set;for(const k of CL)v[k]=s.has(k)?1:0;if(s.has('W')||s.has('S'))v.M=1;if(!s.has('T'))v.T=0;return v};
const sigue=(v,dt,vel)=>{let mueve=false;for(const k of CL){const d=v[k]-q[k];if(Math.abs(d)>1e-4){q[k]+=cl(d,-dt*vel,dt*vel);mueve=true}else q[k]=v[k]}return mueve};
const bolas=[];{const g=new T.SphereGeometry(.05,10,8),mats={F:new T.MeshBasicMaterial({color:'#d9f1ff',toneMapped:false}),E:new T.MeshBasicMaterial({color:'#fff6c8',toneMapped:false})};trazos.filter(z=>z.l>1.5).forEach(z=>{for(let i=0;i<2;i++){const m=new T.Mesh(g,mats[z.clave]);m.visible=false;nuevo.add(m);bolas.push({m,z,i})}})}
function pinta(t,ms){
 camT(t);fondo(t);const enC=enConf(t);
 // de noche en la parada de electricidad
 const n=ss(2.5,2.9,t)*(1-ss(3.5,3.85,t)),az2=ss(1.55,1.9,t)*(1-ss(2.5,2.9,t));sol.intensity=2.5*(1-n*.86)*(1-az2*.25);cielo.intensity=.95*(1-n*.62);sc.environmentIntensity=.42*(1-n*.72);
 const luz=cl((q.E-.9)/.1);lamp1.intensity=luz*(n*9+.0);lamp2.intensity=luz*(n*9);brillo.opacity=luz*(.16+n*.8);
 // tubos a la vista en el configurador, como una radiografía
 const ray=enC;for(const k in mudo){const m=mudo[k];if(m.transparent!==ray){m.transparent=ray;m.depthTest=!ray;m.opacity=ray?.8:1;m.needsUpdate=true}}trazos.forEach(z=>z.m.renderOrder=ray?9:0);
 bolas.forEach(({m,z,i})=>{const act=(z.clave=='F'?(t>2&&t<2.75):(t>3&&t<3.75))||enC,av=cl((q[z.clave]-.45)/.55);m.visible=act&&av>=1&&!quieto;if(m.visible){z.cp.getPointAt((ms/1000*.9/z.l+i*.5)%1,m.position);m.renderOrder=10;m.material.depthTest=!ray}});
 // contenedor y operario
 const ce=ss(.5,.72,t),cs=ss(1.5,1.85,t);cont.visible=ce>0&&cs<1;cont.position.set(-.6+(1-ce)*-9+cs*14,-.42,4.1);monton.scale.y=ss(.8,1.4,t)||.001;monton.position.y=0;
 const PO=[[1,-1.4,1.7,.4],[2,-4.3,.9,-2.6],[3,.9,-1.2,2.9],[4,2.9,.9,-2.4],[5,2.9,.5,2.9],[7,2.7,-.6,2.6],[8,-2.1,1.3,2.8]];oper.visible=false;for(const[k,x,z,g]of PO){const u=ss(k-.42,k-.25,t)*(1-ss(k+.42,k+.55,t));if(u>.01){oper.visible=true;oper.position.set(x,(q.S>.95&&k>6?.07:.0)+Math.abs(Math.sin(quieto?0:ms/420))*.025,z);oper.rotation.y=g;oper.scale.setScalar(u*.98)}}
 r.setScissorTest(false);r.clear();
 const x=sCorte*W;corteEl.style.transform=`translateX(${x}px)`;const enHero=t<.72;antesF.style.clipPath=`inset(0 ${W-x}px 0 0)`;antesF.style.opacity=1-ss(.42,.7,t);corteEl.style.opacity=enHero?1-ss(.36,.6,t):0;corteEl.style.visibility=t<.6?'visible':'hidden';
 if(enHero&&sCorte<1){pose(q,{partido:true});r.setScissorTest(true);
  nuevo.visible=false;viejo.visible=true;riaM.color.copy(riaV);r.setScissor(0,0,x,H);r.render(sc,cam);
  nuevo.visible=true;viejo.visible=false;riaM.color.copy(riaN);r.setScissor(x,0,W-x,H);r.render(sc,cam);nuevo.visible=viejo.visible=true;r.setScissorTest(false)}
 else{pose(q,{cont:t>.4&&t<1.7,dia:1-n,alza:enC||techoAlto?1.9:0});r.render(sc,cam)}
}
let techoAlto=false;
const cinta=$('#cinta'),tira=$('#tira'),marcas=$$('#cinta a');
const hud=t=>{const p=cl((t-.62)/8.75);cinta.classList.toggle('ver',t>.5&&t<9.7);tira.style.width=p*100+'%';marcas.forEach((m,i)=>m.classList.toggle('aqui',Math.round(cl(t,1,9))==i+1))};
const paso=(t,dt)=>{if(t<.35){sCorte+=(sObj-sCorte)*(1-Math.exp(-dt*(agarra?30:3.2)))}else{const m=mix(sObj,1.03,ss(.35,.68,t));sCorte=t>.7?1.03:m}};
let agarra=false;{const pon=e=>{sObj=cl((e.clientX-cv.getBoundingClientRect().left)/W,.03,.97);rango.value=Math.round(sObj*100);sucio=true};const z=$('#zona');
 z.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'||e.button==0){agarra=true;z.setPointerCapture(e.pointerId);if(e.pointerType=='mouse')pon(e)}});z.addEventListener('pointermove',e=>{if(agarra)pon(e)});for(const n of['pointerup','pointercancel'])z.addEventListener(n,()=>{agarra=false});
 rango.addEventListener('input',()=>{sObj=rango.value/100;sucio=true})}
if(!quieto&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{raton.x=e.clientX/W*2-1;raton.y=e.clientY/H*2-1},{passive:true});
let ult=0,t=meta(),tV=-1;
function bucle(ms){requestAnimationFrame(bucle);const dt=Math.min(.05,(ms-ult)/1000);ult=ms;const m=meta(),top=fin.getBoundingClientRect().top,ve=top>0;cv.style.visibility=ve?'visible':'hidden';document.body.classList.toggle('abajo',top<70);if(!ve||document.hidden)return;
 t=quieto||Math.abs(m-t)<.0004?m:t+(m-t)*(1-Math.exp(-dt*(Math.abs(m-t)>1.5?5:8)));const c0=sCorte;paso(t,dt);
 raton.sx+=(raton.x-raton.sx)*.06;raton.sy+=(raton.y-raton.sy)*.06;const mr=Math.abs(raton.x-raton.sx)+Math.abs(raton.y-raton.sy)>.004;
 const mueve=enConf(t)?sigue(quiero(),dt,quieto?99:.62):sigue(obra(t),dt,quieto||t<9?99:3);
 const anim=!quieto&&((t>.6&&t<8.6)||enConf(t)&&(q.F>.9||q.E>.9));
 if(t===tV&&!sucio&&!mueve&&!anim&&!mr&&Math.abs(c0-sCorte)<1e-4)return;tV=t;sucio=false;hud(t);pinta(t,ms)}
addEventListener('resize',talla);document.fonts?.ready.then(()=>{letras();sucio=true});talla();
window.__reno={info:()=>r.info.render,ver(x,ms=0,s,v){if(s!=null)sCorte=s;else sCorte=x<.35?.47:mix(.47,1.03,ss(.35,.68,x));Object.assign(q,v||(enConf(x)?quiero():obra(x)));hud(x);pinta(x,ms)},meta,toca:()=>{sucio=true}};
if(!window.__parado)requestAnimationFrame(bucle);
document.body.classList.add('listo');
}
try{start()}catch(e){console.warn('Sin 3D:',e);document.body.classList.add('sin3d')}
