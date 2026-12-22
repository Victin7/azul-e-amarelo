const RUIDO = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`
const CEU = `
precision highp float;
#define N 11
uniform vec4 uS[N]; uniform float uT,uAsp,uHor,uCampo,uTemp,uVila; uniform vec3 uToque; varying vec2 vUv;
float morro(float x){return uHor+.03*sin(x*6.+1.)+.016*sin(x*13.);}
float cipreste(vec2 p){float t=(p.y-uHor+.16)/.56;if(t<0.||t>1.)return -1.;
 float cx=uAsp*.13+.012*sin(p.y*16.);
 float w=.075*pow(1.-t,.62)*smoothstep(-.25,.2,t)*(1.+.2*sin(p.y*70.)+.12*sin(p.y*121.));
 return w*uVila-abs(p.x-cx)-.012*(1.-uVila);}
`
export const VERT = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`

// 1ª passada: para onde corre cada pincelada
export const FLUXO = CEU + RUIDO + `
void main(){vec2 p=vec2(vUv.x*uAsp,vUv.y);
 float a=.32*sin(p.x*5.+p.y*3.+uT*.05)+.4*sin(p.y*7.-p.x*2.5);
 a+=uTemp*3.2*(vn(p*4.5+vec2(uT*.12,-uT*.07))-.5);
 vec2 v=vec2(cos(a),sin(a));
 for(int i=0;i<N;i++){vec2 d=p-uS[i].xy;float r=uS[i].z,l=dot(d,d);
  float w=exp(-l/(r*r*2.4));v=mix(v,vec2(-d.y,d.x)*sign(uS[i].w)/(sqrt(l)+1e-4),w);}
 vec2 d=p-vec2(uToque.x*uAsp,uToque.y);float l=dot(d,d);
 v=mix(v,vec2(-d.y,d.x)/(sqrt(l)+1e-4),exp(-l/.018)*uToque.z);
 float m=morro(p.x);
 if(p.y<m){vec2 g=normalize(vec2(1.,.25*cos(p.x*6.+1.)+.25*sin(p.x*9.+p.y*24.)));
  vec2 c=normalize(vec2(.35*sin(p.x*7.+p.y*5.+uT*.5)+.2,1.));v=normalize(mix(g,c,uCampo));}
 if(cipreste(p)>0.)v=normalize(vec2(.45*sin(p.y*22.+p.x*30.),1.));
 gl_FragColor=vec4(normalize(v+1e-5)*.5+.5,0.,1.);}`

// 2ª passada: a tinta, arrastada pelo fluxo
export const TINTA = CEU + RUIDO + `
uniform sampler2D uFluxo,uRuido; uniform float uLuz,uOnda,uEscuro,uLado,uPx; uniform vec2 uOrigem;
vec3 azul(float t){vec3 a=vec3(.024,.063,.19),b=vec3(.06,.19,.5),c=vec3(.16,.40,.76),d=vec3(.58,.78,.92);
 return t<.4?mix(a,b,t/.4):t<.75?mix(b,c,(t-.4)/.35):mix(c,d,(t-.75)/.25);}
vec3 ouro(float t){vec3 a=vec3(.70,.41,.05),b=vec3(.96,.70,.10),c=vec3(1.,.90,.48);return t<.45?mix(a,b,t/.45):mix(b,c,(t-.45)/.55);}
void main(){vec2 p=vec2(vUv.x*uAsp,vUv.y);
 vec2 acc=vec2(0.);float ws=0.;
 for(int s=-1;s<2;s+=2){vec2 q=p;
  for(int i=0;i<9;i++){float k=float(i)*float(s);
   float w=.62+.38*cos(k*.55-uT*1.5+6.28*h21(floor(p*7.)*0.+1.));
   w*=1.-float(i)/10.;
   acc+=w*texture2D(uRuido,q*.72).rg;ws+=w;
   q+=float(s)*.0042*(texture2D(uFluxo,vec2(q.x/uAsp,q.y)).xy*2.-1.);}}
 acc/=ws;float L=clamp((acc.x-.5)*3.1+.5,0.,1.),M=clamp((acc.y-.5)*2.6+.5,0.,1.);
 float frente=smoothstep(0.,.22,uOnda-distance(p,uOrigem*vec2(uAsp,1.))+.1*(L-.5));
 float ve=mix(smoothstep(.5,.3,vUv.y),smoothstep(.62,.2,vUv.x),uLado);float luz=uLuz*frente*(1.-ve*uEscuro*(1.-uCampo)*(1.-uVila));
 float t=.16+.34*M+.3*L+.16*sin(p.y*5.+p.x*2.+vn(p*3.)*3.);
 t-=uTemp*.2;vec3 c=azul(clamp(t,0.,1.));
 float g=0.,nuc=0.;
 for(int i=0;i<N;i++){float d=distance(p,uS[i].xy),r=uS[i].z,am=abs(uS[i].w);
  float an=.72+.28*cos(d/r*9.-uT*.6);
  g=max(g,am*exp(-d*d/(r*r*1.25))*an);nuc=max(nuc,am*smoothstep(r*.42,r*.22,d));}
 float claro=smoothstep(.1,.5,g+.25*(L-.5));
 c=mix(c,azul(clamp(.62+.38*L,0.,1.)),claro*.5*(1.-luz*.4));
 float am=smoothstep(.36,.5,g*luz+.34*(M-.5));
 c=mix(c,ouro(clamp(.25+.6*L+.35*g,0.,1.)),am);
 c=mix(c,ouro(.75+.25*L),nuc*min(luz,1.));
 float m=morro(p.x);
 if(p.y<m){float pr=(m-p.y);
  vec3 no=azul(clamp(.02+.22*L+.2*M*smoothstep(.2,0.,pr),0.,1.));
  vec3 tr=ouro(clamp(.3+.62*L+.2*(M-.5)-.25*smoothstep(.02,0.,pr),0.,1.));
  c=mix(no,tr,uCampo);
  if(uVila>.01){float x=p.x*19.,ce=floor(x),f=fract(x),ba=uHor-.06,h=h21(vec2(ce,3.));
   float topo=ba+.022+.03*h+.016*(1.-abs(f-.5)*2.);if(ce==5.)topo+=.085*(1.-smoothstep(.0,.16,abs(f-.5)));
   if(p.y<topo&&p.y>ba&&f>.07&&f<.93&&h>.22){c=mix(c,azul(.34+.24*L),uVila);
    float jan=step(abs(f-.5),.15)*step(abs(p.y-ba-.014),.0065);
    c=mix(c,mix(azul(.1),ouro(.9),min(luz*1.2,1.)),jan*uVila);}}}
 float cp=cipreste(p);if(cp>0.)c=mix(azul(.03+.25*L*M),azul(.4),.25*smoothstep(.006,0.,cp));
 vec2 gr=vec2(dFdx(L),dFdy(L));c*=1.+clamp(dot(gr,vec2(-.75,.65))*1.5,-.24,.34);
 c=mix(c,c*.27+vec3(.004,.012,.045),ve*uEscuro*(1.-uCampo*step(p.y,m)));
 if(p.y<m)c=mix(c,vec3(.985,.775,.24),ve*uEscuro*uCampo*.62);
 gl_FragColor=vec4(c,1.);}`

// Foto que nasce da tinta
export const FOTO_V = `varying vec2 vUv;uniform float uCurva;void main(){vUv=uv;vec3 q=position;q.z-=uCurva*(uv.x-.5)*(uv.x-.5)*2.;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`
export const FOTO_F = `precision highp float;varying vec2 vUv;uniform sampler2D uMap;uniform float uR,uT,uSem;` + RUIDO + `
void main(){vec2 u=vUv,e=vec2(u.x,u.y*1.333);
 float n=vn(e*7.+uSem),n2=vn(vec2(e.x*46.,e.y*9.)+uSem),n3=vn(vec2(e.x*9.,e.y*52.)-uSem);
 float dx=min(u.x,1.-u.x),dy=min(u.y,1.-u.y)*1.333,d=min(dx,dy);
 float cerda=dx<dy?n2:n3;
 if(d<.004+.03*cerda)discard;
 float ap=smoothstep(0.,.3,uR*1.35-n*.9-.1*cerda);if(ap<.02)discard;
 float ang=n*9.+uT*.4;vec2 w=vec2(cos(ang),sin(ang))*(1.-uR)*.16;
 vec3 c=texture2D(uMap,clamp(u+w,0.,1.)).rgb;
 if(!gl_FrontFacing)c=mix(vec3(.05,.15,.42),vec3(.16,.4,.76),n2);
 vec3 mold=mix(vec3(.93,.64,.08),vec3(1.,.88,.45),cerda);
 c=mix(mold,c,smoothstep(.035,.05,d+.018*(cerda-.5)));
 gl_FragColor=vec4(c,ap);}`
export const ENFEITE_F = `precision highp float;varying vec2 vUv;uniform sampler2D uMap;uniform float uR;
void main(){vec2 c=vUv-.5;float d=length(c);if(d>.5*uR)discard;vec3 k=texture2D(uMap,vec2(.5,.56)+c*vec2(1.,.75)*.92).rgb;
 float b=atan(c.y,c.x);vec3 o=mix(vec3(.85,.55,.06),vec3(1.,.92,.55),.5+.5*sin(b*3.+1.));
 gl_FragColor=vec4(mix(k,o,smoothstep(.435,.45,d)),1.);}`
export const ROLO_V = `varying vec2 vUv;varying float vX;uniform float uT;void main(){vUv=uv;vec3 q=position;
 vec4 w=modelMatrix*vec4(q,1.);w.z+=sin(w.x*.55+uT*.5)*.7-w.x*w.x*.05;w.y+=sin(w.x*.5+uT*.4+1.)*.16;gl_Position=projectionMatrix*viewMatrix*w;vX=gl_Position.x/gl_Position.w;}`
export const ROLO_F = `precision highp float;varying vec2 vUv;varying float vX;uniform sampler2D uMap;uniform float uR,uCorte;void main(){vec4 c=texture2D(uMap,vUv);
 if(c.a<.5)discard;gl_FragColor=vec4(c.rgb,uR*smoothstep(uCorte,uCorte+.22,vX));}`
export const PINGO_V = `attribute vec3 aCeu;attribute vec3 aCor;attribute vec3 aRnd;uniform float uForma,uT,uEsc;varying vec3 vC;varying float vA;varying float vK;
void main(){float f=smoothstep(aRnd.x*.45,aRnd.x*.45+.55,uForma);vec3 q=mix(aCeu,position,f);
 float gi=(1.-f)*4.*f;q.xz+=vec2(sin(aRnd.y*40.+f*6.),cos(aRnd.y*40.+f*6.))*gi*1.4;q.y+=.02*sin(uT*1.5+aRnd.z*30.);
 vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uEsc*(.6+aRnd.z)*(1.+.0*f)/-mv.z;
 vC=aCor*(.82+.26*sin(uT*2.+aRnd.y*60.));vA=aRnd.y*3.14;vK=smoothstep(0.,.15,uForma);}`
export const PINGO_F = `precision highp float;varying vec3 vC;varying float vA,vK;void main(){vec2 c=gl_PointCoord-.5;float s=sin(vA),k=cos(vA);
 c=mat2(k,-s,s,k)*c;float d=length(c*vec2(1.,2.9));if(d>.48||vK<.1)discard;
 gl_FragColor=vec4(vC*(.84+.32*step(.5,fract(c.y*17.))),vK);}`
export const ESTRELA_F = `precision highp float;varying vec2 vUv;uniform float uT,uBr;void main(){vec2 c=(vUv-.5)*2.;float d=length(c),a=atan(c.y,c.x);
 float pt=cos(a*5.-1.5708+0.)*.5+.5;float est=smoothstep(.03,0.,d-(.17+.2*pow(pt,1.6)));
 float g=exp(-d*3.2)*(.65+.35*cos(d*26.-uT*2.+a*2.))*smoothstep(1.,.6,d);
 vec3 k=mix(vec3(1.,.70,.08),vec3(1.,.95,.66),est);gl_FragColor=vec4(k,clamp(est+g*(.7+uBr),0.,1.));}`
export const FOGO_V = `attribute vec4 aB;attribute vec3 aCor;uniform float uF,uEsc;varying vec3 vC;varying float vO;
void main(){float t=uF-aB.w;float l=clamp(t/2.6,0.,1.);vec3 q=aB.xyz+position*(1.-exp(-3.2*max(t,0.)));q.y-=.42*t*t*step(0.,t)*.5;
 vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uEsc*(1.3-l)/-mv.z;vC=aCor;vO=t<0.?0.:1.-l;}`
export const FOGO_F = `precision highp float;varying vec3 vC;varying float vO;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vO<=0.)discard;
 gl_FragColor=vec4(vC,vO*smoothstep(.5,.2,d));}`
export const NEVE_V = `attribute vec3 aRnd;uniform float uT,uEsc;varying float vO;void main(){vec3 q=position;
 q.y=mod(q.y-uT*(.25+.35*aRnd.x),11.)-5.5;q.x+=.35*sin(uT*.6*aRnd.y+aRnd.z*6.);vec4 mv=modelViewMatrix*vec4(q,1.);
 gl_Position=projectionMatrix*mv;gl_PointSize=uEsc*(.4+aRnd.z)/-mv.z;vO=.35+.5*aRnd.y;}`
export const NEVE_F = `precision highp float;varying float vO;uniform vec3 uCor;uniform float uR;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
 gl_FragColor=vec4(uCor,vO*uR*smoothstep(.5,.25,d));}`
