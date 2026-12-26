let topo=require('world-atlas/countries-50m.json');const ts=require('topojson-simplify');topo=ts.simplify(ts.presimplify(topo),+process.argv[2]||.03);const {feature}=require('topojson-client');const pc=require('polygon-clipping');const fs=require('fs');
const F=feature(topo,topo.objects.countries).features;const by={};
for(const f of F){let g=f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;by[f.properties.name]=g;}
by.Russia=by.Russia.map(p=>p.map(r=>r.some(c=>c[0]<-100)?r.map(c=>[c[0]<0?c[0]+360:c[0],c[1]]):r));
// dividing lines inside one country wander like rivers do; both sides use the same line
const wob=(x,y)=>Math.abs(x)>140&&x!==-141||[-128,-129,-90,-180,-60,-50,-10,12,18,24,40,70,90,110,150,160,200,0].includes(x)?x:x+1.15*Math.sin(y*.42+x)+.6*Math.sin(y*1.13+x*2)+.28*Math.sin(y*2.7+x*3);
const edge=(x,b,d)=>{const o=[];for(let y=b;y<=d;y+=.5)o.push([wob(x,y),y]);return o};
const box=(a,b,c,d)=>{const L=edge(a,b,d),R=edge(c,b,d).reverse();return[[...L,...R,L[0]]]};
const cl=(n,a,b,c,d)=>pc.intersection(by[n],box(a,b,c,d));
const L=s=>s.split(',').flatMap(n=>{if(!by[n])throw n;used.add(n);return[by[n]]});const used=new Set(['France','Russia','Canada','United States of America','Brazil','China','Indonesia','Australia','Antarctica','Fiji','Fr. S. Antarctic Lands','Falkland Is.','Palau']);
const US='United States of America';
const T={
klondike:[cl('Canada',-180,0,-102,90),cl(US,-180,50,-129,90)],hudson:[cl('Canada',-102,0,0,90)],
frontier:[cl(US,-128,20,-102,50)],seaboard:[cl(US,-102,20,-60,50)],
meso:L('Mexico,Guatemala,Belize,Honduras,El Salvador,Nicaragua,Costa Rica,Panama,Cuba,Haiti,Dominican Rep.,Jamaica,Bahamas,Puerto Rico,Turks and Caicos Is.'),
thule:L('Greenland,Iceland'),
orinoco:[...L('Venezuela,Colombia,Ecuador,Guyana,Suriname'),cl('France',-60,0,-50,10)],amazon:[cl('Brazil',-90,-40,-51,20)],bahia:[cl('Brazil',-51,-40,0,20)],
altiplano:L('Peru,Bolivia,Paraguay'),pampas:L('Argentina,Chile,Uruguay'),
nordics:L('Norway,Sweden,Finland,Denmark,Åland,Faeroe Is.'),britain:L('United Kingdom,Ireland,Isle of Man'),gaul:[cl('France',-10,40,12,55),...L('Spain,Portugal,Belgium,Luxembourg,Andorra,Monaco')],
rhine:[...L('Germany,Netherlands,Poland,Czechia,Austria,Switzerland,Slovakia,Hungary,Liechtenstein'),cl('Russia',18,50,24,57)],
adria:L('Italy,Slovenia,Croatia,Bosnia and Herz.,Serbia,Montenegro,Kosovo,Albania,Macedonia,Greece,Bulgaria,Romania,Moldova,San Marino,Vatican,Malta'),
volga:[...L('Ukraine,Belarus,Lithuania,Latvia,Estonia'),cl('Russia',24,40,60,90)],
maghreb:L('Morocco,W. Sahara,Algeria,Tunisia,Libya,Mauritania'),nile:L('Egypt,Sudan,S. Sudan,Chad'),
guinea:L("Mali,Niger,Nigeria,Senegal,Gambia,Guinea,Guinea-Bissau,Sierra Leone,Liberia,Côte d'Ivoire,Ghana,Togo,Benin,Burkina Faso,Cameroon"),
horn:L('Ethiopia,Eritrea,Djibouti,Somalia,Somaliland,Kenya,Uganda,Tanzania,Rwanda,Burundi'),
congo:L('Dem. Rep. Congo,Congo,Gabon,Eq. Guinea,Central African Rep.,Angola'),
cape:L('Zambia,Zimbabwe,Mozambique,Malawi,Botswana,Namibia,South Africa,Lesotho,eSwatini,Madagascar'),
crescent:L('Turkey,Syria,Iraq,Lebanon,Israel,Palestine,Jordan,Saudi Arabia,Yemen,Oman,United Arab Emirates,Qatar,Kuwait,Georgia,Armenia,Azerbaijan,Cyprus,N. Cyprus,Bahrain'),
persia:L('Iran,Afghanistan,Pakistan'),steppe:L('Kazakhstan,Uzbekistan,Turkmenistan,Kyrgyzstan,Tajikistan'),
ob:[cl('Russia',60,40,108,90)],bering:[cl('Russia',108,40,200,90)],
highlands:[...L('Mongolia'),cl('China',70,20,104,55)],yangtze:[cl('China',104,0,140,60),...L('Hong Kong,Macao')],
arc:L('Japan,South Korea,North Korea,Taiwan'),deccan:L('India,Nepal,Bhutan,Bangladesh,Sri Lanka'),
indochina:L('Myanmar,Thailand,Laos,Cambodia,Vietnam'),
sunda:[...L('Malaysia,Brunei,Singapore,Philippines,Timor-Leste'),cl('Indonesia',90,-20,130.2,20)],
melanesia:[...L('Papua New Guinea,Solomon Is.,Vanuatu,New Caledonia'),cl('Indonesia',130.2,-20,150,20)],
outback:[cl('Australia',110,-50,135,0)],coral:[cl('Australia',135,-50,160,0)],aotearoa:L('New Zealand')};

const X=[[-180,-26],[-130,-20],[-60,-9.5],[-35,-5.5],[-18,-4],[0,-.4],[45,9.7],[60,12.2],[105,19],[150,25.5],[192,31]],Y=[[-56,-12.5],[-35,-8],[0,0],[33,7],[60,14.5],[72,17.2],[84,19.2]];
const W=(P,v)=>{let i=0;while(i<P.length-2&&v>P[i+1][0])i++;const[a,b]=P[i],[c,d]=P[i+1];return b+(v-a)/(c-a)*(d-b)};
const pr=([a,b])=>[+W(X,a).toFixed(2),+W(Y,b).toFixed(2)];
const area=r=>{let s=0;for(let i=0;i<r.length-1;i++)s+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(s/2)};
const sd=(p,poly)=>{let ins=false,m=1e9;for(const r of poly)for(let i=0,j=r.length-1;i<r.length;j=i++){const[ax,ay]=r[i],[bx,by]=r[j];if((ay>p[1])!=(by>p[1])&&p[0]<(bx-ax)*(p[1]-ay)/(by-ay)+ax)ins=!ins;const dx=bx-ax,dy=by-ay;let t=((p[0]-ax)*dx+(p[1]-ay)*dy)/(dx*dx+dy*dy||1);t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(p[0]-ax-t*dx,p[1]-ay-t*dy))}return ins?m:-m};
const out={},pts={};
for(const k in T){let u=pc.union(...T[k]).map(p=>p.map(r=>r.map(pr).filter((c,i,a)=>!i||c[0]!=a[i-1][0]||c[1]!=a[i-1][1])).filter(r=>r.length>3&&area(r)>.045)).filter(p=>p.length);
 u.sort((a,b)=>area(b[0])-area(a[0]));const b=u[0][0],xs=b.map(c=>c[0]),ys=b.map(c=>c[1]);let best=[0,0,-9];
 for(let x=Math.min(...xs);x<Math.max(...xs);x+=.1)for(let y=Math.min(...ys);y<Math.max(...ys);y+=.1){const d=sd([x,y],u[0]);if(d>best[2])best=[x,y,d]}
 out[k]={c:best.slice(0,2).map(v=>+v.toFixed(2)),r:+best[2].toFixed(2),p:u.map(p=>p.map(r=>r.slice(0,-1).flat()))};
 pts[k]=u}
const ks=Object.keys(out);const touch=[];for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){let n=0;for(const p of pts[ks[i]])for(const r of p)for(const c of r)if(pts[ks[j]].some(q=>Math.abs(sd(c,q))<.03))n++;if(n>1)touch.push(ks[i]+'-'+ks[j])}
console.log(touch.join(' '));console.log(ks.map(k=>k+':'+out[k].r+'@'+out[k].c).join(' '));
fs.writeFileSync('/home/claude/v3/map2.json',JSON.stringify(out));console.log(ks.length,fs.statSync('/home/claude/v3/map2.json').size)
