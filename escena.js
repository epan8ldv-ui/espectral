/* La escena: un túnel de circuito e iris, el ojo de la tapa, los nombres flotando y el texto. WebGL 1, sin librerías. */
window.crearEscena=function(cv){
  var gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl)return null;
  var alta=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);
  var pr='precision '+(alta&&alta.precision>0?'highp':'mediump')+' float;\n';
  var RUIDO='float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n';
  var VQ='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  function prog(vs,fs){
    function s(t,c){var o=gl.createShader(t);gl.shaderSource(o,pr+c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
    var p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,vs));gl.attachShader(p,s(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}
    return{p:p,u:u}
  }
  var TUNEL=prog(VQ,RUIDO+[
  'varying vec2 v;uniform vec2 R,L;uniform float V,K,B,T;uniform vec3 cA,cB,cC,cD;',
  'float hn(float x,float y){return h(vec2(mod(x,48.)+3.7,mod(y,997.)+11.3));}',
  'float vn(vec2 q,float per){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);',
  ' float a=h(vec2(mod(i.x,per),mod(i.y,512.))),b=h(vec2(mod(i.x+1.,per),mod(i.y,512.))),c=h(vec2(mod(i.x,per),mod(i.y+1.,512.))),d=h(vec2(mod(i.x+1.,per),mod(i.y+1.,512.)));',
  ' return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}',
  'void main(){',
  ' float m=min(R.x,R.y);vec2 p=(v-.5)*R/m;float r0=length(p);',
  ' vec2 q=p-L*.2*exp(-r0*1.7);',
  ' float r=pow(pow(abs(q.x)+1e-4,K)+pow(abs(q.y)+1e-4,K),1./K)+.0005;',
  ' float an=atan(q.y,q.x)/6.28318+.5;',
  ' float z=.35/r+V;',
  // fibras del iris
  ' float fib=vn(vec2(an*160.,z*2.2),160.)*.6+vn(vec2(an*48.,z*5.),48.)*.4;',
  ' vec3 c=mix(cA,cB,smoothstep(.3,.95,fib)*.62);',
  // paneles de color plano y de trama
  ' vec2 g=vec2(an*8.,z*1.1);vec2 gi=floor(g),gf=fract(g);float hp=h(vec2(mod(gi.x,8.)+1.3,mod(gi.y,331.)+5.1));',
  ' if(hp>.80){c=mix(c,hp>.92?cD:cB,.92);}',
  ' else if(hp<.15){vec2 d=fract(vec2(an*96.,z*13.2))-.5;float t=.17+.3*gf.y;c=mix(c,hp<.07?cC:cD,(1.-smoothstep(t-.12,t,length(d)))*.9);}',
  // pistas de circuito
  ' float u=an*48.,ln=floor(u),fx=fract(u)-.5,zc=z*4.,cz=floor(zc),fz=fract(zc)-.5;',
  ' float px=7.64/r/m,pz=1.4/(r*r)/m;float w=.085;',
  ' float on=step(.40,hn(ln,floor(cz/6.)+200.));',
  ' float li=on*(1.-smoothstep(w,w+px*1.6+.02,abs(fx)));',
  ' float pad=step(.94,hn(ln,cz+71.))*on;float dd=length(vec2(fx,fz*.75));',
  ' float ring=pad*(1.-smoothstep(.07,.07+px+.04,abs(dd-.3)));li=mix(li,0.,pad*step(dd,.3));li=max(li,ring);',
  ' float jg=step(hn(ln,cz+401.),.08)*step(0.,fx)+step(hn(ln-1.+48.,cz+401.),.08)*step(fx,0.);',
  ' li=max(li,min(jg,1.)*(1.-smoothstep(w,w+pz*1.6+.02,abs(fz))));',
  ' li*=1.-smoothstep(.25,.75,px);',
  ' c=mix(c,hp>.80?cA:cC,li*.88);',
  // pulsos que corren por las pistas
  ' float pu=fract(z*.22+T*(.16+.3*hn(ln,7.))+hn(ln,19.));pu=smoothstep(.93,1.,pu);',
  ' c=mix(c,cD*1.25,pu*on*(1.-smoothstep(.12,.34,abs(fx)))*(1.-smoothstep(.3,.8,px)));',
  // anillos de lente
  ' float rz=fract(z/2.6);float an1=step(rz,.13);float rib=.5+.5*sin(z*150.);',
  ' c=mix(c,mix(vec3(.02),cC*.8,smoothstep(.55,1.,rib)*.75*(1.-smoothstep(.1,.5,pz*6.))),an1*.94);',
  ' c=mix(c,cC,(1.-smoothstep(.0,.006+pz*.4,abs(rz-.13)))*.95);c=mix(c,cD,(1.-smoothstep(.0,.004+pz*.4,abs(rz-.005)))*.9);',
  // hondura
  ' c=mix(cA*.45,c,smoothstep(.015,.42,r));',
  ' c+=cD*exp(-r*15.)*.55*B+cB*exp(-r*6.)*.28;',
  ' gl_FragColor=vec4(c,1.);}'].join('\n'));
  var FINAL=prog(VQ,RUIDO+[
  'varying vec2 v;uniform sampler2D F,E;uniform vec2 R,G,Y;uniform float S,D,O,X,T,N,Q;uniform vec3 cA,cB,cC,cD;',
  'void main(){',
  ' float m=min(R.x,R.y);vec2 uv=v;',
  ' float tb=floor(T*18.),bd=floor(uv.y*R.y/m*22.);float gb=step(h(vec2(bd+3.,tb)),X*.55);',
  ' uv.x+=gb*(h(vec2(bd,tb+9.))-.5)*.22*X;',
  ' vec2 sp=(uv-.5)*.010+vec2(.0015+gb*.016*X,0.);',
  ' vec3 c=vec3(texture2D(F,uv+sp).r,texture2D(F,uv).g,texture2D(F,uv-sp).b);',
  ' vec2 p=(uv-.5)*R/m;',
  ' if(S>.001){',
  '  vec2 e=(p-Y)/(1.55*S);vec2 P=vec2(462.,411.)+vec2(e.x,-e.y)*960.;',
  '  float kx=(P.x-480.)/430.;float yl=600.-88.*kx*kx,yu=min(258.+190.*kx*kx,yl-1.);',
  // párpados: la piel baja y tapa el ojo, no es un fundido
  '  float ym=mix(yu,yl,.80);float a=mix(yu,ym,D),b=mix(yl,ym,D);',
  '  vec2 M=P;float dentro=step(a,P.y)*step(P.y,b);',
  '  if(P.y<a)M.y=P.y-(a-yu)*(1.-smoothstep(0.,340.,a-P.y));',
  '  else if(P.y>b)M.y=P.y+(yl-b)*(1.-smoothstep(0.,220.,P.y-b));',
  '  vec2 C=vec2(492.,420.);float we=dentro*(1.-smoothstep(215.,330.,length(P-C)));',
  '  vec2 ds=vec2(G.x,-G.y)*34.*we;M-=ds;',
  '  float l=clamp((texture2D(E,M/vec2(960.,916.)).r-.06)*1.12,0.,1.);',
  '  vec3 ink=mix(vec3(.028,.027,.035),vec3(.97,.945,.875),pow(l,1.08));',
  '  vec3 pop=l<.42?mix(cA*.5,cD,smoothstep(.06,.42,l)):mix(cD,cC,smoothstep(.42,.85,l));',
  '  float le=(1.-smoothstep(228.,246.,length(M-C)))*dentro;ink=mix(ink,pop,le*.92);',
  '  ink*=1.-.5*dentro*(1.-smoothstep(0.,70.,P.y-a));',
  // puerta: la ventana del chip deja ver el túnel
  '  vec2 b2=abs(P-vec2(462.,411.)-ds)-vec2(47.);float bx=length(max(b2,0.))+min(max(b2.x,b2.y),0.)-10.;',
  '  float pu=(1.-smoothstep(-1.5,1.5,bx))*dentro*O;',
  '  float fr=(1.-smoothstep(2.,5.,abs(bx-4.)))*dentro*O;',
  // reconocimiento: un anillo que mide el ojo
  '  if(Q>0.){vec2 w=P-C-ds;float rr=mix(330.,150.,Q);float sg=step(.35,fract(atan(w.y,w.x)*6.366+T*.8));float lw=length(w);',
  '   float q=(1.-smoothstep(1.5,4.,abs(lw-rr)))*sg+(1.-smoothstep(1.5,4.,abs(lw-rr*.72)))*(1.-sg);',
  '   ink=mix(ink,vec3(0.,.86,.9),clamp(q,0.,1.)*dentro*smoothstep(0.,.1,Q)*(1.-smoothstep(.9,1.,Q)));}',
  '  vec2 el=(P-vec2(480.,425.))/vec2(520.,395.);float al=1.-smoothstep(.66,1.,length(el));',
  '  vec3 base=c*mix(1.,.5,smoothstep(.1,.8,S)*(1.-smoothstep(3.,7.,S)));',
  '  vec3 o=mix(base,ink,al);o=mix(o,c,pu);c=mix(o,cC,fr*al);',
  ' }',
  ' vec2 nd=(p-vec2(0.,.03))/vec2(.62);c*=1.-N*.80*exp(-dot(nd,nd)*1.5);',
  ' vec2 f=gl_FragCoord.xy;c+=(h(f+floor(fract(T)*24.)*vec2(17.,31.))-.5)*.11;',
  ' c*=.95+.05*sin(f.y*2.1);vec2 vg=v-.5;c*=1.-dot(vg,vg)*.7;',
  ' gl_FragColor=vec4(c,1.);}'].join('\n'));
  var NOMB=prog([
  'attribute vec2 a;attribute vec4 b;attribute vec4 w;attribute vec2 s;varying vec2 t;varying float al,sv;uniform vec2 R,L;uniform float V,A;uniform vec3 X;',
  'void main(){float d=mod(b.z-V,6.)+.12;float m=min(R.x,R.y);vec2 c=vec2(cos(b.x),sin(b.x))*.35*b.y/d;c+=L*.2*exp(-length(c)*1.7);',
  ' vec2 p=c+a*.5*s*.0165/d;t=w.xy+(a*vec2(.5,-.5)+.5)*w.zw;sv=b.w;',
  ' al=A*(1.-smoothstep(1.1,3.2,d))*smoothstep(.15,.24,d);vec2 x=abs(c)-X.xy-vec2(s.x*.0082/d,.0082/d);al*=mix(1.,smoothstep(0.,.035,max(x.x,x.y)),X.z);gl_Position=vec4(p*2.*m/R,0.,1.);}'].join('\n'),
  'varying vec2 t;varying float al,sv;uniform sampler2D F;uniform vec3 cC,cD;void main(){float k=texture2D(F,t).a*al;gl_FragColor=vec4(mix(cC,cD,sv)*k,k);}');
  var TEXTO=prog('attribute vec2 a;varying vec2 v;uniform vec4 B;uniform vec2 R;void main(){v=a*.65+.5;v.y=1.-v.y;float m=min(R.x,R.y);gl_Position=vec4((B.xy+a*.65*B.zw)*2.*m/R,0.,1.);}',
  RUIDO+['varying vec2 v;uniform sampler2D F;uniform float f,T,Z;uniform vec2 W;',
  'vec4 tx(vec2 p){vec2 q=step(vec2(0.),p)*step(p,vec2(1.));return texture2D(F,p)*q.x*q.y;}',
  'void main(){float k=1.-f;vec2 px=v*W+vec2(400.);float tb=floor(T*20.);float bd=floor(px.y/7.);',
  ' float am=step(h(vec2(bd,tb)),.25+k*.75);vec2 p=v;p.x+=am*(h(vec2(bd+7.,tb+3.))-.5)*k*k*.55;',
  ' float s=k*.03*(h(vec2(tb,4.))+.4)+.0016;vec4 A=tx(p+vec2(s,0.)),M=tx(p),C=tx(p-vec2(s,0.));',
  ' float n=h(floor(px/2.5)+3.)*.55+h(floor(px/vec2(26.,9.))+vec2(9.,Z))*.45;float vi=smoothstep(n-.04,n+.04,f*1.1);',
  ' vec4 o=vec4(A.r,M.g,C.b,max(M.a,max(A.a,C.a)*.75))*vi;',
  ' vec2 ce=abs(v-.5);float za=(1.-smoothstep(.3,.62,ce.x))*(1.-smoothstep(.3,.6,ce.y));',
  ' float e=step(.94,h(floor(px/vec2(5.,2.))+tb))*za*4.*f*k;o=mix(o,vec4(.97,.94,.87,1.)*.8,clamp(e,0.,1.)*.8);',
  ' gl_FragColor=o;}'].join('\n'));
  var quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  function tex(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k[0],k[1])});return t}
  var tF=tex(),tE=tex(),tT=tex(),tN=tex(),fb=gl.createFramebuffer(),nb=gl.createBuffer(),nN=0,FW=0,FH=0,caja=[1,1];
  function subir(t,c,f){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,f||gl.RGBA,f||gl.RGBA,gl.UNSIGNED_BYTE,c)}
  gl.bindTexture(gl.TEXTURE_2D,tT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  var e={escala:.5,dpr:Math.min(window.devicePixelRatio||1,2)};
  e.medir=function(){
    var w=Math.round(cv.clientWidth*e.dpr),H=Math.round(cv.clientHeight*e.dpr);if(!w||!H)return;
    if(cv.width!==w||cv.height!==H){cv.width=w;cv.height=H}
    var a=Math.max(2,Math.round(w*e.escala)),b=Math.max(2,Math.round(H*e.escala));
    if(a!==FW||b!==FH){FW=a;FH=b;gl.bindTexture(gl.TEXTURE_2D,tF);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,a,b,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tF,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  };
  e.ojo=function(img){subir(tE,img,gl.RGB)};
  e.texto=function(c,w,H){subir(tT,c);caja=[w,H]};
  // lista: [{n:'Luz',a:ángulo,r:radio,z:profundidad,v:encendido}]
  var unicos=null;
  e.nombres=function(lista){
    if(!unicos){
      var c=document.createElement('canvas'),x=c.getContext('2d'),AL=40,X=0,Y=0;unicos={};c.width=1024;c.height=1024;
      x.font='34px Bebas,Impact,sans-serif';x.fillStyle='#fff';
      lista.forEach(function(o){if(unicos[o.n])return;var w=Math.ceil(x.measureText(o.n).width)+8;if(X+w>1024){X=0;Y+=AL}x.fillText(o.n,X+4,Y+35);unicos[o.n]=[X/1024,Y/1024,w/1024,AL/1024,w/AL];X+=w});
      subir(tN,c);
    }
    var d=[];lista.forEach(function(o){var u=unicos[o.n];o.asp=u[4];[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]].forEach(function(k){d.push(k[0],k[1],o.a,o.r,o.z,o.v?1:0,u[0],u[1],u[2],u[3],u[4],1)})});
    nN=lista.length*6;gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
  };
  e.perdido=function(){return gl.isContextLost()};
  function q(){gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  function col(p,c){['cA','cB','cC','cD'].forEach(function(k,i){if(p.u[k])gl.uniform3fv(p.u[k],c[i])})}
  var AT=[['a',2,0],['b',4,8],['w',4,24],['s',2,40]].map(function(k){return[gl.getAttribLocation(NOMB.p,k[0]),k[1],k[2]]});
  e.dibujar=function(P,T){
    var W=cv.width,H=cv.height,u,m=Math.min(cv.clientWidth,cv.clientHeight);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,FW,FH);gl.useProgram(TUNEL.p);u=TUNEL.u;gl.bindTexture(gl.TEXTURE_2D,tE);
    gl.uniform2f(u.R,FW,FH);gl.uniform2f(u.L,P.lx,P.ly);gl.uniform1f(u.V,P.viaje);gl.uniform1f(u.K,P.forma);gl.uniform1f(u.B,1-P.oscuro);gl.uniform1f(u.T,T%1000);col(TUNEL,P.col);q();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(FINAL.p);u=FINAL.u;
    gl.bindTexture(gl.TEXTURE_2D,tF);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tE);gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.F,0);gl.uniform1i(u.E,1);gl.uniform2f(u.R,W,H);gl.uniform2f(u.G,P.gx,P.gy);gl.uniform2f(u.Y,0,P.ojoY);gl.uniform1f(u.S,P.ojo);gl.uniform1f(u.D,P.parpado);gl.uniform1f(u.O,P.puerta);gl.uniform1f(u.X,P.glitch);gl.uniform1f(u.T,T%100);gl.uniform1f(u.N,P.oscuro);gl.uniform1f(u.Q,P.anillo);col(FINAL,P.col);q();
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(nN&&P.nombres>.01){
      gl.useProgram(NOMB.p);u=NOMB.u;gl.bindTexture(gl.TEXTURE_2D,tN);gl.uniform1i(u.F,0);gl.uniform2f(u.R,W,H);gl.uniform2f(u.L,P.lx,P.ly);gl.uniform1f(u.V,P.viaje);gl.uniform1f(u.A,P.nombres);gl.uniform3f(u.X,(caja[0]-40)/m/2,(caja[1]-14)/m/2,P.f);col(NOMB,P.col);
      gl.bindBuffer(gl.ARRAY_BUFFER,nb);AT.forEach(function(k){gl.enableVertexAttribArray(k[0]);gl.vertexAttribPointer(k[0],k[1],gl.FLOAT,false,48,k[2])});
      gl.drawArrays(gl.TRIANGLES,0,nN);AT.forEach(function(k){if(k[0])gl.disableVertexAttribArray(k[0])});
    }
    if(P.f>.002){
      gl.useProgram(TEXTO.p);u=TEXTO.u;gl.bindTexture(gl.TEXTURE_2D,tT);gl.uniform1i(u.F,0);gl.uniform2f(u.R,W,H);
      gl.uniform4f(u.B,P.lx*.03,P.ty+P.ly*.03,caja[0]/m*P.ts,caja[1]/m*P.ts);gl.uniform1f(u.f,P.f);gl.uniform1f(u.T,T%100);gl.uniform1f(u.Z,P.semilla);gl.uniform2f(u.W,caja[0],caja[1]);q();
    }
  };
  return e;
};
