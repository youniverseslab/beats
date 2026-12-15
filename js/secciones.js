/* Fábrica de Beats · secciones de la canción y generación de beats */
/* ---------- secciones (canción) ---------- */
const PF=['bars','steps','drums','rat','bass','chords','melody','harm','chops'],SECN={base:'Base',var:'Variación',bajo:'Cambio de bajo',menos:'Breakdown',mas:'Más energía',puente:'Puente',intro:'Intro',cierre:'Cierre',dup:'Copia'};
const pickPF=o=>Object.fromEntries(PF.map(k=>[k,o[k]]));
function saveCur(){if(!S.secs||!S.secs.length){S.secs=[{type:'base'}];S.cur=0}if(S.cur>=S.secs.length)S.cur=0;Object.assign(S.secs[S.cur],pickPF(S))}
let PM='sec',PLAN=null,psec=0;
function buildPlan(){PLAN=S.secs.map(sec=>{const st={...S,...pickPF(sec)};return{st,ix:index(st)}})}
function loadSec(i,quiet){saveCur();if(i<0||i>=S.secs.length)return;S.cur=i;Object.assign(S,pickPF(S.secs[i]));cols=[];touch();syncUI();if(!quiet)warm()}
const ALTB={'808':['groove','sustain','dembow'],groove:['walking','808','sustain'],walking:['groove','sustain'],offbeat:['rolling','groove','octave'],rolling:['offbeat','acid','groove'],acid:['rolling','offbeat'],reese:['sustain','wob'],wob:['reese','sustain'],octave:['sustain','offbeat'],logdrum:['groove','sustain'],dembow:['808','groove'],sustain:['groove','808']};
function tonicOf(st){const h=st.harm.find(x=>x.r===0);return h?h.iv.slice():(SC[st.scale][2]===3?[0,3,7,10]:[0,4,7,11])}
function makeSection(type,base){const t=JSON.parse(JSON.stringify({...S,secs:null,...pickPF(base)})),r=mulberry((Date.now()^Math.floor(Math.random()*1e9))>>>0),n=t.steps,Y=STY[t.style];
  const bump=l=>{t.ls[l]=(t.ls[l]||0)+1+Math.floor(r()*997)};
  if(type==='var'){bump('melody');gen(t,{melody:1});if(r()<.6){const k=t.drums.kick,sn=t.drums.snare,cl=t.drums.clap;bump('drums');gen(t,{drums:1});t.drums.kick=k;t.drums.snare=sn;t.drums.clap=cl}}
  else if(type==='bajo'){const alts=(ALTB[t.bmode]||Y.bass).filter(m=>m!==t.bmode);t._bmode=alts.length?pick(r,alts):undefined;bump('bass');gen(t,{bass:1})}
  else if(type==='menos'){const noKick=r()<.55;for(let i=0;i<n;i++){if(noKick||i%16)t.drums.kick[i]=0;if(r()<.6)t.drums.snare[i]=t.drums.snare[i]&&i%16===8?t.drums.snare[i]*.7:0;t.drums.clap[i]=0;if(i%4)t.drums.chh[i]=0;t.rat[i]=1;if(r()<.5)t.drums.ohh[i]=0}
    t._bmode='sustain';bump('bass');gen(t,{bass:1});t._mstrat=pick(r,['sparse','lyrical']);bump('melody');gen(t,{melody:1});for(const x of t.melody)x.v*=.85}
  else if(type==='mas'){t.cx=Math.min(1,t.cx+.35);bump('drums');gen(t,{drums:1});for(let i=0;i<n;i++)if(t.drums.chh[i]&&i%16>=12&&r()<.35)t.rat[i]=pick(r,[2,3,4]);bump('bass');gen(t,{bass:1});for(const x of t.melody)x.v=Math.min(1,x.v*1.08)}
  else if(type==='puente'){bump('chords');gen(t,{chords:1,bass:1,melody:1})}
  else if(type==='intro'){for(const d of DR)for(let i=0;i<n;i++){const lastBar=i>=n-16;if(d==='chh'&&lastBar&&n>16)continue;t.drums[d][i]=0}t.rat=t.rat.map(()=>1);
    if(r()<.6)for(let i=n-4;i<n;i++)t.drums.snare[i]=.35+.15*(i-n+4);t.bass=[];t.melody=t.melody.filter(x=>x.s>=n/2).map(x=>({...x,v:x.v*.8}))}
  else if(type==='cierre'){const L=Math.max(0,n-16),iv=tonicOf(t),h={s:L,l:n-L,r:0,iv};t.harm=t.harm.filter(x=>x.s<L).map(x=>({...x,l:Math.min(x.l,L-x.s)}));t.harm.push(h);
    for(const d of DR)for(let i=L;i<n;i++)t.drums[d][i]=0;t.drums.kick[L]=1;t.drums.ohh[L]=.9;for(let i=L;i<n;i++)t.rat[i]=1;
    const cut=a=>a.filter(x=>x.s<L).map(x=>({...x,l:Math.min(x.l,L-x.s)}));t.chords=cut(t.chords);t.bass=cut(t.bass);t.melody=cut(t.melody);
    for(const m of voice(t,h,'open',null,Y.vlo??53,(Y.vlo??53)+23,r))t.chords.push({s:L,l:n-L,n:m,v:.8,o:0});
    let rb=24+mod(t.key,12);while(rb<28)rb+=12;t.bass.push({s:L,l:n-L,n:rb,v:.9,g:0,w:0,o:0});
    const ms=t.melody.map(x=>x.n),ctr=ms.length?ms.reduce((a,b)=>a+b,0)/ms.length:72;let mm=Math.round(ctr);while(mod(mm-t.key,12))mm++;t.melody.push({s:L,l:n-L,n:mm,v:.8,o:0})}
  if(t.samp?.src){const L=Math.max(0,n-16);if(['var','mas','puente','bajo'].includes(type)){bump('chops');genChops(t,r)}else if(type==='menos')t.chops=(t.chops||[]).filter((c,i)=>i%2===0);else if(type==='intro')t.chops=(t.chops||[]).filter(c=>c.s>=n/2||r()<.5);
    else if(type==='cierre'){t.chops=(t.chops||[]).filter(c=>c.s<L).map(c=>({...c,l:Math.min(c.l,L-c.s)}));t.chops.push({s:L,l:16,k:0,p:0,r:0,v:.9})}}
  delete t._bmode;delete t._mstrat;return{type,...pickPF(t)}}
function addSection(type){if(!type)return;saveCur();const base=S.secs[S.cur],sec=makeSection(type,base);let at=S.cur+1;if(type==='intro')at=0;if(type==='cierre')at=S.secs.length;S.secs.splice(at,0,sec);loadSec(at);toast('Sección añadida: '+SECN[type])}
function renderSecs(){$('#secs').innerHTML=(S.secs||[]).map((x,i)=>`<button class="sec${playing&&i===psv?' play':''}" type="button" data-sec="${i}" aria-pressed="${i===S.cur}">${i+1} · ${SECN[x.type]||x.type}<small>${x.bars}c</small></button>`).join('')}
let svT=0;function touch(){saveCur();if(PM==='song')buildPlan();renderSecs();IX=index(S);clearTimeout(svT);svT=setTimeout(()=>{try{localStorage.setItem('fdb2-cur',JSON.stringify(S))}catch(e){}},400)}
function generate(){const r=Math.random;S.seed=Math.floor(r()*1e6);S.ls={drums:0,bass:0,chords:0,melody:0};
  const sel=stSel.value,ys=stylesOf(S.genre);S.style=sel!=='auto'&&STY[sel]?.g===S.genre?sel:(()=>{const w=ys.map(k=>1+1.5*Math.min(4,PREF.style[k]||0)),tw=w.reduce((a,b)=>a+b,0);let u=r()*tw;for(let i=0;i<ys.length;i++){u-=w[i];if(u<=0)return ys[i]}return ys[0]})();S.secs=null;S.cur=0;S.liked=false;const Y=STY[S.style];
  if(!(S.lock.bass||S.lock.chords||S.lock.melody)){if(keySel.value==='auto')S.key=Math.floor(r()*12);if(scSel.value==='auto')S.scale=pickScale(r,Y,S.fx.dark??.7)}
  if(S.samp?.src){S.key=mod(S.samp.key+S.samp.pitch,12);S.scale=S.samp.minor?'menor':'mayor'}
  if(!$('#bpmLock').checked)S.bpm=Math.round(rnd(r,Y.bpm));
  const L={drums:!S.lock.drums,bass:!S.lock.bass,chords:!S.lock.chords,melody:!S.lock.melody};
  genSound(S,mulberry(S.seed^0x51ed270b),L,true);gen(S,L);if(VARY&&L.drums)randomSamples();touch();addBank(S);syncUI();applyAll();warm()}

