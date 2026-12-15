/* Fábrica de Beats · motor de audio en tiempo real: grafo, FX por pista, master y mezcla */
/* ---------- motor de audio en tiempo real ---------- */
const osc=(c,type,f,t)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);return o};
const gn=(c,v=0)=>{const g=c.createGain();g.gain.value=v;return g};
const flt=(c,type,f,q=.7)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b};
const curveU=k=>{const n=2048,a=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;a[i]=Math.tanh(x*k)/k}return a};
const curve=k=>{const n=2048,a=new Float32Array(n),d=Math.tanh(k);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;a[i]=Math.tanh(x*k)/d}return a};
const SEND={kick:[0,0],snare:[.35,.08],clap:[.45,.12],hats:[.1,.08],perc:[.3,.25],bass:[0,0],chords:[.6,.25],melody:[.5,.5],sample:[.25,.12]};
const BUSF={snare:70,clap:140,hats:350,perc:120,chords:140,melody:170,sample:60},BUSP={hats:.18,perc:-.22},DUCKW={bass:1,chords:.85,melody:.5,sample:.6};
function makeIR(ctx,sec,dk=.7){const sr=ctx.sampleRate,len=Math.floor(sr*sec),b=ctx.createBuffer(2,len,sr),pre=Math.floor(sr*.018);
  for(let c=0;c<2;c++){const x=b.getChannelData(c);let lp=0;for(let i=pre;i<len;i++){const t=(i-pre)/(len-pre);lp+=((Math.random()*2-1)-lp)*(.8-.68*t)*(1-dk*.55);x[i]=lp*Math.pow(1-t,2.4)*Math.min(1,(i-pre)/(sr*.005))}
    for(let k=0;k<10;k++){const p=pre+Math.floor(sr*(.004+Math.random()*.07));if(p<len)x[p]+=(Math.random()*.5+.2)*(Math.random()<.5?-1:1)}}return b}
function buildGraph(ctx,st,only){const G={ctx,sr:ctx.sampleRate,bus:{},duck:{}},sr=ctx.sampleRate;
  const nb=ctx.createBuffer(1,sr,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;G.noise=nb;
  G.master=gn(ctx,.45);G.mk=gn(ctx,1);G.hpM=flt(ctx,'highpass',28,.7);G.sat=ctx.createWaveShaper();G.sat.oversample='2x';G.lp=flt(ctx,'lowpass',20000,.5);G.wow=ctx.createDelay(.05);G.wow.delayTime.value=.006;
  G.glue=ctx.createDynamicsCompressor();G.glue.threshold.value=-16;G.glue.ratio.value=2.5;G.glue.attack.value=.02;G.glue.release.value=.25;G.glue.knee.value=8;
  G.lim=ctx.createDynamicsCompressor();G.lim.threshold.value=-2.5;G.lim.ratio.value=20;G.lim.attack.value=.003;G.lim.release.value=.2;G.lim.knee.value=0;
  G.clip=ctx.createWaveShaper();G.clip.curve=(()=>{const n=4096,a=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*1.5,ax=Math.abs(x);a[i]=Math.sign(x)*(ax<.85?ax:.85+.15*Math.tanh((ax-.85)/.15))}return a})();G.clip.oversample='4x';G.out=gn(ctx,.92);
  G.tL=ctx.createBiquadFilter();G.tL.type='lowshelf';G.tL.frequency.value=110;G.tH=ctx.createBiquadFilter();G.tH.type='highshelf';G.tH.frequency.value=3500;
  G.mB=ctx.createBiquadFilter();G.mB.type='lowshelf';G.mB.frequency.value=90;G.mT=ctx.createBiquadFilter();G.mT.type='highshelf';G.mT.frequency.value=8000;G.mSGin=gn(ctx,1);G.mSG=null;G.mW=makeWidth(ctx);G.gcomp=gn(ctx,1);
  G.master.connect(G.hpM).connect(G.tL).connect(G.tH).connect(G.mB).connect(G.mT).connect(G.sat).connect(G.lp).connect(G.wow).connect(G.mSGin);G.mSGin.connect(G.mW.i);G.mW.o.connect(G.glue).connect(G.gcomp).connect(G.mk).connect(G.lim).connect(G.clip).connect(G.out).connect(ctx.destination);
  if(window.AudioContext&&ctx instanceof window.AudioContext){G.an=ctx.createAnalyser();G.an.fftSize=2048;G.out.connect(G.an)}
  const wl=osc(ctx,'sine',.55,0);G.wowG=gn(ctx);wl.connect(G.wowG).connect(G.wow.delayTime);wl.start(0);
  G.rev=ctx.createConvolver();G.rsz=st.fx.rsz||2.5;G.irD=st.fx.dark??.7;G.rev.buffer=makeIR(ctx,G.rsz*(1+G.irD*.35),G.irD);G.blp={};G.revIn=flt(ctx,'highpass',220,.7);G.revRet=gn(ctx);G.revIn.connect(G.rev).connect(G.revRet).connect(G.master);
  G.dIn=flt(ctx,'highpass',280,.7);G.dL=ctx.createDelay(2);G.dR=ctx.createDelay(2);G.fb=gn(ctx,.38);G.fbLP=flt(ctx,'lowpass',3800,.7);G.dRet=gn(ctx);
  const pL=ctx.createStereoPanner(),pR=ctx.createStereoPanner();pL.pan.value=-.7;pR.pan.value=.7;G.dIn.connect(G.dL);G.dL.connect(pL).connect(G.dRet);G.dL.connect(G.dR);G.dR.connect(pR).connect(G.dRet);G.dR.connect(G.fbLP).connect(G.fb).connect(G.dL);G.dRet.connect(G.master);
  const cb=ctx.createBuffer(1,sr*2,sr),cd=cb.getChannelData(0);let hs=0;for(let i=0;i<cd.length;i++){hs+=((Math.random()*2-1)-hs)*.08;cd[i]=(Math.random()<.0005?(Math.random()*2-1)*.35:0)+hs*.04}
  G.crk=gn(ctx);const cs=ctx.createBufferSource();cs.buffer=cb;cs.loop=true;cs.connect(G.crk).connect(G.glue);cs.start(0);
  G.dbus=gn(ctx,1);G.dcomp=ctx.createDynamicsCompressor();G.dcomp.threshold.value=-14;G.dcomp.ratio.value=3;G.dcomp.knee.value=6;G.dcomp.attack.value=.012;G.dcomp.release.value=.12;G.dbus.connect(G.dcomp).connect(gn(ctx,.6)).connect(G.master);
  G.tfx={};for(const t of TR){const b=gn(ctx,.8),F={t,eqL:ctx.createBiquadFilter(),eqM:ctx.createBiquadFilter(),eqH:ctx.createBiquadFilter(),pre:gn(ctx,1),sgIn:gn(ctx,1),pn:ctx.createStereoPanner()};
    F.eqL.type='lowshelf';F.eqL.frequency.value=150;F.eqM.type='peaking';F.eqM.Q.value=1;F.eqH.type='highshelf';F.eqH.frequency.value=5000;
    F.cr=ctx.createWaveShaper();F.crl=flt(ctx,'lowpass',20000,.6);b.connect(F.eqL).connect(F.eqM).connect(F.eqH).connect(F.pre).connect(F.sgIn).connect(F.cr).connect(F.crl);let x=F.crl;if(BUSF[t]){const h=flt(ctx,'highpass',BUSF[t],.7);x.connect(h);x=h}if(['chords','melody','hats','perc','snare','clap'].includes(t)){const l=flt(ctx,'lowpass',16000,.5);x.connect(l);x=l;G.blp[t]=l}x.connect(F.pn);
    const d=gn(ctx,1);F.pn.connect(d).connect(['kick','snare','clap','hats','perc'].includes(t)?G.dbus:G.master);G.duck[t]=d;F.sR=gn(ctx,SEND[t][0]);F.sD=gn(ctx,SEND[t][1]);F.crl.connect(F.sR).connect(G.revIn);F.crl.connect(F.sD).connect(G.dIn);G.bus[t]=b;G.tfx[t]=F}
  G.cvSoft=curve(1.6);G.cvHard=curve(5);applyFx(G,st);applyMix(G,st,only);return G}
function applyFx(G,st){const f=st.fx,sd=60/st.bpm/4,t=G.ctx.currentTime;
  const dk=f.dark??.7;G.dark=dk;if(f.rsz&&(Math.abs(f.rsz-G.rsz)>.05||Math.abs(dk-G.irD)>.12)){G.rsz=f.rsz;G.irD=dk;G.rev.buffer=makeIR(G.ctx,f.rsz*(1+dk*.35),dk)}
  G.tH.gain.setTargetAtTime(-dk*11,t,.03);G.tL.gain.setTargetAtTime(dk*4,t,.03);for(const k in G.blp)G.blp[k].frequency.setTargetAtTime(['chords','melody'].includes(k)?18000*Math.pow(.12,dk):18000*Math.pow(.35,dk),t,.03);
  G.revRet.gain.setTargetAtTime(f.rev*1.1,t,.02);G.dRet.gain.setTargetAtTime(f.dly*.6,t,.02);G.dL.delayTime.setTargetAtTime(Math.min(1.9,3*sd),t,.02);G.dR.delayTime.setTargetAtTime(Math.min(1.9,3*sd),t,.02);
  G.lp.frequency.setTargetAtTime(20000-f.lofi*15500,t,.02);G.wowG.gain.setTargetAtTime(f.lofi*.0016,t,.02);G.crk.gain.setTargetAtTime(f.lofi*.25,t,.02);G.sat.curve=curveU(1+f.drv*3);if(G.mW)applyMaster(G,st)}
const anySolo=st=>TR.some(t=>st.mix.solo[t]);
const audible=(st,t)=>!st.mix.mute[t]&&(!anySolo(st)||st.mix.solo[t]);
const fxDef=(t,st)=>({lo:0,mi:0,mf:1000,hi:0,cmp:0,rev:SEND[t][0],dly:SEND[t][1],pan:BUSP[t]||0,sgz:0,crush:0,...(st&&STY[st.style]?.sfx?.[t]||{})});
const tfx=(st,t)=>({...fxDef(t,st),...(st.mix.fx?.[t]||{})});
const SGZM={A:{t:[-20,-20,-22],r:[3,3,3],g:[1.1,.95,1.1]},B:{t:[-24,-18,-22],r:[4,2.5,4],g:[1.4,.7,1.4]},C:{t:[-18,-20,-26],r:[2.5,3,4],g:[.85,.95,1.7]},D:{t:[-26,-24,-26],r:[5,5,5],g:[1.35,1.25,1.35]}};
function makeSGZ(c){const i=gn(c,1),o=gn(c,1),dry=gn(c,1),wet=gn(c,0);i.connect(dry).connect(o);wet.connect(o);
  const bands=[['lowpass',220],['band'],['highpass',3200]].map(([ty,f])=>{let b;if(ty==='band'){const a=flt(c,'highpass',220,.7);b=flt(c,'lowpass',3200,.7);i.connect(a).connect(b)}else{b=flt(c,ty,f,.7);i.connect(b)}const cp=c.createDynamicsCompressor();cp.knee.value=10;cp.attack.value=ty==='lowpass'?.03:.012;cp.release.value=ty==='lowpass'?.3:.2;const g=gn(c,1);b.connect(cp).connect(g).connect(wet);return{cp,g}});
  return{i,o,set(amt,mode,now){const M=SGZM[mode]||SGZM.A;bands.forEach((b,k)=>{b.cp.threshold.setTargetAtTime(M.t[k],now,.02);b.cp.ratio.setTargetAtTime(M.r[k],now,.02);b.g.gain.setTargetAtTime(M.g[k],now,.02)});wet.gain.setTargetAtTime(amt,now,.02);dry.gain.setTargetAtTime(1-amt*.3,now,.02)}}}
const CRC2=new Map();const crushCurve=a=>{const k=Math.round(a*20)/20;if(CRC2.has(k))return CRC2.get(k);const st=Math.pow(2,15-k*10)/2,n=4096,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.round(x*st)/st}CRC2.set(k,c);return c};
function makeWidth(c){const sp=c.createChannelSplitter(2),mg=c.createChannelMerger(2),i=gn(c,1),ll=gn(c,1),rl=gn(c,0),rr=gn(c,1),lr=gn(c,0);i.connect(sp);sp.connect(ll,0);sp.connect(lr,0);sp.connect(rr,1);sp.connect(rl,1);ll.connect(mg,0,0);rl.connect(mg,0,0);rr.connect(mg,0,1);lr.connect(mg,0,1);
  return{i,o:mg,set(w,now){const a=(1+w)/2,b=(1-w)/2;ll.gain.setTargetAtTime(a,now,.02);rr.gain.setTargetAtTime(a,now,.02);rl.gain.setTargetAtTime(b,now,.02);lr.gain.setTargetAtTime(b,now,.02)}}}
const MPRE={neutro:{n:'Neutro',push:.3,glue:.4,sgz:0,mode:'A',width:1,bass:0,bright:0},calido:{n:'Cálido (cinta)',push:.45,glue:.55,sgz:.25,mode:'B',width:1.05,bass:2,bright:-2,drv:.35},oscuro:{n:'Oscuro y profundo',push:.45,glue:.5,sgz:.2,mode:'A',width:1.1,bass:3,bright:-4},
  lofi90:{n:'Lo-fi / sample 90s',push:.5,glue:.6,sgz:.3,mode:'B',width:.8,bass:2,bright:-3,lofi:.55,drv:.4},vinilo:{n:'Vinilo',push:.4,glue:.5,sgz:.15,mode:'A',width:.9,bass:1,bright:-2,lofi:.35},club:{n:'Club fuerte',push:.7,glue:.65,sgz:.5,mode:'D',width:1.15,bass:3,bright:1.5},
  trap:{n:'Trap moderno (muy alto)',push:.85,glue:.6,sgz:.6,mode:'D',width:1.2,bass:3.5,bright:2},claro:{n:'Claro y abierto',push:.55,glue:.45,sgz:.35,mode:'C',width:1.25,bass:0,bright:3}};
const MDEF={pre:'neutro',...MPRE.neutro};
function applyMaster(G,st){const M={...MDEF,...(st.master||{})},now=G.ctx.currentTime;if(M.sgz>.01&&!G.mSG){G.mSG=makeSGZ(G.ctx);G.mSGin.disconnect(G.mW.i);G.mSGin.connect(G.mSG.i);G.mSG.o.connect(G.mW.i)}if(G.mSG)G.mSG.set(M.sgz,M.mode,now);G.mW.set(M.width,now);G.mB.gain.setTargetAtTime(M.bass,now,.02);G.mT.gain.setTargetAtTime(M.bright,now,.02);
  const thr=-6-M.glue*20,ra=1.5+M.glue*2.5;G.glue.threshold.setTargetAtTime(thr,now,.02);G.glue.ratio.setTargetAtTime(ra,now,.02);G.gcomp.gain.setTargetAtTime(Math.pow(10,-(.47*(-thr)*(1-1/ra))/20),now,.02);G.mk.gain.setTargetAtTime(Math.pow(10,M.push*10/20)*.93,now,.02)}
function applyMix(G,st,only){const now=G.ctx.currentTime;for(const t of TR){const on=only?t===only:audible(st,t);G.bus[t].gain.setTargetAtTime(on?st.mix.vol[t]*(st.trim?.[t]??1):0,now,.01);
  const F=G.tfx[t],f=tfx(st,t),thr=-f.cmp*30,ra=1+f.cmp*5,c=G.ctx;
  if(f.cmp>.01&&!F.cp){F.cp=c.createDynamicsCompressor();F.cp.knee.value=6;F.cp.attack.value=t==='kick'||t==='snare'?.02:.01;F.cp.release.value=.18;F.cg=gn(c,1);F.pre.disconnect(F.sgIn);F.pre.connect(F.cp).connect(F.cg).connect(F.sgIn)}
  if(f.sgz>.01&&!F.sg){F.sg=makeSGZ(c);F.sgIn.disconnect(F.cr);F.sgIn.connect(F.sg.i);F.sg.o.connect(F.cr)}F.eqL.gain.setTargetAtTime(f.lo,now,.02);F.eqM.gain.setTargetAtTime(f.mi,now,.02);F.eqM.frequency.setTargetAtTime(f.mf,now,.02);F.eqH.gain.setTargetAtTime(f.hi,now,.02);
  if(F.cp){F.cp.threshold.setTargetAtTime(thr,now,.02);F.cp.ratio.setTargetAtTime(ra,now,.02);F.cg.gain.setTargetAtTime(Math.pow(10,-(.5*(-thr)*(1-1/ra))/20),now,.02)}F.pn.pan.setTargetAtTime(f.pan,now,.02);F.sR.gain.setTargetAtTime(f.rev,now,.02);F.sD.gain.setTargetAtTime(f.dly,now,.02);if(F.sg)F.sg.set(f.sgz,st.master?.mode||'A',now);F.cr.curve=f.crush>.02?crushCurve(f.crush):null;F.crl.frequency.setTargetAtTime(20000-f.crush*13000,now,.02)}}
