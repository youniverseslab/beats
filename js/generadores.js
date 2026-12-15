/* Fábrica de Beats · generadores: batería, armonía, acordes, bajo y melodía */
/* ---------- generadores ---------- */
const wpick=(r,a,d)=>{const w=a.map(id=>Math.pow(Math.max(.04,1-d*(INST[id]?.br??.4)),3)*(1+.6*Math.min(5,PREF.inst[id]||0))),t=w.reduce((x,y)=>x+y,0);let u=r()*t;for(let i=0;i<a.length;i++){u-=w[i];if(u<=0)return a[i]}return a[a.length-1]};
const pickScale=(r,Y,d)=>{const ms=Y.sc.filter(x=>famOf(x)!=='maj');if(!(d>.55&&ms.length&&r()<Math.min(1,d*1.3)))return pick(r,Y.sc);const W={'menor':1,'menor armónica':1+d,'frigio':1+d,'frigio dominante':.6+d,'dórico':.5};const w=ms.map(x=>W[x]??.7),t=w.reduce((a,b)=>a+b,0);let u=r()*t;for(let i=0;i<ms.length;i++){u-=w[i];if(u<=0)return ms[i]}return ms[0]};
/* capas: combinaciones de timbres que empastan bien */
const LAYERS={piano:['strings','warm','cello','choir'],felt:['strings','atmo','cello','warm'],epiano:['vibes','warm','guitar','strings'],bell:['warm','ssaw','strings'],kalimba:['marimba','warm','vibes'],pluck:['ssaw','bell','flute','warm'],guitar:['strings','epiano','warm'],vibes:['epiano','warm','flute'],marimba:['kalimba','flute','warm'],harp:['strings','flute','warm'],flute:['strings','vibes','piano'],slead:['ssaw','bell'],sqlead:['brass','ssaw','felt'],brass:['strings','cello'],cello:['felt','strings','piano'],strings:['piano','felt','choir','harp'],choir:['strings','atmo','felt'],organ:['strings','choir'],stab:['ssaw','pluck'],ssaw:['strings','pluck','bell'],warm:['epiano','felt','guitar'],atmo:['felt','choir','piano'],upright:[],'808':[]};
const PADS=['ssaw','warm','strings','choir','atmo','cello','organ'],BRIGHT=['bell','kalimba','vibes','marimba','pluck','harp'];
const layV=id=>PADS.includes(id)?.42:BRIGHT.includes(id)?.32:.45;
function pickLayer(r,main,L,dk,cx){const c=(LAYERS[main]||[]).filter(x=>x!==main);if(!c.length||r()>(L==='melody'?.45:.35)+cx*.3)return null;const id=wpick(r,c,dk);
  const oct=BRIGHT.includes(id)?12:PADS.includes(id)?(L==='melody'?pick(r,[0,-12]):0):(L==='melody'&&r()<.3?12:0);return{id,oct,v:layV(id)}}
function genSound(st,r,L,fx){const Y=STY[st.style],dk=st.fx.dark??.7;st.lay=st.lay||{};
  if(L.bass)st.snd.bass=wpick(r,Y.snd.bass,dk);
  if(L.chords)st.snd.chords=wpick(r,Y.snd.chords,dk);
  if(L.melody){st.snd.lead=wpick(r,Y.snd.lead,dk);if(st.snd.lead===st.snd.chords&&Y.snd.lead.length>1)st.snd.lead=wpick(r,Y.snd.lead,dk)}
  if(L.chords)st.lay.chords=pickLayer(r,st.snd.chords,'chords',dk,st.cx);if(L.melody)st.lay.melody=pickLayer(r,st.snd.lead,'melody',dk,st.cx);
  if(L.drums){st.snd.perc=pick(r,Y.snd.perc);st.kit=Y.kits.length>1&&r()<.5?Y.kits.slice().sort((a,b)=>(PREF.kit[b]||0)-(PREF.kit[a]||0))[0]:pick(r,Y.kits);st.kp=jitterKit(KITS[st.kit],r)}
  if(fx){st.fx={rev:rnd(r,Y.fx.rev),dly:rnd(r,Y.fx.dly),lofi:rnd(r,Y.fx.lofi),drv:rnd(r,Y.fx.drv),duck:rnd(r,Y.duck),hum:Math.max(rnd(r,Y.hum),dk*.15),rsz:rnd(r,Y.rsz),dark:dk};st.trim={...(Y.trim||{})};st.sw=rnd(r,Y.sw)}}
function jitterKit(k,r){const o=JSON.parse(JSON.stringify(k));for(const p of ['kick','snare','clap','hat'])for(const q in o[p])if(typeof o[p][q]==='number'&&q!=='n')o[p][q]*=1+(r()-.5)*.22;return o}
function genDrums(st,r){const g=GEN[st.genre],D={...g.d,...(STY[st.style].d||{})},n=st.steps,B=st.bars,cx=st.cx;
  const mk=s=>Array.from({length:16},(_,i)=>{const c=s[i]||'0';return r()<cp(c)?(c==='x'?(i%4===0?1:.86):.5+r()*.3):0});
  const nz=b=>b.map((v,i)=>v&&i%8?i:-1).filter(i=>i>0);
  const mut=a=>{const b=a.slice(),k=1+(r()<cx?1:0);for(let j=0;j<k;j++){const o=r();if(o<.45){const c=pick(r,[3,6,7,10,11,13,14,15]);if(!b[c])b[c]=.7+r()*.2}else if(o<.75){const on=nz(b);if(on.length){const i=pick(r,on),q=i+(r()<.5?-1:1);if(q>0&&q<16&&!b[q]){b[q]=b[i];b[i]=0}}}else{const on=nz(b);if(on.length)b[pick(r,on)]=0}}return b};
  const bars={};
  for(const d of DR){const sA=pick(r,D[d]),A=mk(sA.slice(0,16));let Bv=A,Cv=A;if(sA.length>16){Bv=mk(sA.slice(16,32));Cv=r()<.4+cx*.3?mut(Bv):Bv}else if(d==='kick'){Bv=r()<.55+cx*.3?mut(A):A;Cv=r()<.45?mut(A):A}else if(d==='chh'||d==='perc'||d==='ohh'){if(r()<.35)Bv=mk(pick(r,D[d]))}bars[d]=[A,Bv,A,Cv]}
  const acc=pick(r,['9','95','9575','9969','9595','9657']).split('').map(c=>+c/9);
  for(const d of DR){const a=new Array(n).fill(0);for(let i=0;i<n;i++){const j=i%16;let v=bars[d][Math.floor(i/16)%4][j];if(v&&d==='chh')v*=acc[j%acc.length];if(v)v=Math.min(1,Math.max(.15,v+(r()-.5)*.1));a[i]=v}st.drums[d]=a}
  for(let i=0;i<n;i++){if(!st.drums.perc[i]&&r()<cx*.05)st.drums.perc[i]=.45+r()*.3;if(!st.drums.kick[i]&&i%2&&r()<cx*.02)st.drums.kick[i]=.6}
  const gh=(g.ghost||0)*(.5+cx);if(gh)for(let i=0;i<n;i++){const j=i%16;if([3,6,7,9,10,14,15].includes(j)&&!st.drums.snare[i]&&r()<gh*.35)st.drums.snare[i]=.18+r()*.14}
  st.rat=new Array(n).fill(1);const rp=((STY[st.style].rat??g.rat)||0)*(.5+cx);
  for(let i=0;i<n;i++){if(!st.drums.chh[i])continue;const w=[6,7,14,15,3,11].includes(i%16)?2:1;if(r()<rp*w*.6)st.rat[i]=pick(r,[2,2,3,3,4])}
  if(rp>.1&&r()<.6){const s=Math.floor(r()*B)*16+pick(r,[4,8,12]),len=pick(r,[2,3,4]),rv=pick(r,[3,4,2]);for(let i=s;i<s+len&&i<n;i++){st.drums.chh[i]=.85;st.rat[i]=rv}}
  const fill=(b,big)=>{const e=b*16+16,t=pick(r,g.fills),s0=e-(big?pick(r,[4,8]):2);
    if(t==='snare'||t==='clap'){for(let i=s0;i<e;i++)if(r()<(big?.8:.6))st.drums[t][i]=.35+.6*(i-s0)/(e-s0)}
    else if(t==='kick'){for(let i=e-4;i<e;i++)st.drums.kick[i]=r()<.6?.8:0}
    else if(t==='hat'){for(let i=e-4;i<e;i++){st.drums.chh[i]=.8;st.rat[i]=pick(r,[3,4,2])}}
    else if(t==='perc'){for(let i=e-4;i<e;i++)st.drums.perc[i]=.5+.4*(i-e+4)/4}
    else{for(let i=e-(big?4:2);i<e;i++){st.drums.kick[i]=0;st.drums.snare[i]=0;st.drums.clap[i]=0}}};
  if(B>=2){const fp=(g.fill||.4)+cx*.2;if(r()<fp)fill(B-1,true);if(B===4&&r()<fp*.5)fill(1,false)}}
function genHarm(st,r){const Y=STY[st.style],n=st.steps,fk=famOf(st.scale),minor=fk!=='maj',tags=Y.tags.split(' '),dkh=st.fx.dark??.8;
  const exT=['jazzrap','soul'].find(t=>tags.includes(t)),excl=!!exT;if(!excl&&(st.fx.dark??0)>.55&&minor)tags.push('dark','drama');if(st.scale==='frigio')tags.push('phryg');if(st.scale==='dórico')tags.push('dorian');if(st.scale==='mixolidio')tags.push('mixo');
  const fam=PROGS[fk];let pool;if(excl)pool=fam.filter(p=>p[1].split(' ').includes(exT));else if(dkh>.55||fk==='phd'){pool=fam.filter(p=>/noir/.test(p[1])||(/dark|phryg|drama/.test(p[1])&&!/pop|latin|epic/.test(p[1])));if(dkh>.72)pool=pool.concat(pool.filter(p=>/noir/.test(p[1])))}else pool=fam.filter(p=>p[1].split(' ').some(t=>tags.includes(t)));if(!pool.length)pool=fam;
  const ext=pick(r,Y.ext);
  const color=c=>{const iv=c.iv.slice();if(ext>=1&&iv.length===3){if(iv[2]===6)iv.push(10);else if(iv[1]===3)iv.push(10);else if(iv[2]===7)iv.push([7,10,2].includes(c.r)?10:11)}
    if(ext>=2&&iv.length===4&&iv[2]!==6&&c.r!==1&&!iv.includes(14)&&!iv.includes(13))iv.push(14);
    if(r()<(Y.sus||0)*(1-dkh*.6)&&iv[2]===7&&iv.length<=4)iv[1]=pick(r,[2,5]);if(dkh>.6){if(iv[1]===4&&c.r===7&&iv.includes(10)&&!iv.includes(13)&&r()<.6){const k=iv.indexOf(14);if(k>=0)iv.splice(k,1);iv.push(13)}else if(iv[1]===3&&c.r===0&&iv.length<=4&&r()<.18*dkh)iv.push(8)}return{r:c.r,iv}};
  const P=()=>pick(r,pool)[0].split(' ').map(parseRN).map(color);
  let hrs=Y.hr.filter(h=>n>=32||['p1','p2c'].includes(h));if(!hrs.length)hrs=['p1'];let hr=pick(r,hrs);if(n===16&&r()<.45)hr='half';
  const s=P().slice(0,4);let list;
  if(hr==='p2')list=[...s,...s].map(c=>[c,n/8]);
  else if(hr==='p8'){const q=P();list=[...s,s[0],s[1],q[2],q[3]].map(c=>[c,n/8])}
  else if(hr==='p2c'){const o=s.find(c=>c.r!==s[0].r||c.iv[1]!==s[0].iv[1])||s[1];list=[s[0],o,s[0],o].map(c=>[c,n/4])}
  else if(hr==='p1s'){const cad=color(parseRN(fk==='phd'?'bII':minor?pick(r,dkh>.55?['V7b9','bII','iv','bvi']:['V','bVII','iv','bVI']):pick(r,dkh>.55?['iv','bVI','bVII']:['V','IV','ii','iii'])));list=[[s[0],n/4],[s[1],n/4],[s[2],n/4],[s[3],n/8],[cad,n/8]]}
  else if(hr==='half')list=[[s[0],n/2],[s[1],n/2]];
  else list=s.slice(0,4).map(c=>[c,n/4]);
  let p=0;st.harm=list.map(([c,l])=>{const h={s:p,l,r:c.r,iv:c.iv};p+=l;return h});
  if(st.samp?.src&&['flip','stutter'].includes(st.samp.mode))st.harm=[{s:0,l:n,r:0,iv:fk==='maj'?[0,4,7]:[0,3,7]}];
  genChordNotes(st,r)}
function genChordNotes(st,r){const Y=STY[st.style],inst=st.snd.chords,rh=pick(r,Y.crh),vs=pick(r,Y.vo);st.chords=[];
  const strum=['piano','epiano','guitar','harp'].includes(inst)&&r()<.75?.04+r()*.1:0,dk=st.fx.dark??.7,padish=['ssaw','warm','strings','choir','organ','atmo','cello'].includes(inst),lo=Y.vlo??((padish?50:53)-Math.round(dk*8)),hi=lo+23;
  let prev=null;const ap=pick(r,['0123','0121','3210','01232101','0213','0102','02130213','0312']),rate=dk>.5?2:pick(r,[1,2,2]);
  for(const h of st.harm){const notes=voice(st,h,vs,prev,lo,hi,r);prev=notes;
    if(rh==='arp'){const ex=[...notes,...notes.map(m=>m+12)];for(let k=0;k*rate<h.l;k++){const s=h.s+k*rate;st.chords.push({s,l:rate,n:ex[(+ap[k%ap.length])%ex.length],v:s%4===0?.82:.62+r()*.1,o:0})}continue}
    for(let off=0;off<h.l;off+=16)for(const [hs,hl] of CRH[rh]){if(off+hs>=h.l)continue;const L=Math.min(hl,h.l-off-hs);notes.forEach((m,k)=>st.chords.push({s:h.s+off+hs,l:L,n:m,v:(hs%4===0?.8:.68)+r()*.08,o:strum*k}))}}
  if(dk>.6&&r()<dk*.55&&!Y.vlo){let pd=36+mod(st.key,12);if(pd<38)pd+=12;for(const h of st.harm)if(!st.chords.some(x=>x.s===h.s&&x.n===pd))st.chords.push({s:h.s,l:h.l,n:pd,v:.5,o:0})}}
function genBass(st,r){const Y=STY[st.style],n=st.steps,K=st.drums.kick,cx=st.cx,mode=st._bmode||pick(r,Y.bass),gl=rnd(r,Y.glide||[0,0]);st.bass=[];st.bmode=mode;
  const R0=s=>{let m=24+mod(st.key+harmAt(st,s).r,12);while(m<28)m+=12;return m};
  const tone=(s,k)=>{const iv=harmAt(st,s).iv;return R0(s)+(k==='5'?(iv.includes(6)?6:iv.includes(8)?8:7):k==='3'?iv[1]:k==='7'?(iv[3]&&iv[3]<12?iv[3]:10):12)};
  const add=(s,l,m,o={})=>{if(s>=n)return;st.bass.push({s,l:Math.max(.5,Math.min(l,n-s)),n:m,v:o.v||.9,g:o.g||0,w:o.w||0,o:0})};
  const isStart=s=>st.harm.some(h=>h.s===s);
  if(mode==='808'){const pos=[];for(let i=0;i<n;i++){if(K[i]>0||isStart(i))pos.push(i);else if(i%2===0&&r()<.04+cx*.08)pos.push(i)}
    let pv=null;pos.forEach((p,k)=>{const nx=k+1<pos.length?pos[k+1]:n;let m=R0(p);const x=r();if(!isStart(p)){if(x<.14)m=tone(p,'8');else if(x<.24)m=tone(p,'5');else if(x<.29)m=tone(p,'7');else if(x<.33)m=tone(p,'3')}
      add(p,Math.min(nx-p,16),m,{g:pv!==null&&m!==pv&&r()<gl?1:0});pv=m});
    if(r()<gl&&n>=16){const s=n-2,last=st.bass.filter(b=>b.s<s).pop();if(last&&!st.bass.some(b=>b.s===s)){last.l=Math.min(last.l,s-last.s);add(s,2,R0(s)+12,{g:1})}}}
  else if(mode==='dembow'){for(let i=0;i<n;i++){const j=i%16;if(K[i]>0||isStart(i)||((j===3||j===11)&&r()<.55)||((j===7||j===14)&&r()<.2))add(i,2,(j===3||j===11)&&r()<.5?tone(i,'5'):R0(i))}}
  else if(mode==='offbeat'){const P=pick(r,['0010001000100010','0011001000110010','0010001000100011','0010101000101010','0010001000100110']),oc=r()<.4;for(let i=0;i<n;i++)if(P[i%16]==='1'){let m=R0(i);if(oc&&i%8===6)m+=12;if(r()<.12)m=tone(i,'5');add(i,P[(i+1)%16]==='1'?1:2,m,{v:i%4===2?.95:.75})}}
  else if(mode==='rolling'){const P=pick(r,['0111','0110','0101','0011']);for(let i=0;i<n;i++){if(P[i%4]!=='1')continue;let m=R0(i);const x=r();if(i%16===15&&x<.4)m=tone(i,'8');else if(x<.08)m=tone(i,'5');add(i,1,m,{v:i%4===3?.95:.7})}}
  else if(mode==='acid'){for(let i=0;i<n;i++){if(r()<.5+cx*.25){const l=r()<.2?2:1;add(i,l,R0(i)+pick(r,[0,0,0,12,7,3,5,10,-2,1]),{v:r()<.3?1:.7,g:r()<.2?1:0});i+=l-1}}}
  else if(mode==='walking'){for(const h of st.harm)for(let s=h.s;s<h.s+h.l;s+=4){const last=s+4>=h.s+h.l;let m;if(s===h.s)m=R0(s);else if(last){const nr=R0((h.s+h.l)%n);m=pick(r,[nr-1,nr+1,nr-5,tone(s,'5')])}else m=pick(r,[tone(s,'3'),tone(s,'5'),tone(s,'7'),R0(s)+12]);
      while(m<28)m+=12;while(m>50)m-=12;if(r()<.15){add(s,2,m,{v:.85});add(s+2,2,m+pick(r,[-1,1,2]),{v:.6})}else add(s,3.6,m,{v:.82+r()*.1})}}
  else if(mode==='groove'){const bm=GEN[st.genre].bmap||'0000000300000300',pos=[];for(let i=0;i<n;i++)if((K[i]>0&&r()<.88)||isStart(i)||r()<cp(bm[i%16])*(1+cx*.5))pos.push(i);
    pos.forEach((p,k)=>{const nx=k+1<pos.length?pos[k+1]:n;let m=R0(p);const x=r();if(!isStart(p)){if(x<.18)m=tone(p,'8');else if(x<.33)m=tone(p,'5');else if(x<.4)m=tone(p,'7')}
      if(nx<n&&isStart(nx)&&nx-p>=2&&r()<.35){add(p,nx-p-1,m);add(nx-1,1,R0(nx)+pick(r,[-1,1,-2]),{v:.7});return}add(p,Math.min(nx-p,4),m)});
    for(let i=1;i<n;i+=2)if(r()<.05*(1+cx)&&!st.bass.some(b=>i>=b.s&&i<b.s+b.l))add(i,1,R0(i)+12,{v:.5})}
  else if(mode==='reese'){const pos=[];for(let i=0;i<n;i++)if(isStart(i)||(K[i]>0&&r()<.5))pos.push(i);pos.forEach((p,k)=>{const nx=k+1<pos.length?pos[k+1]:n;let m=R0(p);if(!isStart(p)&&r()<.3)m=pick(r,[tone(p,'5'),tone(p,'8'),R0(p)+1]);add(p,nx-p,m,{g:r()<.2?1:0})})}
  else if(mode==='wob'){for(const h of st.harm){let i=h.s;while(i<h.s+h.l){const l=Math.min(pick(r,[4,4,2,8,2,6,3]),h.s+h.l-i);if(r()>.15)add(i,l,R0(i)+pick(r,[0,0,0,12,7,-2,1]),{w:pick(r,[1,2,3,4,1.5,6,.75])});i+=l}}}
  else if(mode==='octave'){const P=pick(r,['1010101010101010','1011101110111011','1111111111111111','1010101110101011']),A=pick(r,['01','0011','0101','0001']);let c=0;for(let i=0;i<n;i++)if(P[i%16]==='1'){add(i,P[(i+1)%16]==='1'?1:2,R0(i)+(A[c%A.length]==='1'?12:0),{v:i%4===0?.95:.72});c++}}
  else if(mode==='logdrum'){const P=pick(r,['1001001000100100','1000101000101000','1001000100100100','0010010010010010','1001001001001000']);for(let i=0;i<n;i++)if(P[i%16]==='1'){const x=r();add(i,pick(r,[2,3]),x<.55?R0(i):x<.8?tone(i,'5'):tone(i,'8'),{g:r()<gl?1:0,v:.8+r()*.2})}}
  else{for(const h of st.harm){if(h.l>=16&&r()<.4){add(h.s,h.l/2,R0(h.s));add(h.s+h.l/2,h.l/2,R0(h.s)+12)}else add(h.s,h.l,R0(h.s))}}
  st.bass.sort((a,b)=>a.s-b.s);for(let k=0;k+1<st.bass.length;k++){const a=st.bass[k],b=st.bass[k+1];if(a.s+a.l>b.s)a.l=Math.max(.5,b.s-a.s)}
  st.bass=st.bass.filter((x,k,arr)=>!k||x.s!==arr[k-1].s)}
function genMel(st,r){const Y=STY[st.style],n=st.steps,B=st.bars;st.melody=[];
  const dk=st.fx.dark??.7;let strat=st._mstrat||pick(r,Y.mel);if(!st._mstrat&&strat==='arp'&&r()<dk*.7)strat=pick(r,Y.mel);if(!st._mstrat&&Y.mel.some(x=>['motif','lyrical','hook'].includes(x))&&r()<.12+st.cx*.3)strat='develop';const dens=Math.min(.95,rnd(r,Y.md)*(.75+st.cx*.5)*(1-dk*.25)),ctr=pick(r,Y.mc)-Math.round(dk*7),lo=ctr-8,hi=ctr+12,ML=Y.mlen||4;
  const H=s=>harmAt(st,s),CT=s=>chordPcs(st,H(s)),AL=s=>csPcs(st,H(s));
  const near=(m,set)=>{for(let d=0;d<12;d++){if(set.includes(mod(m+d,12)))return m+d;if(set.includes(mod(m-d,12)))return m-d}return m};
  const fold=m=>{while(m>hi)m-=12;while(m<lo)m+=12;return m};
  const stepIn=(m,k,set)=>{let x=m;const dr=Math.sign(k);for(let j=0;j<Math.abs(k);j++){x+=dr;let g=0;while(!set.includes(mod(x,12))&&g++<12)x+=dr}return x};
  const push=(s,l,m,v,o=0)=>{if(s<0||s>=n)return;st.melody.push({s,l:Math.max(.5,Math.min(l,n-s)),n:fold(m),v:Math.min(1,v),o})};
  const W=pick(r,[[1,.3,.55,.3,.85,.3,.55,.35,.95,.3,.55,.3,.85,.3,.55,.4],[.9,.3,.5,.75,.4,.3,.8,.5,.6,.3,.75,.6,.4,.3,.8,.5],[1,.2,.4,.2,.6,.2,.4,.2,.9,.2,.4,.2,.6,.2,.5,.3]]);
  const rhy=(from,to,dn)=>{const a=[];for(let i=from;i<to;i++)if(r()<dn*W[i%16]*1.5)a.push(i);if(!a.length||(a[0]!==from&&r()<.5))a.unshift(from);return[...new Set(a)].sort((x,y)=>x-y)};
  const ct=pick(r,dk>.6?['arch','desc','desc','desc','wave','flat']:['arch','desc','asc','wave','flat']);
  const mv=(k,len)=>{switch(ct){case 'arch':return k<len/2?pick(r,[1,1,2,0,-1]):pick(r,[-1,-1,-2,0,1]);case 'desc':return pick(r,[-1,-1,-2,0,1,-3]);case 'asc':return pick(r,[1,1,2,0,-1,3]);case 'wave':return pick(r,k%2?[1,2,1]:[-1,-2,-1]);default:return pick(r,[0,0,1,-1,2,-2])}};
  const mot=(from=0,to=16,dn=dens)=>{const rh=rhy(from,to,dn);return{rh,mv:rh.map((_,k)=>k?mv(k,rh.length):0)}};
  const playM=(M,b,start,opt)=>{let m=near(start,CT(b*16+M.rh[0]));M.rh.forEach((s16,k)=>{const s=b*16+s16,last=k===M.rh.length-1;if(k)m=stepIn(m,M.mv[k],AL(s));if(s16%4===0)m=near(m,CT(s));m=fold(m);
    if(last&&opt.alt)m=fold(near(m+pick(r,[-4,-3,3,4,5]),CT(s)));if(last&&opt.res)m=fold(near(m,[mod(st.key+H(s).r,12)]));const nx=k+1<M.rh.length?M.rh[k+1]:16;push(s,Math.min(nx-s16,last&&opt.res?8:ML),m,s16%4===0?.92:.72+r()*.12)})};
  if(strat==='develop'){const A=mot(),dr=(M,sh)=>({rh:M.rh.map(p=>p+sh).filter(p=>p<16),mv:M.mv.slice(0,M.rh.filter(p=>p+sh<16).length)});
    const inv={rh:A.rh,mv:A.mv.map(v=>-v)},frag=(()=>{const k=Math.max(2,Math.min(4,A.rh.length)),tail=A.rh.slice(-k),b0=tail[0],rh=[],mv=[];[0,8].forEach((o,j)=>tail.forEach((p,i)=>{const q=p-b0+o;if(q<16){rh.push(q);mv.push(i?A.mv[A.rh.length-k+i]:(j?-1:0))}}));return{rh,mv}})();
    const cad={rh:[...A.rh.filter(p=>p<8),8],mv:[...A.mv.slice(0,A.rh.filter(p=>p<8).length),0]};
    const s0=near(ctr,CT(0)),up=k=>stepIn(s0,k,AL(0));
    const bars=B===4?[[A,s0,{}],[pick(r,[A,dr(A,2)]),up(pick(r,[2,-2,1])),{}],[pick(r,[inv,frag,A]),up(pick(r,[3,4])),{peak:1}],[cad,s0,{res:1}]]:B===2?[[A,s0,{}],[cad,up(pick(r,[1,2])),{res:1}]]:[[A,s0,{}]];
    bars.forEach(([M,st0,o],b)=>{if(!M.rh.length)return;let m=near(st0,CT(b*16+M.rh[0]));M.rh.forEach((s16,k)=>{const s=b*16+s16,last=k===M.rh.length-1;if(k)m=stepIn(m,M.mv[k]||0,AL(s));if(s16%4===0)m=near(m,CT(s));if(last&&o.res)m=near(m,[mod(st.key+H(s).r,12),mod(st.key+H(s).r+H(s).iv[1],12)]);m=fold(m);
      const nx=k+1<M.rh.length?M.rh[k+1]:16;push(s,Math.min(nx-s16,last&&o.res?16-s16:ML),m,(s16%4===0?.9:.74+r()*.1)+(o.peak?.06:0))})})}
  else if(strat==='motif'||strat==='sequence'){const plans=B===4?[['A','A2','A','B'],['A','B','A','C'],['A','R','A','R2'],['A','A','B','A2']]:B===2?[['A','A2'],['A','R'],['A','B']]:[['A']];
    const plan=pick(r,plans),A=mot(),Bm=mot(),Cm=mot(),Rm=mot(8,16,dens*1.1),s0=near(ctr,CT(0));
    plan.forEach((p,b)=>{const M=p[0]==='A'?A:p[0]==='B'?Bm:p[0]==='C'?Cm:Rm,start=strat==='sequence'?near(ctr-2,[mod(st.key+H(b*16).r,12)]):s0;playM(M,b,start,{alt:p.endsWith('2'),res:b===B-1&&B>1})})}
  else if(strat==='hook'){const HK=['x00x00x0x00x00x0','x0x00x0x00x0x000','xx0x0x00xx0x0x00','x00x0x00x00x0x00','0x0x0xx00x0x0xx0','x00x00x00x00x0x0','x0x0x00xx0x0x000','x000x0x0x000x0x0','x00x00x0x0x0x000'];
    const rh=pick(r,HK).split('').map((c,i)=>c==='x'?i:-1).filter(i=>i>=0).filter((x,k)=>!k||r()<.7+dens*.4),sl=[];let cur=0;for(let k=0;k<rh.length;k++){if(k&&r()<.45)cur=pick(r,[0,1,2,1,0,3]);sl.push(cur)}
    for(let b=0;b<B;b++)rh.forEach((s16,k)=>{const s=b*16+s16,tones=[];for(let m=ctr-6;m<=ctr+12;m++)if(CT(s).includes(mod(m,12)))tones.push(m);const bi=Math.max(0,tones.findIndex(m=>m>=ctr-2));let id=sl[k];if(B>1&&b===B-1&&k>=rh.length-2)id=pick(r,[0,2,3]);
      const m=tones[Math.min(tones.length-1,Math.max(0,bi+(id===2?-1:id===3?2:id)))]??ctr,nx=k+1<rh.length?rh[k+1]:16;push(s,Math.min(nx-s16,ML),m,s16%4===0?.92:.75+r()*.1)})}
  else if(strat==='licks'){const fam=['boombap','lofi','jazzrap','house'].includes(st.genre)||/jazz|soul/.test(Y.tags)?'jg':['trap','drill','dubstep','reggaeton','jersey'].includes(st.genre)?'tg':'gtj',pool=LICKS.filter(l=>fam.includes(l[1])).map(l=>l[0]);
    const A=pick(r,pool),Bq=pick(r,pool),Cq=pick(r,pool),plan=B===4?pick(r,[[A,Bq,A,Cq],[A,A,Bq,Cq],[A,Bq,Cq,A]]):B===2?[A,Bq]:[A],offA=pick(r,[0,0,2,4]);
    plan.forEach((lk,b)=>{const len=Math.max(...lk.map(([q,l])=>q+l)),off=lk===A?offA:pick(r,[0,2]),reps=len<=8&&r()<.55?2:1;
      for(let k=0;k<reps;k++){const st0=b*16+off+k*8;let base=near(ctr-3,[mod(st.key+H(st0).r,12)]);if(k)base=stepIn(base,pick(r,[-1,1,2]),AL(st0));
        for(const [q,l,dg] of lk){const pos=off+k*8+q;if(pos>=16)continue;const s=b*16+Math.floor(pos),m=fold(stepIn(base,dg,AL(s)));push(s,Math.min(l,16-pos),m,(pos%4===0?.9:.74)+r()*.08,+(pos-Math.floor(pos)).toFixed(3))}}})}
  else if(strat==='chop'){const len=pick(r,[6,8,8]),ph=[];let p0=0;while(p0<len){const l=pick(r,[1,1,2,2,3]);if(!ph.length||r()<.8)ph.push([p0,l,ph.length?pick(r,[-2,-1,1,2,0,3]):0]);p0+=l}
    const half=Math.ceil(len/2),SL=[[0,len],[0,half],[half,len],[0,2]],pat=pick(r,[[0,1,0,2],[0,0,1,3],[0,2,1,1],[0,3,3,2],[1,1,0,3]]);
    for(let b=0;b<B;b++){let pos=pick(r,[0,0,2]),ci=0;while(pos<16){const [a,e]=SL[pat[(ci+b)%pat.length]],seg=ph.filter(x=>x[0]>=a&&x[0]<e);let mm=near(ctr-2,CT(b*16+pos));
      for(const [q,l,dg] of seg){const pp=pos+q-a;if(pp>=16)break;mm=stepIn(mm,dg,AL(b*16+pp));push(b*16+pp,Math.min(l,16-pp),fold(mm),pp%4===0?.88:.76)}pos+=(e-a)+(r()<.3?2:0);ci++}}}
  else if(strat==='arp'){const rate=pick(r,[1,2,2]),pat=pick(r,['0123','0121','3210','01232101','0213','0102','02130213','012','0312']),rest=pick(r,['1','1','1110','1101','10111011']);let k=0;
    for(let s=0;s<n;s+=rate,k++){if(rest[k%rest.length]==='0'||r()>.55+dens)continue;const tones=[];for(let m=ctr-3;m<=ctr+14;m++)if(CT(s).includes(mod(m,12)))tones.push(m);push(s,rate,tones[(+pat[k%pat.length])%tones.length],s%4===0?.85:.62+r()*.1)}}
  else if(strat==='lyrical'){const mkR=()=>{const a=[];let p=0;while(p<16){const l=pick(r,[2,3,4,4,6,8]);if(p>0&&r()<.18){p+=pick(r,[2,4]);continue}a.push([p,Math.min(l,16-p)]);p+=l}return a};
    const RA=mkR(),RB=mkR(),RC=mkR(),plan=B===4?pick(r,[[RA,RB,RA,RC],[RA,RA,RB,RC],[RA,RB,RC,RA]]):B===2?[RA,RB]:[RA];let m=near(ctr,CT(0));
    plan.forEach((R1,b)=>R1.forEach(([p,l])=>{const s=b*16+p;if(p%4===0||l>=4)m=near(stepIn(m,pick(r,[-1,0,1]),AL(s)),CT(s));else m=stepIn(m,pick(r,[-1,1,1,-2,2,-1]),AL(s));m=fold(m);push(s,l,m,.78+r()*.12)}))}
  else if(strat==='riff'){const cell=pick(r,[4,8,8,16]),fixed=r()<.5,base=near(ctr,CT(0)),rh=[];for(let i=0;i<cell;i++)if(i===0||r()<dens*1.4*W[i%16])rh.push(i);if(rh.length<2&&cell>2)rh.push(Math.floor(cell/2)+1);
    const offs=rh.map((_,k)=>k?pick(r,[0,0,2,3,5,7,-2,12,-5]):0);
    for(let c0=0;c0<n;c0+=cell){const lastC=c0+cell>=n;rh.forEach((p,k)=>{const s=c0+p;if(s>=n)return;const sh=fixed?0:mod(H(s).r-H(0).r+6,12)-6;let m=base+offs[k]+sh;m=fixed?near(m,keyPcs(st)):near(m,AL(s));if(lastC&&k===rh.length-1&&n>16)m=near(m+pick(r,[2,3,-2,5]),AL(s));const nx=k+1<rh.length?rh[k+1]:cell;push(s,Math.min(nx-p,ML),m,p%4===0?.9:.7+r()*.1)})}}
  else{const blk=B>=2?32:16;for(let b0=0;b0<n;b0+=blk){const off=pick(r,[0,2,4,8]),M=mot(0,10,Math.min(.9,dens*1.6));let m=near(ctr,CT(b0+off));
    M.rh.forEach((p,k)=>{const s=b0+off+p;if(s>=n||p+off>=blk)return;if(k)m=stepIn(m,M.mv[k],AL(s));if(s%4===0)m=near(m,CT(s));m=fold(m);const nx=k+1<M.rh.length?M.rh[k+1]:p+4;push(s,Math.min(nx-p,ML),m,.85)})}}
  /* adornos según la complejidad: notas de paso, carrerillas hacia tiempos fuertes, tresillos y mordentes */
  const amt=st.cx*(Y.orn??1);if(amt>.05&&!['arp','riff','chop','licks'].includes(strat)){const P=x=>x.s+(x.o||0),mk=(p,l,m,v)=>{const s=Math.floor(p+1e-6);return{s,o:+(p-s).toFixed(3),l:+l.toFixed(3),n:fold(m),v}};
    const ns=st.melody.slice().sort((a,b)=>P(a)-P(b)),out=[];
    for(let i=0;i<ns.length;i++){const a=ns[i],b=ns[i+1];out.push(a);if(!b)continue;const pa=P(a),pb=P(b),gap=pb-pa,d=b.n-a.n,set=AL(b.s);
      if(b.s%8===0&&gap>=4&&r()<amt*.45){const k=pick(r,[2,3,3,4]),fast=r()<.3,stp=fast?.5:1,dir=r()<.5?1:-1;a.l=Math.min(a.l,gap-k*stp);for(let j=k;j>=1;j--)out.push(mk(pb-j*stp,stp,stepIn(b.n,dir*j,set),.62+.08*(k-j)))}
      else if(gap>=3&&r()<amt*.22){a.l=Math.min(a.l,gap-2);for(let j=0;j<3;j++)out.push(mk(pb-2+j*2/3,2/3,stepIn(b.n,(r()<.5?1:-1)*(3-j),set),.66))}
      else if(gap>=2&&Math.abs(d)>=3&&Math.abs(d)<=5&&r()<amt*.5){const mid=pa+Math.floor(gap/2);a.l=Math.min(a.l,mid-pa);out.push(mk(mid,pb-mid,stepIn(a.n,Math.sign(d),AL(Math.floor(mid))),.68))}
      else if(a.l>=4&&r()<amt*.3){const e=pa+a.l;a.l-=1;out.push(mk(e-1,.5,stepIn(a.n,1,AL(a.s)),.6),mk(e-.5,.5,a.n,.62))}}
    st.melody=out.filter(x=>x.s>=0&&x.s<n&&x.l>0)}
  /* segundas voces: terceras o sextas por debajo en notas largas */
  if(r()<st.cx*.4&&/emotional|epic|jazz/.test(Y.tags)){const iv=pick(r,[-2,-2,-5]),add=[];for(const x of st.melody)if(x.l>=2&&(x.s%4===0)&&r()<.45){const m2=stepIn(x.n,iv,AL(x.s));if(m2>=lo&&[3,4,8,9].includes(x.n-m2))add.push({...x,n:m2,v:x.v*.7})}st.melody.push(...add)}
  {const P=x=>x.s+(x.o||0),out=[];for(const x of st.melody.sort((a,b)=>P(a)-P(b)||b.n-a.n)){if(out.some(y=>Math.abs(P(y)-P(x))<.02&&Math.abs(y.n-x.n)<3))continue;out.push(x)}
   const sts=[...new Set(out.map(P))].sort((a,b)=>a-b);for(const x of out){const nx=sts.find(q=>q>P(x)+.01);if(nx!==undefined&&P(x)+x.l>nx)x.l=+(nx-P(x)).toFixed(3)}st.melody=out}
  /* fraseo: crescendo hacia el clímax y caída al final */
  {let pk=0;for(const x of st.melody)if(x.n>pk)pk=x.n;for(const x of st.melody){const ph=(x.s%32)/32;x.v=Math.min(1,x.v*(.86+.14*Math.sin(Math.PI*ph))+(x.n===pk?.06:0))}}
  if(Y.grace&&!['arp','riff','chop'].includes(strat)){const add=[];for(const x of st.melody)if(x.s>0&&r()<Y.grace*.35&&!st.melody.some(y=>y!==x&&y.s<=x.s-1&&y.s+y.l>x.s-.4))add.push({s:x.s-1,o:.62,l:.38,n:stepIn(x.n,-1,AL(x.s)),v:.55});st.melody.push(...add)}
  st.melody.sort((a,b)=>a.s+a.o-b.s-b.o)}
function gen(st,L){const R=l=>mulberry((Math.imul(st.seed+1,2654435761)^Math.imul((st.ls[l]||0)+7,40503)^l.charCodeAt(0)*977)>>>0);
  if(L.drums)genDrums(st,R('drums'));if(L.chords)genHarm(st,R('chords'));if(L.bass)genBass(st,R('bass'));if(L.melody)genMel(st,R('melody'));if(st.samp?.src&&(L.chords||L.melody||L.chops))genChops(st,R('chops'))}
function newBeat(gk,seed,base){const r=mulberry(seed^0x5bd1e995),st=fresh();st.genre=gk;st.style=base.style&&STY[base.style]?.g===gk?base.style:pick(r,stylesOf(gk));const Y=STY[st.style];
  Object.assign(st,{seed,bars:base.bars,steps:base.bars*16,cx:base.cx});st.key=base.keyAuto?Math.floor(r()*12):base.key;st.fx.dark=base.dark??.82;st.scale=base.scaleAuto?pickScale(r,Y,st.fx.dark):base.scale;st.bpm=Math.round(rnd(r,Y.bpm));
  const L={drums:1,chords:1,bass:1,melody:1};genSound(st,r,L,true);gen(st,L);return st}
function resize(st,bars){const on=st.steps,nn=bars*16;if(on===nn)return;
  for(const d of DR)st.drums[d]=Array.from({length:nn},(_,i)=>st.drums[d][i%on]||0);st.rat=Array.from({length:nn},(_,i)=>st.rat[i%on]||1);
  for(const L of ['bass','chords','melody','harm']){if(nn>on){const a=[];for(let k=0;k<nn/on;k++)for(const x of st[L])a.push({...x,s:x.s+k*on});st[L]=a}else st[L]=st[L].filter(x=>x.s<nn).map(x=>({...x,l:Math.min(x.l,nn-x.s)}))}
  st.bars=bars;st.steps=nn}
function remapLayer(st,L,os,ns){for(const x of st[L]){const rel=x.n-st.key,o=Math.floor(rel/12),pc=mod(rel,12);let bi=0,bd=99;os.forEach((v,i)=>{const d=Math.abs(v-pc);if(d<bd){bd=d;bi=i}});x.n=st.key+o*12+ns[bi]}}

