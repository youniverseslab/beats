/* Fábrica de Beats · eventos de los controles, edición del piano roll y botones de exportar */
$('#like').addEventListener('click',()=>{S.liked=!S.liked;bumpPref(S.liked?1:-1);saveCur();if(S.liked){addBank(S);bank[0].fav=true}else{const b=bank.find(x=>x.st.seed===S.seed&&x.fav);if(b)b.fav=false}try{localStorage.setItem(BK,JSON.stringify(bank))}catch(e){}renderBank();syncUI();touch();toast(S.liked?'Guardado en favoritos: los próximos beats tenderán a este estilo y estos sonidos':'Quitado de favoritos')});
let favOnly=false;$('#favOnly').addEventListener('click',e=>{favOnly=!favOnly;e.currentTarget.setAttribute('aria-pressed',favOnly);renderBank()});
$('#gen').addEventListener('click',()=>{ensureAC();generate()});
$('#genres').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;ensureAC();S.genre=b.dataset.g;fillStyles();stSel.value='auto';generate()});
stSel.addEventListener('change',()=>{if(stSel.value!=='auto'){ensureAC();generate()}});
$('#bpm').addEventListener('change',e=>{S.bpm=Math.max(50,Math.min(200,+e.target.value||120));e.target.value=S.bpm;readout();applyAll();touch()});
keySel.addEventListener('change',()=>{if(keySel.value==='auto')return;const k=+keySel.value;let d=k-S.key;if(d>6)d-=12;if(d<-6)d+=12;saveCur();for(const sec of S.secs){for(const L of ['bass','chords','melody'])for(const x of sec[L])x.n+=d;for(const c of sec.chops||[])if(c.n!=null)c.n+=d}S.key=k;touch();syncUI()});
scSel.addEventListener('change',()=>{if(scSel.value==='auto')return;const os=SC[S.scale],ns=SC[scSel.value];saveCur();if(S.secs.length>1){for(const sec of S.secs)for(const L of ['bass','chords','melody'])remapLayer(sec,L,os,ns);S.scale=scSel.value;touch();syncUI();warm();return}for(const L of ['bass','chords','melody'])if(S.lock[L])remapLayer(S,L,os,ns);S.scale=scSel.value;gen(S,{chords:!S.lock.chords,bass:!S.lock.bass,melody:!S.lock.melody});touch();syncUI();warm()});
$('#bars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;resize(S,+b.dataset.b);if(cur>=S.steps)cur=0;touch();cols=[];syncUI()});
$('#cx').addEventListener('input',e=>{S.cx=+e.target.value;touch()});
$('#dark').addEventListener('input',e=>{S.fx.dark=+e.target.value;applyAll();touch()});
$('#swing').addEventListener('input',e=>{S.sw=+e.target.value;touch()});
$('#seed').addEventListener('keydown',e=>{if(e.key!=='Enter')return;S.seed=Math.max(0,Math.floor(+e.target.value||0));S.ls={drums:0,bass:0,chords:0,melody:0};const L={drums:!S.lock.drums,bass:!S.lock.bass,chords:!S.lock.chords,melody:!S.lock.melody};S.secs=null;S.cur=0;S.liked=false;genSound(S,mulberry(S.seed^0x51ed270b),L,true);gen(S,L);if(VARY&&L.drums)randomSamples();touch();addBank(S);syncUI();applyAll();warm()});
$('#layers').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.lock){const k=b.dataset.lock;S.lock[k]=!S.lock[k];b.setAttribute('aria-pressed',S.lock[k]);touch();return}
  const k=b.dataset.re;S.ls[k]=(S.ls[k]||0)+1;const L={[k]:true};if(k==='chords'){if(!S.lock.bass)L.bass=true;if(!S.lock.melody)L.melody=true}gen(S,L);touch();syncUI();warm();toast(k==='chords'?'Nueva progresión (bajo y melodía adaptados)':'Capa regenerada')});
$('#grid').addEventListener('click',e=>{const cc=e.target.closest('.cc');if(cc){const i=+cc.dataset.ci,k=S.chops.findIndex(x=>x.s===i);if(k>=0){if(e.shiftKey)S.chops[k].r=S.chops[k].r?0:1;else S.chops.splice(k,1)}else{S.chops.push({s:i,l:2,k:SELSL,p:0,r:0,v:.9});ensureAC();playChop(G,G.bus.sample,S,{k:SELSL,l:2,p:0},AC.currentTime+.01,60/S.bpm/4)}touch();paintGrid();return}const c=e.target.closest('.c');if(!c)return;const d=c.dataset.d,i=+c.dataset.i,a=S.drums[d];
  if(e.shiftKey&&d==='chh'){S.rat[i]=(S.rat[i]||1)%4+1;if(!a[i])a[i]=.9}else{a[i]=!a[i]?.95:a[i]>=.7?.55:0;if(!a[i]&&d==='chh')S.rat[i]=1}
  touch();paintGrid();if(a[i]){ensureAC();hitD(G,G.bus[trOf(d)],d,AC.currentTime+.01,Math.pow(a[i],1.4),1,S,i)}});
$('#grid').addEventListener('contextmenu',e=>{const cc=e.target.closest('.cc');if(cc){const x=S.chops.find(c=>c.s===+cc.dataset.ci);if(x){e.preventDefault();const P=[0,12,-12,7,5,-5,-7];x.p=P[(P.indexOf(x.p||0)+1)%P.length];if(x.n!=null)x.n+=0;touch();paintGrid()}return}const c=e.target.closest('.c[data-d="chh"]');if(!c)return;e.preventDefault();const i=+c.dataset.i;S.rat[i]=(S.rat[i]||1)%4+1;if(!S.drums.chh[i])S.drums.chh[i]=.9;touch();paintGrid()});
document.querySelector('.rollbar').addEventListener('click',e=>{const b=e.target.closest('[data-ed]');if(!b)return;ED=b.dataset.ed;syncUI()});
const DEF={melody:2,chords:4,bass:2},synOf=L=>L==='bass'?S.snd.bass:L==='chords'?S.snd.chords:S.snd.lead;
function rollHit(e){const cv=$('#roll'),W=cv.clientWidth,H=cv.clientHeight,R=rows(ED),rh=(H-TOP)/R.length,cw=(W-96)/S.steps,sx=$('#seqWrap').scrollLeft;
  if(e.offsetY<TOP)return null;const m=R[Math.min(R.length-1,Math.floor((e.offsetY-TOP)/rh))];if(e.offsetX<sx+96)return{m,s:-1,x:-1};const xs=(e.offsetX-96)/cw;return{m,s:Math.min(S.steps-1,Math.floor(xs)),x:xs}}
const hitNote=(h)=>{const R=rows(ED);return S[ED].findIndex(x=>R[rowOf(R,x.n)]===h.m&&h.x>=x.s+(x.o||0)&&h.x<x.s+(x.o||0)+x.l)};
/* edición con arrastre: mover, estirar por la derecha, recortar por la izquierda */
let DRG=null;
function rollPos(e){const cv=$('#roll'),rc=cv.getBoundingClientRect(),W=cv.clientWidth,H=cv.clientHeight,R=rows(ED),rh=(H-TOP)/R.length,cw=(W-96)/S.steps,x=e.clientX-rc.left,y=e.clientY-rc.top;
  return{x,y,R,rh,cw,st:(x-96)/cw,ri:Math.max(0,Math.min(R.length-1,Math.floor((y-TOP)/rh))),label:x<$('#seqWrap').scrollLeft+96}}
function noteAt(P){const m=P.R[P.ri];let best=null;for(const x of S[ED]){if(P.R[rowOf(P.R,x.n)]!==m)continue;const a=x.s+(x.o||0);if(P.st>=a&&P.st<a+x.l)best=x}return best}
function zoneOf(P,x){const a=x.s+(x.o||0),wpx=x.l*P.cw,e=Math.min(9,wpx/3),dx=(P.st-a)*P.cw;return dx<e?'L':dx>wpx-e?'R':'M'}
const snapQ=e=>e.altKey||e.shiftKey?.25:1,qz=(v,q)=>Math.round(v/q)*q;
const setPos=(x,p)=>{x.s=Math.floor(p+1e-6);x.o=+(p-x.s).toFixed(3)};
$('#roll').addEventListener('pointerdown',e=>{if(e.button!==0)return;const P=rollPos(e);if(P.y<TOP)return;ensureAC();
  if(P.label){playNote(G,G.bus[ED],synOf(ED),AC.currentTime+.01,.35,P.R[P.ri],.85,{},ED);return}
  e.preventDefault();$('#roll').setPointerCapture(e.pointerId);let x=noteAt(P),mode,created=false;
  if(x)mode=zoneOf(P,x);else{const s0=Math.max(0,Math.min(S.steps-1,Math.floor(P.st)));x={s:s0,l:Math.min(DEF[ED],S.steps-s0),n:P.R[P.ri],v:.85,o:0};S[ED].push(x);mode='R';created=true}
  DRG={x,mode,created,moved:false,px:e.clientX,py:e.clientY,st0:P.st,ri0:rowOf(P.R,x.n),a0:x.s+(x.o||0),l0:x.l,n0:x.n};
  playNote(G,G.bus[ED],synOf(ED),AC.currentTime+.01,.3,x.n,.85,{},ED);draw()});
$('#roll').addEventListener('pointermove',e=>{const P=rollPos(e),cv=$('#roll');
  if(!DRG){if(P.label||P.y<TOP){cv.style.cursor='default';return}const x=noteAt(P);cv.style.cursor=x?(zoneOf(P,x)==='M'?'grab':'ew-resize'):'crosshair';return}
  const D=DRG,x=D.x,q=snapQ(e);if(!D.moved&&Math.hypot(e.clientX-D.px,e.clientY-D.py)<4)return;D.moved=true;
  if(D.mode==='M'){cv.style.cursor='grabbing';const len=x.l,np=Math.max(0,Math.min(S.steps-len,D.a0+qz(P.st-D.st0,q)));setPos(x,np);
    const nn=P.R[Math.max(0,Math.min(P.R.length-1,D.ri0+(P.ri-rowOf(P.R,D.n0))))];if(nn!==x.n){x.n=nn;playNote(G,G.bus[ED],synOf(ED),AC.currentTime+.01,.2,nn,.7,{},ED)}}
  else if(D.mode==='R'){cv.style.cursor='ew-resize';const end=Math.max(D.a0+q,Math.min(S.steps,qz(P.st,q)));x.l=+(end-D.a0).toFixed(3)}
  else{cv.style.cursor='ew-resize';const end=D.a0+D.l0,np=Math.max(0,Math.min(end-q,qz(P.st,q)));setPos(x,np);x.l=+(end-np).toFixed(3)}
  draw()});
const endDrag=e=>{if(!DRG)return;const D=DRG;DRG=null;if(!D.moved&&!D.created&&D.mode==='M'){const k=S[ED].indexOf(D.x);if(k>=0)S[ED].splice(k,1)}
  if(ED==='bass')S.bass.sort((a,b)=>a.s+(a.o||0)-b.s-(b.o||0));touch();draw()};
$('#roll').addEventListener('pointerup',endDrag);$('#roll').addEventListener('pointercancel',endDrag);
$('#roll').addEventListener('contextmenu',e=>{const h=rollHit(e);if(!h||h.s<0)return;const k=hitNote(h);if(k<0)return;e.preventDefault();const x=S[ED][k],seq=[1,2,4,8,16],ix=seq.indexOf(x.l);x.l=Math.min(seq[(ix+1)%seq.length]||1,S.steps-x.s);touch();draw()});
$('#seqWrap').addEventListener('scroll',()=>draw(),{passive:true});
[['#sBass','bass'],['#sChords','chords'],['#sLead','lead'],['#sPerc','perc']].forEach(([s,k])=>$(s).addEventListener('change',e=>{S.snd[k]=e.target.value;touch();readout();warm()}));
[['#yChords','#oChords','chords'],['#yMel','#oMel','melody']].forEach(([a,o,L])=>{const up=()=>{const id=$(a).value;S.lay=S.lay||{};S.lay[L]=id?{id,oct:+$(o).value,v:layV(id)}:null;touch();warm();readout()};$(a).addEventListener('change',up);$(o).addEventListener('change',up)});
$('#sKit').addEventListener('change',e=>{S.kit=e.target.value;S.kp=jitterKit(KITS[S.kit],mulberry(S.seed));touch();readout();warm()});
for(const k of FXK)$('#fx-'+k).addEventListener('input',e=>{S.fx[k]=+e.target.value;$('#o-'+k).textContent=Math.round(S.fx[k]*100);applyAll();touch()});
$('#mixer').addEventListener('input',e=>{const el=e.target;if(el.dataset.k){const t=el.dataset.t,k=el.dataset.k;S.mix.fx=S.mix.fx||{};S.mix.fx[t]={...tfx(S,t),[k]:k==='mf'?mfTo(+el.value):+el.value};syncFx();applyAll();touch();return}const t=el.id.slice(2);S.mix.vol[t]=+el.value;applyAll();touch()});
$('#mixer').addEventListener('click',e=>{const fr=e.target.closest('[data-fxr]');if(fr){if(S.mix.fx)delete S.mix.fx[fr.dataset.fxr];syncFx();applyAll();touch();return}const fb=e.target.closest('[data-fx]');if(fb){const p=$('#fxp-'+fb.dataset.fx),open=p.hidden;document.querySelectorAll('.fxp').forEach(x=>x.hidden=true);document.querySelectorAll('[data-fx]').forEach(x=>x.setAttribute('aria-expanded','false'));p.hidden=!open;fb.setAttribute('aria-expanded',open);return}const b=e.target.closest('.ms');if(!b)return;const t=b.dataset.m||b.dataset.s,o=b.dataset.m?S.mix.mute:S.mix.solo;o[t]=!o[t];b.setAttribute('aria-pressed',o[t]);applyAll();touch()});
window.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;if(e.code==='Space'){e.preventDefault();startStop()}else if(e.key==='g'||e.key==='G'){ensureAC();generate()}});
$('#exp').addEventListener('click',async()=>{saveCur();const btn=$('#exp'),song=$('#expWhat').value==='song',st=song?flattenSong():JSON.parse(JSON.stringify(S)),reps=song?1:+$('#reps').value,bn=baseName(st)+(song?'_cancion':'');btn.disabled=true;
  try{const files=[];$('#expS').textContent='Renderizando mezcla…';await tick();files.push({name:`${bn}/${bn}.wav`,data:await render(st,reps,null,song)});
    if($('#stems').checked)for(const t of TR){if(!hasContent(st,t))continue;$('#expS').textContent=`Renderizando stem: ${TRN[t]}…`;await tick();files.push({name:`${bn}/stems/${bn}_${slug(TRN[t])}.wav`,data:await render(st,reps,t,song)})}
    files.push({name:`${bn}/${bn}.mid`,data:midi(st,reps)},{name:`${bn}/${bn}.json`,data:new TextEncoder().encode(JSON.stringify(st))});
    const z=zip(files);$('#expS').textContent=`Listo: ${files.length} archivos, ${(z.size/1048576).toFixed(1)} MB.`;await saveFile(bn+'.zip',z)}
  catch(err){$('#expS').textContent='Error al exportar: '+(err?.message||err)}btn.disabled=false});
$('#batch').addEventListener('click',async()=>{const btn=$('#batch'),N=Math.max(1,Math.min(50,+$('#bN').value||1)),mode=$('#bG').value,files=[],ks=Object.keys(GEN);btn.disabled=true;
  const base={bars:S.bars,cx:S.cx,keyAuto:keySel.value==='auto',key:S.key,scaleAuto:scSel.value==='auto',scale:S.scale,dark:S.fx.dark,style:stSel.value!=='auto'?stSel.value:null};
  try{for(let k=0;k<N;k++){const gk=mode==='cur'?S.genre:mode==='all'?pick(Math.random,ks):mode,st=newBeat(gk,Math.floor(Math.random()*1e6),base),bn=`${String(k+1).padStart(2,'0')}_${baseName(st)}`;
      $('#bS').textContent=`Beat ${k+1} de ${N}: ${label(st)}`;$('#bBar').style.width=(k/N*100)+'%';await tick();
      files.push({name:`${bn}/${bn}.wav`,data:await render(st,2,null)},{name:`${bn}/${bn}.mid`,data:midi(st,2)},{name:`${bn}/${bn}.json`,data:new TextEncoder().encode(JSON.stringify(st))})}
    $('#bBar').style.width='100%';const z=zip(files);$('#bS').textContent=`Lote listo: ${N} beats, ${(z.size/1048576).toFixed(1)} MB.`;await saveFile(`lote_${N}_beats_${mode}.zip`,z)}
  catch(err){$('#bS').textContent='Error en el lote: '+(err?.message||err)}btn.disabled=false});
$('#saveB').addEventListener('click',()=>{addBank(S);toast('Guardado en el banco')});
$('#bank').addEventListener('click',e=>{const l=e.target.closest('[data-ld]'),r=e.target.closest('[data-rm]');
  if(l){loadState(bank[+l.dataset.ld].st);toast('Beat cargado')}else if(r){bank.splice(+r.dataset.rm,1);try{localStorage.setItem(BK,JSON.stringify(bank))}catch(e){}renderBank()}});
$('#openP').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());toast(loadState(o)?'Preset cargado':'Ese archivo no es un preset válido de esta versión')}catch(err){toast('No se pudo leer el preset')}e.target.value=''});
