/* Fábrica de Beats · samples del usuario: librería en IndexedDB y asignación por pista */
/* ---------- samples del usuario ---------- */
const SLOTS=[['kick','Bombo',0],['snare','Caja',0],['clap','Palmas',0],['chh','Hat cerrado',0],['ohh','Hat abierto',0],['perc','Percusión',0],['bass','Bajo / 808',1],['chords','Acordes',1],['melody','Melodía',1]];
const SMP={};
const KW=[['skip',/riser|impact|sweep|\bfx\b|uplifter|downlifter|transition/i],['vox',/vocal|\bvox\b|acapella|acappella|a cappella|chant|\bvoc\b|voice/i],['loop',/loop|\bbpm\b|\d{2,3}\s?bpm|sample|break|chop/i],['ohh',/open|\boh\b|abierto|ohat/i],['chh',/hat|\bhh|hihat|closed/i],['kick',/kick|\bbd\b|bombo|kck/i],['snare',/snare|\bsd\b|caja|snr|rim/i],['clap',/clap|palma|snap/i],['perc',/perc|shaker|conga|bongo|tamb|cowbell|clave/i],['bass',/808|bass|bajo|\bsub/i],['chords',/rhodes|piano|keys|\bep\b|chord|acorde|organ|guitar|pad|wurli/i],['melody',/lead|melod|flute|vibe|bell|synth|sax|trumpet/i]];
const guessSlot=n=>{for(const [k,re] of KW)if(re.test(n))return k;return null};
function noteFromName(n){const m=n.replace(/\.[a-z0-9]+$/i,'').match(/(?:^|[^a-z])([a-g])(#|b|s)?(-?\d)(?![0-9])/i);if(!m)return null;return 12*(+m[3]+1)+{c:0,d:2,e:4,f:5,g:7,a:9,b:11}[m[1].toLowerCase()]+(m[2]==='#'||m[2]==='s'?1:m[2]==='b'?-1:0)}
function detectPitch(buf){const d=buf.getChannelData(0),sr=buf.sampleRate;let st=0,pk=0;for(let i=0;i<Math.min(d.length,sr);i++)if(Math.abs(d[i])>pk){pk=Math.abs(d[i]);st=i}
  const s0=Math.min(d.length-1,st+Math.floor(sr*.06)),N=Math.min(4096,d.length-s0),maxL=Math.min(Math.floor(N/2),Math.floor(sr/30)),minL=Math.floor(sr/1200);if(N<1024)return 60;
  const x=d.subarray(s0,s0+N),dd=new Float32Array(maxL+1);let cum=0;for(let L=1;L<=maxL;L++){let q=0;for(let i=0;i<N-maxL;i++){const e=x[i]-x[i+L];q+=e*e}cum+=q;dd[L]=q*L/(cum||1)}
  let L0=-1;for(let L=minL;L<=maxL;L++)if(dd[L]<.15){while(L+1<=maxL&&dd[L+1]<dd[L])L++;L0=L;break}if(L0<0){let m=1e9;for(let L=minL;L<=maxL;L++)if(dd[L]<m){m=dd[L];L0=L}}
  return Math.round(69+12*Math.log2(sr/L0/440))}
function grpOf(slot,name){const b=name.replace(/\.[a-z0-9]+$/i,'');if(!SLOTS.find(x=>x[0]===slot)?.[2])return b;return b.replace(/(?:^|[^a-z])([a-g])(#|b|s)?(-?\d)(?![0-9])/ig,' ').replace(/[\s_-]*(v|vel|rr)?\d{1,3}\s*$/i,'').trim().toLowerCase()||b}
let SDB=null;const dbOpen=()=>new Promise(res=>{try{const q=indexedDB.open('fdb-samples',2);q.onupgradeneeded=()=>{const db=q.result,tx=q.transaction;if(!db.objectStoreNames.contains('m'))db.createObjectStore('m',{keyPath:'id',autoIncrement:true});if(!db.objectStoreNames.contains('b'))db.createObjectStore('b',{keyPath:'id'});
  if(db.objectStoreNames.contains('s')){const m=tx.objectStore('m'),bb=tx.objectStore('b');tx.objectStore('s').getAll().onsuccess=e=>{for(const r of e.target.result||[]){const meta={slot:r.slot,name:r.name,path:r.name,root:r.root??null,grp:grpOf(r.slot,r.name)};m.add(meta).onsuccess=ev=>bb.put({id:ev.target.result,bytes:r.bytes})}try{db.deleteObjectStore('s')}catch(err){}}}};q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}});
const tx=async(stores,mode,fn)=>{SDB=SDB||await dbOpen();if(!SDB)return null;return new Promise(res=>{try{fn(SDB.transaction(stores,mode),res)}catch(e){res(null)}})};
const libAll=()=>tx(['m'],'readonly',(t,res)=>{const q=t.objectStore('m').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])});
const libBytes=id=>tx(['b'],'readonly',(t,res)=>{const q=t.objectStore('b').get(id);q.onsuccess=()=>res(q.result?.bytes||null);q.onerror=()=>res(null)});
const libAdd=(meta,bytes)=>tx(['m','b'],'readwrite',(t,res)=>{const q=t.objectStore('m').add(meta);q.onsuccess=()=>{t.objectStore('b').put({id:q.result,bytes});t.oncomplete=()=>res(q.result)};q.onerror=()=>res(null);t.onerror=()=>res(null)});
const libPutMeta=meta=>tx(['m'],'readwrite',(t,res)=>{t.objectStore('m').put(meta);t.oncomplete=()=>res(1);t.onerror=()=>res(null)});
const libDel=ids=>tx(['m','b'],'readwrite',(t,res)=>{for(const id of ids){t.objectStore('m').delete(id);t.objectStore('b').delete(id)}t.oncomplete=()=>res(1);t.onerror=()=>res(null)});
let LIB=[],ASSIGN={},VARY=false;try{ASSIGN=JSON.parse(localStorage.getItem('fdb-assign')||'{}');VARY=localStorage.getItem('fdb-vary')==='1'}catch(e){}
const ZC=new Map();const saveAssign=()=>{try{localStorage.setItem('fdb-assign',JSON.stringify(ASSIGN))}catch(e){}};
const groupsOf=slot=>{const g=[];for(const x of LIB)if(x.slot===slot&&!g.includes(x.grp))g.push(x.grp);return g.sort()};
async function decodeItem(meta){if(ZC.has(meta.id))return ZC.get(meta.id);const bytes=await libBytes(meta.id);if(!bytes)return null;let buf;try{buf=await new OfflineAudioContext(2,1,44100).decodeAudioData(bytes.slice(0))}catch(e){return null}
  const pitched=SLOTS.find(x=>x[0]===meta.slot)[2];let pk=0;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)if(Math.abs(d[i])>pk)pk=Math.abs(d[i])}
  if(meta.root==null&&pitched){meta.root=noteFromName(meta.name)??detectPitch(buf);libPutMeta(meta)}const z={name:meta.name,buf,root:meta.root??60,g:(pitched?.42:.9)/(pk||1),id:meta.id};ZC.set(meta.id,z);return z}
async function setSlot(slot,grp,quiet){ASSIGN[slot]=grp;saveAssign();if(!grp){SMP[slot]=[];renderSlots();return}const items=LIB.filter(x=>x.slot===slot&&(grp==='*'||x.grp===grp)).slice(0,24),zs=[];for(const it of items){const z=await decodeItem(it);if(z)zs.push(z)}
  if(ASSIGN[slot]!==grp)return;SMP[slot]=zs;renderSlots();if(!quiet&&zs.length&&AC&&G){const L=slot;if(SLOTS.find(x=>x[0]===L)[2])playSamp(G,G.bus[L],L,AC.currentTime+.01,.6,60,.85);else hitD(G,G.bus[trOf(L)],L,AC.currentTime+.01,.9,1,S,0)}}
async function randomSamples(){for(const [k] of SLOTS){const gs=groupsOf(k);if(gs.length>1&&ASSIGN[k]!=='')await setSlot(k,pick(Math.random,gs),true)}}
async function addSample(slot,name,bytes,rec){let buf;try{buf=await new OfflineAudioContext(2,1,44100).decodeAudioData(bytes.slice(0))}catch(e){toast('No se pudo leer '+name);return false}
  const pitched=SLOTS.find(x=>x[0]===slot)[2];let pk=0;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)if(Math.abs(d[i])>pk)pk=Math.abs(d[i])}
  const z={name,buf,root:rec?.root??(pitched?(noteFromName(name)??detectPitch(buf)):60),g:(pitched?.42:.9)/(pk||1),id:rec?.id};
  if(!rec)z.id=await dbAdd({slot,name,bytes,root:z.root});(SMP[slot]=SMP[slot]||[]).push(z);if(SMP[slot].length>16)SMP[slot].shift();return true}
