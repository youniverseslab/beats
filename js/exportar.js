/* Fábrica de Beats · exportación: WAV, MIDI, ZIP y descarga */
/* ---------- exportación ---------- */
async function render(st,reps,only,straight){const sr=44100,sd=60/st.bpm/4,L=st.steps*sd,len=Math.ceil((straight?L+3:(reps+1)*L+.05)*sr);
  const oc=new OfflineAudioContext(2,len,sr),G=buildGraph(oc,st,only),ix=index(st);
  if(straight){for(let i=0;i<st.steps;i++)sched(G,st,ix,i,i*sd+swOff(st,i)+.0001,only);const b=await oc.startRendering();return wav(b,0,Math.round((L+2.8)*sr))}
  for(let r=0;r<=reps;r++)for(let i=0;i<st.steps;i++)sched(G,st,ix,i,(r*st.steps+i)*sd+swOff(st,i)+.0001,only);
  const b=await oc.startRendering();return wav(b,Math.round(L*sr),Math.round(reps*L*sr))}
function wav(b,a,n){const ds=n*4,buf=new ArrayBuffer(44+ds),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+ds,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,ds,true);
  const L=b.getChannelData(0),R=b.getChannelData(1);let o=44;for(let i=0;i<n;i++){let s=Math.max(-1,Math.min(1,L[a+i]||0));v.setInt16(o,s<0?s*32768:s*32767,true);s=Math.max(-1,Math.min(1,R[a+i]||0));v.setInt16(o+2,s<0?s*32768:s*32767,true);o+=4}return new Uint8Array(buf)}
const u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255];
function midi(st,reps){const T=120,vlq=n=>{const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b};
  const trk=(name,evs)=>{evs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let last=0;const nm=[...name].map(c=>c.charCodeAt(0)&127),d=[0,0xFF,3,nm.length,...nm];for(const [tk,,...by] of evs){d.push(...vlq(tk-last),...by);last=tk}d.push(0,0xFF,0x2F,0);return[77,84,114,107,...u32(d.length),...d]};
  const us=Math.round(60e6/st.bpm),tempo=[[0,0,0xFF,0x51,3,us>>16&255,us>>8&255,us&255],[0,0,0xFF,0x58,4,4,2,24,8]];
  const DN={kick:36,snare:38,clap:39,chh:42,ohh:46,perc:{rim:37,snap:37,shaker:70,conga:63,cowbell:56,clave:75,tamb:54}[st.snd.perc]||37},de=[];
  for(let r=0;r<reps;r++)for(const d of DR)st.drums[d].forEach((v,i)=>{if(!v)return;const rr=d==='chh'?st.rat[i]||1:1;for(let k=0;k<rr;k++){const tk=(r*st.steps+i)*T+Math.round(k*T/rr);de.push([tk,1,0x99,DN[d],Math.max(1,Math.round(v*120))],[tk+Math.round(T/rr/2),0,0x89,DN[d],0])}});
  const nt=(L,ch)=>{const e=[];for(let r=0;r<reps;r++)for(const x of st[L]){const tk=Math.round((r*st.steps+x.s+(x.o||0))*T);e.push([tk,1,0x90|ch,x.n,Math.round((x.v||.85)*120)],[tk+Math.max(1,Math.round(x.l*T)-1),0,0x80|ch,x.n,0])}return e};
  const tr=[trk('Tempo',tempo),trk('Drums',de),trk('Bass',nt('bass',0)),trk('Chords',nt('chords',1)),trk('Melody',nt('melody',2)),...(st.chops?.length?[trk('Sample chops',(()=>{const e=[];for(let r=0;r<reps;r++)for(const c of st.chops){const tk=Math.round((r*st.steps+c.s+(c.o||0))*T);e.push([tk,1,0x93,36+c.k,Math.round((c.v||.9)*120)],[tk+Math.max(1,Math.round(c.l*T)-1),0,0x83,36+c.k,0])}return e})())]:[])];
  return new Uint8Array([77,84,104,100,0,0,0,6,0,1,0,tr.length,(T*4)>>8,(T*4)&255,...tr.flat()])}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=d=>{let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zip(files){const enc=new TextEncoder(),parts=[],cent=[];let off=0;
  for(const f of files){const nm=enc.encode(f.name),d=f.data,c=crc(d),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);parts.push(new Uint8Array(h.buffer),nm,d);
    const cd=new DataView(new ArrayBuffer(46));cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint16(8,0x0800,true);cd.setUint16(14,0x21,true);cd.setUint32(16,c,true);cd.setUint32(20,d.length,true);cd.setUint32(24,d.length,true);cd.setUint16(28,nm.length,true);cd.setUint32(42,off,true);cent.push(new Uint8Array(cd.buffer),nm);off+=30+nm.length+d.length}
  const cs=cent.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cent,new Uint8Array(e.buffer)],{type:'application/zip'})}
let DL=null;try{window.claude?.use?.('downloads')?.then(x=>{DL=x}).catch(()=>{})}catch(e){}
async function saveFile(name,blob){if(DL){try{await DL.save({filename:name,data:blob});toast('Guardado: '+name)}catch(e){toast(e&&e.code==='declined'?'Descarga cancelada':'No se pudo guardar ('+(e?.code||'error')+')')}return}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Descarga iniciada: '+name)}
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const baseName=st=>`${slug(GEN[st.genre].n)}-${slug(STY[st.style].n)}_${st.bpm}bpm_${NN[st.key].replace('#','s')}${SC[st.scale][2]===4?'maj':'min'}_${st.seed}`;
const hasContent=(st,t)=>t==='sample'?!!(st.samp?.src&&st.chops?.length):t==='hats'?st.drums.chh.some(Boolean)||st.drums.ohh.some(Boolean):DR.includes(t)?st.drums[t].some(Boolean):st[t].length>0;
const tick=()=>new Promise(r=>setTimeout(r,0));
function flattenSong(){const st=JSON.parse(JSON.stringify({...S,secs:null})),secs=JSON.parse(JSON.stringify(S.secs||[pickPF(S)]));let off=0;st.drums=Object.fromEntries(DR.map(d=>[d,[]]));st.rat=[];for(const L of ['bass','chords','melody','harm','chops'])st[L]=[];
  for(const sec of secs){for(const d of DR)st.drums[d].push(...sec.drums[d]);st.rat.push(...sec.rat);for(const L of ['bass','chords','melody','harm','chops'])for(const x of sec[L]||[])st[L].push({...x,s:x.s+off});off+=sec.steps}
  st.steps=off;st.bars=off/16;return st}

