/* Número de WhatsApp del negocio: se cambia acá (TEL) y en los enlaces wa.me de index.html */
{
const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)];
const TEL='541165281730',quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S={},N={},eleg=new Set(),noto=new Set();
all('[data-e]').forEach(b=>S[b.dataset.e]={n:b.textContent,c:b.dataset.c,d:b.dataset.d,a:'a' in b.dataset});
all('[data-n]').forEach(b=>N[b.dataset.n]=b.textContent);
const visor=$('visor');let zona=null,parte=null;

/* ---- pedido ---- */
function mensaje(){
  const a=$('auto').value.trim(),n=$('nom').value.trim(),L=['Hola Lubricentro Emiliano'+(n?', soy '+n:'')+'.'];
  if(a)L.push('Mi auto: '+a);
  const serv=[...eleg].filter(s=>!S[s].a),acc=[...eleg].filter(s=>S[s].a);
  if(serv.length)L.push('','Necesito:',...serv.map(s=>'• '+S[s].n));
  if(acc.length)L.push('','Accesorios:',...acc.map(s=>'• '+S[s].n));
  if(noto.size)L.push('','Noté en el auto:',...[...noto].map(s=>'• '+N[s]));
  L.push('',eleg.size||noto.size?'¿Me pasan precio y cuándo puedo ir?':'Quería hacer una consulta.');
  return L.join('\n');
}
function texto(){const m=mensaje();$('msg').textContent=m;$('enviar').href='https://wa.me/'+TEL+'?text='+encodeURIComponent(m)}
function pintar(){
  all('[data-e]').forEach(b=>b.setAttribute('aria-pressed',eleg.has(b.dataset.e)));
  all('[data-n]').forEach(b=>b.setAttribute('aria-pressed',noto.has(b.dataset.n)));
  all('.pt').forEach(p=>p.classList.toggle('ok',p.dataset.s.split(' ').some(s=>eleg.has(s))));
  if(parte){const si=eleg.has(parte);$('sumar').textContent=si?'Sumado ✓':'Lo necesito';$('sumar').classList.toggle('si',si);$('sumar').setAttribute('aria-pressed',si)}
  ['ir','ir2'].forEach(i=>{$(i).hidden=!eleg.size;$(i).textContent='Pedir precio ('+eleg.size+')'});texto();
}
const cambiar=(c,s)=>{c.has(s)?c.delete(s):c.add(s);pintar()};
all('[data-e]').forEach(b=>b.addEventListener('click',()=>cambiar(eleg,b.dataset.e)));
all('[data-n]').forEach(b=>b.addEventListener('click',()=>cambiar(noto,b.dataset.n)));
$('sumar').addEventListener('click',()=>cambiar(eleg,parte));
$('form').addEventListener('input',texto);$('form').addEventListener('submit',e=>e.preventDefault());

/* ---- auto 3D: 48 fotos alrededor; por cuadro, p = dónde cae cada pieza y b = borde del auto (en % de la foto) ---- */
/* GIRO viene de media/giro/datos.js */
const NC=GIRO.length,FW=1280,FH=720,BG='#0b0c0e',lz=$('lienzo'),cx=lz.getContext('2d'),pts=all('.pt'),fotos=[];
let ang=0,anim=0,VW=0,VH=0,esc=1,ofx=0,ofy=0,cel=false;
const mod=n=>((n%NC)+NC)%NC;
function mezcla(f){const a=GIRO[mod(Math.floor(f))],b=GIRO[mod(Math.floor(f)+1)],t=f-Math.floor(f),m=(x,y)=>x+(y-x)*t;return{b:a.b.map((v,i)=>m(v,b.b[i])),p:z=>[m(a.p[z][0],b.p[z][0]),m(a.p[z][1],b.p[z][1])]}}
function dibujar(){
  const n=mod(Math.round(ang));let k=0,im=null;
  for(;k<NC/2&&!im;k++)im=[fotos[mod(n+k)],fotos[mod(n-k)]].find(x=>x&&x.ok);
  const q=mezcla(im?im.k:ang),arriba=cel?112:92,abajo=cel?66:84,W=VW*(cel?.985:.86),H=VH-arriba-abajo,w=(q.b[2]-q.b[0])/100*FW,h=(q.b[3]-q.b[1])/100*FH;
  esc=Math.min(W/w,H/h);ofx=VW/2-(q.b[0]+q.b[2])/200*FW*esc;ofy=arriba+H/2-(q.b[1]+q.b[3])/200*FH*esc;
  cx.fillStyle=BG;cx.fillRect(0,0,VW,VH);
  if(im){
    const x=ofx,y=ofy,a=FW*esc,b=FH*esc,g=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const d=cx.createLinearGradient(x0,y0,x1,y1);d.addColorStop(0,BG);d.addColorStop(1,'#0b0c0e00');cx.fillStyle=d;cx.fillRect(rx,ry,rw,rh)};
    cx.drawImage(im,x,y,a,b);const m=a*.09,v=b*.12;
    g(x,0,x+m,0,x-1,y,m+1,b);g(x+a,0,x+a-m,0,x+a-m,y,m+1,b);g(0,y,0,y+v,x,y-1,a,v+1);g(0,y+b,0,y+b-v,x,y+b-v,a,v+1);
  }
  ubicar(q);
}
const punto=(z,q=mezcla(mod(ang)))=>{const p=q.p(z);return[ofx+p[0]/100*FW*esc,ofy+p[1]/100*FH*esc]};
const lineas={};pts.forEach(p=>{const z=p.dataset.z;$('lin').insertAdjacentHTML('beforeend',`<path/><circle class="halo" r="9"/><circle r="9" data-l="${z}"/>`);const l=$('lin').children,n=l.length;lineas[z]=[l[n-3],l[n-2],l[n-1]]});
function ubicar(q){
  /* cada opción toma el lugar más cercano a su pieza, sin cruzarse ni taparse */
  for(const f of['1','0']){
    const g=pts.filter(p=>p.dataset.f===f).map(p=>({p,a:punto(p.dataset.z,q)})).sort((u,v)=>u.a[0]-v.a[0]);
    const L=!cel?(f==='1'?[[.17,46],[.39,46],[.61,46],[.83,46]]:[[.22,-42],[.5,-42],[.78,-42]]):f==='1'?[[.18,84],[.27,30],[.73,30],[.82,84]]:[[.205,-30],[.51,-30],[.81,-30]];
    /* abajo en celular se reparten según su ancho, para que nunca se tapen */
    let X=L.map(l=>l[0]*VW);
    if(cel&&f==='0'){const an=g.map(o=>o.p.offsetWidth),hueco=(VW-20-an.reduce((u,v)=>u+v,0))/(an.length-1);let c=10;X=an.map(w=>{const x=c+w/2;c+=w+hueco;return x})}
    g.forEach((o,i)=>{const x=X[i],y=L[i][1]<0?VH+L[i][1]:L[i][1],s=o.p.style;s.setProperty('--px',x);s.setProperty('--py',y);
      const[l,h,c]=lineas[o.p.dataset.z],[ax,ay]=o.a;l.setAttribute('d',`M${x} ${y+(f==='1'?20:-20)}L${ax} ${ay}`);[h,c].forEach(e=>{e.setAttribute('cx',ax);e.setAttribute('cy',ay)})});
  }
}
function medirAuto(){VW=visor.clientWidth;VH=visor.clientHeight;cel=VW<760;const d=Math.min(2,devicePixelRatio||1);lz.width=VW*d;lz.height=VH*d;cx.setTransform(d,0,0,d,0,0);dibujar()}
function girarA(fin,ms){cancelAnimationFrame(anim);const a=ang,t0=performance.now(),paso=t=>{const u=Math.min(1,(t-t0)/ms);ang=a+(fin-a)*(1-(1-u)**3);dibujar();if(u<1)anim=requestAnimationFrame(paso)};if(quieto){ang=fin;dibujar()}else anim=requestAnimationFrame(paso)}
const cargar=k=>new Promise(ok=>{const i=new Image();i.k=k;i.onload=()=>{i.ok=true;fotos[k]=i;ok()};i.onerror=ok;i.src='media/giro/'+String(k).padStart(2,'0')+'.webp'});
$('izq').addEventListener('click',()=>{visor.classList.add('toco');girarA(Math.round(ang)-6,600)});
$('der').addEventListener('click',()=>{visor.classList.add('toco');girarA(Math.round(ang)+6,600)});
let arr=null;
visor.addEventListener('pointerdown',e=>{if(visor.classList.contains('den')||e.target.closest('button,[data-l]')||e.button)return;cancelAnimationFrame(anim);arr={x:e.clientX,a:ang,v:0,t:e.timeStamp,u:e.clientX};visor.setPointerCapture(e.pointerId)});
visor.addEventListener('pointermove',e=>{if(!arr)return;const k=NC/(VW*(cel?1.1:.9));ang=arr.a+(e.clientX-arr.x)*k;const dt=e.timeStamp-arr.t;if(dt>0)arr.v=.6*arr.v+.4*(e.clientX-arr.u)*k/dt;arr.t=e.timeStamp;arr.u=e.clientX;if(Math.abs(e.clientX-arr.x)>6)visor.classList.add('toco');dibujar()});
const soltar=e=>{if(!arr)return;const v=e.timeStamp-arr.t>90?0:arr.v;arr=null;girarA(Math.round(ang+v*160),450)};
visor.addEventListener('pointerup',soltar);visor.addEventListener('pointercancel',soltar);
medirAuto();addEventListener('resize',medirAuto);
(async()=>{
  await cargar(0);dibujar();
  const orden=[4,2,1].flatMap(p=>[...Array(NC).keys()].filter(k=>k%p===0&&(p===4||k%(p*2)))).filter(k=>k);
  /* de a 4 para no frenar el resto; con la primera vuelta gruesa lista, el auto se presenta girando */
  for(let i=0;i<orden.length;i+=4){await Promise.all(orden.slice(i,i+4).map(cargar));if(i===0||i===8)dibujar()}
  if(!quieto&&!visor.classList.contains('toco')){ang=-9;girarA(0,1600)}
})();

/* ---- auto: tocar un punto hace entrar la cámara ---- */
function mostrar(s,dentro){
  parte=s;const v=document.createElement('video');
  v.muted=v.loop=v.playsInline=true;v.poster='media/'+s+'.jpg';v.src='media/'+s+'.mp4';if(dentro)v.className='ya';if(quieto)v.controls=true;
  const antes=all('video',visor);visor.insertBefore(v,$('volver'));setTimeout(()=>antes.forEach(x=>x.remove()),dentro?360:0);
  if(!quieto){const p=v.play();if(p)p.catch(()=>{})}
  const t=$('txt').cloneNode(false);t.innerHTML='<h2></h2><p></p>';t.firstChild.textContent=S[s].n;t.lastChild.textContent=S[s].d;$('txt').replaceWith(t);
  all('button',$('sub')).forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===s));$('sumar').hidden=false;pintar();
}
function entrar(p){
  zona=p;cancelAnimationFrame(anim);visor.classList.add('toco','den');
  const r=visor.getBoundingClientRect(),a=punto(p.dataset.z);visor.style.setProperty('--ox',a[0]+'px');visor.style.setProperty('--oy',a[1]+'px');
  const L=p.dataset.s.split(' ');$('sub').innerHTML=L.length>1?L.map(s=>`<button type="button" data-k="${s}">${S[s].c}</button>`).join(''):'';
  mostrar(L[0]);$('volver').focus({preventScroll:true});
  const sobra=$('panel').getBoundingClientRect().bottom-innerHeight;if(sobra>0)scrollBy({top:Math.min(sobra,r.top-60),behavior:quieto?'auto':'smooth'});
}
function salir(){
  visor.classList.remove('den');all('video',visor).forEach(x=>x.remove());parte=null;$('sub').innerHTML='';$('sumar').hidden=true;
  $('txt').innerHTML=eleg.size?'<h2>¿Algo más?</h2><p>Tocá otra parte, o pedí precio por lo que ya elegiste.</p>':'<h2>Mirá tu auto por dentro</h2><p>Tocá una opción y te mostramos lo que pasa ahí.</p>';
  if(zona)zona.focus({preventScroll:true});
}
all('.pt').forEach(p=>p.addEventListener('click',()=>entrar(p)));$('lin').addEventListener('click',e=>{const z=e.target.dataset.l;if(z)entrar(pts.find(p=>p.dataset.z===z))});
$('sub').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==parte)mostrar(b.dataset.k,true)});
$('volver').addEventListener('click',salir);addEventListener('keydown',e=>{if(e.key==='Escape'&&parte)salir()});
const ioV=new IntersectionObserver(e=>{const v=visor.querySelector('video');if(v&&!quieto)e[0].isIntersecting?v.play().catch(()=>{}):v.pause()});ioV.observe(visor);

/* ---- logo: viaja al centro a medida que se baja ---- */
const top_=$('top'),logo=top_.querySelector('.logo');
function medir(){top_.style.setProperty('--dx',(innerWidth/2-logo.offsetLeft-logo.parentElement.offsetLeft-logo.offsetWidth/2)+'px');mover()}
function mover(){const p=Math.min(1,Math.max(0,scrollY/200));document.documentElement.style.setProperty('--p',p*p*(3-2*p));top_.classList.toggle('baja',p>.6)}
addEventListener('scroll',mover,{passive:true});addEventListener('resize',medir);medir();addEventListener('load',medir);

/* ---- abierto o cerrado, con hora argentina ---- */
function estado(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Argentina/Buenos_Aires',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const d=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday),m=p.hour*60+ +p.minute,cierra=[1080,1080,1080,1080,1080,840,0][d];
  const ab=d<6&&m>=570&&m<cierra;
  document.querySelector('.estado').classList.toggle('ab',ab);
  document.querySelector('.estado').querySelector('span').textContent=ab?'Abierto ahora, hasta las '+cierra/60:d<6&&m<570?'Hoy abrimos a las 9:30':d<5?'Cerrado. Mañana abrimos a las 9:30':'Cerrado. El lunes abrimos a las 9:30';
  all('#hs div').forEach((x,i)=>x.classList.toggle('hoy',i===d));
}
estado();setInterval(estado,60000);

/* ---- arranque ---- */
pintar();
}
