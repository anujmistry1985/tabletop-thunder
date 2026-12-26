/* ---------- Computer generals ---------- */
/* level 1 easy, 2 normal, 3 hard. They play by the same rules and the same dice as people */
const AIN=['Marshal Brandt','General Okoro','Colonel Vega'],LV=['','Easy','Normal','Hard'];
let aiRun=0,aiFast=false;const isAI=()=>!!(S&&S.pl[S.turn].ai)||away(),solo=()=>S.pl.some(x=>x.ai)&&S.pl.filter(x=>!x.ai).length===1;
const foes=(k,p)=>ADJ[k].filter(b=>S.own[b]!==p),threat=(k,p)=>foes(k,p).reduce((s,b)=>s+(S.own[b]===NEU?0:S.n[b]),0),front=p=>own(p).filter(k=>foes(k,p).length);
function worth(d,p,lv){const r=RID[d],R0=REG[r],o=S.own[d],mine=R0[3].filter(k=>S.own[k]===p).length,sz=R0[3].length;let v=1+(o===NEU?0:.5);
 if(lv===1)return v+Math.random()*3+(S.took?0:2);
 v+=5*((mine+1)/sz)**2*R0[1]/sz*2;if(mine===sz-1)v+=R0[1]*2;if(o!==NEU&&R0[3].every(k=>S.own[k]===o))v+=R0[1]*(lv===3?1.8:.9);
 if(!S.took)v+=3;if(o!==NEU&&own(o).length===1)v+=9+S.pl[o].cards.length*2;if(o!==NEU&&S.goal&&own(o).length>=S.goal-4)v+=4;if(S.goal&&own(p).length>=S.goal-3)v+=6;
 const ex=ADJ[d].filter(b=>S.own[b]!==p&&S.own[b]!==NEU&&b!==d).reduce((s,b)=>s+S.n[b],0);return v-Math.min(3,ex*.07*(lv===3?1:.5))}
function aiDeploy(p,lv){const put=(k,n)=>{n=Math.min(n,S.pool);if(n>0){S.n[k]+=n;S.pool-=n;map.M[k].drop=0;hit.push(k)}},hit=[],F=front(p);if(!F.length){put(own(p)[0],S.pool);return hit}
 if(lv===1){while(S.pool)put(F[rnd(F.length)],Math.min(S.pool,1+rnd(3)));return hit}
 const hold=regs(p).flatMap(r=>REG[r][3]).filter(k=>threat(k,p)>S.n[k]*1.3).sort((a,b)=>threat(b,p)-S.n[b]-threat(a,p)+S.n[a]);if(hold.length)put(hold[0],Math.ceil(S.pool*(lv===3?.4:.3)));
 let best=F[0],bv=-1e9;for(const a of F)for(const d of foes(a,p)){const v=worth(d,p,lv)*odds(S.n[a]+S.pool-1,S.n[d])-S.n[d]*.18+S.n[a]*.05;if(v>bv){bv=v;best=a}}put(best,S.pool);return hit}
function aiPick(p,lv){const min=[0,.74,.62,.56][lv]-clamp((S.round-22)*.012,0,.3);let best=null,bv=0;for(const a of own(p))if(S.n[a]>1)for(const d of foes(a,p)){const o=odds(S.n[a]-1,S.n[d]);if(o<min)continue;const v=worth(d,p,lv)*o-S.n[d]*.22-(1-o)*3*(S.round>22?.4:1)+(S.n[a]-S.n[d])*.03+(S.round>22?S.n[d]*.2:0);if(v>bv){bv=v;best=[a,d]}}return best}
function aiAdvance(a,d,p,lv){const x=S.n[a]-1;if(x<1)return;const fa=foes(a,p).length,ta=threat(a,p),td=threat(d,p);let m=!fa?x:!foes(d,p).length?0:lv===1?Math.floor(x/2):Math.round(x*clamp((td+2)/(ta+td+3),.35,.95));S.n[a]-=m;S.n[d]+=m}
function aiFort(p,lv){let best=null,bv=0;for(const a of own(p)){if(S.n[a]<2||(foes(a,p).length&&lv<3))continue;if(foes(a,p).length&&threat(a,p)>0)continue;for(const b of linked(a,p)){if(!foes(b,p).length)continue;const v=(S.n[a]-1)*(1+Math.max(0,threat(b,p)-S.n[b])*.15);if(v>bv){bv=v;best=[a,b]}}}if(!best||lv===1&&R()<.4)return null;const n=S.n[best[0]]-1;S.n[best[0]]-=n;S.n[best[1]]+=n;S.moved=true;return[...best,n]}
/* a fight far from the player is settled on the map */
function quickFight(a,d,stop){const p=S.turn,q=S.own[d],na=S.n[a],nd=S.n[d];let r;while(S.n[a]>1&&S.n[d]>0&&(!r||odds(S.n[a]-1,S.n[d])>stop))r=rollRound(a,d);
 if(!S.n[d]){const mn=Math.min(r.A.length,S.n[a]-1);capture(a,d,mn);S.scar[d]=S.pl.length*2;S.log.push(`${pn(p)} took ${NAME[d]} from ${pn(q)}, losing ${na-S.n[a]-mn}.`);return true}
 S.scar[d]=S.pl.length;S.log.push(`${pn(q)} held ${NAME[d]} against ${pn(p)}. Losses ${na-S.n[a]} to ${nd-S.n[d]}.`);return false}
async function runAI(){const me=++aiRun,p=S.turn,lv=S.pl[p].ai;S.pass=false;aiFast=false;view='map';sel=tgt=mv=null;$('pass').classList.remove('on');$('hud').hidden=false;render();save();
 const dead=()=>me!==aiRun||!S,go=async s=>{if(!aiFast)await wait(s);while(!dead()&&$('modal').classList.contains('on'))await wait(.2);return dead()};
 if(await go(.7))return;
 if(S.phase==='setup'){while(S.pool){const f=front(p),k=f[rnd(f.length)];S.n[k]++;S.pool--;map.M[k].drop=0}render();if(await go(.8))return;nextTurn();save();passUp();return}
 if(S.phase==='deploy'){const P=S.pl[p];let s;while((s=findSet(P.cards))&&(P.cards.length>4||lv>1)){trade(s);snd.horn(1);render();if(await go(.6))return}
  const h=aiDeploy(p,lv);if(h.length&&!aiFast){map.go(h.slice(-1),50);snd.put()}S.phase='attack';render();save();if(await go(1.1))return}
 if(S.phase==='attack'){let n=[0,3,9,24][lv];while(n-->0){const t=aiPick(p,lv);if(!t)break;const[a,d]=t,vsYou=S.own[d]!==NEU&&!S.pl[S.own[d]].ai,stop=lv===1?.4:.3;
   if(vsYou&&!aiFast){map.go([a,d],zoomD());map.setArrow(a,d,COL[p]);if(await go(1))return;await battle(a,d,stop);if(dead())return}
   else{if(!aiFast){map.go([a,d],50);map.setArrow(a,d,COL[p]);snd.drum(4);if(await go(.65))return}map.setArrow();const won=quickFight(a,d,stop);if(!aiFast){snd.boom(.5);map.fx.k.add(0,V(MAP[d].c[0]+.3,.4,-MAP[d].c[1]),V(0,0,0),1.8,2.6,3,{ease:1.6})}if(won){map.paint(d,p,aiFast?null:a);map.M[d].drop=0}}
   if(S.phase==='over'){render();save();finale();return}
   if(S.own[d]===p)aiAdvance(a,d,p,lv);render();save();if(await go(.75))return}
  S.phase='move';render();save()}
 if(S.phase==='move'){const f=S.moved?null:aiFort(p,lv);if(f&&!aiFast){map.go([f[0],f[1]],50);if(ADJ[f[0]].includes(f[1]))await map.walk(f[0],f[1],f[2],p);if(dead())return;map.M[f[1]].drop=0;snd.put()}render();if(await go(.6))return;nextTurn();save();passUp()}}
/* ---------- Saved games: three slots on this device, plus a code that travels ---------- */
const SK2='tabletop-thunder-slots',slots=()=>{try{const a=JSON.parse(localStorage.getItem(SK2));return Array.isArray(a)?[0,1,2].map(i=>a[i]&&tidy(a[i].s)?{s:tidy(a[i].s),t:+a[i].t||0}:null):[null,null,null]}catch(e){return[null,null,null]}};
/* rebuild a game from outside data field by field, so a damaged or altered save cannot break the page */
function tidy(x){try{const I=(v,a,b)=>{v=Math.floor(+v);if(!(v>=a&&v<=b))throw 0;return v},C=c=>{const t=I(c.t,0,3);if(t<3&&!NAME[c.k])throw 0;return t<3?{k:String(c.k),t}:{t}},P=x.pl.length;if(P<2||P>4)throw 0;
 const s={v:1,pl:x.pl.map(q=>({name:String(q.name).slice(0,16),cards:q.cards.slice(0,40).map(C),out:!!q.out,...(q.ai?{ai:I(q.ai,1,3)}:{})})),own:{},n:{},turn:I(x.turn,0,P-1),round:I(x.round,1,1e5),phase:['setup','deploy','attack','move'].includes(x.phase)?x.phase:(()=>{throw 0})(),pool:I(x.pool,0,1e4),sets:I(x.sets,0,1e4),took:!!x.took,moved:!!x.moved,goal:I(x.goal,0,38),hand:!!x.hand,log:(x.log||[]).slice(-40).map(e=>String(e).slice(0,160)),scar:{},deck:x.deck.slice(0,40).map(C),pass:!!x.pass};
 for(const k of IDS){const o=x.own[k];s.own[k]=o===NEU?NEU:I(o,0,P-1);s.n[k]=I(x.n[k],1,1e5);if(x.scar&&x.scar[k])s.scar[k]=I(x.scar[k],1,20)}return s}catch(e){return null}}
const desc=s=>`Round ${s.round}, ${s.pl.some(q=>q.ai)?'against the computer':s.pl.length+' players'}<br><small>${s.pl.map((q,i)=>`${esc(q.name)} ${IDS.filter(k=>s.own[k]===i).length}`).join(', ')}</small>`;
const when=t=>t?new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
const code=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S)))),decode=c=>{try{return tidy(JSON.parse(decodeURIComponent(escape(atob(c.replace(/\s+/g,''))))))}catch(e){return null}};
let note='';function savesUI(){const L=slots(),live=!!S&&S.phase!=='over';modal(`${mh(live?'Save or load':'Load game')}<p>${live?'Your game also saves itself after every move. Use a slot to keep more than one, or to come back to this exact point.':'Pick up any saved game where you left it.'}</p>${L.map((e,i)=>`<div class="slot"><div>${e?desc(e.s)+`<br><small>${when(e.t)}</small>`:`<span>Slot ${i+1}, empty</span>`}</div>${live?`<button data-a="slotsave" data-i="${i}">${e?'Replace':'Save'}</button>`:''}${e?`<button class="${live?'':'go'}" data-a="slotload" data-i="${i}">Load</button>`:''}</div>`).join('')}<h3>Move to another device</h3><p>${live?'Copy a save code, then paste it into the game on the other device.':'Paste a save code from another device.'}</p>${live?'<button data-a="copycode" class="wide" style="margin-bottom:8px">Copy save code</button>':''}<textarea id="codebox" rows="3" aria-label="Save code" placeholder="Paste a save code here"></textarea><div class="row"><button data-a="codeload">Load from code</button><button class="go" data-a="close">Done</button></div><p id="note" role="status">${note}</p>`);note=''}
const adopt=s=>{net.stop();aiRun++;S=s;sel=tgt=mv=null;undo=[];shut();$('pass').classList.remove('on');save();enter()};
const SAVE_ACT={saves(){savesUI()},slotsave(i){const L=slots();L[i]={s:S,t:Date.now()};try{localStorage.setItem(SK2,JSON.stringify(L));note=`Saved in slot ${i+1}.`}catch(e){note='This browser would not store the save. Copy a save code instead.'}savesUI()},slotload(i){const e=slots()[i];if(e)adopt(e.s)},
 async copycode(){const c=code(),b=$('codebox');b.value=c;try{await navigator.clipboard.writeText(c);$('note').textContent='Save code copied.'}catch(e){b.focus();b.select();$('note').textContent='Select the code above and copy it.'}},codeload(){const s=decode($('codebox').value);if(s)adopt(s);else $('note').textContent='That code is not a complete save. Copy it again and paste all of it.'},aiskip(){aiFast=true;clock.w.forEach(w=>w.at=0);render()}};
