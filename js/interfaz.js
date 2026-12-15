/* Fábrica de Beats · estado e interfaz: transporte, controles, mezclador, rejilla y piano roll */
/* ---------- estado e interfaz ---------- */
let S=fresh(),AC=null,G=null,IX=index(S),playing=false,cur=0,nextT=0,timer=0,Q=[],vis=-1,ED='melody',cols=[];
const toastEl=$('#toast');let tt=0;
function toast(m){toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('show'),2600)}
{const AP=window.AudioParam&&AudioParam.prototype;if(AP&&!AP.__safe){AP.__safe=1;const fin=x=>typeof x==='number'&&isFinite(x);for(const k of ['setTargetAtTime','setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime']){const o=AP[k];AP[k]=function(v,t,c){if(!fin(v)||!fin(t)||(k==='setTargetAtTime'&&!(c>0))||(k==='exponentialRampToValueAtTime'&&!(v>0)))return this;return o.call(this,v,t,c)}}}}
const STAT=window.__fdb={n:0,late:0,min:1};let unlocked=false,schedErr=0;
function unlockIOS(){if(unlocked)return;unlocked=true;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);if(!ios)return;
  try{const n=800,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
    const a=document.createElement('audio');a.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));a.loop=true;a.setAttribute('playsinline','');a.play().catch(()=>{})}catch(e){}}
function ensureAC(){unlockIOS();if(!AC||!G){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();G=buildGraph(AC,S);warm()}catch(e){G=null;toast('No se pudo preparar el audio: '+(e?.message||e));throw e}}if(AC.state!=='running'){const p=AC.resume();p&&p.catch&&p.catch(()=>{})}return AC}
function safeSched(st,ix,i,t){if(!G)return;try{sched(G,st,ix,i,t)}catch(e){if(schedErr++<3){console.error(e);toast('Fallo al sonar el paso '+(i+1)+': '+(e?.message||e))}}}
function applyAll(){if(G){applyFx(G,S);applyMix(G,S)}}
let wq=[];function warm(){if(!AC)return;const sr=AC.sampleRate,need=new Set();for(const [L,id] of [['bass',S.snd.bass],['chords',S.snd.chords],['melody',S.snd.lead]])if(INST[id]?.buf)for(const x of S[L])need.add(id+'|'+x.n);
  wq=[...need].filter(k=>!NCACHE.has(sr+'|'+k));for(const d of ['kick','snare','clap','chh','ohh'])for(let q=0;q<3;q++)drumBuf(sr,d,S.kp,S.snd.perc,0,q);setTimeout(wstep,0)}
function wstep(){if(!wq.length||!AC)return;const [id,m]=wq.shift().split('|');noteBuf(AC.sampleRate,id,+m);setTimeout(wstep,0)}
function loop(){try{while(nextT<AC.currentTime+.2){if(PM==='song'){if(!PLAN)buildPlan();if(psec>=PLAN.length)psec=0;const P=PLAN[psec];if(cur>=P.st.steps){cur=0;psec=(psec+1)%PLAN.length;continue}const tt=nextT+swOff(P.st,cur);STAT.n++;if(tt<AC.currentTime+.005)STAT.late++;STAT.min=Math.min(STAT.min,tt-AC.currentTime);safeSched(P.st,P.ix,cur,tt);Q.push({i:cur,t:tt,sec:psec});cur++}
  else{if(cur>=S.steps)cur=0;const tt=nextT+swOff(S,cur);STAT.n++;if(tt<AC.currentTime+.005)STAT.late++;STAT.min=Math.min(STAT.min,tt-AC.currentTime);safeSched(S,IX,cur,tt);Q.push({i:cur,t:tt,sec:S.cur});cur=(cur+1)%S.steps}nextT+=60/S.bpm/4}}catch(e){if(schedErr++<3)toast('Fallo en la reproducción: '+(e?.message||e));nextT=AC.currentTime+.05}if(playing)timer=setTimeout(loop,25)}
function startStop(){ensureAC();if(playing){playing=false;clearTimeout(timer);Q=[];setVis(-1);psv=-1;document.querySelectorAll('.sec.play').forEach(b=>b.classList.remove('play'));$('#play').textContent='▶ Reproducir'}else{playing=true;schedErr=0;cur=0;psec=PM==='song'?0:S.cur;PLAN=null;nextT=AC.currentTime+.08;try{loop()}catch(e){toast('No se pudo arrancar: '+(e?.message||e))}$('#play').textContent='■ Parar';requestAnimationFrame(frame);const t0=AC.currentTime;setTimeout(()=>{if(playing&&AC.currentTime-t0<.05)toast(AC.state==='running'?'El reloj de audio no avanza: prueba a recargar la página':'El navegador tiene el audio en pausa ('+AC.state+'): pulsa Reproducir otra vez; en iPhone quita el modo silencio')},900)}}
let psv=-1;function frame(){if(!playing)return;let ch=false;while(Q.length&&Q[0].t<=AC.currentTime){const q=Q.shift();if(q.sec!==psv){psv=q.sec;document.querySelectorAll('.sec').forEach(b=>b.classList.toggle('play',+b.dataset.sec===psv));if(PM==='song'&&psv!==S.cur)loadSec(psv,true)}if(q.i!==vis){vis=q.i;ch=true}}if(ch)setVis(vis);meter();requestAnimationFrame(frame)}
let lastCol=-1;function setVis(i){vis=i;if(cols[lastCol])cols[lastCol].forEach(c=>c.classList.remove('now'));if(cols[i])cols[i].forEach(c=>c.classList.add('now'));lastCol=i;draw()}

const keySel=$('#key'),scSel=$('#scale'),stSel=$('#style');
keySel.innerHTML='<option value="auto">Auto</option>'+NN.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
scSel.innerHTML='<option value="auto">Auto</option>'+Object.keys(SC).map(s=>`<option value="${s}">${s[0].toUpperCase()+s.slice(1)}</option>`).join('');
$('#genres').innerHTML=Object.entries(GEN).map(([k,g])=>{const ys=stylesOf(k),b=[Math.min(...ys.map(y=>STY[y].bpm[0])),Math.max(...ys.map(y=>STY[y].bpm[1]))];return`<button class="chip" type="button" data-g="${k}" aria-pressed="false">${g.n}<small>${b[0]}–${b[1]} BPM · ${ys.length} estilo${ys.length>1?'s':''}</small></button>`}).join('');
$('#bG').innerHTML='<option value="cur">Género actual</option><option value="all">Mezcla de todos</option>'+Object.entries(GEN).map(([k,g])=>`<option value="${k}">${g.n}</option>`).join('');
const instOpts=[['b','Bajos'],['k','Acústicos y teclas'],['s','Sintes']].map(([c,l])=>`<optgroup label="${l}">${Object.entries(INST).filter(([,v])=>v.c===c).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</optgroup>`).join('');
['#sBass','#sChords','#sLead'].forEach(s=>$(s).innerHTML=instOpts);['#yChords','#yMel'].forEach(s=>$(s).innerHTML='<option value="">Sin capa</option>'+instOpts);
$('#sPerc').innerHTML=Object.entries(PERC).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('#sKit').innerHTML=Object.entries(KITS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
function fillStyles(){stSel.innerHTML='<option value="auto">Auto (al azar)</option>'+stylesOf(S.genre).map(k=>`<option value="${k}">${STY[k].n}</option>`).join('')}
const LAY=[['drums','Batería','--ink'],['bass','Bajo','--bass'],['chords','Acordes','--chord'],['melody','Melodía','--mel']];
$('#layers').innerHTML=LAY.map(([k,n,c])=>`<div class="lay"><span class="dot" style="background:var(${c})"></span><b>${n}</b><button class="sm" type="button" data-re="${k}">Regenerar</button><button class="sm" type="button" data-lock="${k}" aria-pressed="false">Fijar</button></div>`).join('');
const FXK2=[['lo','Graves',-12,12,.5,v=>(v>0?'+':'')+v+' dB'],['mi','Medios',-12,12,.5,v=>(v>0?'+':'')+v+' dB'],['mf','Frec. medios',0,1,.01,v=>Math.round(v)+' Hz'],['hi','Agudos',-12,12,.5,v=>(v>0?'+':'')+v+' dB'],['cmp','Compresión',0,1,.01,v=>Math.round(v*100)+'%'],['rev','Envío reverb',0,1,.01,v=>Math.round(v*100)+'%'],['dly','Envío delay',0,1,.01,v=>Math.round(v*100)+'%'],['pan','Panorama',-1,1,.01,v=>v===0?'C':(v<0?'I ':'D ')+Math.round(Math.abs(v)*100)],['sgz','Soundgoodizer',0,1,.01,v=>Math.round(v*100)+'%'],['crush','Sampler 90s',0,1,.01,v=>Math.round(v*100)+'%']];
const mfTo=x=>Math.round(150*Math.pow(40,x)),mfFrom=f=>Math.log(f/150)/Math.log(40);
$('#mixer').innerHTML=TR.map(t=>`<div class="mx"><span>${TRN[t]}</span><input type="range" id="v-${t}" min="0" max="1" step=".01" aria-label="Volumen ${TRN[t]}"><button class="ms" type="button" data-m="${t}" aria-pressed="false" title="Silenciar">M</button><button class="ms" type="button" data-s="${t}" aria-pressed="false" title="Solo">S</button><button class="ms fxb" type="button" data-fx="${t}" aria-pressed="false" aria-expanded="false" title="Ecualizador, compresor y envíos">FX</button>
  <div class="fxp" id="fxp-${t}" hidden>${FXK2.map(([k,n,a,b,st])=>`<div class="fxr"><span>${n}</span><input type="range" data-t="${t}" data-k="${k}" min="${a}" max="${b}" step="${st}" aria-label="${n} ${TRN[t]}"><output id="fo-${t}-${k}"></output></div>`).join('')}<button class="sm" type="button" data-fxr="${t}">Restablecer</button></div></div>`).join('');
$('#mPre').innerHTML=Object.entries(MPRE).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')+'<option value="custom">Personalizado</option>';
const MK=[['push',v=>'+'+(v*10).toFixed(1)+' dB'],['sgz',v=>Math.round(v*100)+'%'],['glue',v=>Math.round(v*100)+'%'],['width',v=>Math.round(v*100)+'%'],['bass',v=>(v>0?'+':'')+v+' dB'],['bright',v=>(v>0?'+':'')+v+' dB']];
function syncMaster(){const M={...MDEF,...(S.master||{})};$('#mPre').value=M.pre||'custom';for(const [k,fm] of MK){$('#m-'+k).value=M[k];$('#mo-'+k).textContent=fm(+M[k])}document.querySelectorAll('[data-mm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mm===M.mode))}
$('#mPre').addEventListener('change',e=>{const k=e.target.value;if(!MPRE[k])return;const P=MPRE[k];S.master={pre:k,push:P.push,glue:P.glue,sgz:P.sgz,mode:P.mode,width:P.width,bass:P.bass,bright:P.bright};if(P.lofi!=null)S.fx.lofi=P.lofi;if(P.drv!=null)S.fx.drv=P.drv;syncUI();applyAll();touch();toast('Master: '+P.n)});
for(const [k] of MK)$('#m-'+k).addEventListener('input',e=>{S.master={...MDEF,...(S.master||{}),[k]:+e.target.value,pre:'custom'};syncMaster();applyAll();touch()});
$('#mMode').addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(!b)return;S.master={...MDEF,...(S.master||{}),mode:b.dataset.mm,pre:'custom'};syncMaster();applyAll();touch()});
const MBUF=new Float32Array(2048);let mHold=0;function meter(){if(!G?.an)return;G.an.getFloatTimeDomainData(MBUF);let pk=0,ss=0;for(const v of MBUF){const a=Math.abs(v);if(a>pk)pk=a;ss+=v*v}const db=20*Math.log10(pk+1e-9),rms=10*Math.log10(ss/MBUF.length+1e-12);mHold=Math.max(db,mHold-.3);
  $('#mLvl').style.width=Math.max(0,Math.min(100,(rms+40)/40*100))+'%';$('#mRead').textContent=`Pico ${mHold.toFixed(1)} · RMS ${rms.toFixed(1)} dB`}
function syncFx(){for(const t of TR){const f=tfx(S,t),d=fxDef(t,S);let ch=false;for(const [k,,,,,fmt] of FXK2){const el=document.querySelector(`[data-t="${t}"][data-k="${k}"]`);const v=k==='mf'?mfFrom(f.mf):f[k];el.value=v;$(`#fo-${t}-${k}`).textContent=fmt(k==='mf'?f.mf:+(+f[k]).toFixed(2));if(Math.abs(f[k]-d[k])>.001)ch=true}document.querySelector(`[data-fx="${t}"]`).setAttribute('aria-pressed',ch)}}

function buildGrid(){const n=S.steps,g=$('#grid');$('#inner').style.minWidth=`${96+n*18+10}px`;g.style.gridTemplateColumns=`96px repeat(${n},minmax(0,1fr))`;
  let h='<div class="lbl"></div>';for(let i=0;i<n;i++)h+=`<div class="rul${i%16===0?' bar':''}">${i%16===0?'Compás '+(i/16+1):''}</div>`;
  for(const d of DR){h+=`<div class="lbl">${DRN[d]}</div>`;for(let i=0;i<n;i++)h+=`<button type="button" class="c${Math.floor(i/4)%2?' b':''}" data-d="${d}" data-i="${i}" aria-label="${DRN[d]} paso ${i+1}"></button>`}
  if(S.samp?.src){h+=`<div class="lbl">Sample</div>`;for(let i=0;i<n;i++)h+=`<button type="button" class="c cc${Math.floor(i/4)%2?' b':''}" data-ci="${i}" aria-label="Sample paso ${i+1}"></button>`}
  g.innerHTML=h;cols=Array.from({length:n},()=>[]);g.querySelectorAll('.c').forEach(c=>cols[+(c.dataset.i??c.dataset.ci)].push(c));lastCol=-1;paintGrid()}
function paintGrid(){const cs=S.chops||[];for(const c of $('#grid').querySelectorAll('.cc')){const i=+c.dataset.ci,st=cs.find(x=>x.s===i),cov=cs.some(x=>i>x.s&&i<x.s+x.l);c.classList.toggle('on',!!st);c.classList.toggle('cov',!st&&cov);c.textContent=st?(st.k+1)+(st.r?'R':'')+(st.p?(st.p>0?'↑':'↓'):''):''}
  for(const c of $('#grid').querySelectorAll('.c:not(.cc)')){const d=c.dataset.d,i=+c.dataset.i,v=S.drums[d][i]||0;c.classList.toggle('on',v>=.7);c.classList.toggle('gh',v>0&&v<.7);c.textContent=d==='chh'&&v&&(S.rat[i]||1)>1?S.rat[i]:''}}
const probe=document.createElement('i');probe.style.display='none';document.body.append(probe);
const rc=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
const RANGE={melody:[55,91],chords:[45,79],bass:[24,55]},LCOL={melody:'--mel',chords:'--chord',bass:'--bass'},TOP=22;
const rowSet=()=>{const s=new Set(keyPcs(S));for(const h of S.harm)for(const p of chordPcs(S,h))s.add(p);return s};
const rows=L=>{const [lo,hi]=RANGE[L],ps=rowSet(),a=[];for(let m=hi;m>=lo;m--)if(ps.has(mod(m,12)))a.push(m);return a};
const rowOf=(R,m)=>{let bi=0,bd=99;R.forEach((x,i)=>{const d=Math.abs(x-m);if(d<bd){bd=d;bi=i}});return bi};
function draw(){const cv=$('#roll'),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  const C={bg:rc('--panel'),cell:rc('--cell'),c2:rc('--cell2'),ink:rc('--ink'),mute:rc('--mute'),acc:rc('--acc'),L:rc(LCOL[ED])};
  const n=S.steps,cw=(W-96)/n,R=rows(ED),rh=(H-TOP)/R.length,kp=keyPcs(S);
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);x.font="600 13px 'Chakra Petch',sans-serif";
  for(const h of S.harm){const set=chordPcs(S,h);R.forEach((m,ri)=>{x.fillStyle=set.includes(mod(m,12))?C.c2:C.cell;x.fillRect(96+h.s*cw,TOP+ri*rh,h.l*cw,rh-1)});
    if(h.l*cw>30){x.fillStyle=C.mute;x.fillText(csym(S,h),96+h.s*cw+5,15)}}
  for(let i=0;i<=n;i+=4){x.fillStyle=i%16===0?C.mute:C.bg;x.fillRect(96+i*cw-(i%16===0?1:.5),TOP,i%16===0?2:1,H-TOP)}
  for(const nt of S[ED]){const ri=rowOf(R,nt.n);x.globalAlpha=.55+.45*(nt.v||.85);x.fillStyle=C.L;x.beginPath();const a=[96+(nt.s+(nt.o||0))*cw+1,TOP+ri*rh+1,Math.max(3,nt.l*cw-2),rh-3];x.roundRect?x.roundRect(...a,3):x.rect(...a);x.fill();if(a[2]>14){x.globalAlpha=.5;x.fillStyle=C.bg;x.fillRect(a[0]+2,a[1]+a[3]*.3,1.5,a[3]*.4);x.fillRect(a[0]+a[2]-3.5,a[1]+a[3]*.3,1.5,a[3]*.4)}if(DRG&&DRG.x===nt){x.globalAlpha=1;x.strokeStyle=C.ink;x.lineWidth=2;x.stroke()}}
  x.globalAlpha=1;if(playing&&vis>=0){x.globalAlpha=.22;x.fillStyle=C.acc;x.fillRect(96+vis*cw,TOP,cw,H-TOP);x.globalAlpha=1}
  const sx=$('#seqWrap').scrollLeft;x.fillStyle=C.bg;x.fillRect(sx,0,96,H);x.font='500 13px Inter,sans-serif';
  R.forEach((m,ri)=>{const root=mod(m-S.key,12)===0;if(rh<14&&!root&&ri%2)return;x.fillStyle=root?C.ink:kp.includes(mod(m,12))?C.mute:C.acc;x.fillText(NN[m%12]+(Math.floor(m/12)-1),sx+12,TOP+ri*rh+rh/2+4)})}
function readout(){const Y=STY[S.style];$('#readout').innerHTML=`<b>${GEN[S.genre].n} · ${Y.n}</b> · ${S.bpm} BPM · <b>${NN[S.key]} ${S.scale}</b> · ${S.harm.map(h=>csym(S,h)).join(' – ')} · kit ${KITS[S.kit]?.n||''} · semilla ${S.seed}`}
const FXK=['rev','dly','lofi','drv','duck','hum'];
function syncUI(){readout();syncMaster();syncSampler();renderSecs();$('#like').setAttribute('aria-pressed',!!S.liked);$('#like').textContent=S.liked?'♥ Te gusta':'♥ Me gusta';syncFx();$('#bpm').value=S.bpm;if(keySel.value!=='auto')keySel.value=S.key;if(scSel.value!=='auto')scSel.value=S.scale;
  if(![...stSel.options].some(o=>o.value===S.style))fillStyles();
  document.querySelectorAll('#bars button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.b===S.bars));
  $('#cx').value=S.cx;$('#dark').value=S.fx.dark??.7;$('#swing').value=S.sw;$('#seed').value=S.seed;
  $('#sBass').value=S.snd.bass;$('#sChords').value=S.snd.chords;$('#sLead').value=S.snd.lead;$('#sPerc').value=S.snd.perc;$('#sKit').value=S.kit;$('#yChords').value=S.lay?.chords?.id||'';$('#oChords').value=S.lay?.chords?.oct??0;$('#yMel').value=S.lay?.melody?.id||'';$('#oMel').value=S.lay?.melody?.oct??0;
  for(const k of FXK){$('#fx-'+k).value=S.fx[k]||0;$('#o-'+k).textContent=Math.round((S.fx[k]||0)*100)}
  for(const t of TR){$('#v-'+t).value=S.mix.vol[t];document.querySelector(`[data-m="${t}"]`).setAttribute('aria-pressed',!!S.mix.mute[t]);document.querySelector(`[data-s="${t}"]`).setAttribute('aria-pressed',!!S.mix.solo[t])}
  document.querySelectorAll('[data-lock]').forEach(b=>b.setAttribute('aria-pressed',!!S.lock[b.dataset.lock]));
  document.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===S.genre));
  document.querySelectorAll('[data-ed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ed===ED));
  if(cols.length!==S.steps)buildGrid();else paintGrid();draw()}
