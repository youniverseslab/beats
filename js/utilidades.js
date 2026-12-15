/* Fábrica de Beats · utilidades: azar con semilla, selección, escape de texto y preferencias */
/* ---------- utilidades ---------- */
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const rnd=(r,a)=>a[0]+r()*(a[1]-a[0]);
const mod=(a,b)=>((a%b)+b)%b;
const cp=c=>c==='x'?1:(+c||0)/10;
const hsh=i=>{let x=Math.imul((i|0)^0x9e3779b9,2654435761);x^=x>>>15;x=Math.imul(x,0x85ebca6b);x^=x>>>13;return(x>>>0)/4294967296};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mtof=m=>440*2**((m-69)/12);
let PREF={style:{},inst:{},kit:{}};try{PREF=Object.assign(PREF,JSON.parse(localStorage.getItem('fdb-pref')||'{}'))}catch(e){}
const fresh=()=>({lay:{},chops:[],samp:null,genre:'trap',style:'trap-dark',bpm:140,sw:0,key:5,scale:'menor',bars:4,steps:64,seed:4821,cx:.45,ls:{drums:0,bass:0,chords:0,melody:0},harm:[{s:0,l:64,r:0,iv:[0,3,7]}],drums:Object.fromEntries(DR.map(d=>[d,[]])),rat:[],bass:[],chords:[],melody:[],kit:'trap',kp:JSON.parse(JSON.stringify(KITS.trap)),snd:{bass:'808d',chords:'choir',lead:'bell',perc:'rim'},fx:{rev:.3,dly:.25,lofi:0,drv:.2,duck:.15,hum:.08,rsz:2.5,dark:.82},mix:{vol:{kick:.8,snare:.75,clap:.65,hats:.62,perc:.5,bass:.8,chords:.55,melody:.8,sample:.85},mute:{},solo:{}},lock:{drums:false,bass:false,chords:false,melody:false}});

