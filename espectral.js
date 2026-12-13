(function(){
'use strict';
var $=function(s){return document.querySelector(s)},cv=$('#escena'),B=document.body;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// paletas de los reels: fondo, medio, claro, acento
function c(){return[].slice.call(arguments)}
var rojo=c(.93,.22,.13),crema=c(.97,.94,.87),negro=c(.035,.035,.045),cian=c(0,.78,.82),acido=c(.85,.97,.16),violeta=c(.2,.06,.46),rosa=c(1,.4,.66),azul=c(.1,.16,.86),naranja=c(1,.53,.06),hondo=c(.02,.03,.12),vino=c(.38,.03,.1);
var PAL=[[negro,rojo,crema,rojo],[hondo,azul,crema,cian],[violeta,rosa,crema,acido],[negro,azul,crema,naranja],[vino,naranja,crema,naranja],[hondo,violeta,crema,cian],[negro,c(.3,.3,.32),crema,acido],[vino,rojo,crema,rosa]];
var P={lx:0,ly:0,gx:0,gy:0,viaje:0,vel:.05,forma:2,ojo:1,ojoY:.02,parpado:1,puerta:0,glitch:0,oscuro:0,anillo:0,nombres:0,f:0,ts:1,ty:.03,semilla:0,col:PAL[0].map(function(x){return x.slice()})};
var E=null,datos=[],cfg={},porId={},ahora=0,total=0;

/* ---------- memoria (solo en este celular) ---------- */
var mem={v:[],n:0,u:''};
try{mem=Object.assign(mem,JSON.parse(localStorage.getItem('espectral')||'{}'))}catch(e){}
function guardar(){try{localStorage.setItem('espectral',JSON.stringify(mem))}catch(e){}}
function hoy(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}

/* ---------- animación ---------- */
var anim=[];
function suave(k){return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
function sale(k){return 1-Math.pow(1-k,3)}
function entra(k){return k*k*k}
function ir(o,k,a,d,fn){return new Promise(function(ok){anim=anim.filter(function(x){if(x.o===o&&x.k===k){x.ok();return false}return true});anim.push({o:o,k:k,de:o[k],a:a,t:0,d:d,fn:fn||suave,ok:ok})})}
function espera(s){return ir({x:0},'x',1,s)}
function paso(dt){anim.slice().forEach(function(x){x.t+=dt;var k=Math.min(1,x.t/x.d);x.o[x.k]=x.de+(x.a-x.de)*x.fn(k);if(k>=1){var i=anim.indexOf(x);if(i>=0)anim.splice(i,1);x.ok()}})}
function paleta(i){var p=PAL[i%PAL.length];p.forEach(function(q,j){q.forEach(function(v,k){ir(P.col[j],k,v,.6)})})}
async function parpadeo(){await ir(P,'parpado',1,.09,sale);await ir(P,'parpado',0,.17,sale)}

/* ---------- la mirada ---------- */
var mira={x:0,y:0},ultimo=-9,giro=null,base=null,dedo=null;
function apuntar(x,y){mira.x=Math.max(-1,Math.min(1,x));mira.y=Math.max(-1,Math.min(1,y));ultimo=ahora}
function alGirar(e){
  if(e.gamma==null)return;giro=1;
  var g=e.gamma,b=e.beta;if(innerWidth>innerHeight){var t=g;g=b;b=-t}
  if(!base)base={g:g,b:b};base.g+=(g-base.g)*.012;base.b+=(b-base.b)*.012;
  if(!dedo&&Math.abs(g-base.g)+Math.abs(b-base.b)>1)apuntar((g-base.g)/18,-(b-base.b)/18);
}
function mirar(dt){
  var tx=mira.x,ty=mira.y;
  if(ahora-ultimo>2.2){tx=Math.sin(ahora*.7)*.35*Math.round(Math.sin(ahora*.43)*1.4);ty=Math.sin(ahora*.31)*.22}
  var k=1-Math.exp(-dt*9),j=1-Math.exp(-dt*3.2);
  P.gx+=(tx-P.gx)*k;P.gy+=(ty-P.gy)*k;P.lx+=(tx-P.lx)*j;P.ly+=(ty-P.ly)*j;
}

/* ---------- el texto, dibujado dentro de la escena ---------- */
function partir(x,s,w){var r=[];s.split('\n').forEach(function(par){var l='';par.split(' ').forEach(function(p){var t=l?l+' '+p:p;if(l&&x.measureText(t).width>w){r.push(l);l=p}else l=t});r.push(l)});return r}
function equilibrar(x,s,w){var n=partir(x,s,w).length,a=w*.3,b=w;for(var i=0;i<10;i++){var m=(a+b)/2,l=partir(x,s,m);if(l.length<=n&&l.every(function(t){return x.measureText(t).width<=m}))b=m;else a=m}return partir(x,s,b)}
function rgb(v){return'rgb('+v.map(function(q){return Math.round(q*255)}).join(',')+')'}
function firma(o){return o.nombre+(o.curso?', '+o.curso:'')}
var fotos={};
function componer(o,pal,marca){
  var W=innerWidth,H=innerHeight,m=document.createElement('canvas'),x=m.getContext('2d'),d=Math.min(devicePixelRatio||1,2);
  var ap=W>H&&H<520,w=Math.min(W-52,ap?560:620),alto=H-(ap?90:190),F='Bebas,Impact,sans-serif',L=[],tam=0,y=14,im=o.imagen&&fotos[o.imagen];
  x.font='17px '+F;var T=o.titulo?equilibrar(x,o.titulo,Math.min(w-26,400)):[],pie=(T.length?T.length*19+30:0)+(o.nombre?42:0)+(marca?30:0),ih=0,iw=0;
  if(im){ih=Math.min(alto-pie-20,H*.5);iw=ih*im.width/im.height;if(iw>w*.8){iw=w*.8;ih=iw*im.height/im.width}}
  if(o.texto){for(tam=o.grande||Math.min(82,w/4.3);tam>20;tam-=1.5){x.font=tam+'px '+F;L=partir(x,o.texto,w);if(L.length*tam*1.02+pie<=alto*(o.texto.length<90?.72:.9)&&L.every(function(t){return x.measureText(t).width<=w}))break}L=equilibrar(x,o.texto,w)}
  var h=28+pie+(im?ih+10:L.length*tam*1.02)+8;m.width=Math.round((w+40)*d);m.height=Math.round(h*d);x.scale(d,d);x.textAlign='center';var cx=(w+40)/2;
  x.shadowColor='rgba(6,6,9,.9)';x.shadowBlur=14*d;
  if(marca){x.font='17px '+F;x.fillStyle='#f7f0de';x.fillText(marca,cx,y+14);y+=30}
  if(im){x.save();var ix=cx-iw/2;if(im.width===im.height){x.beginPath();x.arc(cx,y+ih/2,iw/2,0,7);x.clip()}x.shadowBlur=0;x.drawImage(im,ix,y,iw,ih);x.globalCompositeOperation='multiply';x.fillStyle=rgb(pal[2]);x.fillRect(ix,y,iw,ih);x.globalCompositeOperation='lighten';x.fillStyle=rgb(pal[0][0]+pal[0][2]>.2?pal[0]:pal[1].map(function(q){return q*.5}));x.fillRect(ix,y,iw,ih);x.restore();y+=ih+10}
  x.font=tam+'px '+F;x.fillStyle='#f7f0de';L.forEach(function(t){y+=tam*1.02;x.fillText(t,cx,y-tam*.13);x.save();x.shadowBlur=0;x.fillText(t,cx,y-tam*.13);x.restore()});
  if(T.length){y+=16;x.font='17px '+F;var bw=Math.max.apply(0,T.map(function(t){return x.measureText(t).width}))+22,bh=T.length*19+9;x.shadowBlur=0;x.fillStyle='#f7f0de';x.fillRect(cx-bw/2+4,y+4,bw,bh);x.fillStyle=rgb(pal[3]);x.fillRect(cx-bw/2,y,bw,bh);
    var lu=pal[3][0]*.3+pal[3][1]*.59+pal[3][2]*.11;x.fillStyle=lu>.5?'#09090b':'#f7f0de';T.forEach(function(t,i){x.fillText(t,cx,y+20+i*19)});y+=bh+5;x.shadowBlur=10*d}
  if(o.nombre){var s=17;do{x.font=s+'px Mano,cursive';s-=.5}while(x.measureText(firma(o)).width>w&&s>10);x.fillStyle='#f7f0de';x.fillText(firma(o),cx,y+27)}
  E.texto(m,w+40,h);P.semilla=Math.floor(Math.random()*90);
}

/* ---------- el recorrido ---------- */
var cola=[],hist=[],pos=-1,ocupado=true,pend=null,actual=null,queda=0,panel=null,pasos=0,npal=0;
function mezclar(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function delDia(){var h=hoy(),f=cfg.dias&&porId[cfg.dias[h]];if(f)return f;var n=0;for(var i=0;i<h.length;i++)n=(n*31+h.charCodeAt(i))>>>0;var cortos=datos.filter(function(o){return o.texto&&o.texto.length<110});return cortos[n%cortos.length]}
function llenar(){
  var sin=mezclar(datos.filter(function(o){return mem.v.indexOf(o.id)<0&&o!==actual}));
  if(!sin.length){mem.v=[];sin=mezclar(datos.filter(function(o){return o!==actual}))}
  while(sin.length){var u=cola[cola.length-1]||actual,i=sin.findIndex(function(o){return!u||o.curso!==u.curso});cola.push(sin.splice(i<0?0:i,1)[0])}
}
function contar(){var t=flota.filter(function(q){return q.o.curso});$('#cuenta').textContent=t.filter(function(q){return mem.v.indexOf(q.o.id)>=0}).length+'/'+t.length}
function anunciar(o){
  $('#texto').textContent=o.texto||'';$('#titulo').textContent=o.titulo||'';$('#firma').textContent=firma(o);
  var f=$('#foto');f.hidden=!o.imagen;if(o.imagen){f.src=o.imagen;f.alt='Fotografía de '+firma(o)}
}
async function mostrar(o,dir,marca){
  actual=o;var p=o._p==null?(o._p=npal++):o._p;
  if(mem.v.indexOf(o.id)<0){mem.v.push(o.id);guardar()}contar();pintarNombres();
  if(o.imagen&&!fotos[o.imagen])await cargar(o.imagen).then(function(i){fotos[o.imagen]=i},function(){});
  anunciar(o);Sonido.aparecer();
  if(!E){B.classList.add('leyendo');await espera(.4);return}
  paleta(p);ir(P,'forma',p%3===1?5:2,1.2);componer(o,PAL[p%PAL.length],marca);
  P.f=0;P.ts=dir<0?1.35:.82;
  ir(P,'oscuro',1,.6);ir(P,'nombres',.7,.8);ir(P,'ts',1,.85,sale);P.glitch=calmo?0:.55;ir(P,'glitch',0,.7);
  await ir(P,'f',1,.8,sale);
}
async function soltar(dir){
  Sonido.irse();
  if(!E){B.classList.remove('leyendo');await espera(.3);return}
  if(P.f<.01)return;
  ir(P,'oscuro',0,.4);ir(P,'nombres',1,.3);ir(P,'ts',dir<0?.55:2.3,.42,entra);await ir(P,'f',0,.42,entra);
}
async function zambullir(){ // entrar por la pupila
  Sonido.entrar();
  if(!E){ojoSimple(6);await espera(.5);ojoSimple(1);return}
  ir(P,'puerta',1,.35);ir(P,'nombres',1,1.2,entra);P.vel=1.1;ir(P,'vel',.05,1.9);await ir(P,'ojo',26,calmo?1.6:1.2,entra);P.ojo=0;P.ojoY=.02;
}
async function ojoPasa(){ // cada tanto el ojo vuelve a aparecer
  if(!E)return;
  P.puerta=1;P.ojo=.012;P.parpado=0;P.ojoY=.02;ir(P,'nombres',.15,.9);paleta(npal);await ir(P,'ojo',1,1.15,suave);
  P.glitch=calmo?0:.5;ir(P,'glitch',0,.4);await parpadeo();await espera(.35);await zambullir();
}
async function avanzar(dir,o){
  if(panel)return;if(ocupado){if(actual)pend=[dir,o];return}
  if(dir<0&&pos<=0)return;ocupado=true;queda=0;
  if(E){P.vel=dir*(calmo?.35:1.5);ir(P,'vel',.05,1.15)}
  await soltar(dir);
  if(dir>0&&!o&&++pasos%7===0)await ojoPasa();
  if(o){hist.splice(pos+1);hist.push(o.id);pos=hist.length-1;cola=cola.filter(function(q){return q!==o})}
  else if(dir>0){if(pos===hist.length-1){if(!cola.length)llenar();hist.push(cola.shift().id)}o=porId[hist[++pos]]}
  else o=porId[hist[--pos]];
  await mostrar(o,dir);listo(o);
}
function listo(o){
  ocupado=false;queda=4+(o.texto||'').length*.075+(o.imagen?2:0);
  if(pend){var p=pend;pend=null;avanzar(p[0],p[1])}
}
async function llegada(){
  var vuelve=mem.v.length>0&&mem.n>0,d=delDia(),nuevoDia=mem.u!==hoy();
  mem.n++;mem.u=hoy();guardar();
  B.classList.add('abierto');
  if(!E){B.classList.add('simple');await espera(1.4)}
  else{
    P.glitch=calmo?0:.3;ir(P,'glitch',0,.6);await ir(P,'parpado',0,.5,sale);
    if(vuelve){ // te reconoce
      await espera(.45);await parpadeo();P.anillo=.001;ir(P,'anillo',1,1.5);await espera(.35);
      componer({texto:'Volviste',grande:74},PAL[0],null);P.ty=-.52;P.ts=1;await ir(P,'f',1,.5,sale);await espera(1);await parpadeo();
      ir(P,'f',0,.35);await espera(.2);P.anillo=0;
    }else{await espera(1.15);P.glitch=calmo?0:.9;ir(P,'glitch',0,.5);await parpadeo();await espera(.12)}
    await zambullir();P.ty=.03;
  }
  var o;if(nuevoDia||!vuelve){o=d;cola=cola.filter(function(q){return q!==o})}else{if(!cola.length)llenar();o=cola.shift()}
  hist=[o.id];pos=0;await mostrar(o,1,o===d?'Espectro del día':null);listo(o);
}
function ojoSimple(z){$('#ojo-simple').style.setProperty('--z',z)}

/* ---------- nombres que flotan ---------- */
var flota=[];
function armarNombres(){
  datos.forEach(function(o){(o.voces||o.nombre.split(/, | y /)).forEach(function(n){if(!/^(Anónimo|Sin firma|L\.)$/.test(n))flota.push({n:n,o:o})})});
  var k=0,N=flota.length;mezclar(flota.slice()).forEach(function(q){q.a=k*2.39996;q.r=.5+.42*((k*.7549)%1);q.z=6*k/N;q.v=0;k++});
  pintarNombres();
}
function pintarNombres(){if(E&&flota.length){flota.forEach(function(q){q.v=actual===q.o?1:0});E.nombres(flota)}}
function tocado(cx,cy){ // ¿tocó un nombre?
  if(!E||P.nombres<.2)return null;var m=Math.min(innerWidth,innerHeight),x=(cx-innerWidth/2)/m,y=(innerHeight/2-cy)/m,mejor=null,md=9;
  flota.forEach(function(q){var d=((q.z-P.viaje)%6+6)%6+.12;if(d>.8||d<.17)return;var a=Math.cos(q.a)*.35*q.r/d,b=Math.sin(q.a)*.35*q.r/d,e=Math.exp(-Math.hypot(a,b)*1.7)*.2;a+=P.lx*e;b+=P.ly*e;
    var hw=q.asp*.0165/d/2+.015,hh=Math.max(.0165/d/2,.04);if(Math.abs(x-a)<hw&&Math.abs(y-b)<hh&&d<md){md=d;mejor=q}});
  return mejor&&mejor.o!==actual?mejor.o:null;
}

/* ---------- dedo, teclado, giro ---------- */
function aMirada(e){apuntar((e.clientX/innerWidth-.5)*2.4,(.46-e.clientY/innerHeight)*2.4)}
B.addEventListener('pointerdown',function(e){if(panel||e.target.closest('button'))return;dedo={x:e.clientX,y:e.clientY,t:performance.now()};aMirada(e);if(e.pointerType==='mouse')Sonido.tocar()});
B.addEventListener('pointermove',function(e){if(!panel&&(dedo||(e.pointerType==='mouse'&&!giro)))aMirada(e)});
B.addEventListener('pointerup',function(e){
  if(!dedo)return;var d=dedo;dedo=null;if(panel)return;Sonido.tocar();pedirGiro();
  var dx=e.clientX-d.x,dy=e.clientY-d.y,t=performance.now()-d.t,L=Math.hypot(dx,dy);
  if(!actual){anim.forEach(function(a){if(a.k==='x')a.t=a.d});return}
  if(L>44&&t<900)avanzar((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1);
  else if(L<14&&t<450){var o=tocado(e.clientX,e.clientY);avanzar(1,o||undefined)}
});
B.addEventListener('pointercancel',function(){dedo=null});
['touchend','click'].forEach(function(k){B.addEventListener(k,function(){if(Sonido.estado()!=='running')Sonido.tocar()},{passive:true})});
var rueda=0;addEventListener('wheel',function(e){if(panel||performance.now()-rueda<900||Math.abs(e.deltaY)<12)return;rueda=performance.now();avanzar(e.deltaY>0?1:-1)},{passive:true});
addEventListener('keydown',function(e){
  if(e.key==='Escape'&&panel)return cerrar();if(panel)return;
  if(/^(ArrowRight|ArrowDown| |Enter)$/.test(e.key)){if(e.target.closest&&e.target.closest('button'))return;e.preventDefault();Sonido.tocar();avanzar(1)}
  if(/^Arrow(Left|Up)$/.test(e.key)){e.preventDefault();avanzar(-1)}
});
addEventListener('contextmenu',function(e){e.preventDefault()});
var DO=window.DeviceOrientationEvent,pedido=false;
if(DO)addEventListener('deviceorientation',alGirar);
function pedirGiro(){if(pedido||giro||!DO||!DO.requestPermission||!actual||!matchMedia('(pointer:coarse)').matches)return;pedido=true;var b=$('#seguir');b.hidden=false;setTimeout(function(){b.hidden=true},9000)}
$('#seguir').addEventListener('click',function(){this.hidden=true;DO.requestPermission().then(function(r){if(r==='granted'){removeEventListener('deviceorientation',alGirar);addEventListener('deviceorientation',alGirar)}},function(){})});
$('#sonido').addEventListener('click',function(){var on=this.getAttribute('aria-pressed')==='true';this.setAttribute('aria-pressed',on?'false':'true');Sonido.silenciar(on)});

/* ---------- voces y cierre ---------- */
var antes=null;
function abrir(id){antes=document.activeElement;panel=$(id);panel.hidden=false;panel.scrollTop=0;panel.querySelector('.cerrar').focus({preventScroll:true})}
function cerrar(){
  if(!panel)return;var era=panel.id;panel.hidden=true;panel=null;if(antes)antes.focus({preventScroll:true});
  if(era==='cierre')(async function(){ocupado=true;if(E)await zambullir();await mostrar(actual,1);listo(actual)})();
}
$('#abrir').addEventListener('click',async function(){
  if(panel||!actual)return;pend=null;abrir('#cierre');ocupado=true;queda=0;
  if(!E){B.classList.remove('leyendo');return}
  ir(P,'f',0,.25);ir(P,'oscuro',0,.4);ir(P,'nombres',0,.3);P.ojo=.25;P.puerta=0;P.parpado=0;P.ojoY=.02;paleta(0);ir(P,'ojoY',innerHeight>innerWidth?.52:.2,.8);await ir(P,'ojo',1,.8,sale);await parpadeo();
});
$('#abrir-voces').addEventListener('click',function(){if(panel||!actual)return;muro();abrir('#voces')});
[].forEach.call(document.querySelectorAll('.cerrar'),function(b){b.addEventListener('click',cerrar)});
function muro(){
  var m=$('#muro'),g={};m.textContent='';
  flota.forEach(function(q){(g[q.o.curso]=g[q.o.curso]||[]).push(q)});
  Object.keys(g).filter(Boolean).sort().forEach(function(k,i){
    var t=document.createElement('h2'),d=document.createElement('div'),p=PAL[[0,1,2,4,3,7,6][i%7]][3];t.textContent=k;t.style.setProperty('--c',rgb(p));t.style.setProperty('--t',p[0]*.3+p[1]*.59+p[2]*.11>.5?'#09090b':'#f7f0de');
    g[k].slice().sort(function(a,b){return a.n.localeCompare(b.n,'es')}).forEach(function(q){var b=document.createElement('button');b.type='button';b.textContent=q.n;if(mem.v.indexOf(q.o.id)>=0)b.className='visto';b.addEventListener('click',function(){Sonido.tocar();cerrar();avanzar(1,q.o)});d.appendChild(b)});
    m.appendChild(t);m.appendChild(d)});
}
function cierreDatos(){
  $('.escuela').textContent=cfg.escuela||'';$('.lugar').textContent=cfg.lugar||'';
  var b=$('.conseguir');b.hidden=!cfg.comoConseguir&&!cfg.enlace;b.querySelector('p').textContent=cfg.comoConseguir||'';
  var a=b.querySelector('a');if(/^(https?|mailto|tel):/.test(cfg.enlace||'')){a.href=cfg.enlace;a.target='_blank';a.rel='noopener noreferrer';a.textContent=cfg.textoDelEnlace||cfg.enlace}
}

/* ---------- cuadro a cuadro ---------- */
var previo=0,lentos=0,cuadros=0;
function cuadro(t){
  requestAnimationFrame(cuadro);t/=1000;var real=t-previo,dt=Math.max(0,Math.min(.05,real));previo=t;if(document.hidden)return;ahora+=dt;
  paso(dt);mirar(dt);P.viaje+=P.vel*dt;
  if(!ocupado&&!panel&&!dedo&&queda>0){queda-=dt;if(queda<=0)avanzar(1)}
  if(E){
    if(E.perdido()){E=null;B.classList.add('simple');if(actual&&!panel)B.classList.add('leyendo');return}
    E.dibujar(P,ahora);
    // en celulares lentos se baja la resolución sola
    if(real<.25){cuadros++;lentos+=real;if(cuadros===45){var med=lentos/45;cuadros=lentos=0;if(med>.026&&E.dpr>1){if(E.escala>.4)E.escala=.38;else E.dpr=Math.max(1,E.dpr-.35);E.medir()}}}
  }else{B.style.setProperty('--mx',P.gx*16+'px');B.style.setProperty('--my',-P.gy*12+'px')}
}
function cargar(s){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=s})}
function json(s){return fetch(s,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error(s);return r.json()})}
var tmed;addEventListener('resize',function(){clearTimeout(tmed);tmed=setTimeout(function(){if(!E)return;E.medir();if(actual&&P.f>.5&&!panel)componer(actual,PAL[(actual._p||0)%PAL.length],null)},120)});

var sinGL=/[?&]simple\b/.test(location.search);
Promise.all([json('fragmentos.json'),json('datos.json').catch(function(){return{}}),cargar('img/ojo.webp'),
  Promise.race([document.fonts?Promise.all([document.fonts.load('40px Bebas'),document.fonts.load('17px Mano')]):0,new Promise(function(r){setTimeout(r,2500)})]).catch(function(){})])
.then(function(r){
  datos=r[0].filter(function(o){return o.texto||o.imagen});total=datos.length;cfg=r[1];
  datos.forEach(function(o,i){if(!o.id)o.id='f'+i;o.nombre=o.nombre||'';porId[o.id]=o});
  mem.v=mem.v.filter(function(i){return porId[i]});
  try{E=sinGL?null:crearEscena(cv)}catch(e){E=null;console.warn(e)}
  if(E){E.medir();E.ojo(r[2])}
  armarNombres();contar();cierreDatos();llenar();requestAnimationFrame(function(t){previo=t/1000;cuadro(t)});llegada();
});
window.Espectral={P:P,ver:function(id){avanzar(1,porId[id])},estado:function(){return{actual:actual&&actual.id,ocupado:ocupado,queda:queda,vistos:mem.v.length,escala:E&&E.escala,dpr:E&&E.dpr}}};
})();
