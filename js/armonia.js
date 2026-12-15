/* Fábrica de Beats · armonía: números romanos, acordes y voicings */
/* ---------- armonía ---------- */
const RN={i:0,ii:2,iii:4,iv:5,v:7,vi:9,vii:11};
function parseRN(tok){const m=tok.match(/^([b#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|ø|\+)?(.*)$/);if(!m)return{r:0,iv:[0,4,7]};
  const [,acc,num,dq,suf]=m,lower=num===num.toLowerCase(),r=mod(RN[num.toLowerCase()]+(acc==='b'?-1:acc==='#'?1:0),12);
  const iv=dq==='°'?[0,3,6]:dq==='ø'?[0,3,6,10]:dq==='+'?[0,4,8]:lower?[0,3,7]:[0,4,7];
  if(suf==='7'&&iv.length===3)iv.push(dq==='°'?9:10);else if(suf==='maj7')iv.push(11);else if(suf==='9')iv.push(10,14);else if(suf==='maj9')iv.push(11,14);else if(suf==='add9')iv.push(14);else if(suf==='6')iv.push(9);else if(suf==='mM7')iv.push(11);else if(suf==='11')iv.push(10,14,17);else if(suf==='7b9')iv.push(10,13);else if(suf==='sus2')iv[1]=2;else if(suf==='sus4')iv[1]=5;
  return{r,iv}}
function csym(st,h){const iv=h.iv,has=x=>iv.includes(x),root=NN[mod(st.key+h.r,12)];let q;
  if(has(3)&&has(6))q=has(10)?'m7b5':has(9)?'dim7':'dim';
  else if(has(4)&&has(8))q='aug';
  else if(has(3)){q='m';if(has(10))q=has(17)?'m11':has(14)?'m9':'m7';else if(has(11))q='m(maj7)';else if(has(8)&&has(7))q='m(b6)';else if(has(14))q='m(add9)';else if(has(9))q='m6'}
  else if(has(4)){q='';if(has(11))q=has(14)?'maj9':'maj7';else if(has(10))q=has(13)?'7b9':has(14)?'9':'7';else if(has(14))q='add9';else if(has(9))q='6'}
  else{q=has(2)?'sus2':'sus4';if(has(10))q='7'+q}
  return root+q}
const famOf=sc=>sc==='frigio dominante'?'phd':SC[sc][2]===3?'min':'maj';
const keyPcs=st=>SC[st.scale].map(x=>mod(st.key+x,12));
const harmAt=(st,s)=>st.harm.find(h=>s>=h.s&&s<h.s+h.l)||st.harm[st.harm.length-1];
const chordPcs=(st,h)=>[...new Set(h.iv.map(x=>mod(st.key+h.r+x,12)))];
function csPcs(st,h){const ks=keyPcs(st),ct=chordPcs(st,h),dark=(st.fx?.dark??.8)>.65,out=ks.filter(p=>dark||ct.includes(p)||!ct.some(c=>mod(c-p,12)===1));for(const c of ct)if(!out.includes(c))out.push(c);return out}
function voice(st,h,style,prev,lo,hi,r){const root=mod(st.key+h.r,12);let iv=h.iv.slice();if(style==='rootless'&&iv.length>=4)iv=iv.filter(x=>x!==0);
  const pcs=[...new Set(iv.map(x=>mod(root+x,12)))],cands=[];
  for(let rot=0;rot<pcs.length;rot++){const ord=pcs.slice(rot).concat(pcs.slice(0,rot));for(let base=lo;base<lo+12;base++){if(mod(base,12)!==ord[0])continue;const ns=[base];for(let k=1;k<ord.length;k++){let m=ns[k-1]+1;while(mod(m,12)!==ord[k])m++;ns.push(m)}cands.push(ns)}}
  let C=cands;if(style==='open')C=cands.map(a=>{if(a.length<3)return a;const b=a.slice();b[b.length-2]-=12;return b.sort((x,y)=>x-y)}).filter(a=>a[0]>=lo-8);
  C=C.filter(a=>a[a.length-1]<=hi+2);if(!C.length)C=cands;
  const ctr=(lo+hi)/2,cost=a=>{const av=a.reduce((x,y)=>x+y,0)/a.length;if(!prev)return Math.abs(av-ctr)+r()*3;let c=0;for(const m of a)c+=Math.min(...prev.map(p=>Math.abs(p-m)));return c+Math.abs(av-ctr)*.35+r()*1.5};
  return C.map(a=>[a,cost(a)]).sort((x,y)=>x[1]-y[1])[0][0]}

