/* ---------- World data and rules ---------- */
const REG={na:['North America',4,'#7fb23e','klondike hudson frontier seaboard meso thule'],sa:['South America',3,'#e08a2e','orinoco amazon bahia altiplano pampas'],eu:['Europe',5,'#5a7fd6','nordics britain gaul rhine adria volga'],af:['Africa',4,'#c75146','maghreb nile guinea horn congo cape'],as:['Asia',8,'#3f9d6b','crescent persia steppe ob bering highlands yangtze arc deccan indochina'],oc:['Oceania',3,'#a05fb5','sunda melanesia outback coral aotearoa']};
const NAME={klondike:'Klondike',hudson:'Hudson',frontier:'Frontier',seaboard:'Seaboard',meso:'Mesoamerica',thule:'Thule',orinoco:'Orinoco',amazon:'Amazon',bahia:'Bahia',altiplano:'Altiplano',pampas:'Pampas',nordics:'Nordics',britain:'British Isles',gaul:'Atlantic Europe',rhine:'Rhineland',adria:'Adriatic',volga:'Volga',maghreb:'Maghreb',nile:'Upper Nile',guinea:'Guinea Coast',horn:'The Horn',congo:'Congo Basin',cape:'Cape Lands',crescent:'The Crescent',persia:'Persia',steppe:'The Steppe',ob:'Ob Valley',bering:'Bering',highlands:'High Plateau',yangtze:'Yangtze',arc:'Pacific Arc',deccan:'Deccan',indochina:'Mekong',sunda:'Sunda Isles',melanesia:'Melanesia',outback:'Outback',coral:'Coral Coast',aotearoa:'Aotearoa'};
const IDS=Object.keys(MAP),ADJ={},SEA=new Set(),NEU=9;IDS.forEach(k=>ADJ[k]=[]);
const link=(s,sea)=>s.split(' ').forEach(e=>{const[a,b]=e.split('-');ADJ[a].push(b);ADJ[b].push(a);if(sea){SEA.add(a+b);SEA.add(b+a)}});
link('klondike-hudson klondike-frontier hudson-frontier hudson-seaboard frontier-seaboard frontier-meso seaboard-meso meso-orinoco orinoco-amazon orinoco-altiplano amazon-bahia amazon-altiplano amazon-pampas altiplano-pampas nordics-rhine nordics-volga gaul-rhine gaul-adria rhine-adria rhine-volga adria-volga adria-crescent volga-crescent volga-steppe volga-ob maghreb-nile maghreb-guinea nile-guinea nile-horn nile-congo nile-crescent guinea-congo horn-congo horn-cape congo-cape crescent-persia persia-steppe persia-highlands persia-deccan steppe-ob steppe-highlands ob-bering ob-highlands bering-highlands bering-yangtze bering-arc highlands-yangtze highlands-deccan highlands-indochina yangtze-arc yangtze-indochina deccan-indochina indochina-sunda outback-coral');
link('klondike-bering hudson-thule thule-britain thule-nordics britain-nordics britain-gaul britain-rhine gaul-maghreb adria-nile bahia-guinea horn-crescent sunda-melanesia sunda-outback melanesia-coral melanesia-aotearoa coral-aotearoa',1);
const RID={};for(const r in REG){REG[r][3]=REG[r][3].split(' ');REG[r][3].forEach(k=>RID[k]=r)}
const COL=['#d2401c','#2459dd','#eeb211','#7d35c4'],PT=['#fff','#fff','#241904','#fff'];COL[NEU]='#6f695f';PT[NEU]='#fff';
const CN=['Coral','Cobalt','Gold','Violet'];
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let S=null;
const own=p=>IDS.filter(k=>S.own[k]===p),regs=p=>Object.keys(REG).filter(r=>REG[r][3].every(k=>S.own[k]===p));
const income=p=>Math.max(3,Math.floor(own(p).length/3))+regs(p).reduce((s,r)=>s+REG[r][1],0);
const setVal=i=>i<5?4+2*i:15+5*(i-5);
const isSet=c=>{if(c.length!==3)return false;const w=c.filter(x=>x.t===3).length,u=new Set(c.filter(x=>x.t<3).map(x=>x.t)).size;return w>0||u===1||u===3};
const findSet=c=>{for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)for(let k=j+1;k<c.length;k++)if(isSet([c[i],c[j],c[k]]))return[i,j,k];return null};
const linked=(from,p)=>{const seen=new Set([from]),q=[from];while(q.length)for(const b of ADJ[q.pop()])if(S.own[b]===p&&!seen.has(b)){seen.add(b);q.push(b)}seen.delete(from);return seen};
function newGame(names,goal,hand){
 const P=names.length;S={v:1,pl:names.map(n=>({name:n,cards:[],out:false})),own:{},n:{},turn:0,round:1,phase:'deploy',pool:0,sets:0,took:false,goal,hand,log:[],scar:{},deck:shuf(IDS.map((k,i)=>({k,t:i%3})).concat([{t:3},{t:3}])),pass:true};
 const seats=P===2?[0,1,NEU]:names.map((_,i)=>i);
 shuf([...IDS]).forEach((k,i)=>{const o=seats[i%seats.length];S.own[k]=o;S.n[k]=o===NEU?2:1});
 const start={2:36,3:32,4:28}[P];
 for(let p=0;p<P;p++){const t=own(p);let left=start-t.length-(hand?14:0);while(left-->0){const k=t[rnd(t.length)];if(S.n[k]<5)S.n[k]++;else left++}}
 if(hand){S.phase='setup';S.pool=14}else beginTurn()}
function beginTurn(){S.phase='deploy';S.pool=income(S.turn);S.took=false;S.moved=false;for(const k in S.scar)if(--S.scar[k]<=0)delete S.scar[k]}
function nextTurn(pick){
 if(S.phase==='setup'){if(S.turn<S.pl.length-1){S.turn++;S.pool=14}else{S.turn=0;beginTurn()}S.pass=true;return}
 if(S.took&&S.deck.length){const i=S.deck.length-1-Math.min(pick||0,S.deck.length-1);S.pl[S.turn].cards.push(...S.deck.splice(i,1));if(pick!==undefined)shuf(S.deck)}
 do{S.turn++;if(S.turn>=S.pl.length){S.turn=0;S.round++}}while(S.pl[S.turn].out);
 S.pass=true;beginTurn()}
function trade(ix){const p=S.pl[S.turn],c=ix.map(i=>p.cards[i]);if(!isSet(c))return 0;const v=setVal(S.sets++);S.pool+=v;p.cards=p.cards.filter((_,i)=>!ix.includes(i));
 const b=c.find(x=>x.k&&S.own[x.k]===S.turn);if(b)S.n[b.k]+=2;S.deck=shuf(S.deck.concat(c));return{v,k:b&&b.k}}
function rollRound(a,d){const D=n=>Array.from({length:n},()=>1+rnd(6)).sort((x,y)=>y-x),A=D(Math.min(3,S.n[a]-1)),B=D(Math.min(2,S.n[d]));let la=0,lb=0;const win=[];
 for(let i=0;i<Math.min(A.length,B.length);i++)if(A[i]>B[i]){lb++;win.push(1)}else{la++;win.push(0)}
 S.n[a]-=la;S.n[d]-=lb;return{A,B,la,lb,win}}
/* returns {dead,over} after a capture; moves the minimum in at once so a reload is never illegal */
function capture(a,d,min){const old=S.own[d],p=S.turn;S.own[d]=p;S.n[d]=min;S.n[a]-=min;S.took=true;let dead=null;
 if(old!==NEU&&!own(old).length){S.pl[old].out=true;dead=old;S.pl[p].cards.push(...S.pl[old].cards);S.pl[old].cards=[]}
 const alive=S.pl.filter(x=>!x.out).length,lost=S.pl.some(x=>x.ai)&&S.pl.some(x=>!x.ai)&&!S.pl.some(x=>!x.ai&&!x.out);if(alive===1||lost||(S.goal&&own(p).length>=S.goal)){S.phase='over';S.win=p}return dead}
/* exact odds that an attack pressed to the end succeeds */
const RP={};(()=>{for(let a=1;a<4;a++)for(let d=1;d<3;d++){const r={},N=6**(a+d);for(let i=0;i<N;i++){let v=i,A=[],B=[];for(let j=0;j<a+d;j++){(j<a?A:B).push(v%6);v=Math.floor(v/6)}A.sort((x,y)=>y-x);B.sort((x,y)=>y-x);let l=0;const m=Math.min(a,d);for(let j=0;j<m;j++)if(A[j]<=B[j])l++;r[l]=(r[l]||0)+1/N}RP[a+''+d]=r}})();
const oddsM=new Map();function odds(a,d){a=Math.min(a,70);d=Math.min(d,70);for(let i=0;i<=a;i++)for(let j=0;j<=d;j++){const k=i*100+j;if(oddsM.has(k))continue;let v=0;if(!j)v=1;else if(i){const x=Math.min(3,i),y=Math.min(2,j),m=Math.min(x,y),r=RP[x+''+y];for(const l in r)v+=r[l]*oddsM.get((i-l)*100+j-(m-l))}oddsM.set(k,v)}return oddsM.get(a*100+d)}
