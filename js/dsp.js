/* Fábrica de Beats · DSP en JS: baterías e instrumentos muestreados */
/* ---------- DSP en JS: baterías e instrumentos muestreados ---------- */
function biq(type,f,q,sr){const w=2*Math.PI*Math.min(f,sr*.45)/sr,cs=Math.cos(w),sn=Math.sin(w),a=sn/(2*q);let b0,b1,b2;if(type==='lp'){b0=(1-cs)/2;b1=1-cs;b2=b0}else if(type==='hp'){b0=(1+cs)/2;b1=-(1+cs);b2=b0}else{b0=a;b1=0;b2=-a}
  const a0=1+a,a1=-2*cs,a2=1-a;return x=>{let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const y=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=y;x[i]=y}return x}}
const peakN=(x,p)=>{let m=0;for(let i=0;i<x.length;i++)m=Math.max(m,Math.abs(x[i]));if(m>0)for(let i=0;i<x.length;i++)x[i]*=p/m;return x};
const sat=(x,d)=>{const k=1+d*5,t=Math.tanh(k);for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*k)/t;return x};
const noise=n=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;return a};
const room=(x,sr,amt)=>{const ex=Math.floor(sr*.07),y=new Float32Array(x.length+ex),tp=new Float32Array(x.length+ex);y.set(x);for(let k=0;k<10;k++){const d=Math.floor(sr*(.004+.045*k/10+Math.random()*.004)),gk=amt*.5*Math.exp(-k/4)*(Math.random()<.5?-1:1);for(let i=0;i<x.length;i++)tp[i+d]+=x[i]*gk}biq('lp',4500,.7,sr)(tp);for(let i=0;i<y.length;i++)y[i]+=tp[i];return y};
const DSP={
 kick(p,sr){const len=Math.floor(sr*(p.d*2.4+.05)),x=new Float32Array(len);let ph=0;for(let i=0;i<len;i++){const t=i/sr,f=p.f1+(p.f0-p.f1)*Math.exp(-t/p.pd);ph+=2*Math.PI*f/sr;x[i]=Math.sin(ph)*Math.min(1,i/(sr*.0012))*Math.exp(-t/p.d)}
  const cl=Math.floor(sr*.006);for(let i=0;i<cl;i++){const e=1-i/cl;x[i]+=(Math.random()*2-1)*e*e*p.click*.45+Math.sin(2*Math.PI*1700*i/sr)*Math.exp(-i/(sr*.0012))*p.click*.35}
  sat(x,p.drv);if(p.lp)biq('lp',p.lp,.7,sr)(x);return peakN(x,.95)},
 snare(p,sr){const len=Math.floor(sr*(p.nd*3.2+.06)),x=new Float32Array(len),nz=biq('lp',p.lp||10000,.7,sr)(biq('hp',p.hp,.7,sr)(noise(len)));let p1=0,p2=0;
  for(let i=0;i<len;i++){const t=i/sr,fd=1+.12*Math.exp(-t/.01);p1+=2*Math.PI*p.f*fd/sr;p2+=2*Math.PI*p.f*1.62*fd/sr;const body=(Math.sin(p1)*Math.exp(-t/.09)+.5*Math.sin(p2)*Math.exp(-t/.05))*p.tone;
   let ne=Math.exp(-t/p.nd);if(p.gate)ne=t<p.gate?Math.exp(-t/(p.gate*1.6)):Math.exp(-p.gate/(p.gate*1.6))*Math.exp(-(t-p.gate)/.012);x[i]=(body+nz[i]*p.snap*ne)*Math.min(1,i/(sr*.0008))}
  sat(x,p.drv);return peakN(room(x,sr,.55),.9)},
 clap(p,sr){const len=Math.floor(sr*(p.tail*2.5+p.n*p.sp+.02)),x=biq('hp',600,.7,sr)(biq('bp',p.bp,p.q,sr)(noise(len)));for(let i=0;i<len;i++){const t=i/sr;let e=0;for(let k=0;k<p.n;k++){const d=t-k*p.sp;if(d>=0)e+=Math.exp(-d/.0045)*(k===p.n-1?1:.8)}const tl=t-(p.n-1)*p.sp;if(tl>0)e+=.75*Math.exp(-tl/(p.tail/2.6));x[i]*=e}return peakN(room(x,sr,.45),.9)},
 hat(p,sr,open){const d=open?p.od:p.nd,len=Math.floor(sr*(d*4+.02)),x=new Float32Array(len),fr=[205.3,304.4,369.6,522.7,540,800],ph=fr.map(()=>Math.random()),nz=noise(len);
  for(let i=0;i<len;i++){let s=0;for(let k=0;k<6;k++){ph[k]+=fr[k]*1.32/sr;s+=(ph[k]%1)<.5?1:-1}x[i]=s/6*(1-p.noise)+nz[i]*p.noise}
  biq('bp',p.bp,.8,sr)(x);biq('hp',p.hp,.7,sr)(x);if(p.lp)biq('lp',p.lp,.7,sr)(x);for(let i=0;i<len;i++)x[i]*=Math.exp(-(i/sr)/d)*Math.min(1,i/(sr*.0005));return peakN(x,.8)},
 perc(type,sr,v){const S=(sec)=>new Float32Array(Math.floor(sr*sec));let x;
  if(type==='shaker'){x=biq('hp',4000,.7,sr)(biq('bp',7000,1.2,sr)(noise(Math.floor(sr*.12))));for(let i=0;i<x.length;i++){const t=i/sr;x[i]*=Math.min(1,t/.012)*Math.exp(-Math.max(0,t-.012)/.035)}}
  else if(type==='conga'){const f=[440,330,250][v%3];x=S(.35);let ph=0;for(let i=0;i<x.length;i++){const t=i/sr;ph+=2*Math.PI*f*(1+.12*Math.exp(-t/.015))/sr;x[i]=(Math.sin(ph)+.25*Math.sin(2*ph))*Math.exp(-t/(v%3===2?.22:.16))}if(v%3===0){const nz=biq('bp',2500,1,sr)(noise(Math.floor(sr*.02)));for(let i=0;i<nz.length;i++)x[i]+=nz[i]*(1-i/nz.length)*.5}}
  else if(type==='cowbell'){x=S(.4);let a=0,b=0;for(let i=0;i<x.length;i++){a+=562/sr;b+=845/sr;x[i]=((a%1<.5?1:-1)+(b%1<.5?1:-1))*.5}biq('bp',800,1.5,sr)(x);for(let i=0;i<x.length;i++){const t=i/sr;x[i]*=.7*Math.exp(-t/.07)+.3*Math.exp(-t/.25)}}
  else if(type==='clave'){x=S(.12);for(let i=0;i<x.length;i++){const t=i/sr;x[i]=(Math.sin(2*Math.PI*2500*t)+.3*Math.sin(2*Math.PI*5000*t))*Math.exp(-t/.018)}}
  else if(type==='tamb'){x=biq('hp',6000,.7,sr)(noise(Math.floor(sr*.25)));for(let i=0;i<x.length;i++){const t=i/sr;x[i]*=Math.exp(-t/.09)*(.6+.4*Math.sin(2*Math.PI*45*t))}}
  else if(type==='snap'){x=biq('bp',2400,2,sr)(noise(Math.floor(sr*.12)));for(let i=0;i<x.length;i++){const t=i/sr;x[i]=x[i]*Math.exp(-t/.022)+Math.sin(2*Math.PI*1100*t)*Math.exp(-t/.008)*.3}}
  else{x=S(.12);const nz=biq('hp',3000,.7,sr)(noise(x.length));for(let i=0;i<x.length;i++){const t=i/sr;x[i]=Math.sin(2*Math.PI*1720*t)*Math.exp(-t/.012)+.5*Math.sin(2*Math.PI*820*t)*Math.exp(-t/.02)+nz[i]*Math.exp(-t/.004)*.6}}
  return peakN(room(x,sr,.3),.85)}};
function addP(L,R,f,a,dec,sr,pl,pr){if(f>=sr*.45||f<=0)return;const w=2*Math.PI*f/sr,c=Math.cos(w),s=Math.sin(w),k=Math.exp(-1/(dec*sr)),n=L.length,at=Math.floor(sr*.002),ph=Math.random()*6.28;let re=Math.cos(ph),im=Math.sin(ph),amp=a;
  for(let i=0;i<n;i++){const nr=re*c-im*s;im=re*s+im*c;re=nr;const y=im*amp*(i<at?i/at:1);L[i]+=y*pl;R[i]+=y*pr;amp*=k;if(amp<2e-5)break}}
function ks(f,sr,len,bright,T,pk){const P=sr/f,N=Math.max(2,Math.floor(P-.5)),fr=P-.5-N,C=(1-fr)/(1+fr),buf=new Float32Array(N),out=new Float32Array(len),g=Math.pow(10,-3/(T*f));
  let lp=0;for(let i=0;i<N;i++){lp+=((Math.random()*2-1)-lp)*bright;buf[i]=lp}if(pk){const c=buf.slice(),d=Math.max(1,Math.floor(N*pk));for(let i=0;i<N;i++)buf[i]=c[i]-.9*c[(i+d)%N]}
  let idx=0,prev=0,ax=0,ay=0;for(let i=0;i<len;i++){const y=buf[idx],av=.5*(y+prev);prev=y;const ap=C*av+ax-C*ay;ax=av;ay=ap;buf[idx]=ap*g;out[i]=y;idx=idx+1===N?0:idx+1}return out}
const panLR=m=>{const p=Math.max(-.5,Math.min(.5,(m-64)/40));return[Math.cos((p+1)*Math.PI/4),Math.sin((p+1)*Math.PI/4)]};
const SAMP={
 piano(f,sr,m,soft=0){const T=Math.min(5,Math.max(.7,4.2*Math.pow(130/f,.5))),len=Math.floor(sr*Math.min(3.5,T+.25)),L=new Float32Array(len),R=new Float32Array(len),B=.0003*Math.pow(f/260,.5),[pl,pr]=panLR(m);
  for(let k=1;k<=12;k++){const fk=k*f*Math.sqrt(1+B*k*k);if(fk>Math.min(sr*.42,15000))break;const a=.55/Math.pow(k,1.15+soft*.5)*Math.exp(-k*f/(soft?2600:7000)),d=T/(1+.5*(k-1));
   addP(L,R,fk*1.0006,a*.35,d*.22,sr,pl,pr*.9);addP(L,R,fk*.9994,a*.35,d*.22,sr,pl*.9,pr);if(k<=7){addP(L,R,fk*1.0011,a*.3,d,sr,pl,pr*.85);addP(L,R,fk*.9991,a*.3,d*.95,sr,pl*.85,pr)}}
  let h=0;const hn=Math.floor(sr*.012);for(let i=0;i<hn;i++){h+=((Math.random()*2-1)-h)*(soft?.08:.2);const e=(1-i/hn)*(soft?.06:.1)+Math.sin(2*Math.PI*90*i/sr)*(soft?.05:0)*(1-i/hn);L[i]+=h*e;R[i]+=h*e}if(soft){biq('lp',1800,.6,sr)(L);biq('lp',1800,.6,sr)(R)}return[L,R]},
 felt(f,sr,m){return SAMP.piano(f,sr,m,1)},
 vibes(f,sr,m){const T=Math.min(4,3*Math.pow(260/f,.3)),len=Math.floor(sr*(T+.2)),L=new Float32Array(len),R=new Float32Array(len),[pl,pr]=panLR(m);[[1,1,T],[4,.18,T*.25],[10,.04,T*.06]].forEach(([q,a,d])=>addP(L,R,f*q,a,d,sr,pl,pr));
  for(let i=0;i<len;i++){const t=i/sr,tr=1-.3*(.5+.5*Math.sin(2*Math.PI*5.2*t));L[i]*=tr;R[i]*=tr}const hn=Math.floor(sr*.005);for(let i=0;i<hn;i++){const z=(Math.random()*2-1)*(1-i/hn)*.06;L[i]+=z;R[i]+=z}biq('lp',4000,.6,sr)(L);biq('lp',4000,.6,sr)(R);return[L,R]},
 epiano(f,sr,m){const T=Math.min(4,Math.max(.6,2.6*Math.pow(130/f,.35))),len=Math.floor(sr*Math.min(3,T+.3)),L=new Float32Array(len),R=new Float32Array(len),w=2*Math.PI*f/sr,I0=f<200?2.4:1.6;
  for(let i=0;i<len;i++){const t=i/sr,I=I0*Math.exp(-t/.09)+.35,y=Math.sin(w*i+I*Math.sin(w*i))*Math.exp(-t/T)*Math.min(1,i/(sr*.0015))+Math.sin(w*7.1*i)*Math.exp(-t/.03)*.05,tr=.25*Math.sin(2*Math.PI*4.6*t);L[i]=y*(1+tr);R[i]=y*(1-tr)}return[L,R]},
 guitar(f,sr){const T=Math.min(4,2.4*Math.pow(110/f,.3)),len=Math.floor(sr*Math.min(3,T)),L=ks(f*1.0007,sr,len,.45,T,.13),R=ks(f*.9993,sr,len,.45,T*.95,.13);const bL=biq('bp',110,2,sr)(L.slice()),bR=biq('bp',110,2,sr)(R.slice());for(let i=0;i<len;i++){L[i]+=bL[i]*.6;R[i]+=bR[i]*.6}biq('lp',3800,.7,sr)(L);biq('lp',3800,.7,sr)(R);return[L,R]},
 pluck(f,sr){const len=Math.floor(sr*1.6),L=ks(f*1.003,sr,len,.5,1.4,.2),R=ks(f*.997,sr,len,.5,1.4,.2);biq('lp',3000,.7,sr)(L);biq('lp',3000,.7,sr)(R);return[L,R]},
 harp(f,sr,m){const T=Math.min(5,3*Math.pow(220/f,.4)),len=Math.floor(sr*Math.min(3.5,T)),x=ks(f,sr,len,.65,T,.5),[pl,pr]=panLR(m);return[x.map(v=>v*pl),x.map(v=>v*pr)]},
 upright(f,sr){const len=Math.floor(sr*1.6),x=ks(f,sr,len,.22,1.4,.2);biq('lp',1400,.7,sr)(x);return[x,x.slice()]},
 marimba(f,sr,m){const T=Math.min(1.6,.9*Math.pow(260/f,.5)),len=Math.floor(sr*(T*1.6+.1)),L=new Float32Array(len),R=new Float32Array(len),[pl,pr]=panLR(m);
  [[1,1,T],[3.99,.22,T*.3],[10,.06,T*.1]].forEach(([q,a,d])=>addP(L,R,f*q,a,d,sr,pl,pr));const hn=Math.floor(sr*.004);for(let i=0;i<hn;i++){const z=(Math.random()*2-1)*(1-i/hn)*.15;L[i]+=z;R[i]+=z}return[L,R]},
 kalimba(f,sr,m){const T=Math.min(2.5,1.8*Math.pow(260/f,.4)),len=Math.floor(sr*(T*1.5+.1)),L=new Float32Array(len),R=new Float32Array(len),[pl,pr]=panLR(m);
  [[1,1,T],[5.95,.28,T*.25],[14.6,.09,T*.08]].forEach(([q,a,d])=>addP(L,R,f*q,a,d,sr,pl,pr));const hn=Math.floor(sr*.006);for(let i=0;i<hn;i++){const z=Math.sin(2*Math.PI*f*.5*i/sr)*(1-i/hn)*.2;L[i]+=z;R[i]+=z}return[L,R]},
 soulkeys(f,sr,m){const [a,b]=SAMP.piano(f,sr,m,1),[c,d]=SAMP.epiano(f,sr,m),n=Math.min(a.length,c.length),L=new Float32Array(n),R=new Float32Array(n);let h=0;for(let i=0;i<n;i++){h+=((Math.random()*2-1)-h)*.3;L[i]=Math.tanh((a[i]*.7+c[i]*.45)*1.6)+h*.004;R[i]=Math.tanh((b[i]*.7+d[i]*.45)*1.6)+h*.004}
  for(const x of [L,R]){biq('hp',180,.7,sr)(x);biq('lp',4200,.7,sr)(x)}return[L,R]},
 horns(f,sr){const len=Math.floor(sr*1.1),L=new Float32Array(len),R=new Float32Array(len);[[-8,.85,.35],[0,.6,.6],[8,.35,.85]].forEach(([dc,pl,pr])=>{const fv=f*Math.pow(2,dc/1200),v=new Float32Array(len);
  for(let k=1;k*fv<Math.min(5500,sr*.45);k++){const fk=k*fv,a=(1/k)*(1+1.4*Math.exp(-(((fk-1100)/600)**2))),w=2*Math.PI*fk/sr,c=Math.cos(w),s=Math.sin(w);let re=Math.cos(k),im=Math.sin(k);for(let i=0;i<len;i++){const nr=re*c-im*s;im=re*s+im*c;re=nr;v[i]+=im*a}}
  for(let i=0;i<len;i++){const t=i/sr,e=Math.min(1,t/.014)*(.55+.45*Math.exp(-t/.15))*(t>.75?Math.exp(-(t-.75)/.1):1),y=Math.tanh(v[i]*e*.6);L[i]+=y*pl;R[i]+=y*pr}});biq('lp',4800,.7,sr)(L);biq('lp',4800,.7,sr)(R);return[L,R]},
 bell(f,sr){const len=Math.floor(sr*2.6),L=new Float32Array(len),R=new Float32Array(len),w=2*Math.PI*f/sr;
  for(let i=0;i<len;i++){const t=i/sr,I=1.7*Math.exp(-t/.6)+.25,e=Math.exp(-t/1.5)*Math.min(1,i/(sr*.001)),p2=Math.sin(w*2.76*i)*Math.exp(-t/.4)*.18;L[i]=Math.sin(w*i+I*Math.sin(w*3.5*i))*e+p2;R[i]=Math.sin(w*1.002*i+I*Math.sin(w*3.5*1.002*i))*e+p2}biq('lp',3500,.6,sr)(L);biq('lp',3500,.6,sr)(R);return[L,R]}};
const NCACHE=new Map(),DCACHE=new Map();
function noteBuf(sr,id,m){const k=sr+'|'+id+'|'+m;let b=NCACHE.get(k);if(b)return b;const [L,R]=SAMP[id](mtof(m),sr,m);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const g=pk?.38/pk:1;for(let i=0;i<L.length;i++){L[i]*=g;R[i]*=g}
  b=new AudioBuffer({length:L.length,numberOfChannels:2,sampleRate:sr});b.copyToChannel(L,0);b.copyToChannel(R,1);if(NCACHE.size>900)NCACHE.clear();NCACHE.set(k,b);return b}
function drumBuf(sr,type,kp0,ptype,v,rr=1){const sc=o=>{const q={...o};for(const k in q)if(typeof q[k]==='number'&&k!=='n')q[k]*=1+(rr-1)*.025;return q},kp={kick:sc(kp0.kick),snare:sc(kp0.snare),clap:sc(kp0.clap),hat:sc(kp0.hat)},prm=type==='perc'?ptype+v:JSON.stringify(type==='chh'||type==='ohh'?kp.hat:kp[type]),k=sr+'|'+type+'|'+rr+'|'+prm;let b=DCACHE.get(k);if(b)return b;
  const x=type==='kick'?DSP.kick(kp.kick,sr):type==='snare'?DSP.snare(kp.snare,sr):type==='clap'?DSP.clap(kp.clap,sr):type==='chh'?DSP.hat(kp.hat,sr,false):type==='ohh'?DSP.hat(kp.hat,sr,true):DSP.perc(ptype,sr,v);
  b=new AudioBuffer({length:x.length,numberOfChannels:1,sampleRate:sr});b.copyToChannel(x,0);if(DCACHE.size>200)DCACHE.clear();DCACHE.set(k,b);return b}

