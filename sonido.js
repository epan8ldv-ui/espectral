/* Sonido generado: un drone grave y cinta/estática en cada aparición. Nada grabado. */
window.Sonido=(function(){
  var ctx,salida,ruido,viento,mudo=false;
  function iniciar(){
    if(ctx||mudo)return;
    var A=window.AudioContext||window.webkitAudioContext; if(!A)return;
    try{ctx=new A()}catch(e){return}
    var t=ctx.currentTime;
    salida=ctx.createGain(); salida.gain.setValueAtTime(0,t); salida.gain.linearRampToValueAtTime(.8,t+2.5); salida.connect(ctx.destination);
    var f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420; f.connect(salida);
    // los armónicos dejan oír el grave en parlantes de celular
    [[55,.2],[55.35,.16],[82.4,.11],[110.3,.085],[164.8,.05],[220.5,.024]].forEach(function(n){
      var o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();
      o.type=n[0]<100?'triangle':'sine'; o.frequency.value=n[0]; g.gain.value=n[1];
      l.frequency.value=.04+Math.random()*.09; lg.gain.value=n[1]*.45; l.connect(lg); lg.connect(g.gain);
      o.connect(g); g.connect(f); o.start(); l.start();
    });
    var b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.0015?1:.35);
    ruido=b;
    var s=ctx.createBufferSource(); viento=ctx.createBiquadFilter(); var sg=ctx.createGain();
    s.buffer=b; s.loop=true; s.playbackRate.value=.5; viento.type='bandpass'; viento.frequency.value=900; viento.Q.value=.5; sg.gain.value=.014;
    s.connect(viento); viento.connect(sg); sg.connect(salida); s.start();
  }
  function cinta(fuerza,dur,a,z){
    if(!ctx||mudo||ctx.state!=='running')return;
    var t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=ruido; s.loop=true; s.playbackRate.setValueAtTime(.35,t); s.playbackRate.linearRampToValueAtTime(1.2,t+dur*.7);
    f.type='bandpass'; f.Q.value=.8; f.frequency.setValueAtTime(a,t); f.frequency.exponentialRampToValueAtTime(z,t+dur*.8);
    g.gain.setValueAtTime(.0001,t);
    for(var i=0;i<9;i++)g.gain.linearRampToValueAtTime(fuerza*(.25+Math.random()*.75)*(1-i/12),t+dur*(i+1)/10);
    g.gain.linearRampToValueAtTime(.0001,t+dur);
    s.connect(f); f.connect(g); g.connect(salida); s.start(t,Math.random()); s.stop(t+dur+.05);
  }
  function golpe(){ // grave que cae al atravesar la pupila
    if(!ctx||mudo||ctx.state!=='running')return;
    var t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type='triangle'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(38,t+1.1);
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.32,t+.25); g.gain.exponentialRampToValueAtTime(.0001,t+1.4);
    o.connect(g); g.connect(salida); o.start(t); o.stop(t+1.5);
  }
  document.addEventListener('visibilitychange',function(){if(ctx)document.hidden?ctx.suspend():(mudo||ctx.resume())});
  return{
    tocar:function(){iniciar(); if(ctx&&!mudo&&ctx.state!=='running')ctx.resume()},
    aparecer:function(){cinta(.2,.95,700,3800)}, irse:function(){cinta(.09,.4,2600,500)}, entrar:function(){golpe(); cinta(.1,1.1,300,2400)},
    silenciar:function(m){mudo=m; if(m){ctx&&ctx.suspend()}else{iniciar(); ctx&&ctx.resume()}},
    estado:function(){return ctx?ctx.state:'sin iniciar'}
  };
})();
