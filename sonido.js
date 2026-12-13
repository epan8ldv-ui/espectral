/* Música ambiente generada en vivo: acordes lentos, notas sueltas con eco y aire. Nada grabado, nunca se repite igual. */
window.Sonido=(function(){
  var ctx,M,reloj,mudo=false;
  var hz=function(n){return 440*Math.pow(2,(n-69)/12)}, al=function(a){return a[Math.floor(Math.random()*a.length)]};
  // bajo, colchón y notas posibles arriba (números MIDI): Re menor 9, Si bemol 7+, Fa 9, Do 6/9
  var ACORDES=[
    {b:38,p:[57,60,64,65],n:[69,72,74,76,81]},
    {b:34,p:[53,57,60,62],n:[69,72,74,77,81]},
    {b:41,p:[57,60,64,67],n:[69,72,76,77,79]},
    {b:36,p:[55,60,62,64],n:[67,72,74,76,79]}
  ], CADA=13;
  function motor(c){
    var sal=c.createGain(),com=c.createDynamicsCompressor(),seco=c.createGain(),env=c.createGain(),mono=c.createGain(),pan=c.createChannelMerger(2),eco=c.createDelay(2),rea=c.createGain(),fe=c.createBiquadFilter(),ne=c.createGain();
    var sr=c.sampleRate,i,d,y,v;
    // espacio: seis ecos cortos independientes, cada uno con su caída (siempre menor que 1). Mucho más liviano que una reverberación grabada
    [.0797,.0911,.1013,.1151,.1291,.1427].forEach(function(t,k){var q=c.createDelay(.5),f=c.createBiquadFilter(),g=c.createGain(); q.delayTime.value=t; f.type='lowpass'; f.frequency.value=2700-k*220; f.Q.value=-6; g.gain.value=.8-k*.018;
      mono.connect(q); q.connect(f); f.connect(g); g.connect(q); f.connect(pan,0,k%2)});
    com.threshold.value=-16; com.ratio.value=3; com.attack.value=.02; com.release.value=.4;
    var t0=c.currentTime; sal.gain.setValueAtTime(0,t0); sal.gain.linearRampToValueAtTime(1.15,t0+1.8);
    env.gain.value=.75; eco.delayTime.value=.65; rea.gain.value=.42; fe.type='lowpass'; fe.frequency.value=2100; fe.Q.value=-6; ne.gain.value=.4;
    seco.connect(com); mono.channelCount=1; mono.channelCountMode='explicit'; env.connect(mono); var sr2=c.createGain(); sr2.gain.value=.2; pan.connect(sr2); sr2.connect(com); env.connect(eco); eco.connect(fe); fe.connect(rea); rea.connect(eco); fe.connect(ne); ne.connect(com); ne.connect(mono);
    com.connect(sal); sal.connect(c.destination);
    // aire: ruido muy suave que respira
    var b=c.createBuffer(1,sr*3,sr); d=b.getChannelData(0); y=0; for(i=0;i<d.length;i++){y+=((Math.random()*2-1)-y)*.12; d[i]=y}
    for(i=0;i<sr*.3;i++){v=i/(sr*.3);d[i]=d[i]*v+d[d.length-Math.floor(sr*.3)+i]*(1-v)}
    var s=c.createBufferSource(),sg=c.createGain(),l=c.createOscillator(),lg=c.createGain(); s.buffer=b; s.loop=true; s.loopEnd=2.7; sg.gain.value=.022; l.frequency.value=.07; lg.gain.value=.014; l.connect(lg); lg.connect(sg.gain); s.connect(sg); sg.connect(seco); s.start(); l.start();
    function colchon(A,t,sube){
      var f=c.createBiquadFilter(),g=c.createGain(),fin=t+CADA+6; f.type='lowpass'; f.Q.value=.4; try{f.frequency.automationRate='k-rate'}catch(e){}
      f.frequency.setValueAtTime(380,t); f.frequency.linearRampToValueAtTime(1250,t+CADA*.55); f.frequency.linearRampToValueAtTime(420,fin);
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(1,t+sube); g.gain.setValueAtTime(1,t+CADA-1); g.gain.linearRampToValueAtTime(0,fin);
      f.connect(g); g.connect(seco); g.connect(env);
      var voz=function(n,tipo,v,des){var o=c.createOscillator(),q=c.createGain(); o.type=tipo; o.frequency.value=hz(n); o.detune.value=des; q.gain.value=v; o.connect(q); q.connect(f); o.start(t); o.stop(fin+.1)};
      A.p.forEach(function(n,j){voz(n,'sawtooth',.036,(j%2?6:-6))});
      voz(A.b,'sine',.15,0); voz(A.b+12,'triangle',.085,3); // la octava deja oír el bajo en un celular
    }
    function nota(n,t,v){ // campana blanda: fundamental y dos armónicos que se apagan antes
      [[1,1,4.5],[2,.28,2.2],[3.01,.09,.8]].forEach(function(a){var o=c.createOscillator(),g=c.createGain(); o.frequency.value=hz(n)*a[0];
        g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*a[1],t+.025); g.gain.exponentialRampToValueAtTime(.0001,t+a[2]); o.connect(g); g.connect(seco); g.connect(env); o.start(t); o.stop(t+a[2]+.05)});
    }
    var sig=t0+.05,nAc=0,act=ACORDES[0],sigN=t0+2.5;
    return{
      programar:function(hasta){
        while(sig<hasta){colchon(ACORDES[nAc%4],sig,nAc?5:1.6); nAc++; sig+=CADA}
        while(sigN<hasta){var B=act=ACORDES[Math.floor(Math.max(0,sigN-t0-.05)/CADA)%4]; nota(al(B.n),sigN,.05+Math.random()*.035); if(Math.random()<.35)nota(al(B.n),sigN+.65,.04); sigN+=al([1.95,2.6,3.25,3.9,5.2])}
      },
      aparecer:function(){var t=c.currentTime,a=act.n.slice().sort(function(){return Math.random()-.5}).slice(0,3).sort(function(x,z){return x-z}); a.forEach(function(n,j){nota(n,t+.05+j*.16,.075)})},
      irse:function(){nota(al(act.n)-12,c.currentTime,.045)},
      entrar:function(){var t=c.currentTime; [0,7,12].forEach(function(n,j){nota(act.b+12+n,t+j*.1,.12)})}
    };
  }
  function tic(){if(ctx&&ctx.state==='running')M.programar(ctx.currentTime+2)}
  function iniciar(){
    if(ctx||mudo)return;
    var A=window.AudioContext||window.webkitAudioContext; if(!A)return;
    try{ctx=new A({latencyHint:'playback'})}catch(e){console.warn("Sin audio:",e.message);return}
    M=motor(ctx); M.programar(ctx.currentTime+2); reloj=setInterval(tic,500);
  }
  function si(q){if(ctx&&!mudo&&ctx.state==='running')M[q]()}
  document.addEventListener('visibilitychange',function(){if(ctx)document.hidden?ctx.suspend():(mudo||ctx.resume())});
  return{
    motor:motor,
    tocar:function(){iniciar(); if(ctx&&!mudo&&ctx.state!=='running')ctx.resume()},
    aparecer:function(){si('aparecer')}, irse:function(){si('irse')}, entrar:function(){si('entrar')},
    silenciar:function(m){mudo=m; if(m){ctx&&ctx.suspend()}else{iniciar(); ctx&&ctx.resume()}},
    estado:function(){return ctx?ctx.state:'sin iniciar'}
  };
})();
