// Meer, Licht und Nachbearbeitung: Dünung, Spiegelung, Gischt, Kielwasser, Glühen, Farbstimmung.
// Kamera: schräg von hinten oben mit Perspektive. NEIG ist der Blickwinkel nach unten.
const NEIG=.79, SN=Math.sin(NEIG), CN=Math.cos(NEIG), BLICK=.62, TB=Math.tan(BLICK/2);
let gl=null;
// Güte: 2 voll, 1 mittel, 0 sparsam. „auto“ schaltet herunter, wenn es ruckelt.
const guete={wahl:'auto',g:2,zeit:0,n:0,setz(w){this.wahl=w;this.g=w=='auto'?(FINGER?1:2):+w;this.zeit=this.n=0},
  takt(dt){if(this.wahl!='auto'||!this.g||document.hidden)return false;if(dt>=.1){if(++this.lang<20)return false}else this.lang=0;this.zeit+=dt;if(++this.n<60)return false;const m=this.zeit/this.n;this.zeit=this.n=0;if(m>1/40){this.g=Math.max(0,this.g-(m>1/18?2:1));return true}return false},lang:0};
const INSELZAHL=26, wasserZeit={value:0}, inselWert={value:Array.from({length:INSELZAHL},()=>new THREE.Vector3(0,0,-1))}, himmelWert={value:new THREE.Color('#bfe6f0')}, nachtWert={value:0}, sonnenFarbe={value:new THREE.Color('#fff')}, windWert={value:new THREE.Vector2(1,0)};
const glatt=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const seicht=(x,z)=>{let m=1;for(const i of inselWert.value)if(i.z>0){const d=Math.hypot(x-i.x,z-i.y)/i.z;if(d<2)m=Math.min(m,glatt(.95,2,d))}return m};
const welle=(x,z,t,s=seicht(x,z))=>((Math.sin(x*.0125+z*.007+t*.72)*3+Math.sin(z*.0165-x*.005-t*.61)*2.3+Math.sin(x*.026+t*.95)*1.3+Math.sin(z*.031-t*.85+x*.009)*1.2))*(.22+.78*s);
const MZ=22;
function wasserStoff(){const m=new THREE.MeshPhongMaterial({color:'#ffffff',flatShading:true,shininess:260,specular:'#0d110f'});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{zeit:wasserZeit,ins:inselWert,himmel:himmelWert,nacht:nachtWert,sonnF:sonnenFarbe,wind:windWert});
  s.vertexShader=`uniform float zeit;uniform vec3 ins[${INSELZAHL}];varying vec3 vW;varying float vS;\n`+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vec4 wp=modelMatrix*vec4(position,1.);vec2 c=floor(wp.xz/${MZ}.+.5);vec2 h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*vec2(4375.85,2375.41));transformed.xz+=(h-.5)*13.;vec2 w=wp.xz+(h-.5)*13.;
  float s0=1.,sf=1.;for(int i=0;i<${INSELZAHL};i++){if(ins[i].z<=0.)continue;float d=distance(w,ins[i].xy)/ins[i].z;s0=min(s0,smoothstep(.95,2.,d));sf=min(sf,smoothstep(.9,1.75,d));}
  float y=(sin(w.x*.0125+w.y*.007+zeit*.72)*3.+sin(w.y*.0165-w.x*.005-zeit*.61)*2.3+sin(w.x*.026+zeit*.95)*1.3+sin(w.y*.031-zeit*.85+w.x*.009)*1.2+sin(zeit*1.4+h.x*40.)*.55+sin(zeit*.9+h.y*30.)*.45)*(.22+.78*s0);transformed.y+=y;vW=vec3(w.x,y,w.y);vS=1.-sf;`);
  s.fragmentShader=`uniform float zeit,nacht;uniform vec3 himmel,sonnF;uniform vec2 wind;varying vec3 vW;varying float vS;
  float rs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rs(i),rs(i+vec2(1,0)),f.x),mix(rs(i+vec2(0,1)),rs(i+vec2(1,1)),f.x),f.y);}\n`+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
  float gross=ns(vW.xz*.0042+3.);vec3 tief=mix(vec3(.004,.085,.19),vec3(.008,.17,.27),gross),mitte=mix(vec3(.012,.25,.40),vec3(.02,.36,.44),gross);
  diffuseColor.rgb=mix(tief,mitte,smoothstep(-5.5,5.5,vW.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.50,.52),smoothstep(0.,.75,vS)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.74,.64),smoothstep(.6,1.,vS)*.8);
  vec2 wq=vW.xz*.0034-wind*zeit*.055;float wolke=smoothstep(.5,.72,ns(wq)*.65+ns(wq*2.3+7.)*.35);diffuseColor.rgb*=1.-wolke*.38;`)
  .replace('#include <opaque_fragment>',`vec3 blick=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,blick),0.,1.),3.2);outgoingLight=mix(outgoingLight,himmel,clamp(fr*1.5+.03,0.,.62));
  outgoingLight+=vec3(.0,.13,.12)*smoothstep(1.5,7.,vW.y)*(1.-nacht*.8);
  vec2 kq=vec2(vW.x*.8+vW.z*.45,vW.z*.8-vW.x*.45);float kz=ns(kq*vec2(.022,.11)+zeit*.1),kf=ns(kq*vec2(.09,.3)-zeit*.2),kr=vW.y+(kz-.5)*7.;float gi=smoothstep(5.2,6.6,kr)*smoothstep(.36,.6,kf)*.8;outgoingLight=mix(outgoingLight,mix(vec3(.86,.96,1.),vec3(.22,.32,.55),nacht),clamp(gi,0.,.85));
  vec2 gz=vW.xz/7.5,gi2=floor(gz),gf=abs(fract(gz)-.5);float gr=rs(gi2),gb=pow(max(0.,sin(zeit*(1.2+gr*2.)+gr*90.)),14.)*step(.9,gr);float funkel=step(gf.x+gf.y*1.6,.3*gb)*gb;outgoingLight+=sonnF*funkel*mix(1.7,.7,nacht)*(1.-wolke);
  #include <opaque_fragment>`)};return m}
function gitter(nx,nz,z){const p=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=(i-nx/2)*z,y=(j-nz/2)*z,a=[x,0,y],b=[x+z,0,y],c=[x+z,0,y+z],d=[x,0,y+z];if((i+j)%2)p.push(...a,...d,...b,...b,...d,...c);else p.push(...a,...d,...c,...a,...c,...b)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g}

// Kielwasser: Bänder, die hinter jedem Schiff auseinanderlaufen
class Kielwasser{constructor(sz){const N=this.N=9000,g=this.geo=new THREE.BufferGeometry;this.p=new THREE.Float32BufferAttribute(new Float32Array(N*3),3);this.c=new THREE.Float32BufferAttribute(new Float32Array(N*4),4);this.p.setUsage(THREE.DynamicDrawUsage);this.c.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',this.p);g.setAttribute('color',this.c);const m=this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-300}));m.frustumCulled=false;m.renderOrder=4;sz.add(m);this.s=new Map}
  sync(G,t,nacht){let k=0;const P=this.p.array,C=this.c.array,D=3.4,hell=mix(1,.42,nacht),da=new Set;let fl=1;const v=(x,y,a)=>{P[k*3]=x;P[k*3+1]=welle(x,y,t,fl)+1.6;P[k*3+2]=y;C[k*4]=C[k*4+1]=hell*.94;C[k*4+2]=hell;C[k*4+3]=a;k++},q=(a,b,c,d,o,u)=>{if(k+6>this.N)return;v(...a,o);v(...b,o);v(...c,u);v(...b,o);v(...d,u);v(...c,u)};
    for(const s of G.s.values()){if(s.x>9e4)continue;da.add(s.id);let L=this.s.get(s.id);if(!L)this.s.set(s.id,L=[]);const w=werte(s),c=Math.cos(s.a),n=Math.sin(s.a),tempo=hyp(s.vx,s.vy),z=L[0];if(s.tot||s.hafen>=0){if(!L.length)continue}else if(!z||hyp(z.x-s.x,z.y-s.y)>8){if(z&&hyp(z.x-s.x,z.y-s.y)>200)L.length=0;L.unshift({x:s.x-c*w.len*.3,y:s.y-n*w.len*.3,nx:-n,ny:c,t,b:w.b,v:clamp(tempo/95,0,1.25),i:(z?.i||0)+1,f:seicht(s.x,s.y)})}
      while(L.length&&t-L[L.length-1].t>D||L.length>70)L.pop();
      for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];fl=a.f;const f=e=>{const al=t-e.t,k2=clamp(1-al/D,0,1);return{al,k:k2*k2*Math.min(1,al*5+.25)*e.v,off:e.b*.42+al*(10+e.v*9),br:1.6+al*2.6+hash(e.i,3)*2.6}},A=f(a),B=f(b),X=(e,o)=>[e.x+e.nx*o,e.y+e.ny*o];for(const se of[-1,1])q(X(a,se*A.off),X(a,se*(A.off+A.br)),X(b,se*B.off),X(b,se*(B.off+B.br)),A.k*.72,B.k*.72);const ma=a.b*(.3+A.al*.12)*(.8+hash(a.i,5)*.4),mb=b.b*(.3+B.al*.12)*(.8+hash(b.i,5)*.4);q(X(a,-ma),X(a,ma),X(b,-mb),X(b,mb),A.k*A.k*.5,B.k*B.k*.5)}}
    for(const id of this.s.keys())if(!da.has(id))this.s.delete(id);this.geo.setDrawRange(0,k);this.p.needsUpdate=this.c.needsUpdate=true}}

// Nachbearbeitung: Szene in hohem Farbumfang malen, Helles glühen lassen, Farben abstimmen
const nach={rt:null,ok:null,stoff(fs,u){return new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs,depthTest:false,depthWrite:false})},
  bereit(){if(this.ok!=null)return this.ok;const c=gl.getContext();this.ok=!!(c.getExtension('EXT_color_buffer_float')||c.getExtension('EXT_color_buffer_half_float'));if(!this.ok)return false;this.sz=new THREE.Scene;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);this.q.frustumCulled=false;this.sz.add(this.q);
    this.hell=this.stoff('uniform sampler2D a;uniform vec2 s;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)-.5;vec3 p=min(texture2D(a,u+o*s*2.).rgb,vec3(6.));float l=max(p.r,max(p.g,p.b));c+=p*smoothstep(.95,1.9,l);}gl_FragColor=vec4(c*.25,1.);}',{a:{value:null},s:{value:new THREE.Vector2}});
    this.wisch=this.stoff('uniform sampler2D a;uniform vec2 s;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+s*1.385).rgb+texture2D(a,u-s*1.385).rgb)*.316;c+=(texture2D(a,u+s*3.231).rgb+texture2D(a,u-s*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:{value:null},s:{value:new THREE.Vector2}});
    this.ende=this.stoff(`uniform sampler2D a,b,c;uniform float abend,nacht,blitz;void main(){vec3 f=texture2D(a,u).rgb+texture2D(b,u).rgb*.55+texture2D(c,u).rgb*.75;f*=1.+blitz*1.4;
      float l=dot(f,vec3(.2126,.7152,.0722));f=mix(vec3(l),f,1.09);f=mix(f*mix(vec3(.93,.99,1.07),vec3(.86,.88,1.12),nacht),f*mix(vec3(1.05,1.01,.94),vec3(1.10,1.,.88),abend),smoothstep(.05,.7,l));f=max(f,vec3(0.));
      vec3 k=max(f-.62,vec3(0.));f=min(f,vec3(.62))+k/(1.+k*2.1);vec2 q=u-.5;f*=1.-dot(q,q)*.42;
      f=mix(f*12.92,1.055*pow(max(f,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,f));f+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(f,1.);}`,{a:{value:null},b:{value:null},c:{value:null},abend:{value:0},nacht:{value:0},blitz:{value:0}});return true},
  ziel(w,h,n){const t=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:n,depthBuffer:n>0||n===0&&w==this.w,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});return t},
  mass(w,h,n){if(this.w==w&&this.h==h&&this.n==n)return;this.frei();this.w=w;this.h=h;this.n=n;this.rt=this.ziel(w,h,n);const r=(d)=>[this.ziel(Math.max(2,w/d|0),Math.max(2,h/d|0),0),this.ziel(Math.max(2,w/d|0),Math.max(2,h/d|0),0)];this.b1=r(4);this.b2=r(10)},
  frei(){for(const t of[this.rt,...(this.b1||[]),...(this.b2||[])])t?.dispose();this.w=0;this.rt=this.b1=this.b2=null},
  zug(m,t){this.q.material=m;gl.setRenderTarget(t);gl.render(this.sz,this.cam)},
  male(szene,cam,x,y,w,h,st){const pr=gl.getPixelRatio(),W=Math.max(2,Math.round(w*pr)),H=Math.max(2,Math.round(h*pr));this.mass(W,H,guete.g>1?4:FINGER?2:0);gl.setScissorTest(false);gl.setRenderTarget(this.rt);gl.clear();gl.render(szene,cam);
    const e=this.hell.uniforms;e.a.value=this.rt.texture;e.s.value.set(1/W,1/H);this.zug(this.hell,this.b1[0]);const v=(q,n)=>{const u=this.wisch.uniforms;for(let i=0;i<n;i++){u.a.value=q[0].texture;u.s.value.set(1/q[0].width,0);this.zug(this.wisch,q[1]);u.a.value=q[1].texture;u.s.value.set(0,1/q[0].height);this.zug(this.wisch,q[0])}};v(this.b1,1);{const u=this.wisch.uniforms;u.a.value=this.b1[0].texture;u.s.value.set(1/this.b1[0].width,0);this.zug(this.wisch,this.b2[0])}v(this.b2,2);
    const u=this.ende.uniforms;u.a.value=this.rt.texture;u.b.value=this.b1[0].texture;u.c.value=this.b2[0].texture;u.abend.value=st.abend;u.nacht.value=st.nacht;u.blitz.value=st.blitz;gl.setRenderTarget(null);gl.setViewport(x,y,w,h);gl.setScissor(x,y,w,h);gl.setScissorTest(true);this.q.material=this.ende;gl.render(this.sz,this.cam)}};
