/* Fábrica de Beats · arranque (se carga el último para que todo esté definido) */
const rs=new ResizeObserver(()=>draw());rs.observe($('#roll'));
renderSlots();libAll().then(async rs=>{LIB=rs||[];for(const [k] of SLOTS){let g=ASSIGN[k];if(g===undefined){const n=LIB.filter(x=>x.slot===k).length;g=n?(n<=6&&!SLOTS.find(x=>x[0]===k)[2]?'*':groupsOf(k)[0]):''}if(g)await setSlot(k,g,true)}renderSlots()});
const wro=new ResizeObserver(()=>drawWave());wro.observe($('#wave'));
window.claude?.hot?.snapshot?.(()=>S);
const boot=d=>{fillStyles();let ok=d&&loadState(d);if(!ok){try{ok=loadState(JSON.parse(localStorage.getItem('fdb2-cur')||'null'))}catch(e){}}
  if(!ok){S=fresh();S.seed=4821;const L={drums:1,bass:1,chords:1,melody:1};genSound(S,mulberry(S.seed^0x51ed270b),L,true);gen(S,L);touch();if(!bank.length)addBank(S)}renderBank();syncUI()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??null);
// funcionar sin conexión (solo en la web publicada y fuera de marcos)
if('serviceWorker' in navigator&&location.protocol==='https:'&&window.self===window.top)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
