{
/* ================= basics ================= */
const KEY="alphaDesk.v3";let AIX=null;
const CLOUD=!!window.AMA_FB;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* ===== School profile — every screen, email and page reads the dojang's details from here (Setup → School profile) ===== */
/* which school’s space: ?s=<id> on public links and invites, or users/{uid}.sid after sign-in. "" = Alpha’s original space */
const URLSID=(()=>{try{const x=new URLSearchParams(location.search).get("s")||"";return /^[a-z0-9][a-z0-9-]{2,39}$/.test(x)?x:""}catch(e){return ""}})();
/* Alpha’s space is schools/alpha; links without ?s= open Alpha */
const HOME="alpha",HOMET="schools/"+HOME+"/";
let TEN=URLSID?"schools/"+URLSID+"/":HOMET;
const SID=()=>TEN?TEN.split("/")[1]:"",SQ=()=>SID()&&SID()!==HOME?"?s="+SID():"";
const ALPHA0={name:"Alpha Martial Arts",short:"Alpha",phone:"(925) 895-9337",email:"info@amatkdo.com",street:"1919 2nd St",city:"Livermore",state:"CA",zip:"94550",web:"https://www.alphataekwondo.com",tag:"The Best Leaders",logo:"logo.png",hub:"Staff Hub",tz:"America/Los_Angeles"};
/* a new school starts blank (filled in at signup / School profile); Alpha’s older config has no school key, so it falls back to ALPHA0 */
const SCHG={name:"Your School",short:"Your School",phone:"",email:"",street:"",city:"",state:"",zip:"",web:"",tag:"",logo:"logo.png",hub:"Staff Hub",tz:"America/Los_Angeles"};
const SCH0B=()=>{const c=(typeof D!=="undefined"&&D&&D.cfg)||{};return SID()===HOME&&c.school===undefined&&!c.starter?ALPHA0:SCHG};
let PUBS=null;
const SCHL=()=>{const c=(typeof D!=="undefined"&&D&&D.cfg&&D.cfg.school)||PUBS||{},o=Object.assign({},SCH0B());for(const k in c)if(c[k]!==""&&c[k]!=null)o[k]=c[k];return o};
const LOGO=()=>SCHL().logo||"logo.png";
/* the white version of the logo for dark backgrounds (only the built-in Alpha logo has one; uploaded logos keep their white tile) */
const LOGOW=()=>!SCHL().logo||/^logo\.png/.test(SCHL().logo)?"logo-white.png":"";
/* logo that follows light / dark: original on light, white version on dark */
const logoLD=(cls="")=>{const w=LOGOW();return `<img class="gll ${cls}" src="${esc(LOGO())}" alt="${esc(SCHL().name)}"><img class="gld ${cls}${w?"":" tile"}" src="${esc(w||LOGO())}" alt="">`};
const logoPaint=()=>{const w=LOGOW(),u=w||LOGO();document.querySelectorAll(".brand img,.mtop img").forEach(i=>{if(i.getAttribute("src")!==u)i.src=u;i.classList.toggle("wl",!!w)});document.querySelectorAll(".gbox .gll").forEach(i=>{if(i.getAttribute("src")!==LOGO())i.src=LOGO()});document.querySelectorAll(".gbox .gld").forEach(i=>{if(i.getAttribute("src")!==u)i.src=u;i.classList.toggle("tile",!w)})};
const schAddr=short=>{const s=SCHL();return [s.street,s.city,short?"":s.state].filter(Boolean).join(", ")};
const schTel=()=>SCHL().phone.replace(/\D/g,"");
const schWeb=()=>SCHL().web.replace(/^https?:\/\//,"").replace(/\/$/,"");
const schIcsLoc=()=>(SCHL().name+", "+schAddr()).replace(/,/g,"\\,");
/* {school_name} {school_phone} {school_email} {school_city} in templates — filled when sending */
const schFill=(t,h)=>{const s=SCHL(),f=h?esc:(x=>x);return String(t??"").replace(/\{school_name\}/g,f(s.name)).replace(/\{school_short\}/g,f(s.short)).replace(/\{school_phone\}/g,f(s.phone)).replace(/\{school_email\}/g,f(s.email)).replace(/\{school_city\}/g,f(s.city))};
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date());
const parseD=s=>{const [y,m,d]=String(s).slice(0,10).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
const daysAgo=s=>Math.round((parseD(today())-parseD(s))/864e5);
const nowTs=()=>{const d=new Date();return ymd(d)+"T"+pad(d.getHours())+":"+pad(d.getMinutes())};
const t12=hm=>{if(!hm)return"";const [h,m]=hm.split(":").map(Number);return (h%12||12)+":"+pad(m)+(h<12?" AM":" PM")};
const tsTime=ts=>t12(ts.slice(11,16));
const fmtD=(s,o={month:"short",day:"numeric"})=>parseD(s).toLocaleDateString("en-US",o);
const money=n=>"$"+Math.round(n).toLocaleString("en-US");
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const DEF_BELTS=[["White","#ffffff"],["Yellow","#f6d32d"],["Orange","#f08a24"],["Green","#2f9e44"],["Purple","#7b3fb8"],["Blue","#1c5fd1"],["Brown","#7a4a24"],["Red","#d6262d"],["Red-Black","#d6262d","#111111"],["Black","#111111"]];
const BL=()=>D.cfg.belts;
const bOf=id=>BL().find(b=>b.id===id)||{id,name:"(removed belt)",color:"#cccccc"};
const bIx=id=>BL().findIndex(b=>b.id===id);
const bBg=id=>{const b=bOf(id),c=b.color;if(+b.bars){const n=Math.min(9,+b.bars),y=b.barColor||"#f5d90a",st=[`${c} 0 ${100-3-n*7}%`];for(let i=0;i<n;i++){const a=100-3-n*7+i*7;st.push(`${y} ${a}% ${a+4}%`,`${c} ${a+4}% ${a+7}%`)}st.push(`${c} 97%`);return `linear-gradient(90deg,${st.join(",")})`}
  return b.color2?`linear-gradient(180deg,${c} 0 34%,${b.color2} 34% 66%,${c} 66%)`:c};
const bName=id=>esc(bOf(id).name);
const bNext=id=>{const i=bIx(id);return i>=0&&i<BL().length-1?BL()[i+1]:null};
const reqOf=s=>{const b=bOf(s.belt);return b.req>0?b.req:D.cfg.req};
const canTest=s=>!!bNext(s.belt);
const sw=b=>`<span class="bsw" style="background:${bBg(b)}"></span>`;
const S_STAT=[["active","Active"],["inactive","Inactive"],["frozen","Frozen"]];
const L_STAT=["New Lead","Trial Booked","Trial Done","Follow Up","Enrolled","Lost"];
const SOURCES=["Walk-in","Website","Google","Instagram","Referral","Event"];const SRC=()=>D.cfg.sources||SOURCES;

/* ================= sample data (made-up people) ================= */
function seed(){
  let r=11;const rnd=()=>(r=(r*9301+49297)%233280)/233280;const pick=a=>a[Math.floor(rnd()*a.length)];
  const t=today();
  const cfg={
    programs:[{name:"Little Tigers",color:"#f08a24"},{name:"Basics",color:"#2f9e44"},{name:"Intermediate",color:"#1c5fd1"},{name:"Advanced",color:"#7b3fb8"},{name:"Black Belt",color:"#111111"},{name:"Beast Leadership",color:"#d6262d"}],
    groups:["Demo Team","Competition Team","Leadership Team","Testing Candidates"],
    mems:[{name:"Monthly",price:169},{name:"6 Month",price:159},{name:"1 Year",price:149}],
    req:20,mia:10,
    classes:[]};
  const wk=[["15:30","16:05","Little Tigers"],["16:10","16:50","Basics"],["16:55","17:40","Intermediate"],["17:45","18:30","Advanced"],["18:35","19:25","Black Belt"]];
  for(let d=1;d<=5;d++)wk.forEach(([s,e,p])=>cfg.classes.push({id:"c"+d+s.replace(":",""),day:d,start:s,end:e,prog:p}));
  [["10:00","10:40","Little Tigers"],["10:45","11:30","Basics"],["11:30","12:30","Beast Leadership"]].forEach(([s,e,p])=>cfg.classes.push({id:"c6"+s.replace(":",""),day:6,start:s,end:e,prog:p}));
  const first=["Mia","Ethan","Chloe","Lucas","Ava","Noah","Sofia","Liam","Emma","Aiden","Isla","Leo","Grace","Owen","Hana","Jayden","Zoe","Caleb","Ruby","Daniel","Nora","Ryan","Ella","Mason","Lily","Henry","Aria","Jude","Maya","Theo","Ivy","Jack","Luna","Eli"];
  const last=["Park","Rivera","Nguyen","Kim","Patel","Lee","Garcia","Chen","Johnson","Choi","Martin","Lopez","Shah","Brooks"];
  const parents=["Jenny","David","Sarah","Mike","Grace","Daniel","Amy","Chris","Hannah","James"];
  const S=[],A=[],pays=[];
  first.forEach((f,i)=>{
    const fam=Math.floor(i/1.4),ln=last[fam%last.length];
    const belt=Math.min(9,Math.floor(rnd()*9.8));
    const prog=belt>=9?"Black Belt":belt>=6?"Advanced":belt>=3?"Intermediate":rnd()<.45?"Little Tigers":"Basics";
    const since=addDays(t,-(14+Math.floor(rnd()*60)));
    const age=prog==="Little Tigers"?4+Math.floor(rnd()*2):6+Math.floor(rnd()*9);
    const dob=addDays(t,-(age*365+Math.floor(rnd()*365)));
    const joined=addDays(t,-(60+Math.floor(rnd()*700)));
    const s={id:"s"+i,first:f,last:ln,parent:parents[fam%parents.length]+" "+ln,phone:"925-555-"+String(1000+fam*37).slice(-4),email:i===11?"":ln.toLowerCase()+fam+"@example.com",dob,joined,belt,prog:i%7===3?"Beast Leadership":prog,since,hist:[{belt,date:since}],status:i%13===6?"frozen":i===20?"inactive":"active",mem:cfg.mems[i%3].name,groups:[i%5===0?"Demo Team":"",belt>=6&&i%3===0?"Competition Team":"",i%7===3?"Leadership Team":""].filter(Boolean),notes:i===4?"Peanut allergy":""};
    S.push(s);
    if(s.status==="inactive")return;
    const mia=i%9===4,freq=rnd()<.5?3:2;
    for(let d=0;d<90;d++){const day=addDays(t,-d),dw=parseD(day).getDay();if(dw===0)continue;if(mia&&d<11+Math.floor(rnd()*8))continue;if(d===0&&rnd()<.55)continue;
      if(rnd()<freq/6){const c=cfg.classes.filter(c=>c.day===dw&&c.prog===s.prog)[0]||cfg.classes.filter(c=>c.day===dw)[0];A.push({sid:s.id,ts:day+"T"+c.start,cid:c.id,prog:s.prog})}}
    for(let m=1;m<=3;m++){const d=parseD(t);d.setDate(1);d.setMonth(d.getMonth()-m);pays.push({id:uid("p"),sid:s.id,month:ymd(d).slice(0,7),amount:cfg.mems[i%3].price,date:ymd(d),method:"Autopay"})}
    if(s.status==="active"&&rnd()<.7)pays.push({id:uid("p"),sid:s.id,month:t.slice(0,7),amount:cfg.mems[i%3].price,date:t.slice(0,8)+"01",method:"Autopay"});
  });
  const L=[["Kevin","Ortiz","New Lead","Website"],["Lena","Brooks","Trial Booked","Google"],["Sam","Reyes","Trial Booked","Referral"],["Ivy","Tran","Trial Done","Walk-in"],["Max","Hughes","Follow Up","Instagram"],["Ella","Ward","Follow Up","Event"],["Ben","Cole","Lost","Google"],["Nina","Fox","New Lead","Instagram"],["Omar","Hale","Enrolled","Referral"]].map((p,i)=>({id:"l"+i,first:p[0],last:p[1],status:p[2],source:p[3],parent:["Laura","Tom","Rachel","Kevin","Mina"][i%5]+" "+p[1],phone:"925-555-2"+pad(i)+"0",email:p[1].toLowerCase()+"@example.com",trial:p[2]==="Trial Booked"?addDays(t,1+i):"",created:addDays(t,-i*3),notes:""}));
  const nextSat=n=>{const d=parseD(t);d.setDate(d.getDate()+((6-d.getDay()+7)%7||7)+7*n);return ymd(d)};
  const E=[{id:"e1",title:"Parents’ Night Out PLUS",date:nextSat(0),start:"18:00",end:"21:00",place:"Alpha dojang",fee:45,cap:30,rsvp:[]},{id:"e2",title:"Belt Testing",date:nextSat(1),start:"10:00",end:"13:00",place:"Alpha dojang",fee:0,cap:0,rsvp:[]},{id:"e3",title:"Beast Outing",date:addDays(t,37),start:"10:00",end:"11:30",place:"Activate Dublin",fee:20,cap:25,rsvp:[]}];
  S.filter(s=>s.status==="active").slice(0,14).forEach((s,i)=>E[0].rsvp.push({sid:s.id,paid:i%3!==0}));
  S.filter(s=>s.prog==="Beast Leadership").forEach((s,i)=>E[2].rsvp.push({sid:s.id,paid:i%2===0}));
  return Object.assign({v:3,cfg,S,A,L,E,pays,promo:[],mail:[],media:[]},seedForms(t));
}
let D;
function load(){if(CLOUD){D=seed();return}try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){D=null}if(!D||D.v!==3)D=seed();migrate()}
const newPin=()=>{const used=new Set([...D.S.map(x=>x.pin),...(D.L||[]).map(x=>x.pin).filter(Boolean)]);for(let i=0;i<2000;i++){const L=Math.min(8,Math.max(4,+D.cfg.pinLen||4)),lo=10**(L-1),p=String(lo+Math.floor(Math.random()*9*lo));if(!used.has(p))return p}return String(Date.now()).slice(-6)};

const BELT_V2=[["la0","White","#ffffff","","Little Alpha","little"],["la1","White Orange Stripe","#ffffff","#f25c2a","Little Alpha","little"],["la2","White Yellow Stripe","#ffffff","#f5e62e","Little Alpha","little"],["la3","White Green Stripe","#ffffff","#046b3a","Little Alpha","little"],["la4","White Blue Stripe","#ffffff","#0b4fa3","Little Alpha","little"],["la5","White Purple Stripe","#ffffff","#7b3f98","Little Alpha","little"],["la6","White Red Stripe","#ffffff","#d1222b","Little Alpha","little"],["la7","White Black Stripe","#ffffff","#1e1e1e","Little Alpha","little"],
 ["b0","White","#ffffff","","Alpha Warrior"],["b2","Orange","#f25c2a","","Alpha Warrior"],["m1","Orange Yellow Stripe","#f25c2a","#f5e62e","Alpha Warrior"],["b1","Yellow","#f5e62e","","Alpha Warrior"],["m2","Yellow Green Stripe","#f5e62e","#046b3a","Alpha Warrior"],
 ["b3","Green","#046b3a","","Alpha Intermediate"],["m3","Green Blue Stripe","#046b3a","#0b4fa3","Alpha Intermediate"],["b5","Blue","#0b4fa3","","Alpha Intermediate"],["m4","Blue Purple Stripe","#0b4fa3","#7b3f98","Alpha Intermediate"],["b4","Purple","#7b3f98","","Alpha Intermediate"],
 ["b6","Purple Red Stripe","#7b3f98","#d1222b","Alpha Advanced"],["b7","Red","#d1222b","","Alpha Advanced"],["b8","Red Black Stripe","#d1222b","#1e1e1e","Alpha Advanced"],
 ["m5","Double Black Stripe Belt","#1e1e1e","#d1222b","Alpha Advanced Plus"],
 ["b9","1st Degree","#1e1e1e","","Black Belt Club",null,1],["d2","2nd Degree","#1e1e1e","","Black Belt Club",null,2],["d3","3rd Degree","#1e1e1e","","Black Belt Club",null,3],["d4","4th Degree","#1e1e1e","","Black Belt Club",null,4]];
const PROG_V2=[["Little Alpha","#f25c2a","Little Tigers"],["Alpha Warrior","#e0b400","Basics"],["Alpha Intermediate","#046b3a","Intermediate"],["Alpha Advanced","#d1222b","Advanced"],["Alpha Advanced Plus","#7b3f98",""],["Black Belt Club","#1e1e1e","Black Belt"]];
function beltSysV2(){if(D.cfg.beltV2)return false;const f=x=>typeof x==="number"?"b"+x:x;D.S.forEach(x=>{x.belt=f(x.belt);(x.hist||[]).forEach(h=>h.belt=f(h.belt))});(D.promo||[]).forEach(p=>p.belt=f(p.belt));const old={};(D.cfg.belts||[]).forEach(b=>old[b.id]=b);
  D.cfg.belts=BELT_V2.map(([id,name,color,c2,prog,track,bars])=>{const b={id,name,color,req:old[id]&&old[id].req||0,prog,track:track||"main"};if(c2)b.color2=c2;if(bars)b.bars=bars;return b});
  PROG_V2.forEach(([n,c,o])=>{const P2=D.cfg.programs;if(P2.some(p=>p.name===n))return;const op=o&&P2.find(p=>p.name===o);if(op){D.S.forEach(x=>{if(x.prog===o)x.prog=n});D.cfg.classes.forEach(x=>{if(x.prog===o)x.prog=n});D.A.forEach(x=>{if(x.prog===o)x.prog=n});(D.mail||[]).forEach(m=>m.sel=(m.sel||[]).map(k=>k==="pg:"+o?"pg:"+n:k));op.name=n;op.color=c}else P2.push({name:n,color:c})});
  const order=PROG_V2.map(x=>x[0]);D.cfg.programs.sort((a,b)=>{const i=order.indexOf(a.name),j=order.indexOf(b.name);return (i<0?99:i)-(j<0?99:j)});
  D.cfg.beltV2=1;return true}
const SCHED26=[["13","16:10","16:50",1,["little alpha"]],["13","16:10","16:50",2,["warrior"]],["13","16:55","17:35",1,["intermediate"]],["13","16:55","17:35",2,["advanced plus"]],["13","17:40","18:20",1,["black belt"],"B.B.C 1"],["13","17:40","18:20",2,["advanced"]],["13","18:25","19:05",1,["warrior","little alpha"]],["13","18:25","19:05",2,[],"Trials"],["13","19:10","20:00",1,["fitness"],"Fitness"],
  ["24","16:10","16:50",1,["warrior"]],["24","16:10","16:50",2,["little alpha"]],["24","16:55","17:35",1,["advanced"]],["24","16:55","17:35",2,[],"Trials"],["24","17:40","18:20",1,["little alpha"]],["24","17:40","18:20",2,["warrior"]],["24","18:25","19:05",1,["intermediate"]],["24","18:25","19:05",2,["advanced plus"]],["24","19:10","20:00",1,["teen","adult"],"Teen & Adult"],["24","19:10","20:00",2,["black belt"],"B.B.C 2"],
  ["6","09:30","10:10",1,["leadership"],"Leadership"],["6","09:30","10:10",2,["little alpha","warrior"]],["6","10:10","10:50",1,[],"Demonstration Team"],["6","11:00","11:40",1,["leadership"],"Leadership +"]];
function sched26(){const P2=D.cfg.programs,find=k=>{const L=P2.filter(p=>!p.staff&&p.name.toLowerCase().includes(k));return (k==="advanced"?L.filter(p=>!/plus/i.test(p.name)):L)[0]};
  D.cfg.classes=[];SCHED26.forEach(([ds,st,en,mat,keys,nm])=>{const progs=[...new Set(keys.map(find).filter(Boolean).map(p=>p.name))];ds.split("").forEach(d=>D.cfg.classes.push({id:"k"+d+st.replace(":","")+"m"+mat,day:+d,start:st,end:en,mat,progs,prog:progs[0]||"",name:nm||""}))})}
const MEM26=[{name:"Once-a-Week Membership",price:219,len:6,cpw:1,per:"week",desc:"Based on a 6-month membership"},{name:"6-Month Membership",price:279,len:6,desc:"Full class access"},{name:"One-Year Membership",price:269,len:12,desc:"Best value — lowest monthly rate"},{name:"Paid-in-Full: Annual",bill:"full",price:242,pif:2905,len:12,desc:"10% discount applied"},{name:"Paid-in-Full: Semi-Annual",bill:"full",price:265,pif:1590,len:6,desc:"5% discount applied"}];
function mem26(){const M=D.cfg.mems,ren={"6 Month":"6-Month Membership","1 Year":"One-Year Membership"};Object.entries(ren).forEach(([o,n])=>{const m=M.find(x=>x.name===o);if(m&&!M.some(x=>x.name===n)){m.name=n;D.S.forEach(x=>{if(x.mem===o)x.mem=n});(D.mail||[]).forEach(x=>x.sel=(x.sel||[]).map(k=>k==="mb:"+o?"mb:"+n:k))}});
  const out=MEM26.map(t=>Object.assign(M.find(x=>x.name===t.name)||{},{cpw:0,per:"week",pif:0,fee:0,progs:[],bill:"month"},t,{sib:20,sib3:30,active:true}));
  M.filter(x=>!out.includes(x)).forEach(x=>{if(D.S.some(s=>s.mem===x.name)){x.active=false;out.push(x)}});D.cfg.mems=out;
  if(!D.cfg.memNote)D.cfg.memNote="All memberships are non-refundable and based on an annual schedule of 49 weeks of training (90–98 classes)."}
const SCHED27=[["13","16:10","16:50",1,["little alpha"]],["13","16:10","16:50",2,["warrior"]],["13","16:55","17:35",1,["advanced plus"]],["13","16:55","17:35",2,[],"Trials"],["13","17:40","18:20",1,["intermediate"]],["13","17:40","18:20",2,["advanced"]],["13","18:25","19:05",1,["warrior","little alpha"]],["13","19:10","20:00",1,["black belt"],"B.B.C 1"],
  ["24","16:10","16:50",1,["warrior"]],["24","16:10","16:50",2,["little alpha"]],["24","16:55","17:35",1,["advanced"]],["24","16:55","17:35",2,["intermediate"]],["24","17:40","18:20",1,["little alpha"]],["24","17:40","18:20",2,["warrior"]],["24","18:25","19:05",1,[],"Trials"],["24","18:25","19:05",2,["advanced plus"]],["24","19:10","20:00",1,["teen","adult"],"Teen & Adult"],["24","19:10","20:00",2,["black belt"],"B.B.C 2"],
  ["5","16:00","18:00",1,["leadership"],"Beast Poomsae Team"],
  ["6","09:30","10:10",1,["leadership"],"Leadership"],["6","09:30","10:10",2,["little alpha","warrior"]],["6","10:10","10:50",1,[],"Demonstration Team"],["6","11:00","11:40",1,["leadership"],"Leadership +"]];
function sched27(){const P2=D.cfg.programs,find=k=>{const L=P2.filter(p=>!p.staff&&p.name.toLowerCase().includes(k));return (k==="advanced"?L.filter(p=>!/plus/i.test(p.name)):L)[0]};
  D.cfg.classes.forEach(c=>{if(!c.to&&!c.from)c.to="2026-12-31"});
  SCHED27.forEach(([ds,st,en,mat,keys,nm])=>{const progs=[...new Set(keys.map(find).filter(Boolean).map(p=>p.name))];ds.split("").forEach(d=>D.cfg.classes.push({id:"y27"+d+st.replace(":","")+"m"+mat,day:+d,start:st,end:en,mat,progs,prog:progs[0]||"",name:nm||"",from:"2027-01-01"}))})}
function migrate(){let ch=false;
  /* Alpha winter break Dec 23, 2026 – Jan 3, 2027 (closed: no shifts, no bookings) — once, by the owner's device */
  try{if(CLOUD&&HOMEL()&&isBoss()&&!D.cfg.wb26){const c=bcfgEnsure(),add=[];for(let d="2026-12-23";d<="2027-01-03";d=addDays(d,1))add.push(d);c.closed=[...new Set([...(c.closed||[]),...add])].sort();D.cfg.wb26=1;ch=true}}catch(e){}setTimeout(()=>{try{if(autoThaw()){save();render()}}catch(e){}},0);if(beltSysV2())ch=true;if(!D.cfg.mem26){mem26();D.cfg.mem26=1;ch=true}if(agMigrate())ch=true;if(!D.cfg.sched26){D.cfg.programs.forEach(p=>{if(/alpha one/i.test(p.name))p.staff=true});sched26();D.cfg.sched26=1;ch=true}if(!D.cfg.sched27){sched27();D.cfg.sched27=1;ch=true}
if(!D.cfg.agreements){D.cfg.agreements=["Membership agreement","Liability waiver","Photo & media release"];ch=true}D.cfg.mems.forEach(m=>{if(m.len==null){m.len=/1 year/i.test(m.name)?12:/6 month/i.test(m.name)?6:0;ch=true}});if(!D.cfg.sources){D.cfg.sources=SOURCES.slice();ch=true}if(!D.team){D.team=[];ch=true}D.S.forEach(s=>{if(!s.pin){s.pin=newPin();ch=true}});D.L.forEach(l=>{if(!l.pin&&["Trial Booked","Trial Done","Follow Up"].includes(l.status)){l.pin=newPin();ch=true}});if(ch)save();if(D.cfg.belts)return;D.cfg.belts=DEF_BELTS.map((b,i)=>Object.assign({id:"b"+i,name:b[0],color:b[1],req:0},b[2]?{color2:b[2]}:{}));const f=x=>typeof x==="number"?"b"+x:x;D.S.forEach(s=>{s.belt=f(s.belt);(s.hist||[]).forEach(h=>h.belt=f(h.belt))});(D.promo||[]).forEach(p=>p.belt=f(p.belt));save()}
function save(){AIX=null;if(CLOUD){try{ptSoon()}catch(e){}return cloudSave()}try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast("This device is out of storage space. Remove some files in Settings → Library.")}}
load();

/* ================= helpers on data ================= */
const byId=id=>D.S.find(s=>s.id===id);
const lead=id=>D.L.find(l=>l.id===id);
/* agreements can belong to a student or to a lead (trial waiver before the first class) */
const agOwn=id=>byId(id)||lead(id);
const name=s=>s?s.first+" "+s.last:"(removed)";
const stat=s=>s.status||"active";
const ACT=()=>D.S.filter(s=>stat(s)==="active");
const prog=n=>D.cfg.programs.find(p=>p.name===n)||{name:n,color:"#888"};
const memOf=s=>D.cfg.mems.find(m=>m.name===s.mem);
const attIx=()=>{if(AIX&&AIX.ref===D.A&&AIX.n===D.A.length)return AIX.m;const m=new Map();for(const a of D.A){let l=m.get(a.sid);if(!l)m.set(a.sid,l=[]);l.push(a)}AIX={ref:D.A,n:D.A.length,m};return m};const attOf=id=>attIx().get(id)||[];
const sinceCount=s=>attOf(s.id).filter(a=>a.ts.slice(0,10)>=s.since).length;
const lastVisit=s=>{let m=s.lastSeen||"";for(const a of attOf(s.id))if(a.ts>m)m=a.ts;return m};
const isMIA=s=>stat(s)==="active"&&daysAgo(lastVisit(s)||s.joined||s.since)>=D.cfg.mia;
const isReady=s=>stat(s)==="active"&&canTest(s)&&sinceCount(s)>=reqOf(s);
const checkedOn=(id,day)=>attOf(id).some(a=>a.ts.slice(0,10)===day);
const cRuns=(c,day)=>(!c.from||day>=c.from)&&(!c.to||day<=c.to);
const classesOn=day=>D.cfg.classes.filter(c=>c.day===parseD(day).getDay()&&cRuns(c,day)).sort((a,b)=>a.start.localeCompare(b.start));
const cProgs=c=>c.progs||(c.prog?[c.prog]:[]);const cName=c=>c.name||cProgs(c).join(" + ")||"Class";const cCol=c=>cProgs(c).length?prog(cProgs(c)[0]).color:"#8a8f99";
const isStaffProg=n=>!!(D.cfg.programs.find(p=>p.name===n)||{}).staff;
function classFor(s,ts){if(isStaffProg(s.prog))return null;const day=ts.slice(0,10),hm=ts.slice(11,16),mins=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},t=mins(hm);
  const pool=classesOn(day).filter(c=>cProgs(c).includes(s.prog)&&t>=mins(c.start)-40&&t<=mins(c.end));if(!pool.length)return null;
  return pool.sort((a,b)=>Math.abs(mins(a.start)-t)-Math.abs(mins(b.start)-t))[0]}
const CK={why:null,over:false,used:0,lim:0,per:"week",alerts:[]};
const RULES=[["balance","Balance due this month","allow"],["expired","Expired membership","msg"],["unsigned","Unsigned agreement(s)","msg"],["limit","Over check-in limit (membership or weekly)","msg"]];
const ruleOf=k=>(D.cfg.rules||{})[k]||RULES.find(r=>r[0]===k)[2];
const memEnd=s=>{const m=memOf(s);return s.mEnd||(m&&+m.len?addMonths(s.mStart||s.joined,+m.len):"")};
function alertsFor(s,ts,u){const out=[],day=ts.slice(0,10),m=memOf(s);u=u||usage(s,ts);
  if(m&&sDue(s)&&paidFor(s.id,day.slice(0,7))<sDue(s))out.push({k:"balance",t:"Balance due"});
  const e=memEnd(s);if(e&&e<day)out.push({k:"expired",t:"Membership expired "+fmtD(e)});
  if((s.agr||[]).some(x=>!x.signed))out.push({k:"unsigned",t:"Unsigned agreement"});
  if(u.lim&&u.used>=u.lim)out.push({k:"limit",t:`Over ${u.lim}-a-${u.per} limit`});return out}
function usage(s,ts){const m=memOf(s),slim=s.cper==="none"?0:+s.cpw||0,mlim=m?+m.cpw||0:0,lim=s.cper==="none"?0:slim||mlim||+D.cfg.perWeek||0,per=slim?(s.cper==="month"?"month":"week"):mlim&&m.per==="month"?"month":"week";if(!lim)return {lim:0,used:0,per};
  const d=parseD(ts.slice(0,10));let st,en;if(per==="month"){d.setDate(1);st=ymd(d);d.setMonth(d.getMonth()+1);en=ymd(d)}else{d.setDate(d.getDate()-((d.getDay()+6)%7));st=ymd(d);en=addDays(st,7)}
  return {lim,per,used:attOf(s.id).filter(a=>a.ts.slice(0,10)>=st&&a.ts.slice(0,10)<en).length}}
function checkIn(id,ts,force){ts=ts||nowTs();const s=byId(id);CK.why=null;CK.over=false;CK.used=0;CK.lim=0;if(!s)return false;const day=ts.slice(0,10);
  if(attOf(id).filter(a=>a.ts.slice(0,10)===day).length>=(+D.cfg.perDay||1)){CK.why="day";return false}
  const u=usage(s,ts);Object.assign(CK,u);const al=alertsFor(s,ts,u);CK.alerts=al.filter(a=>ruleOf(a.k)!=="allow");CK.over=al.some(a=>a.k==="limit");
  if(!force&&al.some(a=>ruleOf(a.k)==="block")){CK.why="block";return false}
  const c=classFor(s,ts);const a={sid:id,ts,cid:c?c.id:"",prog:s.prog};if(CK.over)a.over=1;D.A.push(a);save();return true}
const kci=id=>{const ok=checkIn(id);return {s:byId(id),ok,why:CK.why,over:CK.over,used:CK.used,lim:CK.lim,per:CK.per,alerts:CK.alerts}};
const bday=s=>{if(!s.dob)return null;const d=parseD(s.dob),t=parseD(today());let n=new Date(t.getFullYear(),d.getMonth(),d.getDate());if(n<t)n=new Date(t.getFullYear()+1,d.getMonth(),d.getDate());return {date:ymd(n),age:n.getFullYear()-d.getFullYear(),inDays:Math.round((n-t)/864e5)}};
const paidFor=(sid,month)=>D.pays.filter(p=>p.sid===sid&&p.month===month).reduce((a,p)=>a+p.amount,0);

/* ================= toast / panel / sheet ================= */
let undoFn=null,tt;
function toast(msg,undo){$("#toastMsg").textContent=msg;undoFn=undo||null;$("#toastUndo").hidden=!undo;$("#toast").classList.add("on");clearTimeout(tt);tt=setTimeout(()=>$("#toast").classList.remove("on"),6000)}
$("#toastUndo").addEventListener("click",()=>{if(undoFn){undoFn();save();render()}$("#toast").classList.remove("on")});
function panel(html){$("#pan").classList.remove("panw");delete $("#pan").dataset.mt;$("#pan").innerHTML=html;$("#ov").classList.add("on");const f=$("#pan").querySelector("input,select,textarea,button");if(f)f.focus()}
function closePanel(){$("#ov").classList.remove("on");eCamStop()}
function sheet(html){$("#sbox").innerHTML=html;$("#sheet").classList.add("on");const f=$("#sbox").querySelector("[data-go]")||$("#sbox").querySelector("button");if(f)f.focus()}
function closeSheet(){$("#sheet").classList.remove("on")}
$("#ov").addEventListener("click",e=>{if(e.target.id==="ov"||e.target.closest("[data-close]"))closePanel()});
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet"||e.target.closest("[data-sx]"))closeSheet()});
addEventListener("keydown",e=>{if(e.key==="Escape"){closePanel();closeSheet();$("#more").classList.remove("on")}});
/* back button: closes the open pop-up first, then goes to the previous screen */
let OVH=false,OVIGN=false,CHMBACK=false;const ovOpen=()=>["#sheet","#ov","#more"].some(q=>{const x=$(q);return x&&x.classList.contains("on")});
const ovSync=()=>{if(document.body.classList.contains("kmode")||document.body.classList.contains("pub"))return;const o=ovOpen();
  if(o&&!OVH){OVH=true;history.pushState(Object.assign({},history.state||{},{ov:1}),"",location.href)}
  else if(!o&&OVH){OVH=false;const h=location.href;setTimeout(()=>{if(!ovOpen()&&location.href===h&&history.state&&history.state.ov){OVIGN=true;history.back()}},0)}};
["#sheet","#ov","#more"].forEach(q=>{const x=$(q);if(x)new MutationObserver(ovSync).observe(x,{attributes:true,attributeFilter:["class"]})});
document.addEventListener("click",e=>{document.querySelectorAll("details.pmore[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest(".pmenu button"))d.open=false})},true);
addEventListener("popstate",e=>{if(OVIGN){OVIGN=false;e.stopImmediatePropagation();return}
  /* closing the small chat window steps back once: that must not also close the meeting (or any) window under it */
  if(CHMBACK){CHMBACK=false;e.stopImmediatePropagation();if(CH.mini.open)chMiniClose();return}
  if(OVH){OVH=false;closePanel();closeSheet();$("#more").classList.remove("on");e.stopImmediatePropagation();return}
  if(view==="chat"&&CH.mob==="conv"&&innerWidth<=900&&!(e.state&&e.state.chc)&&location.hash==="#chat"){CH.mob="list";CH.sec=null;const w=$("#chW");if(w)w.className="chw mlist";e.stopImmediatePropagation()}});
const chPush=()=>{if(innerWidth<=900&&!(history.state&&history.state.chc))history.pushState({chc:1},"","#chat")};

/* ================= navigation ================= */
const I={growth:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',videos:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',booking:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',fams:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',checkin:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 12l2 2 4-4"/>',people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.6.2 4.4 2 5 5.4"/>',attendance:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',belts:'<path d="M2 10h20v4H2z"/><path d="M10 14l-2 7M14 14l2 7"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',events:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',messages:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',forms:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'};
I.memberships='<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.5c.6-1.7 1.8-2.5 3.2-2.5s2.6.8 3.2 2.5M14 10h4M14 13.5h4"/>';I.programs='<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="18" cy="18" r="2"/>';
I.agreements='<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17c1.2-1.6 2.2-1.6 3 0s1.8 1.6 3-.5"/>';I.timeclock='<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>';I.reports='<path d="M4 20V4M4 20h16"/><path d="M8 15l4-4 3 3 5-6"/>';I.team='<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.9-3.8 3.7-5.8 7-5.8s6.1 2 7 5.8"/><path d="M4 11.5h3M17 11.5h3"/>';I.schedule='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7 14h4M7 17h7"/>';I.aone='<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>';I.out='<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>';
I.chat='<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 14h4.5"/>';
I.schedule='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3v3H8z"/>';I.manual='<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h6M8 11h6"/>';
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const VIEWS=[["home","Dashboard"],["checkin","Check-in"],["timeclock","Time Clock"],["people","Students"],["attendance","Attendance"],["belts","Belt Testing"],["videos","Videos"],["calendar","Calendar"],["booking","Booking"],["events","Events"],["aone","Alpha One"],["schedule","Schedule"],["manual","Manual & Kits"],["chat","Team Chat"],["messages","Communication"],["fams","Forms"],["forms","Lead Capture"],["agreements","Agreements"],["memberships","Memberships"],["programs","Programs"],["reports","Reports"],["growth","Event Report"],["money","Billing"],["team","Team"],["settings","Settings"],["kadmin","Kickly Admin"],["account","My account"]];
const TABS=["home","checkin","people","calendar"];
document.addEventListener("click",e=>{if(e.target.closest("#moreBtn"))$("#more").classList.add("on")});
$("#more").addEventListener("click",e=>{if(e.target.id==="more"||e.target.closest("a"))$("#more").classList.remove("on")});
let view="home";
const KIO="alphaDesk.kiosk";
const isKiosk=()=>{try{return localStorage.getItem(KIO)==="1"}catch(e){return false}};
function isPubH(h){return /^([fpk]|bk|bm)-/.test(h)||h==="bk"}
const pubReady=()=>["forms","pages","bookcfg"].every(c=>CS.loaded.has(c));
function route(){let h=location.hash.slice(1);
  if(/^s-/.test(h))return signRoute(h.slice(2));
  if(/^join-/.test(h))return joinRender(h.slice(5));
  if(CLOUD&&isPubH(h)&&!pubReady()){fbInit().then(loadPublic);return gateLoad("Loading…")}
  if(CLOUD&&!isPubH(h)&&!CS.ready)return gateLoad("Connecting…");
  /* #kiosk: one link that opens this device straight into the locked check-in screen (after staff sign in once) */
  if(h==="kiosk"&&(!CLOUD||me())){history.replaceState(null,"","#checkin");if(!isKiosk()){if(D.cfg.kioskCode){kGoKiosk();return}setTimeout(()=>isBoss()||!CLOUD?kSetCode("start"):toast("Ask the owner to set a kiosk passcode first."),300)}h="checkin"}
  if(isKiosk()&&(!CLOUD||me())){document.body.classList.add("kmode");document.body.classList.remove("pub","gate");if(h!=="checkin")history.replaceState(null,"","#checkin");view="checkin";closePanel();closeSheet();$("#more").classList.remove("on");render();scrollTo(0,0);return}
  document.body.classList.remove("kmode");
  if(!isPubH(h)&&hasAccounts()&&!me())return loginRender();
  document.body.classList.remove("gate");buildNav();if(isPubH(h)){closePanel();closeSheet();pubRender();return}document.body.classList.remove("pub");const pv=view;if(/^chat-[cd]_/.test(h)){CH.cur=h.slice(5);CH.sec=null;CH.mob="conv";h="chat";history.replaceState(null,"","#chat")}view=VIEWS.some(v=>v[0]===h)?h:"home";if(!can(view))view=VIEWS.map(v=>v[0]).find(can)||"checkin";if(view==="forms"&&pv!=="forms"&&typeof FO!=="undefined"){FO.open=null;FO.edit=null}if(view==="people"&&pv!=="people"&&!PE.keep)PE.open=null;PE.keep=false;document.querySelectorAll("[data-v]").forEach(a=>a.toggleAttribute("aria-current",a.dataset.v===view)||true);document.querySelectorAll("[data-v][aria-current]").forEach(a=>a.setAttribute("aria-current","page"));
  const more=!TABS.includes(view)&&!shortNav();$("#moreBtn").toggleAttribute("aria-current",more);if(more)$("#moreBtn").setAttribute("aria-current","page");
  closePanel();render();scrollTo(0,0)}
addEventListener("hashchange",route);

/* ================= render dispatcher ================= */
const V={};
var ACCK="";
function accWatch(){const m=me();if(!m)return;const k=accOf(m).v.join(",");if(k===ACCK)return;ACCK=k;buildNav();if(!can(view))route()}
function render(){try{schSaveOnce()}catch(e){}try{vwSync()}catch(e){}try{kbLoad()}catch(e){}if(KB&&KB.locked&&SID()!==HOME&&CS.staff&&!/^s-/.test(location.hash.slice(1))&&!isPubH(location.hash.slice(1)))return kbLockScreen();setTimeout(()=>{tabHi();accWatch()},0);if(/^s-/.test(location.hash.slice(1)))return;if(isPubH(location.hash.slice(1))&&document.body.classList.contains("pub"))return;kCamStop();if(view!=="chat")window.__lastV=view;const [title,html,act]=V[view]();$("#title").textContent=title;$("#topAct").innerHTML=act||"";$("#page").innerHTML=html;if(view==="checkin")kRender();if(view==="messages"&&M.tab!=="auto"&&M.tab!=="inbox"&&M.tab!=="texts")mInit();if(view==="account")vRender();if(view==="agreements")agPrev();document.body.classList.toggle("chatv",view==="chat");if(CH.on&&CH.me!==chMe())chStop();if(!CH.on&&(!CLOUD||(CS.ready&&CS.staff)))chStart();if(view==="chat")chMount();chFab()}
const P={};/* page click handlers: data-a="name" */
const busyOn=el=>{if(!el||el.classList.contains("busy"))return null;el.classList.add("busy");el.setAttribute("aria-busy","true");return()=>{el.classList.remove("busy");el.removeAttribute("aria-busy")}};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const f=P[b.dataset.a];if(f){e.preventDefault();if(b.classList.contains("busy"))return;const r=f(b.dataset,b,e);if(r&&typeof r.then==="function"){const off=busyOn(b);r.finally(()=>off&&off())}}});
document.addEventListener("submit",e=>{const f=e.target.closest("[data-form]");if(!f)return;e.preventDefault();const h=P[f.dataset.form];if(!h)return;const sb=f.querySelector('button[type=submit],button:not([type]),.pbtn');if(sb&&sb.classList.contains("busy"))return;const r=h(f);if(r&&typeof r.then==="function"){const off=busyOn(sb);r.finally(()=>off&&off())}});
const IN={};/* input/change handlers: data-in="name" */
document.addEventListener("input",e=>{const t=e.target.closest("[data-in]");if(t&&IN[t.dataset.in])IN[t.dataset.in](t,e)});
document.addEventListener("change",e=>{const t=e.target.closest("[data-ch]");if(t&&IN[t.dataset.ch])IN[t.dataset.ch](t,e)});
P.goLeads=()=>{PE.tab="leads";if(view==="people")render();else location.hash="people"};

/* ================= HOME ================= */
/* Getting started (new schools): a short checklist on the dashboard for the owner/manager */
function onbSteps(){const sc=D.cfg.school||{},c=D.cfg;return [
  ["School info","Name, phone and address families will see",!!(sc.phone&&sc.city),"onbSchool"],
  ["Logo","Shows on the app, emails, booking pages and the Family Portal",!!(sc.logo&&sc.logo!=="logo.png"),"onbSchool"],
  ["Programs & belts","Rename or add your programs and belt ranks",!!(c.onb&&c.onb.prog),"onbProg"],
  ["Class schedule","Add your weekly classes",(c.classes||[]).length>0,"#schedule"],
  ["Membership prices","Set what you charge",(c.mems||[]).some(m=>+m.price>0),"#memberships"],
  ["Invite your staff","They get their own sign-in",TEAM().length>1,"#team"]]}
function onbCard(){if(!D.cfg.starter||(D.cfg.onb&&D.cfg.onb.hide)||!isBossRole())return "";const L=onbSteps(),n=L.filter(x=>x[2]).length;if(n===L.length)return "";
  return `<div class="card onb"><div class="ch"><h2>🚀 Get your school ready</h2><span class="mut sm">${n} of ${L.length}</span></div><div class="onbbar"><i style="width:${Math.round(n/L.length*100)}%"></i></div>
  <div class="list">${L.map(([t,d,ok,a])=>`<${a[0]==="#"?`a href="${a}"`:`button data-a="${a}"`} class="li onbi${ok?" ok":""}"><span class="onbck">${ok?"✓":""}</span><div class="t"><b>${t}</b><small>${d}</small></div><span class="mut">›</span></${a[0]==="#"?"a":"button"}>`).join("")}</div>
  <p class="mut sm" style="margin:8px 2px 0"><a href="#" data-a="onbHide">Hide this list</a></p></div>`}
P.onbSchool=()=>{window.__aoTab="setup";location.hash="#aone"};
P.onbProg=()=>{D.cfg.onb=Object.assign({},D.cfg.onb,{prog:1});save();location.hash="#programs"};
P.onbHide=()=>{D.cfg.onb=Object.assign({},D.cfg.onb,{hide:1});save();render()};
/* ===== Kickly plan (what the school pays Kickly). Alpha never pays. ===== */
let KB=null,KBT={iv:"m",code:"",busy:0};
const kbDays=t=>Math.max(0,Math.ceil((t-Date.now())/864e5));
function kbLoad(){if(!CLOUD||!CS.ready||!CS.staff||window.__kbAsk)return;window.__kbAsk=1;
  const q=new URLSearchParams(location.search).get("kb");
  (q?fnCall("kbDone",{session:q}).then(r=>{try{const u=new URL(location.href);u.searchParams.delete("kb");history.replaceState(null,"",u.pathname+u.search+u.hash)}catch(e){}toast("🎉 Your Kickly plan is set up. Thank you!");return r}):fnCall("kbState")).then(r=>{const nav=!KB||KB.admin!==r.admin;KB=r;if(nav)buildNav();if(location.hash==="#kadmin"&&view!=="kadmin"&&r.admin)return route();render()}).catch(e=>console.warn("kb",e))}
const kbMoney=n=>"$"+(+n).toLocaleString();
function kbStatusLine(){if(!KB)return "";const s=KB.sub;
  if(KB.exempt)return "Free for this school.";
  if(s&&s.status==="trialing")return `${kbPlanName(s.plan)} plan · free until ${new Date(KB.trialEnd).toLocaleDateString("en-US",{month:"short",day:"numeric"})}, then billed ${s.iv==="y"?"yearly":"monthly"}.`;
  if(s&&s.status==="active")return `${kbPlanName(s.plan)} plan · ${s.cancel?"ends":"renews"} ${s.end?new Date(s.end).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):""}.`;
  if(s&&s.status==="past_due")return "⚠️ Your last Kickly payment didn’t go through. Update your card to keep using Kickly.";
  const d=kbDays(KB.trialEnd);return d>0?`Free trial · ${d} day${d===1?"":"s"} left. No card needed until you pick a plan.`:"Your free trial has ended. Pick a plan to keep using Kickly."}
const kbPlanName=k=>({starter:"Starter",growth:"Growth",pro:"Pro",founding:"Founding School"})[k]||"Kickly";
function kbPlansHTML(){const own=CS.staff?.role==="owner",iv=KBT.iv;
  return `<div class="kbiv"><button class="${iv==="m"?"on":""}" data-a="kbIv" data-v="m">Monthly</button><button class="${iv==="y"?"on":""}" data-a="kbIv" data-v="y">Yearly <small>2 months free</small></button></div>
  <div class="kbplans">${KB.plans.map(p=>{const tooBig=p.max&&KB.students>p.max,rec=p.k===KB.suggest,price=iv==="y"?Math.round(p.y/12):p.m;
    return `<div class="kbp${rec?" rec":""}${tooBig?" off":""}">${rec?'<span class="tag g">Fits your school</span>':""}<b>${p.name}</b><div class="kbpr">${kbMoney(price)}<small>/mo</small></div><small class="mut">${iv==="y"?kbMoney(p.y)+" billed yearly · ":""}${p.max?"Up to "+p.max+" active students":"Unlimited students"}</small>
    <button class="btn ${rec?"pri":""}" data-a="kbGo" data-p="${p.k}" ${!own||tooBig?"disabled":""}>${tooBig?"Too small":"Choose "+p.name}</button></div>`}).join("")}</div>
  <p class="mut sm" style="margin:8px 2px">Everything is included in every plan: staff app, family portal, translation, booking, automations. Texts: 500/month included. ${KB.sub&&KB.sub.status==="none"||!KB.sub?"Your card isn’t charged until the free trial ends.":""}</p>
  <div class="row kbcode"><input placeholder="Founding School code" value="${esc(KBT.code)}" data-in="kbCode" ${own?"":"disabled"}><button class="btn" data-a="kbGo" data-p="founding" ${own?"":"disabled"}>Apply code</button></div>
  <p class="mut sm" style="margin:6px 2px 0">Have a discount code? You can enter it on the next page.</p>
  ${own?"":'<p class="mut sm">Only the owner can choose the plan.</p>'}`}
function kbCard(){if(!CLOUD||SID()===HOME||!KB||KB.exempt||!KB.plans||!isBossRole())return "";const s=KB.sub,on=s&&["active","trialing","past_due"].includes(s.status);
  return `<div class="card kbcard"><div class="ch"><h2>⭐ Your Kickly plan</h2>${on?`<span class="tag ${s.status==="past_due"?"r":"g"}">${kbPlanName(s.plan)}</span>`:`<span class="tag y">Free trial</span>`}</div>
  <p class="mut" style="margin:-4px 0 10px">${kbStatusLine()}</p>
  ${on?(CS.staff?.role==="owner"?`<button class="btn" data-a="kbPortal">Manage plan, card & invoices</button>`:""):kbPlansHTML()}</div>`}
function kbBanner(){if(!KB||KB.exempt||SID()===HOME||!KB.plans||!isBossRole())return "";const s=KB.sub;
  if(s&&s.status==="past_due")return `<div class="card kbban r"><b>⚠️ Kickly payment failed</b><span>${kbStatusLine()}</span><a class="btn sm" href="#settings">Fix it</a></div>`;
  if(s&&["active","trialing"].includes(s.status))return "";const d=kbDays(KB.trialEnd);if(d>7)return "";
  return `<div class="card kbban"><b>${d>0?`⏳ ${d} day${d===1?"":"s"} left in your free trial`:"Your free trial has ended"}</b><span>Pick a plan to keep everything running.</span><a class="btn sm pri" href="#settings">See plans</a></div>`}
function kbLockScreen(){const own=CS.staff?.role==="owner";
  if(KB.paused)return gateScreen(`<h1>Kickly is paused for this school</h1><p class="mut">Please contact Kickly support. Your school’s data is safe.</p><p class="mut sm" style="margin:0"><a href="#" data-a="logout">Sign out</a></p>`);
  gateScreen(`<h1>Your free trial has ended</h1><p class="mut">${own?"Pick a plan to keep using Kickly. Your students, records and settings are all still here.":"Ask the owner to pick a Kickly plan. Your school’s data is safe."}</p>${own?kbPlansHTML():""}<p class="mut sm" style="margin:0"><a href="#" data-a="logout">Sign out</a></p>`)}
P.kbIv=d=>{KBT.iv=d.v;render()};
IN.kbCode=t=>{KBT.code=t.value.trim()};
P.kbGo=async(d,el)=>{if(d.p==="founding"&&!KBT.code)return toast("Enter your Founding School code first.");el.disabled=true;const t=el.textContent;el.textContent="Opening checkout…";
  try{const r=await fnCall("kbCheckout",{plan:d.p,iv:KBT.iv,code:d.p==="founding"?KBT.code:""});location.href=r.url}catch(e){el.disabled=false;el.textContent=t;toast((e&&e.message)||"Couldn’t open checkout.")}};
P.kbPortal=async(d,el)=>{el.disabled=true;try{const r=await fnCall("kbPortal");location.href=r.url}catch(e){el.disabled=false;toast((e&&e.message)||"Couldn’t open billing.")}};
/* feature switches set per school in Kickly Admin */
const feat=k=>!!(KB&&KB.flags&&KB.flags[k]);
/* ===== Kickly Admin (Kickly’s own team): every school, plans, switches, Founding codes ===== */
let KXA={data:null,busy:0,open:null};
const KXFLAGS=[["beta","Beta features","New features we’re testing"],["sms","Texting","Two-way texts with families"],["ai","Kickly AI","AI assistant for the owner"]];
function kxLoad(){if(KXA.busy)return;KXA.busy=1;fnCall("kxList",{},120000).then(r=>{KXA.data=r;KXA.busy=0;render()}).catch(e=>{KXA.busy=0;KXA.err=(e&&e.message)||"Couldn’t load.";render()})}
const kxDate=t=>t?new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"—";
function kxStatus(x){if(x.home)return '<span class="tag n">Home · free</span>';if(x.off)return '<span class="tag r">Paused</span>';if(x.free)return '<span class="tag g">Free</span>';
  const k=x.kb;if(k&&["active","trialing"].includes(k.status))return `<span class="tag g">${kbPlanName(k.plan)}${k.status==="trialing"?" · trial":""}</span>`;if(k&&k.status==="past_due")return '<span class="tag r">Past due</span>';
  const d=kbDays(x.trialEnd);return d>0?`<span class="tag y">Trial · ${d}d left</span>`:'<span class="tag r">Trial ended</span>'}
V.kadmin=()=>{if(!KXA.data&&!KXA.busy&&!KXA.err)kxLoad();const D0=KXA.data;
  if(!D0)return ["Kickly Admin",`<div class="card"><p class="mut">${KXA.err?esc(KXA.err):"Loading every school…"}</p></div>`];
  const S=D0.schools,paying=S.filter(x=>x.kb&&["active","trialing"].includes(x.kb.status)&&!x.home).length,trial=S.filter(x=>!x.home&&!x.free&&!(x.kb&&["active","trialing","past_due"].includes(x.kb.status))&&kbDays(x.trialEnd)>0).length;
  const mrr=S.filter(x=>x.kb&&x.kb.status==="active"&&!x.home).reduce((a,x)=>a+(({starter:79,growth:129,pro:179,founding:49})[x.kb.plan]||0)/(x.kb.iv==="y"?1.2:1),0);
  return ["Kickly Admin",`<div class="kxsum"><div><span>Schools</span><b>${S.length}</b></div><div><span>On a plan</span><b>${paying}</b></div><div><span>In free trial</span><b>${trial}</b></div><div><span>Monthly revenue</span><b>${kbMoney(Math.round(mrr))}</b></div></div>
  <div class="card"><div class="ch"><h2>Schools</h2><button class="btn sm" data-a="kxRe">↻ Refresh</button></div><div class="list">${S.map(x=>{const op=KXA.open===x.sid;return `<div class="kxs${op?" on":""}">
    <button class="li kxh" data-a="kxOpen" data-s="${esc(x.sid)}"><div class="t"><b>${esc(x.name)}</b><small>${esc(x.ownerEmail||x.email||"")} · ${esc(x.sid)} · joined ${kxDate(x.at)}</small></div><div class="kxr">${kxStatus(x)}<small class="mut">${x.students} students · ${x.staff} staff</small></div></button>
    ${op?`<div class="kxbody">${x.home?'<p class="mut sm">Alpha is Kickly’s home school: always free.</p>':`
      <div class="li"><div class="t"><b>Free for this school</b><small>No plan needed (friends, partners, demo schools).</small></div><label class="sw"><input type="checkbox" data-ch="kxSet" data-s="${esc(x.sid)}" data-k="free" ${x.free?"checked":""}><span></span></label></div>
      <div class="li"><div class="t"><b>Pause this school</b><small>Staff see “Kickly is paused”. Data stays. Automations stop.</small></div><label class="sw"><input type="checkbox" data-ch="kxSet" data-s="${esc(x.sid)}" data-k="off" ${x.off?"checked":""}><span></span></label></div>
      <div class="li"><div class="t"><b>Free trial length</b><small>Ends ${kxDate(x.trialEnd)}</small></div><div class="row" style="gap:6px"><input type="number" min="1" max="365" value="${x.trialDays}" style="width:80px" id="kxT_${esc(x.sid)}"><button class="btn sm" data-a="kxTrial" data-s="${esc(x.sid)}">Save</button></div></div>`}
      <h4 style="margin:12px 0 4px">Feature switches</h4>
      ${[...KXFLAGS,...Object.keys(x.flags).filter(k=>!KXFLAGS.some(f=>f[0]===k)).map(k=>[k,k,"Custom switch"])].map(([k,l,dsc])=>`<div class="li"><div class="t"><b>${esc(l)}</b><small>${esc(dsc)} · <code>${esc(k)}</code></small></div><label class="sw"><input type="checkbox" data-ch="kxFlag" data-s="${esc(x.sid)}" data-k="${esc(k)}" ${x.flags[k]?"checked":""}><span></span></label></div>`).join("")}
      <div class="row" style="gap:6px;margin-top:6px"><input placeholder="new switch name, e.g. new_reports" id="kxF_${esc(x.sid)}" style="flex:1;min-width:0"><button class="btn sm" data-a="kxFlagAdd" data-s="${esc(x.sid)}">Add & turn on</button></div>
      ${x.kb&&x.kb.cus?`<p class="mut sm" style="margin-top:10px">Stripe customer <code>${esc(x.kb.cus)}</code>${x.kb.end?" · next bill "+kxDate(x.kb.end):""}</p>`:""}</div>`:""}</div>`}).join("")}</div></div>
  <div class="card"><div class="ch"><h2>Invite a school</h2><span class="mut sm">Kickly is invite-only. Each link works once.</span></div>
    <div class="list">${(D0.invites||[]).map(v=>{const link="https://app.kickly.pro/?inv="+v.code+"#signup";return `<div class="li"><div class="t"><b>${esc(v.note||"(no note)")}</b><small>${v.used?`Used · ${esc(v.sid||"")} · ${kxDate(v.usedAt)}`:`Not used yet · made ${kxDate(v.at)}`}</small>${v.used?"":`<small><code style="word-break:break-all">${esc(link)}</code></small>`}</div>${v.used?"":`<div class="row" style="gap:6px"><button class="btn sm" data-a="kxInvCopy" data-l="${esc(link)}">Copy link</button><button class="btn sm" data-a="kxInvDel" data-c="${esc(v.code)}">Delete</button></div>`}</div>`}).join("")||'<p class="mut sm">No invites yet.</p>'}</div>
    <div class="row" style="gap:6px;margin-top:8px"><input placeholder="Who is it for? e.g. Tiger TKD · Master Lee" id="kxInvN" style="flex:1;min-width:0"><button class="btn pri sm" data-a="kxInvAdd">Make invite link</button></div></div>
  <div class="card"><div class="ch"><h2>Founding School codes</h2><span class="mut sm">$49/month for life, any size</span></div>
    <div class="list">${Object.entries(D0.codes||{}).map(([c,v])=>`<div class="li"><div class="t"><b><code>${esc(c)}</code></b><small>${v.left} left · used by ${(v.used||[]).map(esc).join(", ")||"—"}</small></div><button class="btn sm" data-a="kxCodeDel" data-c="${esc(c)}">Delete</button></div>`).join("")||'<p class="mut sm">No codes yet.</p>'}</div>
    <div class="row" style="gap:6px;margin-top:8px"><input placeholder="CODE, e.g. FOUNDING-TIGER" id="kxC" style="flex:1;min-width:0;text-transform:uppercase"><input type="number" min="1" value="1" id="kxCn" style="width:70px" title="How many schools can use it"><button class="btn pri sm" data-a="kxCodeAdd">Make code</button></div>
    <p class="mut sm" style="margin:8px 2px 0">Discount codes for regular plans are made in Kickly’s Stripe dashboard (Product catalog → Coupons).</p></div>`]};
const kxSave=async(data,msg)=>{try{await fnCall("kxSet",data);const x=KXA.data.schools.find(y=>y.sid===data.sid);if(x){if("free" in data)x.free=data.free;if("off" in data)x.off=data.off;if("trialDays" in data){x.trialDays=+data.trialDays;x.trialEnd=x.at+x.trialDays*864e5}if(data.flag)x.flags=Object.assign({},x.flags,{[data.flag]:data.on})}render();toast(msg||"Saved.")}catch(e){toast((e&&e.message)||"Couldn’t save.");render()}};
P.kxOpen=d=>{KXA.open=KXA.open===d.s?null:d.s;render()};
P.kxRe=()=>{KXA.data=null;KXA.err=null;kxLoad();render()};
IN.kxSet=t=>{if(t.dataset.k==="off"&&t.checked&&!confirm("Pause this school? Its staff can’t use Kickly until you turn this off."))return t.checked=false;kxSave({sid:t.dataset.s,[t.dataset.k]:t.checked})};
IN.kxFlag=t=>kxSave({sid:t.dataset.s,flag:t.dataset.k,on:t.checked});
P.kxFlagAdd=d=>{const i=$("#kxF_"+d.s),k=(i.value||"").trim().toLowerCase().replace(/[^a-z0-9_]+/g,"_");if(!/^[a-z][a-z0-9_]{1,30}$/.test(k))return toast("Use letters, numbers and _ (start with a letter).");kxSave({sid:d.s,flag:k,on:true},"Switch added and turned on.")};
P.kxTrial=d=>{const v=+$("#kxT_"+d.s).value;if(!(v>=1&&v<=365))return toast("1–365 days.");kxSave({sid:d.s,trialDays:v},"Trial updated.")};
P.kxCodeAdd=async()=>{const c=($("#kxC").value||"").trim().toUpperCase(),n=+$("#kxCn").value||1;if(!/^[A-Z0-9-]{4,30}$/.test(c))return toast("Use 4–30 letters, numbers or dashes.");try{await fnCall("kxCode",{code:c,left:n});KXA.data.codes[c]={left:n,used:(KXA.data.codes[c]||{}).used||[]};render();toast(`Code ${c} is ready.`)}catch(e){toast((e&&e.message)||"Couldn’t make the code.")}};
P.kxInvAdd=async()=>{const n=($("#kxInvN").value||"").trim();try{const r=await fnCall("kxInvite",{note:n});(KXA.data.invites=KXA.data.invites||[]).unshift(r);render();const l="https://app.kickly.pro/?inv="+r.code+"#signup";try{await navigator.clipboard.writeText(l);toast("Invite link made and copied. Send it to the school owner.")}catch(e){toast("Invite link made. Copy it from the list.")}}catch(e){toast((e&&e.message)||"Couldn’t make the invite.")}};
P.kxInvCopy=async d=>{try{await navigator.clipboard.writeText(d.l);toast("Link copied.")}catch(e){prompt("Copy this link:",d.l)}};
P.kxInvDel=async d=>{if(!confirm("Delete this invite link? It will stop working."))return;try{await fnCall("kxInvite",{del:d.c});KXA.data.invites=KXA.data.invites.filter(v=>v.code!==d.c);render()}catch(e){toast((e&&e.message)||"Couldn’t delete.")}};
P.kxCodeDel=async d=>{if(!confirm(`Delete code ${d.c}? Schools already using it keep their price.`))return;try{await fnCall("kxCode",{code:d.c,del:1});delete KXA.data.codes[d.c];render()}catch(e){toast((e&&e.message)||"Couldn’t delete.")}};
V.home=()=>{
  const t=today(),act=ACT(),here=D.A.filter(a=>a.ts.slice(0,10)===t).length;
  const mon=t.slice(0,7),newLeads=D.L.filter(l=>l.created.slice(0,7)===mon).length;
  const due=act.reduce((a,s)=>a+sDue(s),0),got=act.reduce((a,s)=>a+paidFor(s.id,mon),0);
  const cls=classesOn(t);
  const ev=D.E.filter(e=>e.date>=t&&e.date<=addDays(t,21)).sort((a,b)=>a.date.localeCompare(b.date));
  const bd=act.map(s=>[s,bday(s)]).filter(([,b])=>b&&b.inDays<=7).sort((a,b)=>a[1].inDays-b[1].inDays);
  const trials=D.L.filter(l=>l.status==="Trial Booked"&&l.trial&&l.trial>=t&&l.trial<=addDays(t,7)).sort((a,b)=>a.trial.localeCompare(b.trial));
  const hr=new Date().getHours(),hi=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  const qa={checkin:can("checkin")&&'<a class="btn pri" href="#checkin">✅ Open check-in</a>',student:can("people")&&'<button class="btn" data-a="newStudent">+ Student</button>',lead:can("people")&&'<button class="btn" data-a="newLead">+ Lead</button>',messages:can("messages")&&'<a class="btn" href="#messages">✉️ Communication</a>',chat:can("chat")&&'<a class="btn" href="#chat">💬 Team Chat</a>',belts:can("belts")&&'<a class="btn" href="#belts">🥋 Belt testing</a>',calendar:can("calendar")&&'<a class="btn" href="#calendar">📅 Calendar</a>',money:can("money")&&'<a class="btn" href="#money">💳 Billing</a>'};
  const dp=dashP(),qaH=Object.keys(qa).filter(k=>qa[k]&&!dp.qa.includes(k)).map(k=>qa[k]).join("");
  const B={
    growth:grHomeCard(),
    clock:tcBar(),
    quick:qaH?`<div class="qabar">${qaH}</div>`:"",
    kpi:can("reports")||isBoss()?kpBox(1):"",
    alerts:alertCardHTML(),
    classes:`<div class="card"><div class="ch"><h2>Today’s classes</h2><a class="btn sm" href="#calendar">Schedule</a></div>
      <div class="list">${cls.length?cls.map(c=>{const n=D.A.filter(a=>a.cid===c.id&&a.ts.slice(0,10)===t).length;return `<div class="li"><span class="dot" style="background:${cCol(c)}"></span><div class="t"><b>${esc(cName(c))}</b><small>${t12(c.start)} – ${t12(c.end)}</small></div><span class="tag ${n?"b":"n"}">${n} here</span></div>`}).join(""):'<p class="empty hempty">No classes today.</p>'}</div></div>`,
    birthdays:bd.length?`<div class="card"><div class="ch"><h2>🎂 Birthdays this week</h2><span class="mut sm">${bd.length}</span></div><div class="dbd">${[...new Set(bd.map(([,b])=>b.date))].map(d=>{const L=bd.filter(([,b])=>b.date===d);return `<div class="dbr"><span class="tag ${d===t?"g":"n"}">${d===t?"Today":fmtD(d,{weekday:"short",month:"short",day:"numeric"})}</span><div class="dbc">${L.map(([s,b])=>`<button class="dchip" data-a="openStudent" data-id="${s.id}">${esc(s.first)} ${esc(s.last.slice(0,1))}. <i>${b.age}</i></button>`).join("")}</div></div>`}).join("")}</div></div>`:"",
    coming:`<div class="card"><div class="ch"><h2>Coming up</h2></div><div class="list">
        ${ev.map(e=>`<div class="li lib" data-a="openEvent" data-id="${e.id}"><span class="tag r">${fmtD(e.date)}</span><div class="t"><b>${esc(e.title)}</b><small>${t12(e.start)}${e.cap?` · ${e.rsvp.length}/${e.cap} signed up`:""}</small></div></div>`).join("")}
        ${trials.map(l=>`<div class="li lib" data-a="openLead" data-id="${l.id}"><span class="tag b">${fmtD(l.trial)}</span><div class="t"><b>Trial: ${esc(name(l))}</b><small>${esc(l.source)} lead</small></div></div>`).join("")}
        ${ev.length+trials.length?"":'<p class="empty hempty">No events or trials in the next 3 weeks.</p>'}</div></div>`};
  const blocks=dp.order.filter(k=>!dp.hide.includes(k)&&B[k]).map(k=>`<div class="dblk${dp.half[k]?" half":""}" data-blk="${k}">${B[k]}</div>`).join("");
  return ["Dashboard",`
  ${kbBanner()}${onbCard()}
  <div class="dhead"><p class="mut" style="margin:0">${hi}! Here’s ${fmtD(t,{weekday:"long",month:"long",day:"numeric"})}. ${CLOUD?"":`<span class="sm">· Sample data</span>`}</p><button class="btn sm ghost" data-a="dashCust">⚙︎ Customize</button></div>
  <div class="dgrid">${blocks}</div>`]};
/* Dashboard layout: each person picks which blocks show, their order and size (saved on this device, like the menu). */
const DASHB=[["growth","📈 Event Report this month"],["clock","⏱ Time clock"],["quick","⚡ Quick buttons"],["kpi","📊 KPIs"],["alerts","🚨 Alert student list"],["classes","📋 Today’s classes"],["birthdays","🎂 Birthdays this week"],["coming","📅 Coming up"]];
const DASHQ=[["checkin","✅ Open check-in"],["student","+ Student"],["lead","+ Lead"],["messages","✉️ Communication"],["chat","💬 Team Chat"],["belts","🥋 Belt testing"],["calendar","📅 Calendar"],["money","💳 Billing"]];
const DPK=()=>"amaHub.dash."+(meId()||"local");
const dashP=()=>{let p=null;try{p=JSON.parse(localStorage.getItem(DPK())||"null")}catch(e){}p=Object.assign({order:[],hide:[],half:{classes:1,birthdays:1,coming:1},qa:["calendar","money"]},p||{});
  const ids=DASHB.map(b=>b[0]);p.order=p.order.filter(k=>ids.includes(k)).concat(ids.filter(k=>!p.order.includes(k)));return p};
const dashSave=p=>{try{localStorage.setItem(DPK(),JSON.stringify(p))}catch(e){}upPush();render();P.dashCust()};
/* My settings (menu favorites and hidden items, dashboard layout, chat favorites) are kept in your account too,
   so they follow you to every phone, tablet and computer and survive browser clean-ups. Folder: myprefs/{uid}, only you can read it. */
const UPKEYS=()=>[NPK(),DPK(),"kickly.chfav."+(meId()||"local")];
let upT=0,upLast="";
/* a family changed their child's photo in the Family Portal: put it on the student's profile, note it in History, clear the request */
const PPH=new Map();
function pphWatch(){return FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"pphoto"),snap=>{snap.docChanges().forEach(x=>{if(x.type==="removed")PPH.delete(x.doc.id);else PPH.set(x.doc.id,{ref:x.doc.ref,d:x.doc.data()})});pphApply()},()=>{})}
function pphApply(){if(!CS.ready||!PPH.size)return;let ch=false;PPH.forEach(({ref,d})=>{const st=byId(d.kid);if(!st||st.pfam!==d.fam||typeof d.img!=="string"||!d.img.startsWith("data:image/jpeg"))return;
  if(st.photo!==d.img){st.photo=d.img;logH(st,"Profile photo changed by family (Family Portal)");ch=true}FB.fs.deleteDoc(ref).catch(()=>{})});if(ch){save();ptSoon();remoteChanged()}}
function upPush(){if(!CLOUD||!CS.user)return;clearTimeout(upT);upT=setTimeout(()=>{const o={};UPKEYS().forEach(k=>{let v=null;try{v=localStorage.getItem(k)}catch(e){}if(v!=null)o[k]=v});const j=JSON.stringify(o);if(j===upLast)return;upLast=j;
  FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"myprefs",CS.user.uid),{j,by:CS.user.uid,at:Date.now()}).catch(e=>{upLast="";console.warn(e)})},700)}
function upWatch(uid){return FB.fs.onSnapshot(FB.fs.doc(FB.db,TEN+"myprefs",uid),x=>{if(!x.exists()){upPush();return}let o={};try{o=JSON.parse(x.data().j)}catch(e){return}upLast=x.data().j;let ch=false;
  UPKEYS().forEach(k=>{if(!(k in o))return;let v=null;try{v=localStorage.getItem(k)}catch(e){}if(v!==o[k]){try{localStorage.setItem(k,o[k])}catch(e){}ch=true}});
  if(UPKEYS().some(k=>!(k in o))){try{if(UPKEYS().some(k=>localStorage.getItem(k)!=null&&!(k in o)))upPush()}catch(e){}}
  if(ch&&CS.ready){try{buildNav()}catch(e){}if(!$("#ov").classList.contains("on")&&!$("#sheet").classList.contains("on")&&(view==="home"||view==="chat"))render()}},()=>{})}
P.dashCust=()=>{const p=dashP(),L=p.order;
  sheet(`<div class="ncs dcs"><h3 style="font-size:22px;margin:0">Customize your dashboard</h3><p class="mut sm" style="margin:4px 0 0">Just for you on this device. Show or hide each block, move it up or down, and make it full width or half width (two half blocks sit side by side).</p>
  <div class="ncsec"><div class="mgh">Blocks</div>${L.map((k,i)=>{const lb=(DASHB.find(b=>b[0]===k)||[k,k])[1],off=p.hide.includes(k);return `<div class="ncr${off?" off":""}"><b>${lb}</b><button class="btn sm ghost" data-a="dashMv" data-k="${k}" data-n="-1" ${i===0?"disabled":""} aria-label="Move up">↑</button><button class="btn sm ghost" data-a="dashMv" data-k="${k}" data-n="1" ${i===L.length-1?"disabled":""} aria-label="Move down">↓</button><button class="neye" data-a="dashHalf" data-k="${k}" aria-pressed="${!!p.half[k]}">${p.half[k]?"Half":"Full"}</button><button class="neye" data-a="dashHide" data-k="${k}" aria-pressed="${!off}">${off?"Hidden":"Shown"}</button></div>`}).join("")}</div>
  <div class="ncsec"><div class="mgh">Quick buttons</div>${DASHQ.map(([k,l])=>{const off=p.qa.includes(k);return `<div class="ncr${off?" off":""}"><b>${l}</b><button class="neye" data-a="dashQa" data-k="${k}" aria-pressed="${!off}">${off?"Hidden":"Shown"}</button></div>`}).join("")}<p class="mut sm" style="margin:4px 2px 0">Buttons for screens you can’t open never show.</p></div>
  <div class="row" style="justify-content:space-between;margin-top:6px"><button class="btn sm" data-a="dashReset">Reset to default</button><button class="btn pri" data-sx>Done</button></div></div>`)};
P.dashMv=d=>{const p=dashP(),i=p.order.indexOf(d.k),j=i+ +d.n;if(i<0||j<0||j>=p.order.length)return;[p.order[i],p.order[j]]=[p.order[j],p.order[i]];dashSave(p)};
P.dashHide=d=>{const p=dashP(),i=p.hide.indexOf(d.k);if(i>=0)p.hide.splice(i,1);else p.hide.push(d.k);dashSave(p)};
P.dashHalf=d=>{const p=dashP();p.half[d.k]=p.half[d.k]?0:1;dashSave(p)};
P.dashQa=d=>{const p=dashP(),i=p.qa.indexOf(d.k);if(i>=0)p.qa.splice(i,1);else p.qa.push(d.k);dashSave(p)};
P.dashReset=()=>{try{localStorage.removeItem(DPK())}catch(e){}render();P.dashCust();toast("Dashboard reset.")};

/* ================= CHECK-IN (kiosk) ================= */
const K={step:"pad",q:"",done:[],cam:false,conf:null};let kt;
V.checkin=()=>["Check-in",`<div class="kiosk"><div class="khero"><img src="${esc(LOGO())}" alt=""><h1>Welcome<br>to ${esc(SCHL().short)}!</h1><p>Check in with your face, or search for your name or PIN.</p></div><div class="kpad" id="kpad"></div><button class="kexit" data-a="kExit" aria-label="Staff: exit kiosk mode">Staff</button></div>
  <p class="mut sm ktip" style="margin-top:10px">Tip: put a tablet at the front desk on this screen. Each student’s PIN is on their profile. Parents can also type the last 4 digits of their phone to check in the whole family.</p>`,`<button class="btn pri" data-a="kStart">Start kiosk mode</button>`];
const famOf=code=>ACT().filter(s=>s.phone.replace(/\D/g,"").slice(-4)===code);
function kFind(q){q=q.trim();if(!q)return{L:[],fam:[],T:[]};const TL=D.L.filter(trialOpen);
  if(/^\d+$/.test(q)){const byPin=ACT().filter(s=>s.pin===q),fam=q.length===4?famOf(q):[],T=TL.filter(l=>l.pin===q||(q.length===4&&(l.phone||"").replace(/\D/g,"").slice(-4)===q));if(!byPin.length&&!fam.length&&!T.length&&q.length<4)return{L:[],fam:[],T:[],short:true};return{L:[...byPin,...fam.filter(s=>!byPin.includes(s))],fam,T}}
  if(q.length<2)return{L:[],fam:[],T:[],short:true};const w=q.toLowerCase();return{L:ACT().filter(s=>name(s).toLowerCase().includes(w)).sort((a,b)=>name(a).localeCompare(name(b))).slice(0,8),fam:[],T:TL.filter(l=>name(l).toLowerCase().includes(w)).slice(0,4)}}
function kList(){const box=$("#kRes");if(!box)return;const t=today(),r=kFind(K.q),open=r.fam.filter(s=>!checkedOn(s.id,t));
  box.innerHTML=!K.q.trim()?"":r.L.length||r.T.length?`<div class="kpick">${r.T.map(l=>`<button data-a="kLead" data-id="${l.id}"><span class="bdot" style="background:#c77700"></span><span class="kn">${esc(name(l))}<small>Trial${tVisits(l).length?" · "+tVisits(l).length+" visit"+(tVisits(l).length>1?"s":""):""}</small></span>${tVisits(l).some(v=>v.ts.slice(0,10)===t)?'<small class="kin">already in ✓</small>':""}</button>`).join("")}${r.L.map(s=>`<button data-a="kOne" data-id="${s.id}"><span class="bdot" style="background:${bBg(s.belt)}"></span><span class="kn">${esc(name(s))}<small>${esc(bOf(s.belt).name)} · ${esc(s.prog)}</small></span>${checkedOn(s.id,t)?'<small class="kin">already in ✓</small>':""}</button>`).join("")}</div>${open.length>1?`<button class="btn pri" data-a="kFam" style="width:100%;min-height:56px;font-size:18px">Check in all ${open.length}</button>`:""}`
  :r.short?`<p class="klabel" style="font-weight:500">Keep typing…</p>`:`<p class="klabel">No match. Try your first name, last name or PIN.</p>`}
function kRender(){const el=$("#kpad");if(!el)return;const t=today();
  if(K.step==="pad"){
    K.cam=CLOUD?pref("kCam")==="1":!!D.cfg.kCam;kCamStop();
    el.innerHTML=`<div class="ktabs" role="tablist"><button role="tab" data-a="kTab" data-t="face" aria-selected="${K.cam}">Face</button><button role="tab" data-a="kTab" data-t="pin" aria-selected="${!K.cam}">Name / PIN</button></div>
    ${K.cam?kCamHTML():`<input class="kname" id="kName" data-in="kName" value="${esc(K.q)}" autocomplete="off" spellcheck="false" placeholder="Enter name or PIN" aria-label="Name or PIN"><div id="kRes"></div>`}`;
    if(K.cam)kCamStart();else{kList();const i=$("#kName");i.focus();i.setSelectionRange(i.value.length,i.value.length)}
  }else{
    el.innerHTML=`<div class="kwel${K.done.length>1?" multi":""}">${K.done.map(x=>{if(x.lead)return kLeadWel(x);const {s,ok,why,over,used,lim,per,alerts}=x;const amsg=esc(D.cfg.ruleMsg||"Please see the front desk to clear an alert on your account.");const n=sinceCount(s),left=Math.max(0,reqOf(s)-n);const a=D.A.filter(x=>x.sid===s.id&&x.ts.slice(0,10)===t)[0];const c=a&&D.cfg.classes.find(c=>c.id===a.cid);
      return `${s.photo?`<img class="kph" src="${esc(s.photo)}" alt="">`:""}<div class="big">${ok?"Welcome":"Hi"}, ${esc(s.first)}!</div><div class="belt" style="background:${bBg(s.belt)}"></div><div class="msg">${ok?`You’re checked in${c?" for "+esc(cName(c))+" at "+t12(c.start):""}.`:why==="block"?amsg:"You’re already checked in today."}</div>${ok&&alerts&&alerts.length?`<div class="kalert">${amsg}</div>`:ok&&lim&&!over?`<div class="msg">${Math.max(0,lim-used-1)} class${lim-used-1===1?"":"es"} left this ${per}</div>`:""}${D.cfg.showDaysAtRank&&ok?`<div class="msg">${Math.max(0,daysAgo(s.since||s.joined))} days at ${esc(bOf(s.belt).name)} belt</div>`:""}${D.cfg.showClassesAtRank!==false&&canTest(s)?(left?`<div class="msg">${left} more class${left>1?"es":""} until belt testing 💪</div>`:`<span class="ready">Ready for belt testing!</span>`):""}`}).join('<hr style="width:60%;border-color:#333">')}<button class="btn" data-a="kReset" style="margin-top:10px">Done</button></div>`;
    clearTimeout(kt);kt=setTimeout(()=>{if(view==="checkin")kReset()},3000);
  }}
function kReset(){clearTimeout(kt);Object.assign(K,{step:"pad",q:"",done:[],conf:null});kRender()}
P.kReset=kReset;
P.kFam=()=>{kCamStop();const t=today(),fam=kFind(K.q).fam.filter(s=>!checkedOn(s.id,t));if(!fam.length)return;K.done=fam.map(s=>kci(s.id));K.step="wel";kRender()};
IN.kName=t=>{K.q=t.value;kList()};
P.kOne=d=>{kCamStop();K.conf=null;K.done=[kci(d.id)];K.step="wel";kRender()};


/* ---- kiosk lock ---- */
let KX={bad:0,until:0};
function kSetCode(after){sheet(`<h3 style="font-size:22px">Set a staff passcode</h3><p class="mut" style="margin:0">Staff type this to leave kiosk mode. Students and parents won’t know it.</p>
  <form class="form" data-form="kCodeSave" data-after="${after||""}"><label>New passcode (4–6 digits)<input name="a" type="password" inputmode="numeric" autocomplete="off" maxlength="6"></label><label>Type it again<input name="b" type="password" inputmode="numeric" autocomplete="off" maxlength="6"></label><p class="err" id="kcErr"></p>
  <div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Save</button></div></form>`)}
P.kCodeSave=f=>{const a=f.a.value.trim(),b=f.b.value.trim();if(!/^\d{4,6}$/.test(a))return $("#kcErr").textContent="Use 4 to 6 digits.";if(a!==b)return $("#kcErr").textContent="The two passcodes don’t match.";D.cfg.kioskCode=a;save();closeSheet();if(f.dataset.after==="start")kGoKiosk();else{render();toast("Staff passcode saved.")}};
function kGoKiosk(){try{localStorage.setItem(KIO,"1")}catch(e){return toast("This device can’t stay in kiosk mode (storage is blocked).")}try{const r=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(r&&r.catch)r.catch(()=>{})}catch(e){}kReset&&Object.assign(K,{step:"pad",q:"",done:[],conf:null});route()}
P.kStart=()=>{if(!D.cfg.kioskCode)return kSetCode("start");sheet(`<h3 style="font-size:22px">Start kiosk mode?</h3><p class="mut" style="margin:0">This device will show only the check-in screen. Menus, student info and settings are hidden until staff enter the passcode (tap <b>Staff</b> in the corner).</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="kStartGo" data-go>Start</button></div>`)};
P.kStartGo=()=>{closeSheet();kGoKiosk()};
P.kExit=()=>{sheet(`<h3 style="font-size:22px">Staff only</h3><form class="form" data-form="kExitGo"><label>Enter the staff passcode<input name="c" type="password" inputmode="numeric" autocomplete="off" maxlength="6" style="font-size:24px;letter-spacing:.3em;text-align:center"></label><p class="err" id="kxErr"></p><div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Unlock</button></div></form>`)};
P.kExitGo=f=>{const now=Date.now();if(KX.until>now)return $("#kxErr").textContent=`Too many tries. Wait ${Math.ceil((KX.until-now)/1000)} seconds.`;
  if(f.c.value.trim()!==D.cfg.kioskCode){KX.bad++;f.c.value="";if(KX.bad>=5){KX.until=now+60000;KX.bad=0}return $("#kxErr").textContent="Wrong passcode."}
  KX.bad=0;try{localStorage.removeItem(KIO)}catch(e){}try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}closeSheet();route();toast("Kiosk mode is off.")};
P.kCode=()=>kSetCode();

/* ================= TEAM & LOGIN ================= */
const ME="alphaDesk.me";
const ALLV=["home","checkin","timeclock","people","attendance","belts","videos","calendar","booking","events","aone","schedule","manual","chat","messages","fams","forms","agreements","memberships","programs","reports","money","team","settings"];
const ROLES={owner:{l:"Owner",d:"Everything, including team, billing and settings.",v:ALLV},
  manager:{l:"Manager",d:"Everything except Settings. Can invite staff.",v:ALLV.filter(v=>v!=="settings")},
  instructor:{l:"Instructor",d:"Check-in, students, attendance, belts, calendar and events.",v:["home","checkin","timeclock","people","attendance","belts","videos","calendar","booking","events","aone","chat"]},
  desk:{l:"Front desk",d:"Check-in, students & leads, attendance, calendar, events, emails and Lead Capture.",v:["home","checkin","timeclock","people","attendance","videos","calendar","booking","events","aone","chat","messages","fams","forms","agreements"]}};
const TEAM=()=>D.team||(D.team=[]);
const hasAccounts=()=>CLOUD||TEAM().some(m=>m.status==="active"&&m.hash);
const meId=()=>{if(CLOUD)return CS.user?.uid||null;try{return localStorage.getItem(ME)}catch(e){return null}};
const me=()=>TEAM().find(m=>m.id===meId()&&m.status==="active")||null;
const PERMS=[["billing","See billing, invoices & payments"],["inbox","Read and answer the info@ email inbox"],["assign","Assign tasks & appointments to other staff"],["autos","Change automated messages"],["manage","Edit booking types, closed days & manual pages"]];
const pDef=r=>Object.fromEntries(PERMS.map(([k])=>[k,r==="owner"||(r==="manager"&&k!=="inbox")]));
const accOf=m=>m.role==="owner"?{v:ALLV,p:pDef("owner")}:m.acc&&m.acc.jr?{v:[...JUNV],p:junP(),jr:true}:(m.acc&&m.acc.role===m.role?{v:m.acc.v||ROLES[m.role].v,p:Object.assign(pDef(m.role),m.acc.p||{})}:{v:ROLES[m.role].v,p:pDef(m.role)});
/* screens a staff member can open, saved on their staff record so the database can enforce it (see rules: vwOk) */
const vwOf=m=>m.role==="owner"||m.role==="manager"?[...ALLV]:[...accOf(m).v];
const STUC=new Set(["students","attendance","leads","promotions","appointments","submissions"]),STUV=ALLV.filter(v=>!["timeclock","aone","schedule","manual","chat"].includes(v));
const colOkC=c=>{const m=CS.staff;if(!m||isBossRole())return true;const v=vwOf(m);return c==="mail"?v.includes("messages"):!STUC.has(c)||v.some(x=>STUV.includes(x))};
function vwSync(){if(!CLOUD||!FB||!isBossRole()||window.__vwDone)return;const T=TEAM().filter(m=>m.status==="active"&&m.id&&m.id!==CS.user?.uid);if(!T.length)return;window.__vwDone=1;
  T.forEach(m=>{if(m.role==="owner"||(m.role==="manager"&&CS.staff?.role!=="owner"))return;const v=vwOf(m);if(JSON.stringify(m.vw||null)!==JSON.stringify(v))FB.fs.updateDoc(fdoc("staff",m.id),{vw:v}).catch(e=>console.warn("vw",m.id,e))})}
const can=v=>{if(v==="account")return !!me();if(v==="growth")return grOk();if(v==="kadmin")return !!(CLOUD&&KB&&KB.admin);if(v==="schedule"||v==="manual")v="aone";if(!hasAccounts())return true;const m=me();return !!m&&accOf(m).v.includes(v)};
const posBig=["Assistant Manager","General Manager","Master","Head Master"];
/* Junior Instructors always get the simple staff view */
const JUNV=["aone","schedule","manual","chat"],isJunior=()=>false;
const junP=()=>Object.fromEntries(Object.keys(pDef("instructor")).map(k=>[k,false]));
function accPreset(pos){const P=typeof aoPosL==="function"?aoPosL().find(x=>x.name===pos):null,big=posBig.includes(pos)||(P&&P.rank>=4);
  if(big)return {v:ALLV.filter(v=>v!=="settings"),p:pDef("manager")};const r=P&&P.team==="admin"?"desk":"instructor";return {v:[...ROLES[r].v],p:pDef(r)}}
const roleFor=(v,pos)=>v.includes("team")?"manager":(aoPosL().find(x=>x.name===pos)?.team==="admin"?"desk":"instructor");
const posOf=x=>x.role==="owner"?"Owner":(aoStaff(x.id)?.pos||x.pos||"");
const canP=k=>{if(!hasAccounts())return true;const m=me();return !!m&&!!accOf(m).p[k]};
const isBoss=()=>!hasAccounts()||["owner","manager"].includes(me()?.role);
const tok=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,"0")).join("")};
async function hashPw(pw,salt){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+"|"+pw));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("")}
const joinLink=m=>location.origin+location.pathname+SQ()+"#join-"+m.token;
/* only the owner can make someone a manager (also checked by the database) */
const roleOpts=(sel,owner)=>Object.entries(ROLES).filter(([k])=>owner||(k!=="owner"&&(k!=="manager"||sel==="manager"))).map(([k,r])=>`<option value="${k}" ${k===sel?"selected":""}>${r.l}</option>`).join("");
function signIn(id){try{localStorage.setItem(ME,id)}catch(e){}}
const NAVG=[["Daily",["home","checkin","calendar","booking","attendance"]],["Students",["people","belts","videos","events"]],["Team",["aone","schedule","manual","chat"]],["Engage",["messages","fams","forms","agreements"]],["Business",["memberships","programs","reports","money"]],["Admin",["team","settings","kadmin"]]];
const NPK=()=>"amaHub.nav."+(meId()||"local");
const navP=()=>{let p=null;try{p=JSON.parse(localStorage.getItem(NPK())||"null")}catch(e){}return Object.assign({fav:[],hide:[],col:{}},p||{})};
const navSave=p=>{try{localStorage.setItem(NPK(),JSON.stringify(p))}catch(e){}upPush();buildNav();route()};
const vLabel=k=>k==="aone"?SCHL().hub:(VIEWS.find(v=>v[0]===k)||[,k])[1];
/* staff who only have Alpha One + Team Chat get a fuller, personal layout */
const shortNav=()=>{const ok=v=>can(v)&&!["timeclock","schedule","manual"].includes(v);return can("aone")&&ALLV.filter(ok).length<=3&&!navP().fav.length};
function myNextShift(u){const now=new Date(),hm=pad(now.getHours())+":"+pad(now.getMinutes());for(let i=0;i<14;i++){const d=addDays(today(),i),L=scShifts(u,d).filter(x=>i||!x.end||x.end>hm).sort((a,b)=>(a.start||"").localeCompare(b.start||""));if(L.length)return {d,x:L[0]}}return null}
function navSideHTML(){const u=tcMe(),ns=myNextShift(u),t=today(),W=TEAM().filter(m=>m.status==="active").map(m=>({m,L:scShifts(m.id,t)})).filter(z=>z.L.length||tcOpen(z.m.id));
  const when=ns?(ns.d===t?"Today":ns.d===addDays(t,1)?"Tomorrow":fmtD(ns.d,{weekday:"short",month:"short",day:"numeric"}))+" · "+t12(ns.x.start)+(ns.x.end?"–"+t12(ns.x.end):""):"";
  return `<div class="nside"><div class="nsc"><span>📅 My next shift</span>${ns?`<b>${when}</b>${ns.x.job?`<small>${esc(ns.x.job)}</small>`:""}`:'<small>Nothing scheduled in the next 2 weeks</small>'}</div>
  <div class="nsc"><span>👥 Working today</span>${W.length?W.map(z=>`<div class="nsw"><i class="${tcOpen(z.m.id)?"on":""}"></i>${esc(z.m.name||z.m.email)}${z.L[0]?`<small>${t12(z.L[0].start)}</small>`:""}</div>`).join(""):"<small>No one scheduled</small>"}</div></div>`}
P.tabSc_old=d=>{if(d.t==="chat"){if(view!=="chat")location.hash="#chat";return}AO.tab=d.t;if(view!=="aone")location.hash="#aone";else{render();scrollTo(0,0)}};
function tabHi(){if(!shortNav())return;const ns=document.querySelector("#nav .nside");if(ns){const h=navSideHTML();if(ns.outerHTML!==h)ns.outerHTML=h}}
function buildNav(){try{logoPaint()}catch(e){}const m0=me();try{const m=me();ACCK=m?accOf(m).v.join(","):""}catch(e){}const ok=v=>can(v)&&v!=="timeclock"&&v!=="growth",p=navP(),all=VIEWS.map(v=>v[0]).filter(k=>k!=="account"&&ok(k)),fav=p.fav.filter(k=>all.includes(k)),hide=new Set(p.hide);
  const grouped=new Set(NAVG.flatMap(g=>g[1])),groups=NAVG.map(([g,ks])=>[g,ks.filter(k=>all.includes(k))]).concat([["More",all.filter(k=>!grouped.has(k))]]).filter(g=>g[1].length);
  const item=(k,f)=>`<a href="#${k}" data-v="${k}"${f?` draggable="true" data-fav="${k}"`:""}>${ico(k)}<span>${vLabel(k)}</span><button class="nstar${f?" on":""}" data-a="navFav" data-k="${k}" aria-label="${f?"Remove from":"Add to"} favorites" title="${f?"Unpin":"Pin to favorites"}">★</button></a>`;
  $("#nav").innerHTML=((!CLOUD||m0)&&!isKiosk()?`<button class="nqs" data-a="qsOpen" aria-label="Search">🔍<span>Search</span><kbd>${qsMac?"⌘K":"Ctrl K"}</kbd></button>`:"")+(fav.length?`<div class="ngrp nfav"><div class="ngh fav" data-drop="fav">★ Favorites</div>${fav.map(k=>item(k,true)).join("")}</div>`:"")+
    groups.map(([g,ks])=>{const L=ks.filter(k=>!fav.includes(k)&&!hide.has(k));if(!L.length)return "";const c=!!p.col[g];return `<div class="ngrp"><button class="ngh" data-a="navCol" data-g="${g}" aria-expanded="${!c}" data-drop="${fav.length?"":"fav"}">${g}<i>${c?"▸":"▾"}</i></button>${c?"":L.map(k=>item(k,false)).join("")}</div>`}).join("")+
    (shortNav()?navSideHTML():"")+`<button class="ncust" data-a="navCust">⚙︎ Customize menu</button>`;
  const tabs=(fav.length?fav:TABS.filter(ok).length?TABS.filter(ok):ALLV.filter(ok)).slice(0,4);
  $("#tabbar").innerHTML=(shortNav()?["aone","schedule","chat","manual"].filter(can).map(k=>`<a href="#${k}" data-v="${k}">${ico(k)}${k==="manual"?"Manual":vLabel(k)}</a>`).join(""):tabs.map(k=>`<a href="#${k}" data-v="${k}">${ico(k)}${vLabel(k)}</a>`).join(""))+`<button id="moreBtn" aria-haspopup="true">${ico("more")}More</button>`;
  const m=me();$("#moreNav").innerHTML=`<div class="mhd"><span class="mgrab"></span><b>More</b><button class="medit" data-a="navCust">Edit</button><button class="mx" data-a="moreClose" aria-label="Close">✕</button></div><div class="mscroll">`+groups.map(([g,ks])=>{const L=ks.filter(k=>!tabs.includes(k)&&!hide.has(k));return L.length?`<div class="mgh">${g}</div><div class="mgrid">`+L.map(k=>`<a href="#${k}" class="${view===k?"on":""}"><span class="mic">${ico(k)}</span>${({messages:"Messages",memberships:"Plans"})[k]||vLabel(k)}</a>`).join("")+`</div>`:""}).join("")+`</div>`+(m?`<div class="mfoot"><a href="#account" class="mme"><span class="mav">${esc((m.name||"?").trim()[0]||"?")}</span><span><b>${esc(m.name)}</b><small>${esc(posOf(m)||ROLES[m.role].l)}</small></span></a><button class="mlo" data-a="logout">Log out</button></div>`:"");
  $(".navfoot").innerHTML=m?`<a class="who" href="#account" title="My account"><b>${esc(m.name)}</b><small>${esc(posOf(m)||ROLES[m.role].l)} · My account</small></a><button class="lo" data-a="logout">Log out</button>`:(CLOUD?((SCHL().name)):"Prototype · sample data");
  document.querySelectorAll("[data-v]").forEach(a=>{if(a.dataset.v===view)a.setAttribute("aria-current","page")})}
P.navFav=(d,b,e)=>{e.preventDefault();e.stopPropagation();const p=navP(),i=p.fav.indexOf(d.k);if(i>=0)p.fav.splice(i,1);else{p.fav.push(d.k);p.hide=p.hide.filter(x=>x!==d.k)}navSave(p);toast(i>=0?"Removed from favorites.":"Pinned to favorites.");if($("#sheet.on .ncs"))P.navCust()};
P.navCol=d=>{const p=navP();p.col[d.g]=!p.col[d.g];navSave(p)};
P.navHide=d=>{const p=navP(),i=p.hide.indexOf(d.k);if(i>=0)p.hide.splice(i,1);else{p.hide.push(d.k);p.fav=p.fav.filter(x=>x!==d.k)}navSave(p);P.navCust()};
P.navMv=d=>{const p=navP(),i=p.fav.indexOf(d.k),j=i+ +d.n;if(i<0||j<0||j>=p.fav.length)return;[p.fav[i],p.fav[j]]=[p.fav[j],p.fav[i]];navSave(p);P.navCust()};
P.navReset=()=>{try{localStorage.removeItem(NPK())}catch(e){}buildNav();route();closeSheet();toast("Menu reset.")};
/* ===== Quick search: sidebar button, Ctrl/⌘+K or "/" — screens, students and leads (only what this person can open) ===== */
const QS={i:0,r:[]};
const qsMac=/Mac|iPhone|iPad/.test(navigator.platform||"");
const HOMEL=()=>!SID()||SID()===HOME;  /* Alpha (home school): its own legal pages and texting */
const qsOk=()=>!isKiosk()&&view!=="checkin"&&view!=="timeclock"&&(!CLOUD||!!me());
function qsFind(raw){const q=String(raw||"").toLowerCase().trim();if(!q)return [];
  const num=/^[\d\s()+.-]+$/.test(q),dg=q.replace(/\D/g,""),lc=x=>String(x||"").toLowerCase();
  const hit=f=>f.some(x=>lc(x).includes(q))||(num&&dg.length>=3&&f.some(x=>String(x||"").replace(/\D/g,"").includes(dg)));
  const rank=l=>{l=lc(l);return l.startsWith(q)?0:l.split(/\s+/).some(w=>w.startsWith(q))?1:2};
  const V=VIEWS.filter(([k])=>k!=="timeclock"&&can(k)&&(lc(vLabel(k)).includes(q)||lc(k).includes(q))).map(([k])=>({t:"v",k,l:vLabel(k)}));
  let S=[],L=[];
  if(can("people")){
    S=(D.S||[]).filter(s=>hit([name(s),s.parent,s.email,s.phone])).map(s=>({t:"s",id:s.id,l:name(s),sub:[s.status,s.parent].filter(Boolean).join(" · ")}));
    L=(D.L||[]).filter(l=>hit([name(l),l.parent,l.guardian,l.email,l.phone])).map(l=>({t:"l",id:l.id,l:name(l),sub:["Lead",l.status].filter(Boolean).join(" · ")}));
    const by=(a,b)=>rank(a.l)-rank(b.l)||a.l.localeCompare(b.l);S.sort(by);L.sort(by)}
  return V.slice(0,5).concat(S.slice(0,12),L.slice(0,8))}
function qsPaint(){const box=$("#qsRes");if(!box)return;const q=($("#qsIn")||{}).value||"";
  if(!q.trim()){box.innerHTML=`<p class="qsnone">Type a name, parent, phone, email or screen.</p>`;return}
  if(!QS.r.length){box.innerHTML=`<p class="qsnone">No matches for “${esc(q)}”.</p>`;return}
  const tag={v:"Screen",s:"Student",l:"Lead"};let last="";
  box.innerHTML=QS.r.map((r,n)=>{const h=r.t!==last?`<div class="qsh">${{v:"Screens",s:"Students",l:"Leads"}[r.t]}</div>`:"";last=r.t;
    return h+`<button class="qsr${n===QS.i?" on":""}" data-a="qsGo" data-n="${n}" role="option" aria-selected="${n===QS.i}">${r.t==="v"?ico(r.k):`<span class="qsav">${esc((r.l||"?").trim()[0]||"?")}</span>`}<span><b>${esc(r.l)}</b>${r.sub?`<small>${esc(r.sub)}</small>`:""}</span><em>${tag[r.t]}</em></button>`}).join("")}
P.qsOpen=()=>{if(!qsOk())return;QS.i=0;QS.r=[];$("#more").classList.remove("on");
  sheet(`<div class="qs"><div class="qsbar">🔍<input id="qsIn" data-in="qs" placeholder="Search students, leads, screens…" autocomplete="off" spellcheck="false" aria-label="Search" role="combobox" aria-controls="qsRes"><button class="btn sm" data-sx>Close</button></div><div id="qsRes" role="listbox"></div><small class="qshint">${matchMedia("(pointer:coarse)").matches?"Tap a result to open it.":"↑ ↓ to move · Enter to open · Esc to close"}</small></div>`);
  qsPaint();setTimeout(()=>{const i=$("#qsIn");if(i)i.focus()},30)};
IN.qs=x=>{QS.r=qsFind(x.value);QS.i=0;qsPaint()};
P.qsGo=d=>{const r=QS.r[+d.n];if(!r)return;closeSheet();
  if(r.t==="v"){if(view===r.k)route();else location.hash="#"+r.k}
  else if(r.t==="s")studentPanel(r.id);else leadPanel(r.id)};
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==="k"||e.key==="K")){if(!qsOk())return;e.preventDefault();P.qsOpen();return}
  const t=e.target;
  if(t&&t.id==="qsIn"){if(e.isComposing)return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!QS.r.length)return;QS.i=(QS.i+(e.key==="ArrowDown"?1:-1)+QS.r.length)%QS.r.length;qsPaint();const o=$("#qsRes .qsr.on");if(o)o.scrollIntoView({block:"nearest"})}
    else if(e.key==="Enter"){e.preventDefault();P.qsGo({n:QS.i})}
    return}
  if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&t&&!t.closest("input,textarea,select,[contenteditable]")&&!$("#sheet.on")&&!$("#ov.on")&&qsOk()){e.preventDefault();P.qsOpen()}});
P.navCust=()=>{$("#more").classList.remove("on");const p=navP(),all=VIEWS.map(v=>v[0]).filter(k=>k!=="account"&&k!=="timeclock"&&can(k)),fav=p.fav.filter(k=>all.includes(k)),grouped=new Set(NAVG.flatMap(g=>g[1]));
  const groups=NAVG.map(([g,ks])=>[g,ks.filter(k=>all.includes(k))]).concat([["More",all.filter(k=>!grouped.has(k))]]).filter(g=>g[1].length);
  const row=(k,f,i)=>`<div class="ncr${p.hide.includes(k)?" off":""}">${ico(k)}<b>${vLabel(k)}</b>${f?`<button class="btn sm ghost" data-a="navMv" data-k="${k}" data-n="-1" ${i===0?"disabled":""} aria-label="Move up">↑</button><button class="btn sm ghost" data-a="navMv" data-k="${k}" data-n="1" ${i===fav.length-1?"disabled":""} aria-label="Move down">↓</button>`:""}<button class="nst${f?" on":""}" data-a="navFav" data-k="${k}" aria-pressed="${!!f}" aria-label="Favorite">★</button>${f?"":`<button class="neye" data-a="navHide" data-k="${k}" aria-pressed="${!p.hide.includes(k)}" aria-label="${p.hide.includes(k)?"Show":"Hide"}">${p.hide.includes(k)?"Hidden":"Shown"}</button>`}</div>`;
  sheet(`<div class="ncs"><h3 style="font-size:22px;margin:0">Customize your menu</h3><p class="mut sm" style="margin:4px 0 0">Just for you on this device. ★ pins to Favorites at the top — your first 4 also become the phone tab bar. You can also drag favorites in the sidebar.</p>
  <div class="ncsec"><div class="mgh">★ Favorites</div>${fav.length?fav.map((k,i)=>row(k,true,i)).join(""):'<p class="mut sm" style="margin:4px 0">Nothing pinned yet. Tap ★ below.</p>'}</div>
  ${groups.map(([g,ks])=>{const L=ks.filter(k=>!fav.includes(k));return L.length?`<div class="ncsec"><div class="mgh">${g}</div>${L.map(k=>row(k,false)).join("")}</div>`:""}).join("")}
  <div class="row"><button class="btn ghost" data-a="navReset">Reset</button><button class="btn pri sp" data-sx>Done</button></div></div>`)};
/* drag to reorder favorites (or drop any item on Favorites to pin) */
document.addEventListener("dragstart",e=>{const a=e.target.closest&&e.target.closest("#nav a[data-v]");if(!a)return;e.dataTransfer.setData("text/nav",a.dataset.v);e.dataTransfer.effectAllowed="move";a.classList.add("drag")});
document.addEventListener("dragend",e=>{document.querySelectorAll("#nav .drag,#nav .dover").forEach(x=>x.classList.remove("drag","dover"))});
document.addEventListener("dragover",e=>{const t=e.target.closest&&e.target.closest("#nav a[data-fav],#nav [data-drop=fav]");if(!t)return;e.preventDefault();document.querySelectorAll("#nav .dover").forEach(x=>x.classList.remove("dover"));t.classList.add("dover")});
document.addEventListener("drop",e=>{const t=e.target.closest&&e.target.closest("#nav a[data-fav],#nav [data-drop=fav]");if(!t)return;e.preventDefault();const k=e.dataTransfer.getData("text/nav");if(!k)return;const p=navP();p.fav=p.fav.filter(x=>x!==k);const at=t.dataset.fav?p.fav.indexOf(t.dataset.fav):p.fav.length;p.fav.splice(at<0?p.fav.length:at,0,k);p.hide=p.hide.filter(x=>x!==k);navSave(p)});
P.logout=()=>{for(const k in VK)delete VK[k];try{localStorage.removeItem(ME)}catch(e){}$("#more").classList.remove("on");location.hash="home";route()};

/* full-screen screens (login / join) */
const gFoot=()=>`<p class="gfoot">${CLOUD?`Powered by <b>Kickly</b>`:"Kickly · Prototype — accounts are saved on this device only."}</p>`;
/* loading: logo, a spinner and one quiet line — no card */
function gateLoad(msg){document.body.classList.add("pub","gate");closePanel();closeSheet();$("#page").innerHTML=`<div class="gbox gload"><div class="glogo">${logoLD()}</div><div class="gspin" role="progressbar" aria-label="Loading"></div><p class="gmsg">${esc(msg||"Connecting…")}</p>${gFoot()}</div>`}
function gateScreen(html){document.body.classList.add("pub","gate");closePanel();closeSheet();$("#page").innerHTML=`<div class="gbox"><div class="glogo">${logoLD()}</div><div class="gcard">${html}</div>${gFoot()}</div>`;const f=$("#page input:not([readonly])");if(f)f.focus()}
function loginRender(){gateScreen(`<h1>Staff sign in</h1><form class="form" data-form="login"><label>Email<input name="e" type="email" inputmode="email" autocomplete="username"></label><label>Password<input name="p" type="password" autocomplete="current-password"></label><p class="err" id="gErr"></p><button class="btn pri">Sign in</button></form><p class="mut sm" style="margin:0">Forgot your password? Ask the owner or a manager to send you a reset link.</p>`)}
P.login=async f=>{const e=f.e.value.trim().toLowerCase(),m=TEAM().find(x=>x.email.toLowerCase()===e);const err=t=>$("#gErr").textContent=t;
  if(!m||!m.hash)return err("We couldn’t find an account with that email.");if(m.status==="disabled")return err("This account is turned off. Ask the owner.");
  if(!(await checkPw(m,f.p.value)))return err("Wrong password.");await unlockKey(m,f.p.value);signIn(m.id);document.body.classList.remove("gate");location.hash="home";route();toast("Welcome, "+m.name.split(" ")[0]+"!")};
function joinRender(t){const m=TEAM().find(x=>x.token===t&&x.status!=="disabled");
  if(!m)return gateScreen(`<h1>Link expired</h1><p>This invite link isn’t valid anymore. Ask the owner or a manager to send a new one.</p><a class="btn" href="#home">Go to sign in</a>`);
  const reset=m.status==="active";
  gateScreen(`<h1>${reset?"Set a new password":"Join Kickly"}</h1><p class="mut" style="margin:0">${reset?"Choose a new password. For your safety, your locked private info (phone, address…) will be cleared and you can add it again.":`${esc(m.by||((SCHL().name)))} invited you as <b>${ROLES[m.role].l}</b>.`}</p>
  <form class="form" data-form="join" data-t="${esc(t)}"><label>Your name<input name="n" value="${esc(m.name)}" autocomplete="name"></label><label>Email<input value="${esc(m.email)}" readonly></label>
  <label>Password (8+ characters)<input name="p" type="password" autocomplete="new-password"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password"></label><p class="err" id="gErr"></p><button class="btn pri">${reset?"Save password":"Create my account"}</button></form>`)}
P.join=async f=>{const m=TEAM().find(x=>x.token===f.dataset.t);const err=t=>$("#gErr").textContent=t;if(!m)return err("This link isn’t valid anymore.");
  const n=f.n.value.trim(),p=f.p.value;if(!n)return err("Please enter your name.");if(p.length<8)return err("Use at least 8 characters.");if(p!==f.p2.value)return err("The two passwords don’t match.");
  const wasReset=m.status==="active"&&!!m.vault;m.name=n;await setPw(m,p);delete m.vault;await unlockKey(m,p);if(m.status!=="active"){m.status="active";m.joined=today()}m.token=null;save();signIn(m.id);document.body.classList.remove("gate");location.hash="home";route();toast(wasReset?"Password saved. Your private info was cleared for safety — please add it again in My account.":"You’re all set, "+n.split(" ")[0]+"!")};

/* Team page */
V.team=()=>{const T=TEAM(),m=me(),own=!hasAccounts()||m?.role==="owner";
  if(!hasAccounts())return ["Team",`<div class="card" style="max-width:560px"><div class="ch"><h2>Create your owner account</h2></div><p class="mut sm" style="margin:0 0 12px">Do this first. Then you can invite staff by email, and everyone signs in with their own account.</p>
    <form class="form" data-form="ownerGo"><label>Your name<input name="n" placeholder="e.g. Master Woo" autocomplete="name"></label><label>Email<input name="e" type="email" inputmode="email" placeholder="${esc(SCHL().email)}" autocomplete="username"></label><label>Password (8+ characters)<input name="p" type="password" autocomplete="new-password"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password"></label><p class="err" id="fErr"></p><button class="btn pri">Create owner account</button></form></div>`];
  const st={active:["Active","g"],invited:["Invited","b"],disabled:["Off","n"]};
  return ["Team",`<div class="card"><div class="ch"><h2>Staff · ${T.filter(x=>x.status==="active").length} active</h2></div><div class="list">${T.map(x=>`<div class="li tm">
    <span class="av">${esc(((x.name||x.email).replace(/^(Master|Mr\.?|Ms\.?|Mrs\.?|Miss)\s+/i,"")||"?")[0].toUpperCase())}</span><div class="t"><b>${esc(x.name||x.email)}${x.id===m?.id?' <span class="mut" style="font-weight:500">(you)</span>':""}</b><small>${x.id===m?.id||x.status==="invited"?esc(x.email):esc(maskEmail(x.email))}${x.status==="invited"?" · invited "+fmtD(x.invited,{month:"short",day:"numeric"})+(x.sentAt?` · ✉️ emailed ${fmtD(x.sentAt.slice(0,10),{month:"short",day:"numeric"})} ${tT(x.sentAt)}`:" · not emailed yet"):" · 🔒 private info"}</small></div>
    <span class="tag ${st[x.status][1]}">${st[x.status][0]}</span>
    <span class="mut sm tmpos">${esc(posOf(x)||"No position yet")}</span>
    ${x.id===m?.id||(!own&&x.role==="owner")?"":`<button class="btn sm" data-a="tmMenu" data-id="${x.id}">More</button>`}</div>`).join("")}</div></div>
  <div class="card"><div class="ch"><h2>🔒 Privacy</h2></div><p class="mut sm" style="margin:0">Passwords are never stored — only a scrambled code that can’t be turned back into the password, so nobody (owner included) can see them. Each person’s phone, address, birthday and emergency contact are locked with their own password and only they can open them in <b>My account</b>. If someone forgets their password, a reset link lets them set a new one, but their locked private info is cleared.</p></div>
  <div class="card"><div class="ch"><h2>🔑 Access</h2></div><p class="mut sm" style="margin:0">Positions come from <b>${esc(SCHL().hub)}</b>. When you invite someone, pick their position and their access fills in automatically. You can turn things on or off before sending, and change it anytime with <b>More → 🔑 Access & permissions</b>.</p></div>`,
  `<button class="btn pri" data-a="tmInvite">+ Invite staff</button>`]};
P.ownerGo=async f=>{const n=f.n.value.trim(),e=f.e.value.trim(),p=f.p.value,err=t=>$("#fErr").textContent=t;
  if(!n)return err("Please enter your name.");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return err("Please enter a valid email.");if(p.length<8)return err("Use at least 8 characters.");if(p!==f.p2.value)return err("The two passwords don’t match.");
  const x={id:uid("u"),name:n,email:e,role:"owner",status:"active",invited:today(),joined:today()};await setPw(x,p);await unlockKey(x,p);TEAM().push(x);save();signIn(x.id);route();toast("Owner account created. You can invite staff now.")};
P.tmInvite=()=>{const a=accPreset("");TA={inv:true,n:"",e:"",pos:"",v:new Set(a.v),p:{...a.p}};taDraw()};

P.tmInviteGo=f=>{const n=f.n.value.trim(),e=f.e.value.trim(),err=t=>$("#fErr").textContent=t;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return err("Please enter a valid email.");
  if(TEAM().some(x=>x.email.toLowerCase()===e.toLowerCase()))return err("Someone with this email is already on the team.");
  const g=taInv(),x={id:uid("u"),name:n,email:e,role:g.role,acc:g.acc,pos:g.pos,status:"invited",token:tok(),invited:today(),by:me()?.name||((SCHL().name))};TEAM().push(x);save();closePanel();render();inviteSheet(x,false)};
let INVX=null;
function inviteSheet(x,reset){INVX={x,reset};const link=joinLink(x),first=(x.name||"there").split(" ")[0];
  const body=reset?`Hi ${first},\n\nHere is a link to set a new password for Kickly:\n${link}\n\n— ${me()?.name||((SCHL().name))}`:`Hi ${first},\n\nYou’re invited to join Kickly, ${SCHL().name}’ staff app${x.pos?" as "+x.pos:""}.\n\nCreate your account here:\n${link}\n\nSee you at the dojang!\n— ${x.by}`;
  sheet(`<div class="ch"><h2>${reset?"Password reset link":"Invite ready"}</h2><button class="btn sm" data-sx>Close</button></div>
  <p class="mut sm" style="margin:0">To: <b>${esc(x.email)}</b></p><textarea id="invTx" readonly rows="9" style="width:100%;font:14px/1.5 Inter,sans-serif;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)">${esc(body)}</textarea>
  ${mailLive()?`<button class="btn pri" style="width:100%" data-a="invSend" data-id="${x.id}" data-r="${reset?1:""}">✉️ Send email to ${esc(x.email)}</button>`:""}
  <div class="row"><button class="btn" data-a="copy" data-t="invLk">Copy link only</button><button class="btn ${mailLive()?"":"pri "}sp" data-a="copy" data-t="invTx">Copy message</button></div><input id="invLk" value="${esc(link)}" readonly style="position:absolute;left:-9999px" aria-hidden="true" tabindex="-1">
  <p class="mut sm" style="margin:0">${mailLive()?"Nothing is sent until you tap Send. You can also copy the message and text it.":"Email is off in Settings → Email, so nothing is sent automatically. Copy the message and send it by text or email."}</p>`)}
P.invSend=async(d,el)=>{const x=(INVX&&INVX.x)||TEAM().find(y=>y.id===d.id);if(!x||!FB)return toast("Close this and open the invite again.");const reset=!!(INVX?INVX.reset:d.r),link=joinLink(x),first=esc((x.name||"there").split(" ")[0]);el.disabled=true;
  const body=reset?`<p>Hi ${first},</p><p>Here is a link to set a new password for Kickly:</p><p style="text-align:center;margin:22px 0"><a href="${esc(link)}" style="background:#121318;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">Set my password</a></p><p>— ${esc(me()?.name||((SCHL().name)))}</p>`
    :`<p>Hi ${first},</p><p>You’re invited to join <b>Kickly</b>, ${esc(SCHL().name)}’ staff app${x.pos?" as <b>"+esc(x.pos)+"</b>":""}.</p><p style="text-align:center;margin:22px 0"><a href="${esc(link)}" style="background:#121318;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">Create my account</a></p><p style="color:#646a78;font-size:13px">Or copy this link: ${esc(link)}</p><p>See you at the dojang!<br>— ${esc(x.by||me()?.name||((SCHL().name)))}</p>`;
  try{await FB.fs.setDoc(fdoc("outbox","team_"+x.id+"_"+Date.now()),{...OBX(),to:x.email,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:reset?"Reset your Kickly password":("You’re invited to Kickly — "+(SCHL().name)+" staff app"),html:mailHTML({body},{})},by:CS.user?.uid||"",at:nowTs()});const at=nowTs();x.sentAt=at;if(x.token&&!reset){try{await FB.fs.updateDoc(fdoc("invites",x.token),{sentAt:at})}catch(e){}}save();closeSheet();render();toast(`✉️ Invite emailed to ${x.email}.`)}
  catch(e){console.warn(e);el.disabled=false;toast("Couldn’t send the email. Copy the message instead.")}};
IN.tmRole=t=>{const x=TEAM().find(y=>y.id===t.dataset.id),old=x.role;if(old==="owner"&&TEAM().filter(y=>y.role==="owner"&&y.status==="active").length<2&&t.value!=="owner"){t.value=old;return toast("Keep at least one owner.")}x.role=t.value;save();render();toast(`${x.name||x.email} is now ${ROLES[x.role].l}.`,()=>{x.role=old})};
P.tmMenu=d=>{const x=TEAM().find(y=>y.id===d.id);sheet(`<div class="ch"><h2>${esc(x.name||x.email)}</h2><button class="btn sm" data-sx>Close</button></div><div class="list">
  ${x.role!=="owner"&&x.status!=="invited"&&(me()?.role==="owner"||!hasAccounts())?`<button class="btn" data-a="tmAcc" data-id="${x.id}">🔑 Access & permissions</button>`:""}
  ${x.status==="invited"?`<button class="btn" data-a="tmLink" data-id="${x.id}">Show invite link again</button>`:""}
  ${x.status==="active"?`<button class="btn" data-a="tmReset" data-id="${x.id}">Send password reset link</button>`:""}
  ${x.status!=="invited"?`<button class="btn" data-a="tmOff" data-id="${x.id}">${x.status==="disabled"?"Turn account back on":"Turn off account (can’t sign in)"}</button>`:""}
  <button class="btn" data-a="tmDel" data-id="${x.id}" style="color:var(--red)">${x.status==="invited"?"Cancel invite":"Remove from team"}</button></div>`)};
P.tmLink=d=>inviteSheet(TEAM().find(y=>y.id===d.id),false);
let TA=null;
P.tmAcc=d=>{const x=TEAM().find(y=>y.id===d.id);if(!x)return;const a=accOf(x);TA={id:x.id,pos:posOf(x),v:new Set(a.v),p:{...a.p},jr:!!a.jr};closeSheet();taDraw()};
function taInv(){const v=[...TA.v].filter(k=>k!=="settings");if(!v.includes("home")&&v.some(k=>!JUNV.includes(k)))v.unshift("home");if(TA.jr){const role="instructor";return {role,pos:TA.pos,acc:{role,v:[...JUNV],p:junP(),jr:true}}}const role=roleFor(v,TA.pos);return {role,pos:TA.pos,acc:{role,v,p:{...TA.p}}}}
function taDraw(){const x=TA.inv?null:TEAM().find(y=>y.id===TA.id),sw=(on,attr)=>`<label class="sw"><input type="checkbox" ${attr} ${on?"checked":""}><span></span></label>`;
  const grp=NAVG.map(([g,ks])=>{const L=ks.filter(k=>ALLV.includes(k)&&!["settings","schedule","manual"].includes(k));return L.length?`<div class="tagh">${g}</div><div class="tagrid">${L.map(k=>`<div class="taitem"><span>${k==="team"?"Team (invite & manage staff)":k==="aone"?(""+SCHL().hub+" <small class=\"mut\">+ Schedule, Manual</small>"):esc(vLabel(k))}</span>${sw(TA.jr?JUNV.includes(k):TA.v.has(k),`data-ch="taV" data-k="${k}" ${TA.jr?"disabled":""}`)}</div>`).join("")}</div>`:""}).join("");
  const T=aoTeams(),PL=aoPosL(),posSel=`<select data-ch="taPos">${`<option value="">— Choose a position —</option>`}${(T.length?T:[{id:"",name:"Positions"}]).map(t=>`<optgroup label="${esc(t.name)}">${PL.filter(p=>!t.id||p.team===t.id).map(p=>`<option ${p.name===TA.pos?"selected":""}>${esc(p.name)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  const top=TA.inv?`<div class="card"><div class="form" style="gap:10px"><label>Name<input id="taN" value="${esc(TA.n)}" placeholder="e.g. Yul Kim" autocomplete="off"></label><label>Email <span class="req">*</span><input id="taE" type="email" inputmode="email" value="${esc(TA.e)}" autocomplete="off"></label><label>Position (from ${esc(SCHL().hub)})${posSel}</label><p class="mut sm" style="margin:0">Picking a position fills in their access below. Adjust anything before you send.</p></div></div>`
    :`<div class="card"><label class="form" style="gap:6px">Position (from ${esc(SCHL().hub)})${posSel}</label><p class="mut sm" style="margin:6px 0 0">Changing the position here also updates their ${esc(SCHL().hub)} position.</p></div>`;
  panel(`<div class="ch"><h2>${TA.inv?"Invite staff":"🔑 "+esc(x.name||x.email)}</h2><button class="btn sm" data-close>Close</button></div>${top}
  <div class="card ta"><div class="ch"><h2>Feature access</h2></div><div class="tajr${TA.jr?" on":""}"><div><b>🥋 Junior Instructor</b><small>Simple view: ${esc(SCHL().hub)}, Schedule, Manual & Kits and Team Chat only. Turn off to choose each feature.</small></div>${sw(TA.jr,'data-ch="taJr"')}</div>${grp}<p class="mut sm" style="margin:8px 0 0">Settings is always owner-only.</p></div>
  <div class="card ta"><div class="ch"><h2>Permissions</h2></div>${PERMS.map(([k,l])=>`<div class="taitem"><span>${l}</span>${sw(TA.p[k],`data-ch="taP" data-k="${k}"`)}</div>`).join("")}</div>
  <p class="err" id="fErr"></p><div class="row" style="gap:8px;margin-top:4px">${TA.inv?`<button class="btn pri" data-a="taInvite" style="flex:1">Create invite</button>`:`<button class="btn" data-a="taReset">Reset to position default</button><button class="btn pri" data-a="taSave" style="flex:1">Save</button>`}</div>`)}
IN.taJr=t=>{TA.jr=t.checked;if(TA.inv){TA.n=$("#taN").value;TA.e=$("#taE").value}const y=$("#pan")?.scrollTop;taDraw();if($("#pan"))$("#pan").scrollTop=y};
IN.taV=t=>{t.checked?TA.v.add(t.dataset.k):TA.v.delete(t.dataset.k)};
IN.taP=t=>{TA.p[t.dataset.k]=t.checked};
IN.taPos=t=>{if(TA.inv){TA.n=$("#taN").value;TA.e=$("#taE").value}TA.pos=t.value;const a=accPreset(t.value);TA.v=new Set(a.v);TA.p={...a.p};const y=$("#pan")?.scrollTop;taDraw();if($("#pan"))$("#pan").scrollTop=y;toast(t.value?`Access set for ${t.value}.`:"Access reset.")};
P.taInvite=()=>{const f={n:{value:$("#taN").value},e:{value:$("#taE").value}};P.tmInviteGo(f)};
P.taReset=()=>{const a=accPreset(TA.pos);TA.v=new Set(a.v);TA.p={...a.p};taDraw();toast("Reset to the position’s default. Tap Save to keep it.")};
P.taSave=async()=>{const x=TEAM().find(y=>y.id===TA.id),g=taInv();if(g.pos!==posOf(x)&&g.pos)aoSetSt(x.id,"pos",g.pos);await taWrite(x,g);closePanel();render();toast(`Access saved for ${x.name||x.email}.`)};
async function taWrite(x,g){if(CLOUD){try{await FB.fs.updateDoc(fdoc("staff",x.id),{role:g.role,acc:g.acc,vw:vwOf(Object.assign({},x,{role:g.role,acc:g.acc}))})}catch(e){toast("Couldn’t save. Please publish the latest Firestore rules.");throw e}}x.role=g.role;x.acc=g.acc;if(!CLOUD)save()}
P.tmReset=d=>{const x=TEAM().find(y=>y.id===d.id);x.token=tok();save();inviteSheet(x,true)};
P.tmOff=d=>{const x=TEAM().find(y=>y.id===d.id);if(x.role==="owner"&&x.status==="active"&&TEAM().filter(y=>y.role==="owner"&&y.status==="active").length<2)return toast("Keep at least one owner.");x.status=x.status==="disabled"?"active":"disabled";save();closeSheet();render();toast(x.status==="disabled"?"Account turned off.":"Account turned back on.")};
P.tmDel=d=>{const T=TEAM(),i=T.findIndex(y=>y.id===d.id),x=T[i];if(x.role==="owner"&&T.filter(y=>y.role==="owner"&&y.status==="active").length<2&&x.status==="active")return toast("Keep at least one owner.");T.splice(i,1);save();closeSheet();render();toast(x.status==="invited"?"Invite canceled.":"Removed from team.",()=>T.splice(i,0,x))};

/* ---- privacy: strong password hashing + private info only the staff member can open ---- */
const KDF_IT=210000;
const b64e=u=>btoa(String.fromCharCode(...new Uint8Array(u)));const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pbk(pw,salt,usage){const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits","deriveKey"]);
  const p={name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:KDF_IT,hash:"SHA-256"};
  return usage==="key"?crypto.subtle.deriveKey(p,base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]):crypto.subtle.deriveBits(p,base,256).then(b=>b64e(b))}
async function setPw(m,pw){m.salt=tok();m.hash=await pbk(pw,m.salt+"|auth");m.kdf="pbkdf2";m.vsalt=tok()}
async function checkPw(m,pw){if(m.kdf==="pbkdf2")return (await pbk(pw,m.salt+"|auth"))===m.hash;const ok=(await hashPw(pw,m.salt))===m.hash;if(ok){await setPw(m,pw);delete m.vault;save()}return ok}
const VK={};/* unlocked vault keys live only in memory, never saved */
async function unlockKey(m,pw){if(!m.vsalt){m.vsalt=tok();save()}VK[m.id]=await pbk(pw,m.vsalt+"|vault","key")}
async function vaultRead(m){if(!m.vault)return {};const k=VK[m.id];if(!k)throw new Error("locked");const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(m.vault.iv)},k,b64d(m.vault.ct));return JSON.parse(new TextDecoder().decode(pt))}
async function vaultWrite(m,obj){const k=VK[m.id];if(!k)throw new Error("locked");const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(JSON.stringify(obj)));m.vault={iv:b64e(iv),ct:b64e(ct)};save()}
const maskEmail=e=>{const [u,d]=String(e).split("@");return d?u.slice(0,1)+"•••@"+d:"•••"};
const PF=[["phone","Phone","tel"],["addr","Home address","text"],["dob","Birthday","date"],["ecName","Emergency contact name","text"],["ecPhone","Emergency contact phone","tel"],["note","Anything else (sizes, allergies…)","text"]];
V.account=()=>{const m=me();if(!m)return ["My account",'<p class="empty">Sign in first.</p>'];
  return ["My account",`<div class="grid2"><div class="col">
  <div class="card"><div class="ch"><h2>${esc(m.name)}</h2><span class="tag n">${esc(posOf(m)||ROLES[m.role].l)}</span></div><dl class="dl"><dt>Email</dt><dd>${esc(m.email)}</dd><dt>Joined</dt><dd>${m.joined?fmtD(m.joined,{month:"short",day:"numeric",year:"numeric"}):"—"}</dd></dl></div>
  <div class="card"><div class="ch"><h2>Change password</h2></div><form class="form" data-form="pwChange"><label>Current password<input name="o" type="password" autocomplete="current-password"></label><label>New password (8+ characters)<input name="n" type="password" autocomplete="new-password"></label><label>Type it again<input name="n2" type="password" autocomplete="new-password"></label><p class="err" id="pwErr"></p><button class="btn pri">Save new password</button></form></div>
  </div><div class="col"><div class="card"><div class="ch"><h2>🔒 Private info</h2></div><p class="mut sm" style="margin:0 0 12px">Only you can see this. It’s locked with your password, so the owner, managers and other staff can’t open it — not even in the app’s saved data.</p><div id="vBox"><p class="mut">Opening…</p></div></div></div></div>`]};
async function vRender(){const box=$("#vBox"),m=me();if(!box||!m)return;
  if(!VK[m.id])return box.innerHTML=`<form class="form" data-form="vUnlock"><label>Enter your password to open<input name="p" type="password" autocomplete="current-password"></label><p class="err" id="vErr"></p><button class="btn blu">Open</button></form>`;
  let v;try{v=await vaultRead(m)}catch(e){return box.innerHTML=`<p class="err" style="margin:0 0 10px">This info was locked with an older password, so it can’t be opened.</p><button class="btn" data-a="vClear">Clear it and start fresh</button>`}
  box.innerHTML=`<form class="form" data-form="vSave">${PF.map(([k,l,t])=>`<label>${l}<input name="${k}" type="${t}" value="${esc(v[k]||"")}" autocomplete="off"></label>`).join("")}<div class="row"><button type="button" class="btn" data-a="vLock">Lock</button><button class="btn pri sp">Save</button></div></form>`}
P.vUnlock=async f=>{const m=me();if(!(await checkPw(m,f.p.value)))return $("#vErr").textContent="Wrong password.";await unlockKey(m,f.p.value);vRender()};
P.vSave=async f=>{const m=me(),o={};PF.forEach(([k])=>o[k]=f[k].value.trim());try{await vaultWrite(m,o);toast("Private info saved and locked to your password.")}catch(e){vRender()}};
P.vClear=async()=>{const m=me();m.vault=null;if(CLOUD){try{await FB.fs.updateDoc(fdoc("staff",m.id),{vault:null})}catch(e){}}else save();vRender()};
P.vLock=()=>{delete VK[me().id];vRender()};
P.pwChange=async f=>{const m=me(),err=t=>$("#pwErr").textContent=t;if(!(await checkPw(m,f.o.value)))return err("Current password is wrong.");const n=f.n.value;if(n.length<8)return err("Use at least 8 characters.");if(n!==f.n2.value)return err("The two new passwords don’t match.");
  let v=null;try{if(!VK[m.id])await unlockKey(m,f.o.value);v=await vaultRead(m)}catch(e){}
  await setPw(m,n);await unlockKey(m,n);if(v&&Object.keys(v).length)await vaultWrite(m,v);else save();f.reset();toast("Password changed.")};

/* ================= STUDENT PROFILE PAGE ================= */
const PTABS=[["overview","Overview"],["attendance","Attendance"],["belts","Belts"],["billing","Membership & billing"],["agreements","Agreements"],["notes","Notes"],["tasks","Appointments"],["contacts","Family & contacts"],["emails","Communication"],["history","History"]];
const who=()=>me()?.name||"Staff";
function logH(s,ev){(s.log||(s.log=[])).push({at:nowTs(),by:who(),ev})}
const dLong=d=>d?fmtD(d,{month:"short",day:"numeric",year:"numeric"}):"—";
const kv=(rows)=>`<dl class="dl">${rows.filter(r=>r).map(([k,v])=>`<dt>${k}</dt><dd>${v||'<span class="mut" style="font-weight:500">—</span>'}</dd>`).join("")}</dl>`;
/* family: set by hand (s.fam) wins; otherwise students with the same parent phone are grouped */
const sibsOf=s=>D.S.filter(x=>x.id!==s.id&&(x.fam&&s.fam?x.fam===s.fam:!!(x.phone&&x.phone===s.phone)));
P.famLink=d=>{const s=byId(d.id);if(!s)return;const sib=new Set([s.id,...sibsOf(s).map(x=>x.id)]);FM.for=s.id;FM.q="";
  sheet(`<h3 style="font-size:22px">Add to ${esc(s.first)}’s family</h3><p class="mut sm" style="margin:2px 0 8px">Pick a brother or sister. Their families are joined, so they show together on every profile.</p><input class="inp" placeholder="Search students" data-in="famQ" autofocus><div class="list" id="famL" style="margin-top:8px">${famList()}</div>`)};
const FM={for:null,q:""};
function famList(){const s=byId(FM.for);if(!s)return "";const sib=new Set([s.id,...sibsOf(s).map(x=>x.id)]),q=FM.q.trim().toLowerCase();
  const L=D.S.filter(x=>!sib.has(x.id)&&stat(x)!=="inactive"&&(!q||name(x).toLowerCase().includes(q)||(x.parent||"").toLowerCase().includes(q))).sort((a,b)=>name(a).localeCompare(name(b))).slice(0,30);
  return L.length?L.map(x=>`<div class="li rowb" data-a="famPick" data-id="${x.id}" tabindex="0">${sw(x.belt)}<div class="t"><b>${esc(name(x))}</b><small>${esc([x.parent,x.prog].filter(Boolean).join(" · "))}</small></div><span class="tag b">Add</span></div>`).join(""):'<p class="mut sm" style="padding:8px">No match.</p>'}
IN.famQ=t=>{FM.q=t.value;const el=$("#famL");if(el)el.innerHTML=famList()};
P.famPick=d=>{const s=byId(FM.for),x=byId(d.id);if(!s||!x)return;const G=[s,...sibsOf(s),x,...sibsOf(x)],fid=s.fam||x.fam||uid("fa");
  const before=G.map(y=>[y,y.fam]);G.forEach(y=>{y.fam=fid});logH(s,`Family: added ${name(x)}`);logH(x,`Family: added ${name(s)}`);save();closeSheet();render();
  toast(`${x.first} is now in ${s.first}’s family.`,()=>{before.forEach(([y,f])=>{if(f)y.fam=f;else delete y.fam});save();render()})};
P.famOut=d=>{const s=byId(d.id),x=byId(d.x);if(!s||!x)return;if(!confirm(`Take ${name(x)} out of ${s.first}’s family?`))return;
  const G=[s,...sibsOf(s)],fid=s.fam||uid("fa");G.forEach(y=>{if(y.id!==x.id)y.fam=fid});const old=x.fam;x.fam=uid("fa");logH(s,`Family: removed ${name(x)}`);logH(x,`Family: removed from ${name(s)}’s family`);save();render();
  toast(`${x.first} is now on their own.`,()=>{x.fam=old||fid;save();render()})};
const pinned=s=>(s.cmt||[]).filter(c=>c.pin);
const openTasks=s=>(s.tasks||[]).filter(t=>!t.done).sort((a,b)=>(a.date||"9").localeCompare(b.date||"9"));
function studentPanel(id){if(!byId(id))return;closePanel();if(PE.open!==id)PE.ptab="overview";PE.open=id;const st={stu:id};
  if(view!=="people"){PE.keep=true;location.hash="people";setTimeout(()=>{if(PE.open===id)history.pushState(st,"","#people")},0)}
  else{if(history.state&&history.state.stu)history.replaceState(st,"","#people");else history.pushState(st,"","#people");render();scrollTo(0,0)}}
addEventListener("popstate",e=>{if(view==="people"&&PE.open&&!(e.state&&e.state.stu)&&location.hash==="#people"){PE.open=null;closePanel();closeSheet();render();scrollTo(0,0)}});
P.openStu=d=>{closeSheet();studentPanel(d.id)};P.pBack=()=>{if(history.state&&history.state.stu)return history.back();PE.open=null;render()};P.pTab=d=>{PE.ptab=d.t;render()};
/* ---- freeze / inactivate ---- */
const DROP_R=["Moved away","Schedule conflict","Cost","Lost interest","Injury / health","Switched activity","Other"];
const stTag=s=>stat(s)==="active"?'<span class="tag g">Active</span>':stat(s)==="frozen"?`<span class="tag b">❄ Frozen${s.freeze&&s.freeze.to?" until "+fmtD(s.freeze.to):""}</span>`:`<span class="tag n">Inactive${s.dropReason?" · "+esc(s.dropReason):""}</span>`;
function autoThaw(){let ch=false;const t=today();D.S.forEach(s=>{const o=s.offPlan;if(o&&!o.done&&o.date<=t){if(stat(s)!=="inactive"){s.status="inactive";s.offAt=o.date;s.dropReason=guessDrop(o.why);s.dropNote=(o.why?o.why+" ":"")+"(inactivation form)";logH(s,"Inactivated automatically — inactivation form")}o.done=t;ch=true}const z=s.freeze;if(z&&!z.started&&!z.ended&&stat(s)==="active"&&z.from<=t&&(!z.to||z.to>t)){s.status="frozen";z.started=1;logH(s,"Freeze started");ch=true}if(stat(s)==="frozen"&&s.freeze&&s.freeze.to&&s.freeze.to<=t){s.status="active";logH(s,"Freeze ended — back to Active");s.freeze.ended=t;ch=true}});return ch}
P.stFreeze=d=>{const s=byId(d.id),e=memEnd(s);sheet(`<h3 style="font-size:22px">Freeze ${esc(s.first)}’s membership</h3><p class="mut" style="margin:0">Use for vacations, injuries or a short break. Frozen students can’t check in and aren’t counted as dropped.</p>
  <form class="form" data-form="stFreezeGo" data-id="${s.id}"><div class="two"><label>Freeze from<input type="date" name="from" value="${today()}"></label><label>Back on <span class="mut sm">(optional)</span><input type="date" name="to" value="${addDays(today(),30)}"></label></div>
  <label>Reason<select name="why">${["Vacation","Injury / health","School / schedule","Financial","Other"].map(x=>`<option>${x}</option>`).join("")}</select></label><label>Note <span class="mut sm">(optional)</span><input name="note" maxlength="200"></label>
  ${e?`<label class="chk"><input type="checkbox" name="ext" checked> Add the frozen days to the membership end date (now ${fmtD(e,{month:"short",day:"numeric",year:"numeric"})})</label>`:""}
  <p class="err" id="fzErr"></p><div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Freeze</button></div></form>`)};
P.stFreezeGo=f=>{const s=byId(f.dataset.id),from=f.from.value||today(),to=f.to.value;if(to&&to<=from)return $("#fzErr").textContent="“Back on” must be after the freeze date.";
  const old=JSON.parse(JSON.stringify({status:s.status,freeze:s.freeze,mEnd:s.mEnd,freezes:s.freezes}));const days=to?Math.round((parseD(to)-parseD(from))/864e5):0;
  s.freeze={from,to,why:f.why.value,note:f.note.value.trim(),ext:0};if(f.ext&&f.ext.checked&&days&&memEnd(s)){s.mEnd=addDays(memEnd(s),days);s.freeze.ext=days}
  (s.freezes||(s.freezes=[])).push(s.freeze);if(from<=today()){s.status="frozen";s.freeze.started=1}logH(s,`Frozen${from>today()?" from "+fmtD(from):""}${to?" until "+fmtD(to):""} · ${s.freeze.why}${s.freeze.ext?` · membership extended ${days} days`:""}`);
  save();closeSheet();render();toast(`${s.first} is frozen${to?" until "+fmtD(to):""}.`,()=>{Object.assign(s,old);save();render()})};
P.stThaw=d=>{const s=byId(d.id),old={status:s.status};s.status="active";if(s.freeze)s.freeze.ended=today();logH(s,"Unfrozen — back to Active");save();render();toast(`${s.first} is active again.`,()=>{Object.assign(s,old);save();render()})};
P.stInact=d=>{const s=byId(d.id);sheet(`<h3 style="font-size:22px">Inactivate ${esc(name(s))}?</h3><p class="mut" style="margin:0">They’ll leave the active list and kiosk, and count as dropped in Reports. Their history stays — you can reactivate anytime.</p>
  <form class="form" data-form="stInactGo" data-id="${s.id}"><label>Last day<input type="date" name="d" value="${today()}"></label><label>Why are they leaving?<select name="why">${DROP_R.map(x=>`<option>${x}</option>`).join("")}</select></label><label>Note <span class="mut sm">(optional)</span><input name="note" maxlength="200"></label>
  <div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Inactivate</button></div></form>`)};
P.stInactGo=f=>{const s=byId(f.dataset.id),old=JSON.parse(JSON.stringify({status:s.status,offAt:s.offAt,dropReason:s.dropReason,dropNote:s.dropNote}));
  s.status="inactive";s.offPlan=null;s.offAt=f.d.value||today();s.dropReason=f.why.value;s.dropNote=f.note.value.trim();logH(s,`Inactivated · ${s.dropReason}${s.dropNote?" — "+s.dropNote:""}`);save();closeSheet();render();toast(`${name(s)} is now inactive.`,()=>{Object.assign(s,old);save();render()})};
P.stReact=d=>{const s=byId(d.id),old={status:s.status,offAt:s.offAt};s.status="active";s.offPlan=null;s.offAt="";logH(s,"Reactivated");save();render();toast(`Welcome back, ${s.first}!`,()=>{Object.assign(s,old);save();render()})};
function profileView(s){const t=PE.ptab||"overview",m=memOf(s),a=attOf(s.id).slice().sort((x,y)=>y.ts.localeCompare(x.ts)),mon=today().slice(0,7),lv=lastVisit(s),b=bday(s);
  const dueNow=sDue(s),paidNow=paidFor(s.id,mon);
  const head=`<div class="card phead"><label class="pav" style="--bc:${bBg(s.belt)}" title="${s.photo?"Change photo":"Add a profile photo"}">${s.photo?`<img src="${esc(s.photo)}" alt="${esc(name(s))}">`:`<span>${esc(s.first[0]||"?")}${esc(s.last[0]||"")}</span>`}<em class="pcam" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></em><input type="file" accept="image/*" data-ch="pPhoto" data-id="${s.id}" hidden aria-label="Profile photo"></label>
    <div class="pinfo"><h2>${esc(name(s))}</h2><div class="row" style="gap:6px">${stTag(s)}${isMIA(s)?'<span class="tag r">Absent alert</span>':""}${rfOn(s)?'<span class="tag r">🚩 Red flag</span>':""}${isReady(s)?'<span class="tag b">Ready to test</span>':""}${s.notes?`<span class="tag r">⚠ ${esc(s.notes)}</span>`:""}</div>
    <p class="mut sm" style="margin:6px 0 0">PIN <b style="color:var(--ink);letter-spacing:.06em">${esc(s.pin||"—")}</b> · ${esc(s.prog)} · ${bName(s.belt)} belt${m?` · ${esc(m.name)}`:""}${s.instr?` · Instructor ${esc(s.instr)}`:""}</p></div>
    <div class="pact"><button class="btn blu" data-a="pCheckIn" data-id="${s.id}" ${checkedOn(s.id,today())||stat(s)!=="active"?"disabled":""}>${checkedOn(s.id,today())?"Checked in ✓":"Check in"}</button><button class="btn" data-a="editStudent" data-id="${s.id}">Edit</button>${stat(s)==="active"?`<button class="btn" data-a="sfOpen" data-id="${s.id}">📨 Send form</button><button class="btn" data-a="ptOpen" data-id="${s.id}">📲 Portal</button><details class="pmore"><summary class="btn" aria-label="More actions">⋯</summary><div class="pmenu"><button data-a="stFreeze" data-id="${s.id}">❄ Freeze membership</button><button data-a="stInact" data-id="${s.id}" class="dng">Inactivate student</button></div></details>`:stat(s)==="frozen"?`<button class="btn pri" data-a="stThaw" data-id="${s.id}">Unfreeze</button><button class="btn" data-a="sfOpen" data-id="${s.id}">📨 Send form</button><details class="pmore"><summary class="btn" aria-label="More actions">⋯</summary><div class="pmenu"><button data-a="stInact" data-id="${s.id}" class="dng">Inactivate student</button></div></details>`:`<button class="btn pri" data-a="stReact" data-id="${s.id}">Reactivate</button>`}</div>
    <div class="pcont">${s.phone?`<a class="btn sm" href="tel:${esc(s.phone.replace(/\D/g,""))}">Call ${esc(s.phone)}</a>${CLOUD&&canP("inbox")?`<button class="btn sm" data-a="smsStu" data-id="${s.id}">💬 Text</button>`:`<a class="btn sm" href="sms:${esc(s.phone.replace(/\D/g,""))}">Text</a>`}`:""}<button class="btn sm" data-a="msgOne" data-id="${s.id}">Email</button>${rfOn(s)?`<button class="btn sm" data-a="rfView" data-id="${s.id}">🚩 Red flag</button>`:`<button class="btn sm ghost" data-a="rfOpen" data-id="${s.id}">🚩 Flag</button>`}${s.photo?`<button class="btn sm ghost" data-a="pPhotoAdj" data-id="${s.id}">Adjust photo</button><button class="btn sm ghost" data-a="pPhotoRm" data-id="${s.id}">Remove photo</button>`:""}</div></div>
  <div class="pkpis"><div><b>${a.filter(x=>x.ts.startsWith(mon)).length}</b><span>Classes this month</span></div><div><b>${canTest(s)?`${sinceCount(s)}/${reqOf(s)}`:"Top"}</b><span>Toward next belt</span></div><div><b>${lv?(daysAgo(lv)===0?"Today":daysAgo(lv)+"d"):"—"}</b><span>Last class</span></div><div><b class="${m&&paidNow<dueNow?"r":""}">${m?(paidNow>=dueNow?"Paid":money(dueNow-paidNow)):"—"}</b><span>${m?"Due this month":"No membership"}</span></div></div>
  <div class="ptabs" role="tablist">${PTABS.filter(([k])=>k!=="emails"||(canP("inbox")&&s.email)).map(([k,l])=>`<button role="tab" data-a="pTab" data-t="${k}" aria-selected="${k===t}">${l}${k==="notes"&&(s.cmt||[]).length?` <small>${s.cmt.length}</small>`:""}${k==="tasks"&&openTasks(s).length?` <small>${openTasks(s).length}</small>`:""}${k==="agreements"&&(s.agr||[]).some(x=>!x.signed)?' <small class="r">!</small>':""}</button>`).join("")}</div>`;
  let body="";
  if(t==="overview")body=reqBan(s)+(rfOn(s)?`<div class="rfban" data-a="rfView" data-id="${s.id}"><b>🚩 Red flag</b><span>${esc((s.rf.why||[]).join(", ")||s.rf.note||"")}</span><small>${daysAgo(s.rf.at)} days${s.rf.fu?` · follow up ${fmtD(s.rf.fu)}`:""}</small></div>`:"")+`<div class="grid2"><div class="col">
    <div class="card"><div class="ch"><h2>Bio</h2><button class="btn sm" data-a="editStudent" data-id="${s.id}">Edit</button></div>${kv([["Birthday",s.dob?`${dLong(s.dob)}${b?` · turns ${b.age} in ${b.inDays} days`:""}`:""],["Gender",esc(s.gender||"")],["Address",esc(s.addr||"")],["Email",s.email?esc(s.email):'<span style="color:var(--red)">Missing</span>'],["Phone",esc(s.phone)],["Text messages",s.sms?"Opted in":"Not opted in"],["Belt / uniform size",esc([s.bsize,s.usize].filter(Boolean).join(" · "))],["Joined",dLong(s.joined)],["Lead source",esc(s.src||"")],["Groups",(s.groups||[]).map(esc).join(", ")]])}</div>
    <div class="card"><div class="ch"><h2>Contacts</h2><button class="btn sm" data-a="pTab" data-t="contacts">All</button></div>${kv([["Guardian",esc([s.parent,s.g1rel&&`(${s.g1rel})`].filter(Boolean).join(" "))],["Emergency",esc([s.e1n,s.e1p].filter(Boolean).join(" · "))],["Siblings",sibsOf(s).map(x=>`<a href="#" data-a="openStudent" data-id="${x.id}">${esc(name(x))}</a>`).join(", ")]])}</div>
    ${faceCard(s)}</div><div class="col">
    <div class="card"><div class="ch"><h2>📌 Pinned notes</h2><button class="btn sm" data-a="pTab" data-t="notes">Add</button></div>${pinned(s).length?`<div class="list">${pinned(s).map(c=>`<div class="li"><div class="t"><b style="font-weight:500">${esc(c.text)}</b><small>${esc(c.by)} · ${fmtD(c.at)}</small></div></div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">Nothing pinned. Pin notes staff should always see (allergies, goals, pickup rules).</p>'}</div>
    <div class="card"><div class="ch"><h2>Recent classes</h2><button class="btn sm" data-a="pTab" data-t="attendance">All</button></div>${a.length?`<div class="list">${a.slice(0,5).map(x=>`<div class="li"><div class="t"><b>${esc(x.prog)}</b></div><span class="mut sm">${fmtD(x.ts,{weekday:"short",month:"short",day:"numeric"})} · ${tsTime(x.ts)}</span></div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">No classes yet.</p>'}</div></div></div>`;
  if(t==="attendance"){const by={};a.forEach(x=>{const k=x.ts.slice(0,7);(by[k]||(by[k]=[])).push(x)});
    body=`<div class="card"><div class="ch"><h2>Attendance · ${a.length} classes</h2><button class="btn sm blu" data-a="pCheckIn" data-id="${s.id}" ${checkedOn(s.id,today())?"disabled":""}>Check in today</button></div>${Object.keys(by).length?Object.entries(by).map(([k,L])=>`<h3 class="pmon">${fmtD(k+"-01",{month:"long",year:"numeric"})} <span class="mut">· ${L.length}</span></h3><div class="list">${L.map(x=>`<div class="li">${x.belt&&bOf(x.belt)?sw(x.belt):""}<div class="t"><b>${esc(x.prog)}</b>${x.src?`<small>${x.belt&&bOf(x.belt)?bName(x.belt)+" · ":""}${x.src==="mk"?"Master K":"Kicksite"}</small>`:x.belt&&bOf(x.belt)?`<small>${bName(x.belt)}</small>`:""}</div><span class="mut sm">${fmtD(x.ts,{weekday:"short",month:"short",day:"numeric"})} · ${tsTime(x.ts)}</span><button class="btn sm ghost" data-a="pRmAtt" data-id="${s.id}" data-ts="${x.ts}" aria-label="Remove">✕</button></div>`).join("")}</div>`).join(""):'<p class="empty">No classes yet.</p>'}</div>`}
  if(t==="belts")body=`<div class="card"><div class="ch"><h2>Belt progress</h2>${canTest(s)?`<button class="btn sm ${isReady(s)?"pri":""}" data-a="pPass" data-id="${s.id}">Pass to ${esc(bNext(s.belt).name)}</button>`:""}</div>
    ${canTest(s)?`<div class="tprog" style="margin-bottom:14px"><div class="bar"><i class="${sinceCount(s)>=reqOf(s)?"full":""}" style="width:${Math.min(100,sinceCount(s)/reqOf(s)*100)}%"></i></div><span>${sinceCount(s)} / ${reqOf(s)} classes since ${dLong(s.since)}</span></div>`:'<p class="mut">Top belt reached.</p>'}
    <div class="bpath">${BL().filter(x=>(x.track||"main")===(bOf(s.belt).track||"main")).map(x=>{const done=s.hist.some(h=>h.belt===x.id),cur=x.id===s.belt;return `<span class="${cur?"cur":done?"done":""}" title="${esc(x.name)}"><i style="background:${bBg(x.id)}"></i>${esc(x.name)}</span>`}).join("")}</div>
    <h3 class="pmon">History</h3><div class="list">${s.hist.slice().reverse().map(h=>`<div class="li">${sw(h.belt)}<div class="t"><b>${bName(h.belt)}</b></div><span class="mut sm">${dLong(h.date)}</span></div>`).join("")}</div></div>`;
  if(t==="billing")body=billTab(s);
  if(t==="agreements")body=`<div class="card"><div class="ch"><h2>Agreements & waivers</h2><button class="btn sm blu" data-a="agNew" data-id="${s.id}">+ Agreement</button></div>
    ${(s.agr||[]).length?`<div class="list">${s.agr.slice().reverse().map(x=>`<div class="li rowb" data-a="agOpen" data-id="${s.id}" data-x="${x.id}" tabindex="0"><div class="t"><b>${esc(x.title)}</b><small>Created ${dLong(x.sent)}${x.signed?" · signed "+dLong(x.signed)+(x.signer?" by "+esc(x.signer):""):x.tok?" · link sent "+dLong(x.linkAt):""}</small></div>${x.signed?'<span class="tag g">Signed</span>':`<span class="tag r">Unsigned</span><button class="btn sm pri" data-a="agSignGo" data-id="${s.id}" data-x="${x.id}">Sign now</button>`}</div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">No agreements yet.</p>'}</div>`;
  if(t==="notes")body=`<div class="card"><div class="ch"><h2>Notes</h2></div><form class="form" data-form="cmtAdd" data-id="${s.id}"><textarea name="t" rows="2" placeholder="Add a note for staff…"></textarea><div class="row"><label class="chk"><input type="checkbox" name="pin"> Pin to top</label><button class="btn blu sp">Add note</button></div></form>
    <div class="list" style="margin-top:8px">${(s.cmt||[]).slice().sort((x,y)=>(y.pin?1:0)-(x.pin?1:0)||y.at.localeCompare(x.at)).map(c=>`<div class="li"><button class="btn sm ghost" data-a="cmtPin" data-id="${s.id}" data-x="${c.id}" aria-label="${c.pin?"Unpin":"Pin"}" title="${c.pin?"Unpin":"Pin"}">${c.pin?"📌":"📍"}</button><div class="t"><b style="font-weight:500;white-space:pre-wrap">${esc(c.text)}</b><small>${esc(c.by)} · ${fmtD(c.at,{month:"short",day:"numeric",year:"numeric"})}</small></div><button class="btn sm ghost" data-a="cmtRm" data-id="${s.id}" data-x="${c.id}" aria-label="Delete">✕</button></div>`).join("")||'<p class="mut sm">No notes yet.</p>'}</div></div>`;
  if(t==="tasks")body=`<div class="card"><div class="ch"><h2>Appointments</h2></div><form class="form" data-form="taskAdd" data-id="${s.id}"><input name="t" placeholder="e.g. 2nd trial class, call about renewal"><div class="two"><label>Date<input name="d" type="date" value="${today()}"></label><label>Time<input name="h" type="time"></label></div><label>With / assigned to<input name="w" list="staffDl" placeholder="e.g. Master Woo" value="${esc(who()==="Staff"?"":who())}"></label><datalist id="staffDl">${TEAM().filter(x=>x.status==="active").map(x=>`<option value="${esc(x.name)}">`).join("")}</datalist><button class="btn blu">Add</button></form>
    <h3 class="pmon">Open</h3><div class="list">${openTasks(s).map(taskRow(s)).join("")||'<p class="mut sm">Nothing open.</p>'}</div>
    ${(s.tasks||[]).some(x=>x.done)?`<h3 class="pmon">Done</h3><div class="list">${s.tasks.filter(x=>x.done).map(taskRow(s)).join("")}</div>`:""}</div>`;
  if(t==="emails")body=mbStu(s);
  if(t==="contacts")body=`<div class="grid2"><div class="col"><div class="card"><div class="ch"><h2>Guardians</h2><button class="btn sm" data-a="editStudent" data-id="${s.id}">Edit</button></div><h3 class="pmon">Guardian 1</h3>${kv([["Name",esc(s.parent||"")],["Relationship",esc(s.g1rel||"")],["Phone",esc(s.phone)],["Email",esc(s.email||"")]])}<h3 class="pmon">Guardian 2</h3>${kv([["Name",esc(s.g2n||"")],["Relationship",esc(s.g2rel||"")],["Phone",esc(s.g2p||"")],["Email",esc(s.g2e||"")]])}</div></div>
    <div class="col"><div class="card"><div class="ch"><h2>Emergency contacts</h2></div>${kv([["Contact 1",esc([s.e1n,s.e1p].filter(Boolean).join(" · "))],["Contact 2",esc([s.e2n,s.e2p].filter(Boolean).join(" · "))]])}</div>
    <div class="card"><div class="ch"><h2>Family</h2><button class="btn sm" data-a="famLink" data-id="${s.id}">+ Add sibling</button></div>${sibsOf(s).length?`<div class="list">${sibsOf(s).map(x=>`<div class="li"><span class="rowb" style="display:flex;gap:10px;align-items:center;flex:1;min-width:0" data-a="openStudent" data-id="${x.id}" tabindex="0">${sw(x.belt)}<span class="t"><b>${esc(name(x))}</b><small>${esc(x.prog)}</small></span></span><button class="btn sm ghost" data-a="famOut" data-id="${s.id}" data-x="${x.id}" title="Take out of this family" aria-label="Take ${esc(x.first)} out of this family">✕</button></div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">No siblings yet. Students with the same parent phone are grouped automatically, or tap + Add sibling.</p>'}</div></div></div>`;
  if(t==="history"){const L=[...(s.log||[]).map((x,i)=>Object.assign({i},x)).reverse(),{at:(s.joined||"")+"T00:00",by:"",ev:"Joined "+SCHL().short},...s.hist.slice(1).map(h=>({at:h.date+"T00:00",by:"",ev:`Promoted to ${bOf(h.belt).name}`}))].filter((x,i,arr)=>!(x.ev.startsWith("Promoted to")&&!x.by&&arr.some(y=>y.by&&y.ev===x.ev))).sort((x,y)=>y.at.localeCompare(x.at)||(y.i??-1)-(x.i??-1));
    body=`<div class="card"><div class="ch"><h2>History</h2></div><div class="list">${L.map(x=>`<div class="li"><div class="t"><b style="font-weight:500">${esc(x.ev)}</b><small>${x.by?esc(x.by)+" · ":""}${fmtD(x.at,{month:"short",day:"numeric",year:"numeric"})}${x.at.slice(11,16)!=="00:00"?" · "+tsTime(x.at):""}</small></div></div>`).join("")}</div></div>`}
  return ["Student",`<button class="pback" data-a="pBack">‹ All students</button>${head}${body}`,`<button class="btn" data-a="pBack">Back</button>`]}
const addMonths=(d,n)=>{const x=parseD(d);x.setMonth(x.getMonth()+n);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
const taskRow=s=>x=>{const late=!x.done&&x.date&&x.date<today();return `<div class="li"><input type="checkbox" class="tchk" data-ch="taskDone" data-id="${s.id}" data-x="${x.id}" ${x.done?"checked":""} aria-label="Done"><div class="t"><b style="${x.done?"text-decoration:line-through;color:var(--mut)":""}">${esc(x.title)}</b><small style="${late?"color:var(--red)":""}">${x.date?fmtD(x.date,{weekday:"short",month:"short",day:"numeric"}):"No date"}${x.time?" · "+t12(x.time):""}${x.with?" · with "+esc(x.with):""}${late?" · overdue":""}</small></div><button class="btn sm ghost" data-a="taskRm" data-id="${s.id}" data-x="${x.id}" aria-label="Delete">✕</button></div>`};
function faceCard(s){return `<div class="card"><div class="ch"><h2>Face check-in</h2></div>${hasFace(s)?`<div class="li" style="border:0;padding:0"><div class="t"><b>On ✓</b><small>Set up ${dLong(s.face.at)} · parent permission noted</small></div><button class="btn sm" data-a="faceSetup" data-id="${s.id}">Redo</button><button class="btn sm ghost" data-a="faceRm" data-id="${s.id}" style="color:var(--red)">Remove</button></div>`:`<div class="li" style="border:0;padding:0"><div class="t"><b>Off</b><small>Let ${esc(s.first)} check in by looking at the camera.</small></div><button class="btn sm blu" data-a="faceSetup" data-id="${s.id}">Set up</button></div>`}</div>`}
IN.pPhoto=async t=>{const f=t.files[0],s=byId(t.dataset.id);t.value="";if(!f||!s)return;
  try{cropOpen(s,await imgOf(f))}catch(e){toast("Couldn’t read that picture. Try a JPG or PNG.")}};
P.pPhotoAdj=async d=>{const s=byId(d.id);if(!s||!s.photo)return;const img=new Image();img.src=s.photo;await img.decode().catch(()=>{});cropOpen(s,img)};
const CR={};
function cropOpen(s,img){const V=Math.min(280,innerWidth-80),w=img.naturalWidth,h=img.naturalHeight,b=V/Math.min(w,h);Object.assign(CR,{s,img,V,w,h,b,z:1,x:(V-w*b)/2,y:(V-h*b)/2,pts:new Map()});
  sheet(`<h3 style="font-size:22px">Adjust photo</h3><p class="mut sm" style="margin:0">Drag to move. Pinch, scroll or use the slider to zoom.</p>
  <div class="crop" id="crop" style="width:${V}px;height:${V}px"><img id="cropImg" src="${img.src}" alt="" draggable="false"></div>
  <div class="cropz"><button class="btn sm" data-a="cropStep" data-d="-1" aria-label="Zoom out">−</button><input type="range" id="cropZ" min="1" max="5" step="0.01" value="1" aria-label="Zoom" data-in="cropZ"><button class="btn sm" data-a="cropStep" data-d="1" aria-label="Zoom in">+</button></div>
  <div class="row"><button class="btn" data-a="cropReset">Reset</button><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="cropSave" data-go>Save photo</button></div>`);
  const el=$("#crop");cropDraw();
  el.addEventListener("pointerdown",e=>{el.setPointerCapture(e.pointerId);CR.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});CR.last=null});
  el.addEventListener("pointermove",e=>{if(!CR.pts.has(e.pointerId))return;const p=CR.pts.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(CR.pts.size===1){CR.x+=dx;CR.y+=dy;CR.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});cropDraw();return}
    CR.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const [a,c]=[...CR.pts.values()],dist=Math.hypot(a.x-c.x,a.y-c.y),r=el.getBoundingClientRect(),mx=(a.x+c.x)/2-r.left,my=(a.y+c.y)/2-r.top;
    if(CR.last)cropZoom(CR.z*dist/CR.last.d,mx,my,mx-CR.last.mx,my-CR.last.my);CR.last={d:dist,mx,my}});
  const up=e=>{CR.pts.delete(e.pointerId);CR.last=null};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  el.addEventListener("wheel",e=>{e.preventDefault();const r=el.getBoundingClientRect();cropZoom(CR.z*Math.exp(-e.deltaY/400),e.clientX-r.left,e.clientY-r.top)},{passive:false})}
function cropZoom(nz,cx,cy,px=0,py=0){nz=Math.min(5,Math.max(1,nz));const k=CR.b*CR.z,ix=(cx-px-CR.x)/k,iy=(cy-py-CR.y)/k;CR.z=nz;CR.x=cx-ix*CR.b*nz;CR.y=cy-iy*CR.b*nz;cropDraw()}
function cropDraw(){const k=CR.b*CR.z,W=CR.w*k,H=CR.h*k;CR.x=Math.min(0,Math.max(CR.V-W,CR.x));CR.y=Math.min(0,Math.max(CR.V-H,CR.y));
  const i=$("#cropImg");if(!i)return;i.style.width=W+"px";i.style.height=H+"px";i.style.transform=`translate(${CR.x}px,${CR.y}px)`;const z=$("#cropZ");if(z)z.value=CR.z}
IN.cropZ=t=>cropZoom(+t.value,CR.V/2,CR.V/2);
P.cropStep=d=>cropZoom(CR.z*(+d.d>0?1.2:1/1.2),CR.V/2,CR.V/2);
P.cropReset=()=>{CR.z=1;CR.x=(CR.V-CR.w*CR.b)/2;CR.y=(CR.V-CR.h*CR.b)/2;cropDraw()};
P.cropSave=()=>{const s=CR.s,k=CR.b*CR.z,Z=320,c=document.createElement("canvas");c.width=c.height=Z;const g=c.getContext("2d");g.imageSmoothingQuality="high";
  g.drawImage(CR.img,-CR.x/k,-CR.y/k,CR.V/k,CR.V/k,0,0,Z,Z);const old=s.photo;s.photo=c.toDataURL("image/jpeg",.85);logH(s,old?"Profile photo changed":"Profile photo added");save();closeSheet();render();toast("Photo saved.",()=>{s.photo=old})};
P.pPhotoRm=d=>{const s=byId(d.id),old=s.photo;delete s.photo;save();render();toast("Photo removed.",()=>{s.photo=old})};
P.pPass=d=>{const s=byId(d.id),u=promote(s);save();render();toast(`🎉 ${name(s)} is now ${bOf(s.belt).name} Belt!`,u)};
P.pRmAtt=d=>{const i=D.A.findIndex(a=>a.sid===d.id&&a.ts===d.ts);if(i<0)return;const [g]=D.A.splice(i,1);save();render();toast("Removed.",()=>D.A.push(g))};
P.cmtAdd=f=>{const s=byId(f.dataset.id),t=f.t.value.trim();if(!t)return;(s.cmt||(s.cmt=[])).push({id:uid("c"),text:t,pin:f.pin.checked,at:nowTs(),by:who()});logH(s,"Note added");save();render();toast("Note added.")};
P.cmtPin=d=>{const c=byId(d.id).cmt.find(x=>x.id===d.x);c.pin=!c.pin;save();render()};
P.cmtRm=d=>{const s=byId(d.id),i=s.cmt.findIndex(x=>x.id===d.x),[c]=s.cmt.splice(i,1);save();render();toast("Note deleted.",()=>s.cmt.splice(i,0,c))};
P.taskAdd=f=>{const s=byId(f.dataset.id),t=f.t.value.trim();if(!t)return;(s.tasks||(s.tasks=[])).push({id:uid("t"),title:t,date:f.d.value,time:f.h.value,with:f.w.value.trim(),done:false});logH(s,`Task added: ${t}`);save();render();toast("Task added.")};
IN.taskDone=t=>{const s=byId(t.dataset.id),x=s.tasks.find(y=>y.id===t.dataset.x);x.done=t.checked;if(x.done)logH(s,`Task done: ${x.title}`);save();render()};
P.taskRm=d=>{const s=byId(d.id),i=s.tasks.findIndex(x=>x.id===d.x),[x]=s.tasks.splice(i,1);save();render();toast("Task deleted.",()=>s.tasks.splice(i,0,x))};
P.agrSend=f=>{const s=byId(f.dataset.id),t=f.t.value;if(!t)return toast("Add agreements in Settings first.");(s.agr||(s.agr=[])).push({id:uid("g"),title:t,sent:today(),signed:""});logH(s,`Agreement sent: ${t}`);save();render();toast("Recorded as sent (prototype).")};
P.agrSign=d=>{const s=byId(d.id),x=s.agr.find(y=>y.id===d.x);x.signed=today();logH(s,`Agreement signed: ${x.title}`);save();render()};
P.agrRm=d=>{const s=agOwn(d.id),i=s.agr.findIndex(y=>y.id===d.x),[x]=s.agr.splice(i,1);agClose();if(x.tok&&!x.signed)signReqDel(x.tok);save();render();toast("Removed.",()=>s.agr.splice(i,0,x))};

/* ================= PEOPLE ================= */
const PE={tab:"students",f:"active",q:"",open:null,ptab:"overview",keep:false};
V.people=()=>{if(PE.open){const ps=byId(PE.open);if(ps)return profileView(ps);PE.open=null}
  const act=`<button class="btn" data-a="newLead">+ Lead</button><button class="btn pri" data-a="newStudent">+ Student</button>`;
  const tabs=`<div class="row" style="margin-bottom:14px"><div class="seg"><button data-a="peTab" data-t="students" aria-pressed="${PE.tab==="students"}">Students</button><button data-a="peTab" data-t="leads" aria-pressed="${PE.tab==="leads"}">Leads</button></div><input type="search" class="search" placeholder="Search name, parent or phone…" value="${esc(PE.q)}" data-in="peQ" aria-label="Search people"></div>`;
  return ["Students",tabs+`<div id="peBody">${PE.tab==="students"?studentsHTML():leadsHTML()}</div>`,act]};
const match=(p,q)=>!q||[name(p),p.parent||"",p.phone||"",p.email||""].join(" ").toLowerCase().includes(q);
function studentsHTML(){const q=PE.q.toLowerCase(),mon=today().slice(0,7);
  const A_=s=>stat(s)==="active"&&!isStaffProg(s.prog);const F={active:s=>stat(s)==="active",mia:isMIA,red:rfOn,ready:isReady,nomem:s=>A_(s)&&!memOf(s)&&!recActive(s),noagr:s=>A_(s)&&((s.agr||[]).some(x=>!x.signed)||!(s.agr||[]).some(x=>x.signed)),nopay:s=>A_(s)&&!pmOf(s)&&!(pcOf(s)||{}).pend,off:s=>stat(s)!=="active",inactive:s=>stat(s)==="inactive",frozen:s=>stat(s)==="frozen",all:()=>true};
  const L=D.S.filter(F[PE.f]).filter(s=>match(s,q)).sort((a,b)=>name(a).localeCompare(name(b)));
  const cnt=k=>D.S.filter(F[k]).length;
  return `<div class="row" style="margin-bottom:12px"><div class="seg">${[["active","Active"],["mia","Absent alert"],["red","🚩 Red flag"],["ready","Ready to test"],["nomem","No membership"],["noagr","Unsigned agreement"],...(CLOUD?[["nopay","No payment"]]:[]),["frozen","Frozen"],["inactive","Inactive"],["all","All"]].map(([k,l])=>`<button data-a="peF" data-f="${k}" aria-pressed="${PE.f===k}">${l} <span class="mut">${cnt(k)}</span></button>`).join("")}</div></div>
  <div class="card" style="padding:4px 14px"><table class="stack"><thead><tr><th>Name</th><th>Belt</th><th>Program</th><th class="n">This month</th><th>Last class</th></tr></thead><tbody>
  ${L.length?L.map(s=>{const lv=lastVisit(s),m=attOf(s.id).filter(a=>a.ts.startsWith(mon)).length;return `<tr class="rowb" data-a="openStudent" data-id="${s.id}" tabindex="0"><td data-l="Name">${s.photo?`<img class="lav" src="${esc(s.photo)}" alt="">`:""}<b>${esc(name(s))}</b> ${isMIA(s)?'<span class="tag r">Absent alert</span>':""}${rfOn(s)?'<span class="tag r">🚩 Red flag</span>':""}${isReady(s)?' <span class="tag b">Ready</span>':""}${stat(s)!=="active"?` <span class="tag n">${stat(s)}</span>`:""}${PE.f==="noagr"?` <span class="tag n">${(s.agr||[]).filter(x=>!x.signed).map(x=>esc(x.title||"Agreement")).join(", ")||"Nothing on file"}</span>`:""}</td><td data-l="Belt">${sw(s.belt)} ${bName(s.belt)}</td><td data-l="Program">${esc(s.prog)}</td><td class="n" data-l="This month">${m}</td><td data-l="Last class">${lv?(daysAgo(lv)===0?"Today":daysAgo(lv)+" days ago"):"—"}</td></tr>`}).join(""):`<tr><td colspan="5" class="empty">No students here.</td></tr>`}
  </tbody></table></div>`}
function leadsHTML(){const q=PE.q.toLowerCase();const L=D.L.filter(l=>match(l,q));
  const src=SRC().map(s=>[s,D.L.filter(l=>l.source===s).length]),mx=Math.max(1,...src.map(x=>x[1]));
  const enrolled=D.L.filter(l=>l.status==="Enrolled").length,closed=D.L.filter(l=>["Enrolled","Lost"].includes(l.status)).length;
  return `<div class="lanes">${L_STAT.map(st=>{const ls=L.filter(l=>l.status===st);return `<div class="lane"><h3>${st}<span>${ls.length}</span></h3>${ls.map(l=>`<button class="lead" data-a="openLead" data-id="${l.id}"><b>${esc(name(l))}</b><small>${esc(l.source)}${l.trial&&st==="Trial Booked"?" · Trial "+fmtD(l.trial):""}${isNoShow(l)&&TRIAL_ST.includes(st)?' · <span style="color:var(--red);font-weight:700">No-show</span>':""}${tVisits(l).length?" · "+tVisits(l).length+" trial visit"+(tVisits(l).length>1?"s":""):""}${trialOpen(l)&&trialBlock(l)==="end"?" · ended":""}</small></button>`).join("")||'<p class="mut sm" style="margin:6px 4px">None</p>'}</div>`}).join("")}</div>
  <div class="grid2" style="margin-top:16px"><div class="card"><div class="ch"><h2>Where leads come from</h2></div><div class="src">${src.map(([s,n])=>`<div><span>${s}</span><div class="bar"><i style="width:${n/mx*100}%"></i></div><b class="mut">${n}</b></div>`).join("")}</div></div>
  <div class="card"><div class="ch"><h2>Sign-up rate</h2></div><p style="margin:0"><b class="disp" style="font-size:40px">${closed?Math.round(enrolled/closed*100):0}%</b></p><p class="mut sm" style="margin:4px 0 0">${enrolled} of ${closed} finished leads enrolled.</p></div></div>`}
P.peTab=d=>{PE.tab=d.t;render()};P.peF=d=>{PE.f=d.f;render()};
IN.peQ=t=>{PE.q=t.value;$("#peBody").innerHTML=PE.tab==="students"?studentsHTML():leadsHTML()};

/* --- student panel --- */
P.openStudent=d=>studentPanel(d.id);
P.pCheckIn=d=>{if(checkIn(d.id,null,true)){toast(name(byId(d.id))+" checked in."+(CK.alerts&&CK.alerts.length?" · "+CK.alerts.map(a=>a.t).join(", "):""));render()}else toast("Already checked in today.")};
document.addEventListener("keydown",e=>{const r=e.target.closest&&e.target.closest("tr[data-a]");if(r&&(e.key==="Enter"||e.key===" ")){e.preventDefault();r.click()}});

/* --- student form --- */
function studentForm(s,fromLead){const n=!s||!s.id;s=Object.assign({first:"",last:"",parent:"",phone:"",email:"",dob:"",prog:D.cfg.programs[0]?.name||"",belt:BL()[0]?.id||"",joined:today(),notes:"",status:"active",mem:"",groups:[]},s||{});
  panel(`<div class="ch"><h2>${n?"New student":"Edit student"}</h2><button class="btn sm" data-close>Close</button></div>
  <form class="form" data-form="saveStudent" data-id="${s.id||""}" data-lead="${fromLead||""}" novalidate>
    <div class="two"><label>First name <span class="req">*</span><input name="first" value="${esc(s.first)}" autocomplete="off"></label><label>Last name <span class="req">*</span><input name="last" value="${esc(s.last)}" autocomplete="off"></label></div>
    <label>Parent / guardian<input name="parent" value="${esc(s.parent)}" autocomplete="off"></label>
    <div class="two"><label>Phone <span class="req">*</span><input name="phone" type="tel" inputmode="tel" placeholder="925-555-0123" value="${esc(s.phone)}"></label><label>Email<input name="email" type="email" inputmode="email" value="${esc(s.email)}"></label></div>
    <div class="two"><label>Program<select name="prog">${D.cfg.programs.map(p=>`<option ${p.name===s.prog?"selected":""}>${esc(p.name)}</option>`).join("")}</select></label><label>Belt<select name="belt">${BL().map(b=>`<option value="${b.id}" ${b.id===s.belt?"selected":""}>${esc(b.name)}</option>`).join("")}</select></label></div>
    <div class="two"><label>Membership<select name="mem"><option value="">—</option>${D.cfg.mems.filter(m=>m.active!==false||m.name===s.mem).map(m=>`<option value="${esc(m.name)}" ${m.name===s.mem?"selected":""}>${esc(m.name)} · ${money(m.price)}/mo</option>`).join("")}</select></label><label>Status<select name="status">${S_STAT.map(([v,l])=>`<option value="${v}" ${v===s.status?"selected":""}>${l}</option>`).join("")}</select></label></div>
    <div class="two"><label>Birthday<input name="dob" type="date" value="${esc(s.dob)}"></label><label>Start date<input name="joined" type="date" value="${esc(s.joined)}"></label></div>
    <label>Check-in PIN<input name="pin" inputmode="numeric" maxlength="8" value="${esc(s.pin||newPin())}" style="max-width:160px"><small class="mut" style="font-weight:400">4–8 digits. Students type this on the check-in screen.</small></label>
    <label>Alert (shows on profile)<textarea name="notes" placeholder="Allergies, medical, pickup rules">${esc(s.notes)}</textarea></label>
    <details class="fx"><summary>Bio & sizes</summary><div class="form">
      <div class="two"><label>Gender<select name="gender">${["","Female","Male","Other","Prefer not to say"].map(x=>`<option ${x===(s.gender||"")?"selected":""} value="${x}">${x||"—"}</option>`).join("")}</select></label><label>Lead source<select name="src"><option value="">—</option>${SRC().map(x=>`<option ${x===s.src?"selected":""}>${esc(x)}</option>`).join("")}</select></label></div>
      <label>Home address<input name="addr" value="${esc(s.addr||"")}" autocomplete="off"></label>
      <div class="two"><label>Belt size<input name="bsize" value="${esc(s.bsize||"")}" placeholder="e.g. 3"></label><label>Uniform size<input name="usize" value="${esc(s.usize||"")}" placeholder="e.g. 1 / Youth M"></label></div>
      <label>Assigned instructor<input name="instr" list="staffDl2" value="${esc(s.instr||"")}" placeholder="e.g. Master Woo"></label><datalist id="staffDl2">${TEAM().filter(x=>x.status==="active").map(x=>`<option value="${esc(x.name)}">`).join("")}</datalist>
      <label class="chk"><input type="checkbox" name="sms" ${s.sms?"checked":""}> Family agreed to get text messages</label></div></details>
    <details class="fx"><summary>Guardians & emergency contacts</summary><div class="form">
      <p class="mut sm" style="margin:0">Guardian 1 uses the parent name, phone and email above.</p>
      <label>Guardian 1 relationship<input name="g1rel" value="${esc(s.g1rel||"")}" placeholder="e.g. Mother"></label>
      <div class="two"><label>Guardian 2 name<input name="g2n" value="${esc(s.g2n||"")}"></label><label>Relationship<input name="g2rel" value="${esc(s.g2rel||"")}"></label></div>
      <div class="two"><label>Guardian 2 phone<input name="g2p" type="tel" value="${esc(s.g2p||"")}"></label><label>Guardian 2 email<input name="g2e" type="email" value="${esc(s.g2e||"")}"></label></div>
      <div class="two"><label>Emergency contact 1<input name="e1n" value="${esc(s.e1n||"")}" placeholder="Name"></label><label>Phone<input name="e1p" type="tel" value="${esc(s.e1p||"")}"></label></div>
      <div class="two"><label>Emergency contact 2<input name="e2n" value="${esc(s.e2n||"")}" placeholder="Name"></label><label>Phone<input name="e2p" type="tel" value="${esc(s.e2p||"")}"></label></div></div></details>
    <details class="fx"><summary>Membership dates</summary><div class="form"><div class="two"><label>Membership start<input name="mStart" type="date" value="${esc(s.mStart||"")}"></label><label>Membership end<input name="mEnd" type="date" value="${esc(s.mEnd||"")}"></label></div><small class="mut">Leave end blank to use the membership’s length.</small></div></details>
    <details class="fx"><summary>Check-in limit for this student</summary><div class="form"><label>Limit<span style="display:flex;gap:6px"><select name="cper" style="flex:1">${[["","Use membership / default"],["none","Unlimited"],["week","Times per week"],["month","Times per month"]].map(([v,l])=>`<option value="${v}" ${(s.cper==="none"?"none":s.cpw?(s.cper||"week"):"")===v?"selected":""}>${l}</option>`).join("")}</select><input name="scpw" type="number" min="1" value="${s.cpw||""}" placeholder="#" aria-label="How many" style="width:80px"></span></label><small class="mut">Only for this student. “Unlimited” or a number here wins over the membership’s limit and the weekly default in Settings.</small></div></details>
    <p class="err" id="fErr"></p>
    <div class="row">${n?"":`<button type="button" class="btn ghost" data-a="delStudent" data-id="${s.id}" style="color:var(--red)">Delete</button>`}<button class="btn pri sp" type="submit">${n?"Add student":"Save"}</button></div>
  </form>`)}
P.newStudent=()=>studentForm();P.editStudent=d=>studentForm(byId(d.id));
const normPhone=v=>{const d=v.replace(/\D/g,"").replace(/^1(?=\d{10}$)/,"");return d.length===10?d.slice(0,3)+"-"+d.slice(3,6)+"-"+d.slice(6):null};
P.saveStudent=f=>{const v=k=>f[k].value.trim(),err=m=>{$("#fErr").textContent=m};
  if(!v("first")||!v("last"))return err("Please enter the first and last name.");
  const phone=normPhone(v("phone"));if(!phone)return err("Please enter a 10-digit phone number.");
  if(v("email")&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email")))return err("That email doesn’t look right.");
  const pin=v("pin");if(!/^\d{1,8}$/.test(pin))return err("PIN must be 1 to 8 digits.");if((f.cper.value==="week"||f.cper.value==="month")&&!(parseInt(f.scpw.value)>0))return err("Enter how many check-ins this student can have, or pick Unlimited.");if(D.S.some(x=>x.pin===pin&&x.id!==f.dataset.id)||D.L.some(l=>l.pin===pin&&l.id!==f.dataset.lead&&["Trial Booked","Trial Done","Follow Up"].includes(l.status)))return err("Another student or trial already uses that PIN. Pick a different one.");
  const data={pin,first:v("first"),last:v("last"),parent:v("parent"),phone,email:v("email"),prog:f.prog.value,belt:f.belt.value,mem:f.mem.value,status:f.status.value,dob:f.dob.value,joined:f.joined.value||today(),notes:v("notes"),gender:f.gender.value,src:f.src.value,addr:v("addr"),bsize:v("bsize"),usize:v("usize"),instr:v("instr"),sms:f.sms.checked,g1rel:v("g1rel"),g2n:v("g2n"),g2rel:v("g2rel"),g2p:v("g2p"),g2e:v("g2e"),e1n:v("e1n"),e1p:v("e1p"),e2n:v("e2n"),e2p:v("e2p"),mStart:f.mStart.value,mEnd:f.mEnd.value,cper:f.cper.value,cpw:(f.cper.value==="week"||f.cper.value==="month")?Math.max(0,parseInt(f.scpw.value)||0):0,groups:(f.dataset.id&&byId(f.dataset.id)?.groups)||[]};
  const id=f.dataset.id;
  if(!id){if(D.S.some(x=>name(x).toLowerCase()===(data.first+" "+data.last).toLowerCase())&&!f.dataset.ok){f.dataset.ok=1;return err("A student with this name already exists. Tap Add again to add anyway.")}
    const s=Object.assign({id:uid("s"),since:data.joined,hist:[{belt:data.belt,date:data.joined}]},data);logH(s,"Profile created");D.S.push(s);
    if(f.dataset.lead){const l=lead(f.dataset.lead);if(l){l.status="Enrolled";(l.stAt||(l.stAt={})).Enrolled=today();if((l.agr||[]).length&&!id){const s2=D.S[D.S.length-1];if(s2){s2.agr=[...(s2.agr||[]),...l.agr.map(x=>Object.assign({},x))];logH(s2,`Waiver from trial carried over (${l.agr.length})`)}}}}
    save();render();studentPanel(s.id);const sib=D.S.filter(x=>x.phone===phone&&x.id!==s.id).length;
    toast(name(s)+" added."+(sib?" Siblings will check in together.":""),()=>{D.S.splice(D.S.indexOf(s),1);closePanel()});if(f.dataset.lead)setTimeout(()=>enrollNext(s.id),350)}
  else{const s=byId(id),old=JSON.parse(JSON.stringify(s));if(data.belt!==s.belt){s.hist.push({belt:data.belt,date:today()});s.since=today()}
    const LBL={pin:"PIN",first:"First name",last:"Last name",parent:"Guardian",phone:"Phone",email:"Email",prog:"Program",belt:"Belt",mem:"Membership",status:"Status",dob:"Birthday",addr:"Address",instr:"Instructor",notes:"Alert",src:"Lead source"};
    const ch=Object.keys(LBL).filter(k=>String(old[k]??"")!==String(data[k]??"")).map(k=>k==="belt"?`Belt changed to ${bOf(data.belt).name}`:k==="pin"?`PIN changed to ${data.pin}`:k==="mem"?`Membership changed to ${data.mem||"none"}`:k==="status"?`Status changed to ${data.status}`:`${LBL[k]} updated`);
    const nz=x=>Array.isArray(x)?(x.length?x:""):(x||"");const other=Object.keys(data).some(k=>!LBL[k]&&JSON.stringify(nz(old[k]))!==JSON.stringify(nz(data[k])));
    if(stat(old)!==data.status)data.offAt=data.status==="active"?"":today();
    Object.assign(s,data);if(ch.length||other)logH(s,ch.length?ch.join(" · ")+(other?" · other details":""):"Details updated");save();render();studentPanel(id);toast("Saved.",()=>{Object.assign(s,old)})}};
P.delStudent=d=>{const s=byId(d.id);sheet(`<h3 style="font-size:22px">Delete ${esc(name(s))}?</h3><p class="mut" style="margin:0">This removes the student and their attendance. To keep their history, set them to <b>Inactive</b> instead.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="delStudentGo" data-id="${s.id}" data-go>Delete</button></div>`)};
P.delStudentGo=d=>{const i=D.S.findIndex(x=>x.id===d.id);if(i<0)return;const [s]=D.S.splice(i,1);const att=D.A.filter(a=>a.sid===d.id);D.A=D.A.filter(a=>a.sid!==d.id);save();closeSheet();closePanel();render();toast(name(s)+" deleted.",()=>{D.S.splice(i,0,s);D.A.push(...att)})};

/* --- lead panel / form --- */
/* ---- trial check-in ---- */
const TRIAL_ST=["Trial Booked","Trial Done","Follow Up"];
const trialDays=()=>D.cfg.trialDays==null?14:+D.cfg.trialDays;
const trialEnd=l=>l.trialEnd||(l.trial&&trialDays()?addDays(l.trial.slice(0,10),trialDays()):"");
const tVisits=l=>l.visits||[];
const trialOpen=l=>TRIAL_ST.includes(l.status);
const showedOn=(l,d)=>tVisits(l).some(v=>v.ts.slice(0,10)===d);
const isNoShow=l=>!!(l.trial&&l.trial.slice(0,10)<today()&&!showedOn(l,l.trial.slice(0,10))&&l.status!=="Enrolled");
function trialBlock(l){const e=trialEnd(l),t=today();if(e&&t>e)return "end";const mx=+D.cfg.trialMax||0;if(mx&&tVisits(l).length>=mx)return "max";return ""}
function tci(id,force){const l=lead(id),t=today(),ts=nowTs().slice(0,16);if(!l)return{l,ok:false,why:"none"};
  if(tVisits(l).some(v=>v.ts.slice(0,10)===t))return{l,ok:false,why:"day"};const b=trialBlock(l);if(b&&!force)return{l,ok:false,why:b};
  const mins=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},hm=mins(ts.slice(11,16));const c=classesOn(t).filter(c=>/trial/i.test(c.name||"")&&hm>=mins(c.start)-40&&hm<=mins(c.end))[0];
  (l.visits||(l.visits=[])).push({ts,cid:c?c.id:""});if(!l.trial)l.trial=t;if(l.status==="Trial Booked"){l.status="Trial Done";(l.stAt||(l.stAt={}))["Trial Done"]=t}save();return{l,ok:true,n:l.visits.length,c}}
P.kLead=d=>{kCamStop();K.conf=null;K.done=[Object.assign({lead:true},tci(d.id))];K.step="wel";kRender()};
function kLeadWel({l,ok,why,n,c}){const e=trialEnd(l),mx=+D.cfg.trialMax||0;const m=ok?`You’re checked in for your trial${c?" at "+t12(c.start):""}.${l&&!leadSigned(l)?" Before class, please sign the waiver at the front desk.":""}`:why==="day"?"You’re already checked in today.":"Your free trial has ended. Please see the front desk — we’d love to get you signed up!";
  return `<div class="big">${ok?"Welcome":"Hi"}, ${esc(l.first)}!</div><div class="msg">${m}</div>${ok?`<div class="msg">Trial class #${n}${mx?` of ${mx}`:""}${e?` · trial ends ${fmtD(e)}`:""}</div>`:""}`}
P.leadCheckIn=d=>{const l=lead(d.id),b=trialBlock(l);if(l&&!leadSigned(l)&&!confirm(`${name(l)} hasn’t signed a waiver yet. Check in anyway?`))return;const r=tci(d.id,true);if(r.why==="day")return toast("Already checked in today.");render();leadPanel(d.id);toast(`${name(l)} checked in for trial #${r.n}.`+(b?" (Trial had ended — checked in anyway.)":""),()=>{l.visits.pop();save();render();leadPanel(d.id)})};
P.leadVisitRm=d=>{const l=lead(d.id),i=+d.i,[v]=l.visits.splice(i,1);save();render();leadPanel(d.id);toast("Trial visit removed.",()=>{l.visits.splice(i,0,v);save();render();leadPanel(d.id)})};
function leadPanel(id){const l=lead(id);if(!l)return;
  panel(`<div class="ch"><h2>${esc(name(l))}</h2><button class="btn sm" data-close>Close</button></div>
  <div class="seg" style="width:100%">${L_STAT.map(s=>`<button data-a="leadStat" data-id="${l.id}" data-s="${s}" aria-pressed="${l.status===s}">${s}</button>`).join("")}</div>
  <dl class="dl"><dt>Parent</dt><dd>${esc(l.parent||"—")}</dd><dt>Phone</dt><dd>${esc(l.phone)}${smsDig(l.phone)&&canP("inbox")?` <button class="btn sm ghost" data-a="smsLead" data-id="${l.id}">💬 Text</button>`:""}${l.smsOk?' <span class="tag g">OK to text</span>':""}</dd><dt>Email</dt><dd>${esc(l.email||"—")}</dd>${l.pin?`<dt>Check-in PIN</dt><dd><b style="font-size:18px;letter-spacing:.08em">${esc(l.pin)}</b></dd>`:""}<dt>Source</dt><dd>${esc(l.source)}</dd><dt>Added</dt><dd>${fmtD(l.created,{month:"short",day:"numeric",year:"numeric"})}</dd>${l.trial?`<dt>Trial</dt><dd>${fmtD(l.trial,{weekday:"short",month:"short",day:"numeric"})}${l.trialTime?" · "+t12(l.trialTime):""} ${isNoShow(l)?'<span class="tag r">No-show</span>':showedOn(l,l.trial.slice(0,10))?'<span class="tag g">Showed up</span>':""}</dd>`:""}${trialEnd(l)?`<dt>Trial ends</dt><dd>${fmtD(trialEnd(l),{month:"short",day:"numeric",year:"numeric"})} ${trialBlock(l)==="end"?'<span class="tag r">Ended</span>':""}</dd>`:""}${l.notes?`<dt>Notes</dt><dd style="font-weight:500">${esc(l.notes)}</dd>`:""}</dl>
  ${isNoShow(l)&&TRIAL_ST.includes(l.status)?`<div class="kalert" style="margin:0;color:var(--red);background:var(--rdbg);border-radius:12px;padding:10px 14px;font-size:14px">Didn’t come to the ${fmtD(l.trial)} trial. <button class="lnk" data-a="editLead" data-id="${l.id}">Reschedule</button> or set to Follow Up / Lost.</div>`:""}
  ${leadWaiverCard(l)}
  <div class="card" style="padding:12px 14px"><div class="ch" style="margin:0"><h2 style="font-size:18px">Trial visits · ${tVisits(l).length}${+D.cfg.trialMax?` of ${D.cfg.trialMax}`:""}</h2><button class="btn sm blu" data-a="leadCheckIn" data-id="${l.id}" ${tVisits(l).some(v=>v.ts.slice(0,10)===today())?"disabled":""}>${tVisits(l).some(v=>v.ts.slice(0,10)===today())?"Checked in ✓":"Check in"}</button></div>${tVisits(l).length?`<div class="list">${tVisits(l).map((v,i)=>`<div class="li"><div class="t"><b>${fmtD(v.ts,{weekday:"short",month:"short",day:"numeric"})}</b><small>${t12(v.ts.slice(11,16))}</small></div><button class="btn sm ghost" data-a="leadVisitRm" data-id="${l.id}" data-i="${i}" aria-label="Remove visit">✕</button></div>`).join("")}</div>`:'<p class="mut sm" style="margin:6px 0 0">No trial classes yet. They can check in at the kiosk by name.</p>'}</div>
  <div style="display:grid;gap:8px"><button class="btn pri" style="width:100%" data-a="enroll" data-id="${l.id}">Enroll as student</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-a="editLead" data-id="${l.id}">Edit</button><button class="btn" data-a="bkLeadSend" data-id="${l.id}">📅 Send booking link</button></div></div><p class="mut sm" style="margin:8px 0 0">💳 Payment methods and the membership agreement go on the student account. Tap <b>Enroll as student</b> — right after, Kickly shows both. Signed waivers move over with them.</p>`)}
/* trial waiver: must be signed before the first trial class */
const leadSigned=l=>(l.agr||[]).some(x=>x.signed);
function leadWaiverCard(l){const A=l.agr||[];return `<div class="card" style="padding:12px 14px${A.length&&!leadSigned(l)||!A.length?";border-color:#f3c0c0":""}"><div class="ch" style="margin:0"><h2 style="font-size:18px">📝 Waiver</h2><button class="btn sm${A.length?"":" pri"}" data-a="leadAgr" data-id="${l.id}">+ Waiver</button></div>
  ${A.length?`<div class="list">${A.map(x=>`<div class="li rowb" data-a="agOpen" data-id="${l.id}" data-x="${x.id}" tabindex="0"><div class="t"><b>${esc(x.title)}</b><small>${x.signed?`Signed ${fmtD(x.signed)}${x.signer?" by "+esc(x.signer):""}`:x.tok?"Link sent — waiting to be signed":"Not signed yet"}</small></div><span class="tag ${x.signed?"g":"r"}">${x.signed?"✓ Signed":"Not signed"}</span></div>`).join("")}</div>`:'<p class="mut sm" style="margin:6px 0 0">Needs a signed waiver before the first trial class. Tap <b>+ Waiver</b>, then <b>Sign now</b> on this tablet or <b>Send link</b> to the parent.</p>'}</div>`}
P.leadAgr=d=>{closePanel();AG.back=location.hash.slice(1)||"people";const T=AGT(),w=T.find(x=>/waiver|liab|release/i.test(x.title))||T[0];AG.add={sid:d.id,tpl:w?w.id:""};AG.ed=null;location.hash="agreements";if(view==="agreements")render()};
function leadForm(l){const n=!l;l=Object.assign({first:"",last:"",parent:"",phone:"",email:"",source:"Walk-in",status:"New Lead",trial:"",notes:""},l||{});
  panel(`<div class="ch"><h2>${n?"New lead":"Edit lead"}</h2><button class="btn sm" data-close>Close</button></div>
  <form class="form" data-form="saveLead" data-id="${l.id||""}" novalidate>
    <div class="two"><label>Child’s first name <span class="req">*</span><input name="first" value="${esc(l.first)}"></label><label>Last name<input name="last" value="${esc(l.last)}"></label></div>
    <label>Parent / guardian<input name="parent" value="${esc(l.parent)}"></label>
    <div class="two"><label>Phone <span class="req">*</span><input name="phone" type="tel" inputmode="tel" value="${esc(l.phone)}"></label><label>Email<input name="email" type="email" value="${esc(l.email)}"></label></div><label class="chk" style="margin:-2px 0 8px"><input type="checkbox" name="smsOk" ${l.smsOk?"checked":""}> 💬 Family agreed to get texts from us (trial reminders)</label>
    <div class="two"><label>How they found us<select name="source">${SRC().map(s=>`<option ${s===l.source?"selected":""}>${s}</option>`).join("")}</select></label><label>Trial date<input name="trial" type="date" value="${esc(l.trial)}"></label></div>
    <div class="two"><label>Trial time <span class="mut sm">(optional)</span><input name="trialTime" type="time" value="${esc(l.trialTime||"")}"></label><label>Check-in PIN<input name="lpin" inputmode="numeric" maxlength="8" value="${esc(l.pin||"")}" placeholder="Made when a trial is booked"></label></div>
    <label>Trial ends <span class="mut sm">(optional — default ${trialDays()?trialDays()+" days after the trial date":"no end"})</span><input name="trialEnd" type="date" value="${esc(l.trialEnd||"")}"></label>
    <label>Notes<textarea name="notes" placeholder="Age, goals, what they asked about">${esc(l.notes)}</textarea></label>
    <p class="err" id="fErr"></p><button class="btn pri" type="submit">${n?"Add lead":"Save"}</button></form>`)}
P.newLead=()=>leadForm();P.editLead=d=>leadForm(lead(d.id));P.openLead=d=>leadPanel(d.id);
P.saveLead=f=>{const v=k=>f[k].value.trim();if(!v("first"))return $("#fErr").textContent="Please enter the child’s name.";const phone=normPhone(v("phone"));if(!phone)return $("#fErr").textContent="Please enter a 10-digit phone number.";
  const data={first:v("first"),last:v("last"),parent:v("parent"),phone,email:v("email"),source:f.source.value,trial:f.trial.value,trialTime:f.trial.value?f.trialTime.value:"",trialEnd:f.trialEnd.value,notes:v("notes")};if(f.smsOk)data.smsOk=f.smsOk.checked;
  const lp=v("lpin");if(lp&&!/^\d{1,8}$/.test(lp))return $("#fErr").textContent="PIN must be 1 to 8 digits.";if(lp&&(D.S.some(x=>x.pin===lp)||D.L.some(x=>x.pin===lp&&x.id!==f.dataset.id)))return $("#fErr").textContent="That PIN is already used. Pick a different one.";
  data.pin=lp||(data.trial?newPin():"");if(!data.pin)delete data.pin;
  if(data.trialEnd&&data.trial&&data.trialEnd<data.trial)return $("#fErr").textContent="Trial end must be after the trial date.";
  if(!f.dataset.id){const l=Object.assign({id:uid("l"),status:data.trial?"Trial Booked":"New Lead",created:today()},data);D.L.unshift(l);save();PE.tab="leads";if(view!=="people")location.hash="people";else render();leadPanel(l.id);toast("Lead added.",()=>{D.L.splice(D.L.indexOf(l),1);closePanel()})}
  else{const l=lead(f.dataset.id);Object.assign(l,data);if(data.trial&&l.status==="New Lead")l.status="Trial Booked";if(!data.trial&&l.status==="Trial Booked"&&!tVisits(l).length)l.status="New Lead";save();render();leadPanel(l.id);toast("Saved.")}};
P.leadStat=d=>{const l=lead(d.id),old=l.status;l.status=d.s;if(!l.pin&&["Trial Booked","Trial Done","Follow Up"].includes(d.s))l.pin=newPin();(l.stAt||(l.stAt={}))[d.s]=today();save();render();leadPanel(l.id);toast(name(l)+" → "+d.s,()=>{l.status=old})};
/* right after a lead becomes a student: agreements and payment method in one place */
function enrollNext(id){const s=byId(id);if(!s)return;const bill=canP("billing");
  sheet(`<h3 style="font-size:22px">🎉 ${esc(s.first)} is now a student</h3><p class="mut" style="margin:2px 0 6px">Finish setting up the account:</p>
  <div class="list">
    <div class="li"><div class="t"><b>📝 Agreement</b><small>Send the membership agreement or waiver to sign</small></div><button class="btn sm blu" data-a="enAgr" data-id="${s.id}">Add agreement</button></div>
    ${bill?`<div class="li"><div class="t"><b>💳 Payment method</b><small>${s.email?"Card or bank for tuition — the family types it on Stripe’s secure page":"Add the family’s email first (Edit), then set up payment"}</small></div>${s.email?`<span class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-a="payLink" data-id="${s.id}" data-send="1">📨 Send link</button><button class="btn sm" data-a="payDesk" data-id="${s.id}">🖥️ At desk</button></span>`:""}</div>`:""}
  </div><button class="btn" style="width:100%;margin-top:10px" data-sx>Done for now</button>`)}
P.enAgr=d=>{closeSheet();closePanel();P.agNew(d)};
P.enroll=d=>{const l=lead(d.id);studentForm({first:l.first,last:l.last,parent:l.parent,phone:l.phone,email:l.email,notes:l.notes,pin:l.pin,dob:l.dob||"",addr:l.addr||"",sms:!!l.smsOk},l.id)};

/* ================= ATTENDANCE ================= */
let AD=null;
V.attendance=()=>{const day=AD||today(),list=D.A.filter(a=>a.ts.slice(0,10)===day);
  const cls=classesOn(day),other=list.filter(a=>!cls.some(c=>c.id===a.cid));
  const days=[...Array(14)].map((_,i)=>addDays(day,i-13)).filter(d=>parseD(d).getDay()!==0);const cn=days.map(d=>D.A.filter(a=>a.ts.slice(0,10)===d).length),mx=Math.max(1,...cn);
  const chip=a=>{const s=byId(a.sid);return s?`<span class="chip">${sw(s.belt)}<span data-a="openStudent" data-id="${s.id}" style="cursor:pointer">${esc(name(s))}</span>${a.over?'<span class="tag r">over limit</span>':""}<time>${tsTime(a.ts)}</time><button data-a="rmAtt" data-sid="${a.sid}" data-ts="${a.ts}" aria-label="Remove ${esc(name(s))}">✕</button></span>`:""};
  return ["Attendance",`
  <div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="adDay" data-n="-1" aria-label="Previous day">‹</button><input type="date" value="${day}" data-ch="adPick" aria-label="Pick a date" style="width:auto"><button class="btn sm" data-a="adDay" data-n="1" aria-label="Next day">›</button>${day!==today()?'<button class="btn sm" data-a="adToday">Today</button>':""}
    <form class="row sp" data-form="adAdd" style="flex:1 1 300px;justify-content:flex-end"><input name="n" list="dlStu" placeholder="Check someone in…" aria-label="Student name" style="max-width:280px"><button class="btn blu">Add</button></form></div>
  <datalist id="dlStu">${ACT().map(s=>`<option value="${esc(name(s))}">`).join("")}</datalist>
  <div class="grid2"><div class="card"><div class="ch"><h2>${fmtD(day,{weekday:"long",month:"short",day:"numeric"})}</h2><span class="tag b">${list.length} check-ins</span></div>
    ${cls.map(c=>{const a=list.filter(x=>x.cid===c.id);return `<div style="padding:12px 0;border-top:1px solid var(--line)"><div class="row"><span class="dot" style="background:${cCol(c)}"></span><b>${esc(cName(c))}</b><span class="mut sm">${t12(c.start)}</span><span class="sp mut sm">${a.length} here</span></div>${a.length?`<div class="chips" style="margin-top:8px">${a.map(chip).join("")}</div>`:""}</div>`}).join("")||""}
    ${other.length?`<div style="padding:12px 0;border-top:1px solid var(--line)"><b>Other</b><div class="chips" style="margin-top:8px">${other.map(chip).join("")}</div></div>`:""}
    ${!cls.length&&!other.length?'<p class="empty">No classes on this day.</p>':""}</div>
  <div class="card"><div class="ch"><h2>Last 2 weeks</h2></div><div class="trend">${days.map((d,i)=>`<div class="${d===day?"on":""}" title="${fmtD(d)}: ${cn[i]}"><i style="height:${cn[i]/mx*90}%"></i><span>${parseD(d).getDate()}</span></div>`).join("")}</div>
    <p class="mut sm" style="margin:8px 0 0">Average ${Math.round(cn.reduce((a,b)=>a+b,0)/cn.length)} check-ins a day.</p></div></div>`]};
P.adDay=d=>{AD=addDays(AD||today(),+d.n);render()};P.adToday=()=>{AD=null;render()};IN.adPick=t=>{if(t.value){AD=t.value;render()}};
P.adAdd=f=>{const v=f.n.value.trim().toLowerCase(),s=ACT().find(x=>name(x).toLowerCase()===v);if(!s)return toast("Pick a name from the list.");const day=AD||today();const ts=day===today()?nowTs():day+"T"+(classFor(s,day+"T16:00")?.start||"16:00");if(checkIn(s.id,ts,true)){toast(name(s)+" checked in."+(CK.alerts&&CK.alerts.length?" · "+CK.alerts.map(a=>a.t).join(", "):""));render()}else toast(name(s)+" is already checked in that day.")};
P.rmAtt=d=>{const i=D.A.findIndex(a=>a.sid===d.sid&&a.ts===d.ts);if(i<0)return;const [g]=D.A.splice(i,1);save();render();toast("Removed "+name(byId(d.sid))+"’s check-in.",()=>D.A.push(g))};

/* ================= FACE CHECK-IN ================= */
const FX={lib:null,ks:null,es:null,timer:0,skip:{},streak:{id:null,n:0},live:null,ct:0};
const FLVL={strict:.4,normal:.45,relaxed:.5};
function faceLib(){if(FX.lib)return FX.lib;FX.lib=new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="vendor/face-api.js";
  sc.onload=async()=>{try{const f=window.faceapi;try{await f.tf.setBackend("webgl")}catch(e){}await f.tf.ready();const wm=async n=>{const [sp,tx]=await Promise.all([fetch("models/"+n+".specs.json").then(r=>r.json()),fetch("models/"+n+".b64.txt").then(r=>r.text())]);const bin=atob(tx.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return f.tf.io.decodeWeights(u.buffer,sp)};
    const [w1,w2,w3]=await Promise.all(["tiny_face_detector_model","face_landmark_68_model","face_recognition_model"].map(wm));f.nets.tinyFaceDetector.loadFromWeightMap(w1);f.nets.faceLandmark68Net.loadFromWeightMap(w2);f.nets.faceRecognitionNet.loadFromWeightMap(w3);ok(f)}catch(e){FX.lib=null;no(e)}};
  sc.onerror=()=>{FX.lib=null;no(new Error("load"))};document.head.appendChild(sc)});return FX.lib}
async function faceRead(input){const f=await faceLib();const r=await f.detectSingleFace(input,new f.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.5})).withFaceLandmarks().withFaceDescriptor();return r?{d:Array.from(r.descriptor,x=>Math.round(x*1e4)/1e4),score:r.detection.score}:null}
const hasFace=s=>!!(s.face&&s.face.d&&s.face.d.length);
function faceMatch(desc){const thr=FLVL[D.cfg.faceLvl||"normal"],out=[];
  for(const s of ACT()){if(!hasFace(s))continue;let m=9;for(const v of s.face.d){let t=0;for(let i=0;i<128;i++){const x=v[i]-desc[i];t+=x*x}m=Math.min(m,Math.sqrt(t))}out.push({s,d:m})}
  out.sort((a,b)=>a.d-b.d);const best=out[0]&&out[0].d<thr?out[0]:null;return{best,alts:best?out.slice(1,3).filter(o=>o.d<thr+.05):[]}}
async function camOpen(video){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("nocam");
  const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:640},height:{ideal:480}},audio:false});video.srcObject=st;try{await video.play()}catch(e){}return st}
function kCamStop(){clearTimeout(FX.timer);FX.timer=0;if(FX.ks){FX.ks.getTracks().forEach(t=>t.stop());FX.ks=null}}
function eCamStop(){clearTimeout(FX.et);if(FX.es){FX.es.getTracks().forEach(t=>t.stop());FX.es=null}}
function imgOf(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u})}

/* ---- kiosk ---- */
function kCamHTML(){const n=ACT().filter(hasFace).length;
  if(!n)return `<div class="kcam off"><p>No faces are set up yet.<br><small>Open a student’s profile → <b>Face check-in</b> to add one.</small></p></div>`;
  return FX.live===false?`<div class="kcam off"><p>Take a quick selfie to check in.</p><label class="btn pri kshot">Take a photo<input type="file" accept="image/*" capture="user" data-ch="kPhoto" hidden></label><small class="kcs" id="kCs"></small></div><div id="kConf"></div>`
  :`<div class="kcam"><video id="kVid" playsinline muted autoplay></video><span class="kring"></span><small class="kcs" id="kCs">Starting camera…</small></div><div id="kConf"></div>`}
function kStat(t){const e=$("#kCs");if(e)e.textContent=t}
async function kCamStart(){if(!K.cam||K.step!=="pad"||FX.live===false||!ACT().some(hasFace))return;const v=$("#kVid");if(!v)return;
  kStat("Starting camera…");try{FX.ks=await camOpen(v);FX.live=true}catch(e){FX.live=false;kRender();return}
  kStat("Loading face check-in…");try{await faceLib()}catch(e){kStat("Face check-in couldn’t load. Use the Name / PIN tab.");return}
  kStat("Look at the camera");FX.streak={id:null,n:0};kLoop()}
async function kLoop(){clearTimeout(FX.timer);if(!K.cam||K.step!=="pad"||!FX.ks||view!=="checkin")return;const v=$("#kVid");if(!v)return;
  if(K.conf){FX.timer=setTimeout(kLoop,500);return}
  try{const r=v.readyState>=2?await faceRead(v):null;if(!FX.ks||K.conf||K.step!=="pad")return;
    if(!r){kStat("Look at the camera");FX.streak={id:null,n:0}}
    else{const m=faceMatch(r.d);const b=m.best&&!(FX.skip[m.best.s.id]>Date.now())?m.best:null;
      if(!b){kStat(m.best?"Look at the camera":"We don’t know this face yet. Try again, or use the Name / PIN tab.");FX.streak={id:null,n:0}}
      else{FX.streak=FX.streak.id===b.s.id?{id:b.s.id,n:FX.streak.n+1}:{id:b.s.id,n:1};
        if(FX.streak.n>=2){K.conf={id:b.s.id,alts:m.alts.map(a=>a.s.id)};kConf()}else kStat("Hold still…")}}}catch(e){kStat("Camera stopped. Use the Name / PIN tab.");return}
  FX.timer=setTimeout(kLoop,300)}
function kConf(){const el=$("#kConf");if(!el)return;if(!K.conf){el.innerHTML="";return}const t=today(),s=byId(K.conf.id),alts=K.conf.alts.map(byId).filter(Boolean);
  const btn=(x,main)=>`<button class="${main?"kyes":"kalt2"}" data-a="kYes" data-id="${x.id}"><span class="bdot" style="background:${bBg(x.belt)}"></span><span class="kn">${esc(name(x))}<small>${checkedOn(x.id,t)?"Already checked in today":main?"Tap to check in":esc(bOf(x.belt).name)}</small></span></button>`;
  el.innerHTML=`<div class="kconf"><p class="klabel">Is this you?</p>${btn(s,true)}${alts.length?`<p class="klabel" style="font-weight:500;margin:4px 0 0">Or are you…</p>${alts.map(x=>btn(x)).join("")}`:""}<button class="btn" data-a="kNo">Not me</button></div>`;
  kStat("");clearTimeout(FX.ct);FX.ct=setTimeout(()=>{if(K.conf){K.conf=null;kConf();kStat("Look at the camera")}},12000)}
P.kYes=d=>{clearTimeout(FX.ct);K.conf=null;kCamStop();K.done=[kci(d.id)];K.step="wel";kRender()};
P.kNo=()=>{clearTimeout(FX.ct);if(K.conf){FX.skip[K.conf.id]=Date.now()+8000;K.conf.alts.forEach(id=>FX.skip[id]=Date.now()+8000)}K.conf=null;FX.streak={id:null,n:0};kConf();kStat("Okay! Look at the camera again, or use the Name / PIN tab.")};
P.kTab=d=>{if((d.t==="face")===K.cam)return;K.cam=d.t==="face";K.q="";K.conf=null;if(CLOUD)pref("kCam",K.cam?"1":"0");else{D.cfg.kCam=K.cam;save()}kCamStop();kRender()};
IN.kPhoto=async t=>{const f=t.files[0];t.value="";if(!f)return;kStat("Checking…");try{const r=await faceRead(await imgOf(f));if(!r)return kStat("No face found. Try again, a little closer.");const m=faceMatch(r.d);if(!m.best)return kStat("We don’t know this face yet. Try again, or use the Name / PIN tab.");K.conf={id:m.best.s.id,alts:m.alts.map(a=>a.s.id)};kConf()}catch(e){kStat("Face check-in couldn’t load. Use the Name / PIN tab.")}};

/* ---- enrollment ---- */
const EN={id:null,d:[],ok:false};
function faceSetup(id){const s=byId(id);if(!s)return;Object.assign(EN,{id,d:[],ok:false});eCamStop();
  panel(`<div class="ch"><h2>Face check-in · ${esc(s.first)}</h2><button class="btn sm" data-a="faceBack" data-id="${id}">Back</button></div>
  <p class="mut sm" style="margin:0">Only a face code (numbers) is saved — no photos. You can remove it any time.</p>
  <label class="chk" style="align-items:flex-start;gap:10px;font-weight:500"><input type="checkbox" id="fCons" data-ch="fCons">A parent or guardian of ${esc(s.first)} gave permission to use their face for check-in.</label>
  <div id="fBody"><p class="mut sm">Check the box above to continue.</p></div>`)}
function fBody(){const b=$("#fBody");if(!b)return;if(!EN.ok){b.innerHTML='<p class="mut sm">Check the box above to continue.</p>';return}
  b.innerHTML=`<div class="fcam"><video id="fVid" playsinline muted autoplay></video><span class="kring"></span></div>
  <div class="fprog"><b id="fN">${EN.d.length}</b> / 5 face samples <small class="mut" id="fMsg">Starting camera…</small></div><div class="bar"><i id="fBar" style="width:${EN.d.length*20}%"></i></div>
  <p class="mut sm" style="margin:0">Have ${esc(byId(EN.id).first)} look at the camera and slowly turn their head a little left and right. Good light on the face helps.</p>
  <label class="btn" style="justify-content:center">Or use photos (3–5)<input type="file" accept="image/*" multiple data-ch="fFiles" hidden></label>
  <div class="row"><button class="btn" data-a="fRestart">Start over</button><button class="btn pri sp" data-a="fSave" id="fSave" ${EN.d.length>=3?"":"disabled"}>Save</button></div>`;fStart()}
function fUpd(msg){const n=EN.d.length;if($("#fN"))$("#fN").textContent=n;if($("#fBar"))$("#fBar").style.width=Math.min(100,n*20)+"%";if($("#fSave"))$("#fSave").disabled=n<3;if(msg!=null&&$("#fMsg"))$("#fMsg").textContent=msg}
async function fStart(){const v=$("#fVid");if(!v)return;try{FX.es=await camOpen(v)}catch(e){v.parentNode.outerHTML='<div class="kcam off" style="min-height:120px"><p style="color:#fff">The camera isn’t available here. Use <b>photos</b> below — take 3–5 clear photos of the face (a phone camera works).</p></div>';fUpd("");return}
  fUpd("Loading…");try{await faceLib()}catch(e){fUpd("Couldn’t load face check-in.");return}fUpd("Look at the camera");fLoop()}
async function fLoop(){clearTimeout(FX.et);const v=$("#fVid");if(!v||!FX.es||EN.d.length>=5)return;
  try{const r=v.readyState>=2?await faceRead(v):null;if(r&&r.score>.7){EN.d.push(r.d);fUpd(EN.d.length>=5?"Done! Tap Save.":"Got it — turn a little");}else fUpd(r?"Move closer / better light":"Look at the camera")}catch(e){fUpd("Camera stopped.");return}
  if(EN.d.length<5)FX.et=setTimeout(fLoop,700);else eCamStop()}
IN.fCons=t=>{EN.ok=t.checked;if(!EN.ok){eCamStop();EN.d=[]}fBody()};
IN.fFiles=async t=>{const fs=[...t.files];t.value="";if(!fs.length)return;fUpd("Reading photos…");let got=0;try{for(const f of fs.slice(0,6)){const r=await faceRead(await imgOf(f));if(r&&EN.d.length<5){EN.d.push(r.d);got++}}}catch(e){return fUpd("Couldn’t load face check-in.")}fUpd(got?`Found a face in ${got} of ${fs.length} photo${fs.length>1?"s":""}.`:"No face found. Use clear, front-facing photos.")};
P.fRestart=()=>{EN.d=[];eCamStop();fBody()};
P.fSave=()=>{const s=byId(EN.id);if(!s||EN.d.length<3)return;const old=s.face;s.face={d:EN.d.slice(0,5),at:today(),consent:today()};eCamStop();save();studentPanel(s.id);toast(`Face check-in is on for ${s.first}.`,()=>{s.face=old})};
P.faceBack=d=>{eCamStop();studentPanel(d.id)};P.faceSetup=d=>faceSetup(d.id);
P.faceRm=d=>{const s=byId(d.id),old=s.face;delete s.face;save();studentPanel(s.id);toast(`Removed ${s.first}’s face data.`,()=>{s.face=old})};
IN.faceLvl=t=>{D.cfg.faceLvl=t.value;save();toast("Saved.")};
P.faceWipe=()=>sheet(`<h3 style="font-size:22px">Delete all face data?</h3><p class="mut" style="margin:0">Every student will need to set up face check-in again. Name and PIN check-in keep working.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="faceWipeGo" data-go>Delete all</button></div>`);
P.faceWipeGo=()=>{const kept=D.S.filter(hasFace).map(s=>[s,s.face]);kept.forEach(([s])=>delete s.face);save();closeSheet();render();toast("All face data deleted.",()=>kept.forEach(([s,f])=>s.face=f))};

/* ================= BELTS ================= */
/* ---- Belt editor ---- */
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||"")?c:"#888888";
function beltEditor(){const B=BL(),cnt=id=>D.S.filter(s=>s.belt===id).length;
  panel(`<div class="ch"><h2>Belts</h2><button class="btn sm" data-close>Done</button></div>
  <p class="mut sm" style="margin:0 0 6px">Order goes from first belt (top) to highest (bottom). <b>Pass</b> moves a student to the next belt on this list. “Classes” is how many classes a student needs <i>at that belt</i> before testing — leave blank to use the default (${D.cfg.req}).</p>
  <div class="bed">${B.map((b,i)=>`<div class="bedr">
    <div class="bed1"><span class="bedm"><button class="btn sm ghost" data-a="bltMv" data-i="${i}" data-n="-1" ${i?"":"disabled"} aria-label="Move ${esc(b.name)} up">↑</button><button class="btn sm ghost" data-a="bltMv" data-i="${i}" data-n="1" ${i<B.length-1?"":"disabled"} aria-label="Move ${esc(b.name)} down">↓</button></span><span class="bnum">${i+1}</span>
    <input class="bedn" value="${esc(b.name)}" data-ch="bltName" data-i="${i}" aria-label="Belt name"><button class="btn sm ghost" data-a="bltDel" data-i="${i}" aria-label="Remove ${esc(b.name)}">✕</button></div>
    <div class="bed2"><span class="bedc"><span class="bsw lg" style="background:${bBg(b.id)}"></span><input type="color" value="${hex(b.color)}" data-ch="bltCol" data-k="color" data-i="${i}" aria-label="Color for ${esc(b.name)}">${b.color2?`<input type="color" value="${hex(b.color2)}" data-ch="bltCol" data-k="color2" data-i="${i}" aria-label="Second color for ${esc(b.name)}"><button class="btn sm ghost" data-a="bltTwo" data-i="${i}">No stripe</button>`:`<button class="btn sm ghost" data-a="bltTwo" data-i="${i}">+ Stripe</button>`}</span><label class="bedq"><input type="number" min="0" max="9" value="${b.bars||""}" placeholder="0" data-ch="bltBars" data-i="${i}" aria-label="Degree stripes" style="width:56px!important"><small>degree bars</small></label><label class="bedq"><select data-ch="bltProg" data-i="${i}" aria-label="Program for ${esc(b.name)}" style="width:auto!important;min-height:36px"><option value="">Program —</option>${D.cfg.programs.map(p=>`<option ${p.name===b.prog?"selected":""}>${esc(p.name)}</option>`).join("")}</select></label>
    ${i<B.length-1?`<label class="bedq"><input type="number" min="1" value="${b.req||""}" placeholder="${D.cfg.req}" data-ch="bltReq" data-i="${i}" aria-label="Classes needed at ${esc(b.name)}"><small>classes to test</small></label>`:`<span class="bedq mut sm">Top belt</span>`}</div>
  </div>`).join("")}</div>
  <form class="row" data-form="bltAdd" style="margin-top:12px"><input name="v" placeholder="Add a belt (e.g. Yellow Stripe)…" style="flex:1"><input type="color" name="c" value="#888888" aria-label="Color" class="cpick"><button class="btn blu">Add</button></form>
  <label class="row sm bedq" style="margin-top:14px">Default classes before testing <input type="number" min="1" value="${D.cfg.req}" data-ch="bltDef"></label>`)}
function beltRe(){save();const y=$("#pan").scrollTop;beltEditor();$("#pan").scrollTop=y;if(view==="belts"||view==="settings"||view==="people")render()}
P.beltEd=()=>beltEditor();
IN.bltName=t=>{const v=t.value.trim();if(!v){t.value=BL()[+t.dataset.i].name;return}BL()[+t.dataset.i].name=v;beltRe()};
IN.bltCol=t=>{BL()[+t.dataset.i][t.dataset.k]=t.value;beltRe()};
IN.bltReq=t=>{BL()[+t.dataset.i].req=Math.max(0,parseInt(t.value)||0);beltRe();toast("Saved.")};
IN.bltDef=t=>{D.cfg.req=Math.max(1,parseInt(t.value)||1);beltRe();toast("Saved.")};
P.bltTwo=d=>{const b=BL()[+d.i];if(b.color2)delete b.color2;else b.color2="#111111";beltRe()};
IN.bltBars=t=>{const b=BL()[+t.dataset.i],n=Math.max(0,Math.min(9,parseInt(t.value)||0));if(n)b.bars=n;else delete b.bars;beltRe()};
IN.bltProg=t=>{BL()[+t.dataset.i].prog=t.value;beltRe()};
P.bltMv=d=>{const B=BL(),i=+d.i,j=i+(+d.n);if(j<0||j>=B.length)return;[B[i],B[j]]=[B[j],B[i]];beltRe()};
P.bltAdd=f=>{const v=f.v.value.trim();if(!v)return;if(BL().some(b=>b.name.toLowerCase()===v.toLowerCase()))return toast("That belt is already on the list.");BL().push({id:uid("b"),name:v,color:f.c.value,req:0});beltRe();toast(`Added “${v}” at the end. Use ↑ to move it.`)};
P.bltDel=d=>{const B=BL(),i=+d.i,b=B[i],n=D.S.filter(s=>s.belt===b.id).length;if(B.length<2)return toast("Keep at least one belt.");if(n)return toast(`${n} student${n>1?"s are":" is"} at ${b.name}. Move them to another belt first.`);B.splice(i,1);beltRe();toast(`Removed “${b.name}”.`,()=>{B.splice(i,0,b);beltRe()})};

let BF="ready",BQ="";
function promote(s){const prev={belt:s.belt,since:s.since,hist:s.hist.slice(),prog:s.prog};const nx=bNext(s.belt);if(nx){s.belt=nx.id;if(nx.prog&&nx.prog!==s.prog&&D.cfg.programs.some(p=>p.name===nx.prog)){logH(s,`Program changed to ${nx.prog}`);s.prog=nx.prog}}s.since=today();s.hist.push({belt:s.belt,date:today()});D.promo.push({sid:s.id,date:today(),belt:s.belt});logH(s,`Promoted to ${bOf(s.belt).name}`);
  return ()=>{Object.assign(s,prev);const i=D.promo.map(p=>p.sid).lastIndexOf(s.id);if(i>=0)D.promo.splice(i,1)}}
V.belts=()=>{if(BQ)setTimeout(btFilter,0);let L=ACT().filter(canTest);if(BF==="ready")L=L.filter(isReady);L.sort((a,b)=>sinceCount(b)-sinceCount(a));const pr=D.promo.filter(p=>p.date===today());
  return ["Belt Testing Eligibility",`<p class="mut" style="margin:0 0 14px">Each belt needs a set number of classes since the last promotion. Tap <b>Pass</b> to move a student up one belt.</p>
  <div class="row" style="margin-bottom:12px"><div class="seg"><button data-a="bF" data-f="ready" aria-pressed="${BF==="ready"}">Ready <span class="mut">${ACT().filter(isReady).length}</span></button><button data-a="bF" data-f="all" aria-pressed="${BF==="all"}">Everyone</button><button data-a="bF" data-f="level" aria-pressed="${BF==="level"}">By level</button></div><button class="btn pri sp" data-a="passAll" ${ACT().some(isReady)?"":"disabled"}>Pass all ready</button><input class="inp btq" type="search" placeholder="Search a student" data-in="btQ" value="${esc(BQ)}" aria-label="Search students"></div>
  ${BF==="level"?`<div class="lvwrap">${lvHTML()}</div>`:`<div class="card">${L.length?L.map(s=>{const n=sinceCount(s),R=reqOf(s);return `<div class="tcard" data-nm="${esc(name(s).toLowerCase())}"${BQ&&!name(s).toLowerCase().includes(BQ.toLowerCase())?" hidden":""}><div class="tname">${sw(s.belt)}<span data-a="openStudent" data-id="${s.id}" style="cursor:pointer">${esc(name(s))}<br><small class="mut" style="font-weight:500">${bName(s.belt)} → ${esc(bNext(s.belt).name)} · since ${dLong(s.since)}</small></span></div><div class="tprog"><div class="bar"><i class="${n>=R?"full":""}" style="width:${Math.min(100,n/R*100)}%"></i></div><span>${n} / ${R} classes</span></div><button class="btn ${n>=R?"pri":""}" data-a="pass" data-id="${s.id}">Pass ✓</button></div>`}).join(""):'<p class="empty">No one is ready yet. Switch to “Everyone” to see progress.</p>'}</div>`}
  <div class="card"><div class="ch"><h2>Promoted today</h2></div>${pr.length?`<div class="chips">${pr.map(p=>{const s=byId(p.sid);return s?`<span class="chip" style="padding-right:12px">${sw(p.belt)}${esc(name(s))} · <b style="color:var(--ok)">${bName(p.belt)}</b></span>`:""}).join("")}</div>`:'<p class="mut" style="margin:0">No promotions yet today.</p>'}</div>`,`<button class="btn" data-a="beltEd">Edit belts</button>`]};
P.bF=d=>{BF=d.f;render()};
/* search: hide rows that don't match (no redraw, so typing stays smooth) */
IN.btQ=t=>{BQ=t.value.trim();btFilter()};
function btFilter(){const q=BQ.toLowerCase();document.querySelectorAll("#page .tcard[data-nm]").forEach(r=>{r.hidden=!!q&&!r.dataset.nm.includes(q)});
  document.querySelectorAll("#page details.lvsum").forEach(d=>{let n=0;d.querySelectorAll(".li[data-nm]").forEach(r=>{const ok=!q||r.dataset.nm.includes(q);r.hidden=!ok;if(ok)n++});d.hidden=!!q&&!n;if(q&&n)d.open=true})}
IN.bsQ=t=>{const q=t.value.trim().toLowerCase();document.querySelectorAll("#sheet details.lvsum").forEach(d=>{let n=0;d.querySelectorAll(".li[data-nm]").forEach(r=>{const ok=!q||r.dataset.nm.includes(q);r.hidden=!ok;if(ok)n++});d.hidden=!!q&&!n;if(q&&n)d.open=true})};
/* By level: pass right from the list */
P.passSum=d=>{const s=byId(d.id);if(!s)return;if(!$("#sheet").classList.contains("on")){const y=scrollY,u=promote(s);save();render();btFilter();scrollTo(0,y);return toast(`🎉 ${name(s)} is now ${bOf(s.belt).name} Belt!`,()=>{u();save();render();btFilter();scrollTo(0,y)})}const open=[...document.querySelectorAll("#sheet details.lvsum[open]")].map(x=>x.dataset.p),q=($("#sheet [data-in=bsQ]")||{}).value||"",box=$("#sheet").firstElementChild,sc=box?box.scrollTop:0;
  const u=promote(s);save();render();attSummary(ATS.sids,{open,q,sc});toast(`🎉 ${name(s)} is now ${bOf(s.belt).name} Belt!`,()=>{u();save();render();if($("#sheet").classList.contains("on"))attSummary(ATS.sids,{open,q})})};
P.pass=d=>{const s=byId(d.id),u=promote(s);save();render();toast(`🎉 ${name(s)} is now ${bOf(s.belt).name} Belt!`,u)};
P.passAll=()=>{const L=ACT().filter(isReady);if(!L.length)return;sheet(`<h3 style="font-size:22px">Pass ${L.length} students?</h3><p class="mut" style="margin:0">${L.map(s=>esc(s.first)).join(", ")}</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="passAllGo" data-go>Pass all</button></div>`)};
P.passAllGo=()=>{const L=ACT().filter(isReady),us=L.map(promote);save();closeSheet();render();toast(`🎉 ${L.length} students promoted.`,()=>us.reverse().forEach(u=>u()))};

/* ================= CALENDAR ================= */
const CAL={mode:"week",date:null,show:{classes:true,appts:true,events:true}};
try{const v=JSON.parse(localStorage.getItem("amaHub.cal")||"null");if(v){if(["day","week","month"].includes(v.mode))CAL.mode=v.mode;if(v.show)Object.assign(CAL.show,v.show)}}catch(e){}
const calKeep=()=>{try{localStorage.setItem("amaHub.cal",JSON.stringify({mode:CAL.mode,show:CAL.show}))}catch(e){}};
const weekStart=n=>{const d=parseD(today());d.setDate(d.getDate()-((d.getDay()+6)%7)+7*n);return ymd(d)};
const wkStartOf=s=>{const d=parseD(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
const APPTC="#0e8a7a";
function calItems(d,opt={}){const out=[],sh=CAL.show;
  if(sh.events)D.E.filter(e=>e.date===d).forEach(e=>out.push({k:"event",t:e.start||"",e:e.end||"",title:e.title,sub:e.place||"",a:"openEvent",id:e.id,c:"var(--red)"}));
  if(sh.appts){D.S.forEach(s=>(s.tasks||[]).filter(x=>x.date===d).forEach(x=>out.push({k:"appt",t:x.time||"",e:"",title:x.title,sub:name(s)+(x.with?" · with "+x.with:""),a:"calTask",id:s.id,done:x.done,c:APPTC})));
    (D.appts||[]).filter(x=>x.date===d).forEach(x=>out.push({k:"appt",t:x.time||"",e:x.end||"",title:x.title,sub:[x.who,x.with&&"with "+x.with].filter(Boolean).join(" · "),a:"apptEdit",id:x.id,done:x.done,c:APPTC}));
    BKS().filter(b=>b.date===d&&b.status==="booked"&&!b.lid).forEach(b=>out.push({k:"appt",t:b.start,e:b.end,title:((bkType(b.type)||{}).ic||"📅")+" "+b.tname,sub:b.kid,a:"bkOpen",id:b.id,c:"#1d4ed8"}));
    D.L.filter(l=>l.trial&&l.trial.slice(0,10)===d&&l.status!=="Enrolled"&&l.status!=="Lost").forEach(l=>{const ns=isNoShow(l),ok=showedOn(l,d);out.push({k:"appt",t:l.trialTime||"",e:"",title:ns?"Trial · No-show":ok?"Trial ✓ showed up":"Trial class",sub:name(l),a:"openLead",id:l.id,c:ns?"#d6262d":ok?"#137a3e":"#c77700"})})}
  if(sh.classes&&!opt.noClasses)classesOn(d).forEach(c=>out.push({k:"class",t:c.start,e:c.end,title:cName(c),sub:"",a:"editClass",id:c.id,c:cCol(c)}));
  return out.sort((x,y)=>(x.t||"00:00").localeCompare(y.t||"00:00")||(x.k==="class")-(y.k==="class"))}
const tRange=(a,b)=>{if(!b)return t12(a);const x=t12(a),y=t12(b);return x.slice(-2)===y.slice(-2)?x.slice(0,-3)+"–"+y:x+" – "+y};
const chipH=i=>`<button class="cl ${i.k}" style="--c:${i.c}" data-a="${i.a}" data-id="${i.id}"><b style="${i.done?"text-decoration:line-through;opacity:.6":""}">${i.k==="event"?"★ ":""}${esc(i.title)}</b><span>${i.t?tRange(i.t,i.e):"Any time"}</span>${i.sub?`<span class="cs">${esc(i.sub)}</span>`:""}</button>`;
V.calendar=()=>{const t=today(),d=CAL.date||t,m=CAL.mode;let range="",body="";
  if(m==="day"){range=fmtD(d,{weekday:"long",month:"long",day:"numeric",year:"numeric"});const L=calItems(d);
    body=`<div class="card dayv">${L.length?L.map(i=>`<div class="drow"><time>${i.t?t12(i.t):"—"}</time>${chipH(i)}</div>`).join(""):'<p class="empty">Nothing scheduled.</p>'}</div>`}
  if(m==="week"){const ws=wkStartOf(d),days=[0,1,2,3,4,5,6].map(i=>addDays(ws,i));range=`${fmtD(days[0])} – ${fmtD(days[6],{month:"short",day:"numeric",year:"numeric"})}`;
    body=`<div class="week">${days.map(x=>`<div class="day ${x===t?"today":""}"><h3><button class="dlink" data-a="calDay" data-d="${x}">${DAYS[parseD(x).getDay()]} <b>${parseD(x).getDate()}</b></button></h3>${calItems(x).map(chipH).join("")}</div>`).join("")}</div>`}
  if(m==="month"){const f=parseD(d);f.setDate(1);const first=ymd(f),start=wkStartOf(first),mo=first.slice(0,7);range=fmtD(first,{month:"long",year:"numeric"});
    const cells=[...Array(42)].map((_,i)=>addDays(start,i)),rows=cells[35].slice(0,7)>mo?5:6;
    body=`<div class="mgrid"><div class="mhead">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=>`<span>${x}</span>`).join("")}</div><div class="mcells">${cells.slice(0,rows*7).map(x=>{const L=calItems(x,{noClasses:true}),nc=CAL.show.classes?classesOn(x).length:0;
      return `<button class="mc ${x.slice(0,7)!==mo?"out":""} ${x===t?"today":""}" data-a="calDay" data-d="${x}"><b>${parseD(x).getDate()}</b>${L.slice(0,3).map(i=>`<span class="mi" style="--c:${i.c}">${i.t?`<i>${t12(i.t).replace(":00","").replace(" ","").toLowerCase()}</i> `:""}${esc(i.title)}</span>`).join("")}${L.length>3?`<span class="mm">+${L.length-3} more</span>`:""}${nc?`<span class="mcls">${nc} class${nc>1?"es":""}</span>`:""}<span class="mdots">${L.slice(0,4).map(i=>`<i style="background:${i.c}"></i>`).join("")}</span></button>`}).join("")}</div></div>`}
  const isNow=m==="day"?d===t:m==="week"?wkStartOf(d)===wkStartOf(t):d.slice(0,7)===t.slice(0,7);
  return ["Calendar",`<div class="calbar"><div class="seg">${[["day","Day"],["week","Week"],["month","Month"]].map(([k,l])=>`<button data-a="calMode" data-m="${k}" aria-pressed="${m===k}">${l}</button>`).join("")}</div>
    <div class="row calnav"><button class="btn sm" data-a="calMove" data-n="-1" aria-label="Previous">‹</button><b>${range}</b><button class="btn sm" data-a="calMove" data-n="1" aria-label="Next">›</button>${isNow?"":'<button class="btn sm" data-a="calToday">Today</button>'}</div>
    <div class="row calf">${[["classes","Classes"],["appts","Appointments"],["events","Events"]].map(([k,l])=>`<label class="chk"><input type="checkbox" data-ch="calShow" data-k="${k}" ${CAL.show[k]?"checked":""}><span class="dot" style="background:${k==="classes"?"#888":k==="appts"?APPTC:"var(--red)"}"></span>${l}</label>`).join("")}</div></div>
  ${body}<p class="mut sm" style="margin-top:12px">Classes repeat every week — tap one to change it. Appointments include student tasks with a date and lead trial classes.</p>`,
  `<button class="btn" data-a="newEvent">+ Event</button><button class="btn" data-a="newClass">+ Class</button><button class="btn pri" data-a="apptNew">+ Appointment</button>`]};
P.calMode=d=>{CAL.mode=d.m;calKeep();render()};P.calToday=()=>{CAL.date=null;render()};
P.calDay=d=>{CAL.date=d.d;CAL.mode="day";render();scrollTo(0,0)};
P.calMove=d=>{const n=+d.n,x=CAL.date||today();if(CAL.mode==="day")CAL.date=addDays(x,n);else if(CAL.mode==="week")CAL.date=addDays(x,7*n);else{const f=parseD(x);f.setDate(1);f.setMonth(f.getMonth()+n);CAL.date=ymd(f)}render()};
IN.calShow=t=>{CAL.show[t.dataset.k]=t.checked;calKeep();render()};
P.calTask=d=>{PE.ptab="tasks";studentPanel(d.id);PE.ptab="tasks";render()};
/* appointments */
function apptForm(x){const n=!x;x=Object.assign({title:"",date:CAL.date||today(),time:"",end:"",with:me()?.name||"",who:"",notes:""},x||{});
  panel(`<div class="ch"><h2>${n?"New appointment":"Edit appointment"}</h2><button class="btn sm" data-close>Close</button></div>
  <form class="form" data-form="apptSave" data-id="${x.id||""}"><label><span>What <span class="req">*</span></span><input name="title" value="${esc(x.title)}" placeholder="e.g. 2nd trial class, belt test review, parent meeting"></label>
  <div class="two"><label>Date<input name="date" type="date" value="${esc(x.date)}"></label><label>Start<input name="time" type="time" value="${esc(x.time)}"></label></div>
  <div class="two"><label>End<input name="end" type="time" value="${esc(x.end)}"></label><label>With (staff)<input name="with" list="staffDl3" value="${esc(x.with)}"></label></div><datalist id="staffDl3">${TEAM().filter(y=>y.status==="active").map(y=>`<option value="${esc(y.name)}">`).join("")}</datalist>
  ${n?`<label>Student (optional)<input name="stu" list="stuDl" placeholder="Type a name — adds it to their Appointments"></label><datalist id="stuDl">${ACT().map(s=>`<option value="${esc(name(s))}">`).join("")}</datalist>`:""}
  <label>Who (if not a student)<input name="who" value="${esc(x.who)}" placeholder="e.g. new family, vendor"></label>
  <label>Notes<textarea name="notes">${esc(x.notes||"")}</textarea></label><p class="err" id="fErr"></p>
  <div class="row">${n?"":`<button type="button" class="btn ghost" data-a="apptDel" data-id="${x.id}" style="color:var(--red)">Delete</button><label class="chk"><input type="checkbox" name="done" ${x.done?"checked":""}> Done</label>`}<button class="btn pri sp">${n?"Add":"Save"}</button></div></form>`)}
P.apptNew=()=>apptForm();P.apptEdit=d=>apptForm((D.appts||[]).find(x=>x.id===d.id));
P.apptSave=f=>{const v=k=>f[k]?f[k].value.trim():"",title=v("title");if(!title)return $("#fErr").textContent="What is the appointment?";const date=f.date.value||today();
  const stu=v("stu"),s=stu&&ACT().find(x=>name(x).toLowerCase()===stu.toLowerCase());if(stu&&!s)return $("#fErr").textContent="Pick a student from the list, or leave it blank.";
  if(s){(s.tasks||(s.tasks=[])).push({id:uid("t"),title,date,time:f.time.value,with:v("with"),done:false});logH(s,`Appointment added: ${title}`);save();closePanel();CAL.date=date;render();return toast(`Added to ${s.first}’s tasks.`)}
  const A=D.appts||(D.appts=[]),data={title,date,time:f.time.value,end:f.end.value,with:v("with"),who:v("who"),notes:v("notes"),done:f.done?f.done.checked:false};
  if(f.dataset.id)Object.assign(A.find(x=>x.id===f.dataset.id),data);else A.push(Object.assign({id:uid("ap")},data));save();closePanel();CAL.date=date;render();toast("Appointment saved.")};
P.apptDel=d=>{const A=D.appts,i=A.findIndex(x=>x.id===d.id),[x]=A.splice(i,1);save();closePanel();render();toast("Deleted.",()=>A.splice(i,0,x))};

function classForm(c){const n=!c;c=Object.assign({day:1,start:"16:00",end:"16:45",progs:[D.cfg.programs[0]?.name||""]},c||{});const ps=cProgs(c);
  panel(`<div class="ch"><h2>${n?"New class":"Edit class"}</h2><button class="btn sm" data-close>Close</button></div>
  <form class="form" data-form="saveClass" data-id="${c.id||""}"><label>Class name <span class="mut sm">(optional)</span><input name="cname" value="${esc(c.name||"")}" placeholder="${esc(ps.join(" + ")||"e.g. Trials")}"></label>
  <fieldset class="pchk"><legend>Who counts in this class</legend><p class="mut sm" style="margin:0 0 6px">Students in these programs who check in near this time are counted here automatically.</p>${D.cfg.programs.filter(p=>!p.staff).map(p=>`<label class="chk"><input type="checkbox" name="pg" value="${esc(p.name)}" ${ps.includes(p.name)?"checked":""}><span class="dot" style="background:${p.color}"></span>${esc(p.name)}</label>`).join("")}</fieldset>
  <label>Day<select name="day">${DAYS.map((d,i)=>`<option value="${i}" ${i===+c.day?"selected":""}>${d}</option>`).join("")}</select></label>
  <div class="two"><label>Starts<input type="time" name="start" value="${c.start}"></label><label>Ends<input type="time" name="end" value="${c.end}"></label></div>
  <div class="two"><label>Runs from <span class="mut sm">(optional)</span><input type="date" name="from" value="${c.from||""}"></label><label>Runs until <span class="mut sm">(optional)</span><input type="date" name="to" value="${c.to||""}"></label></div>
  <p class="err" id="fErr"></p><div class="row">${n?"":`<button type="button" class="btn ghost" style="color:var(--red)" data-a="delClass" data-id="${c.id}">Delete</button>`}<button class="btn pri sp">${n?"Add class":"Save"}</button></div></form>`)}
P.newClass=()=>classForm();P.editClass=d=>classForm(D.cfg.classes.find(c=>c.id===d.id));
P.saveClass=f=>{const progs=[...f.querySelectorAll("[name=pg]:checked")].map(x=>x.value),nm=f.cname.value.trim();const data={name:nm,progs,prog:progs[0]||"",day:+f.day.value,start:f.start.value,end:f.end.value,from:f.from.value,to:f.to.value};
  if(data.from&&data.to&&data.to<data.from)return $("#fErr").textContent="“Runs until” must be after “Runs from”.";
  if(!nm&&!progs.length)return $("#fErr").textContent="Give the class a name or pick at least one program.";if(!data.start||!data.end||data.end<=data.start)return $("#fErr").textContent="End time must be after the start time.";
  if(f.dataset.id)Object.assign(D.cfg.classes.find(c=>c.id===f.dataset.id),data);else D.cfg.classes.push(Object.assign({id:uid("c")},data));save();closePanel();render();toast("Schedule saved.")};
P.delClass=d=>{const i=D.cfg.classes.findIndex(c=>c.id===d.id);const [c]=D.cfg.classes.splice(i,1);save();closePanel();render();toast("Class removed.",()=>D.cfg.classes.splice(i,0,c))};

/* ================= EVENTS ================= */
let EF="up";
V.events=()=>{const t=today();const L=D.E.filter(e=>EF==="up"?e.date>=t:e.date<t).sort((a,b)=>EF==="up"?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
  return ["Events",`<div class="row" style="margin-bottom:14px"><div class="seg"><button data-a="eF" data-f="up" aria-pressed="${EF==="up"}">Upcoming</button><button data-a="eF" data-f="past" aria-pressed="${EF==="past"}">Past</button></div></div>
  <div class="card" style="padding:6px 18px"><div class="list">${L.length?L.map(e=>{const paid=e.rsvp.filter(r=>r.paid).length;return `<div class="li lib" data-a="openEvent" data-id="${e.id}"><div style="text-align:center;min-width:52px"><b class="disp" style="font-size:24px;color:var(--red)">${parseD(e.date).getDate()}</b><br><span class="mut sm">${fmtD(e.date,{month:"short"})}</span></div><div class="t"><b>${esc(e.title)}</b><small>${DAYS[parseD(e.date).getDay()]} · ${t12(e.start)}${e.place?" · "+esc(e.place):""}</small></div>${e.cap||e.rsvp.length?`<span class="tag b">${e.rsvp.length}${e.cap?"/"+e.cap:""}</span>`:""}${e.fee?`<span class="tag ${paid===e.rsvp.length?"g":"r"}">${paid}/${e.rsvp.length} paid</span>`:""}</div>`}).join(""):'<p class="empty">No events.</p>'}</div></div>`,`<button class="btn pri" data-a="newEvent">+ Event</button>`]};
P.eF=d=>{EF=d.f;render()};
function eventPanel(id){const e=D.E.find(x=>x.id===id);if(!e)return;const paid=e.rsvp.filter(r=>r.paid).length;
  panel(`<div class="ch"><h2>${esc(e.title)}</h2><button class="btn sm" data-close>Close</button></div>
  <dl class="dl"><dt>When</dt><dd>${fmtD(e.date,{weekday:"short",month:"short",day:"numeric"})} · ${t12(e.start)}${e.end?" – "+t12(e.end):""}</dd>${e.place?`<dt>Where</dt><dd>${esc(e.place)}</dd>`:""}${e.fee?`<dt>Fee</dt><dd>${money(e.fee)} · collected ${money(paid*e.fee)} of ${money(e.rsvp.length*e.fee)}</dd>`:""}<dt>Signed up</dt><dd>${e.rsvp.length}${e.cap?" of "+e.cap+" spots":""}</dd></dl>
  ${e.cap?`<div class="bar"><i class="${e.rsvp.length>=e.cap?"full":""}" style="width:${Math.min(100,e.rsvp.length/e.cap*100)}%"></i></div>`:""}
  <form class="row" data-form="rsvpAdd" data-id="${e.id}"><input name="n" list="dlStu2" placeholder="Add a student…" aria-label="Student name" style="flex:1"><button class="btn blu">Add</button></form><datalist id="dlStu2">${ACT().filter(s=>!e.rsvp.some(r=>r.sid===s.id)).map(s=>`<option value="${esc(name(s))}">`).join("")}</datalist>
  <div class="list">${e.rsvp.map(r=>{const s=byId(r.sid);return `<div class="li">${s?sw(s.belt):""}<div class="t"><b>${esc(name(s))}</b></div>${e.fee?`<button class="btn sm ${r.paid?"":"pri"}" data-a="rsvpPaid" data-id="${e.id}" data-sid="${r.sid}">${r.paid?"Paid ✓":"Mark paid"}</button>`:""}<button class="btn sm ghost" data-a="rsvpRm" data-id="${e.id}" data-sid="${r.sid}" aria-label="Remove">✕</button></div>`}).join("")||'<p class="mut">No one yet.</p>'}</div>
  <div class="row"><button class="btn ghost" style="color:var(--red)" data-a="delEvent" data-id="${e.id}">Delete event</button><button class="btn sp" data-a="editEvent" data-id="${e.id}">Edit</button></div>`)}
P.openEvent=d=>eventPanel(d.id);
function eventForm(e){const n=!e;e=Object.assign({title:"",date:today(),start:"10:00",end:"",place:"",fee:0,cap:0},e||{});
  panel(`<div class="ch"><h2>${n?"New event":"Edit event"}</h2><button class="btn sm" data-close>Close</button></div>
  <form class="form" data-form="saveEvent" data-id="${e.id||""}"><label>Name <span class="req">*</span><input name="title" value="${esc(e.title)}" placeholder="e.g. Parents’ Night Out"></label>
  <label>Date<input type="date" name="date" value="${e.date}"></label><div class="two"><label>Starts<input type="time" name="start" value="${e.start}"></label><label>Ends<input type="time" name="end" value="${e.end}"></label></div>
  <label>Place<input name="place" value="${esc(e.place)}"></label><div class="two"><label>Fee ($)<input type="number" min="0" name="fee" value="${e.fee||""}" placeholder="0 = free"></label><label>Spots<input type="number" min="0" name="cap" value="${e.cap||""}" placeholder="0 = no limit"></label></div>
  <p class="err" id="fErr"></p><button class="btn pri">${n?"Add event":"Save"}</button></form>`)}
P.newEvent=()=>eventForm();P.editEvent=d=>eventForm(D.E.find(e=>e.id===d.id));
P.saveEvent=f=>{const v=k=>f[k].value.trim();if(!v("title"))return $("#fErr").textContent="Please name the event.";const data={title:v("title"),date:f.date.value||today(),start:f.start.value,end:f.end.value,place:v("place"),fee:+f.fee.value||0,cap:+f.cap.value||0};
  let e;if(f.dataset.id){e=D.E.find(x=>x.id===f.dataset.id);Object.assign(e,data)}else{e=Object.assign({id:uid("e"),rsvp:[]},data);D.E.push(e)}save();render();eventPanel(e.id);toast("Event saved.")};
P.rsvpAdd=f=>{const e=D.E.find(x=>x.id===f.dataset.id),v=f.n.value.trim().toLowerCase(),s=ACT().find(x=>name(x).toLowerCase()===v);if(!s)return toast("Pick a name from the list.");if(e.cap&&e.rsvp.length>=e.cap)toast("Heads up: this event is now over its spots.");e.rsvp.push({sid:s.id,paid:false});save();render();eventPanel(e.id)};
P.rsvpPaid=d=>{const e=D.E.find(x=>x.id===d.id),r=e.rsvp.find(x=>x.sid===d.sid);r.paid=!r.paid;save();render();eventPanel(e.id)};
P.rsvpRm=d=>{const e=D.E.find(x=>x.id===d.id),i=e.rsvp.findIndex(x=>x.sid===d.sid),[r]=e.rsvp.splice(i,1);save();render();eventPanel(e.id);toast("Removed.",()=>e.rsvp.splice(i,0,r))};
P.delEvent=d=>{const i=D.E.findIndex(x=>x.id===d.id),[e]=D.E.splice(i,1);save();closePanel();render();toast("Event deleted.",()=>D.E.splice(i,0,e))};

/* ================= MONEY ================= */
let MM=null,MF="due";
V.money=()=>{const mon=MM||today().slice(0,7),mDate=parseD(mon+"-01");const rows=D.S.filter(s=>stat(s)==="active"&&sDue(s)).map(s=>({s,due:sDue(s),paid:paidFor(s.id,mon)}));
  const due=rows.reduce((a,r)=>a+r.due,0),got=rows.reduce((a,r)=>a+Math.min(r.paid,r.due),0),open=rows.filter(r=>r.paid<r.due);
  const evDue=D.E.filter(e=>e.date.slice(0,7)===mon&&e.fee).reduce((a,e)=>a+e.rsvp.filter(r=>!r.paid).length*e.fee,0);
  const L=MF==="due"?open:rows;const shift=n=>{const d=new Date(mDate);d.setMonth(d.getMonth()+n);return ymd(d).slice(0,7)};
  return ["Billing",`<div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="mm" data-m="${shift(-1)}" aria-label="Previous month">‹</button><b>${mDate.toLocaleDateString("en-US",{month:"long",year:"numeric"})}</b><button class="btn sm" data-a="mm" data-m="${shift(1)}" aria-label="Next month">›</button></div>
  <div class="kpis"><div class="kpi"><b>${money(due)}</b><span>Expected dues</span></div><div class="kpi g"><b>${money(got)}</b><span>Collected</span></div><div class="kpi r"><b>${money(due-got)}</b><span>Still open · ${open.length} students</span></div><div class="kpi"><b>${money(evDue)}</b><span>Unpaid event fees</span></div></div>
  <div class="card" style="padding:6px 16px 10px"><div class="ch" style="margin-top:10px"><h2>Membership dues</h2><div class="seg"><button data-a="mF" data-f="due" aria-pressed="${MF==="due"}">Not paid</button><button data-a="mF" data-f="all" aria-pressed="${MF==="all"}">Everyone</button></div></div>
  <table class="stack"><thead><tr><th>Student</th><th>Membership</th><th class="n">Due</th><th>Status</th><th></th></tr></thead><tbody>${L.length?L.map(r=>`<tr><td data-l="Student"><b data-a="openStudent" data-id="${r.s.id}" style="cursor:pointer">${esc(name(r.s))}</b></td><td data-l="Membership">${esc(r.s.mem)}</td><td class="n" data-l="Due">${money(r.due)}</td><td data-l="Status">${r.paid>=r.due?'<span class="tag g">Paid</span>':'<span class="tag r">Open</span>'}</td><td class="n">${r.paid>=r.due?"":`<button class="btn sm" data-a="markPaid" data-id="${r.s.id}" data-m="${mon}">Mark paid</button>`}</td></tr>`).join(""):'<tr><td colspan="5" class="empty">Everyone is paid up 🎉</td></tr>'}</tbody></table></div>
  <p class="mut sm" style="margin-top:12px">Card payments and autopay stay in your payment system. Use “Mark paid” for cash or checks so this page stays right.</p>`]};
P.mm=d=>{MM=d.m;render()};P.mF=d=>{MF=d.f;render()};
P.markPaid=d=>{const s=byId(d.id),m=memOf(s);sheet(`<h3 style="font-size:22px">Record a payment</h3><form class="form" data-form="payGo" data-id="${s.id}" data-m="${d.m}"><p style="margin:0"><b>${esc(name(s))}</b> · ${esc(s.mem)}</p><div class="two"><label>Amount ($)<input type="number" name="amt" value="${m.price}" min="1" class="inp"></label><label>Paid by<select name="how" class="inp"><option>Cash</option><option>Check</option><option>Card at desk</option><option>Zelle / Venmo</option></select></label></div><div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri" data-go>Save payment</button></div></form>`)};
P.payGo=f=>{const p={id:uid("p"),sid:f.dataset.id,month:f.dataset.m,amount:+f.amt.value||0,date:today(),method:f.how.value};D.pays.push(p);save();closeSheet();render();toast("Payment saved.",()=>{D.pays.splice(D.pays.indexOf(p),1)})};

/* ================= SETTINGS ================= */

/* ---- membership editor ---- */
const LEN=[[0,"Month-to-month"],[3,"3 months"],[6,"6 months"],[12,"1 year"],[24,"2 years"]];
const mDue=m=>!m||m.bill==="full"?0:+m.price||0;
/* ---- dual pricing: the stored price is the bank (ACH) / cash price; cards pay the card price ---- */
const DP=()=>Object.assign({on:false,pct:3,round:"dollar"},D.cfg.dual||{});
const cardP=v=>{v=+v||0;const d=DP();if(!d.on||!v)return v;const x=v*(1+(+d.pct||0)/100);return d.round==="dollar"?Math.ceil(x-1e-9):d.round==="half"?Math.ceil(x*2-1e-9)/2:Math.round(x*100)/100};
const fkOf=e=>"e_"+btoa(unescape(encodeURIComponent(String(e||"").trim().toLowerCase()))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const PC={on:false,map:{},un:null,st:null};
const pcOf=s=>s&&s.email?PC.map[fkOf(s.email)]||null:null;
const pmOf=s=>{const c=pcOf(s);return c&&c.pm?c.pm:null};
const pmTxt=pm=>!pm?"":pm.type==="us_bank_account"?`🏦 ${pm.bank?esc(pm.bank)+" ":""}••${esc(pm.last4)}`:`💳 ${esc((pm.brand||"card").replace(/^\w/,c=>c.toUpperCase()))} ••${esc(pm.last4)}`;
const isDecl=s=>!!(s.declined||(pcOf(s)||{}).status==="failed");
const payBy=s=>{const pm=pmOf(s);if(pm)return pm.type==="us_bank_account"?"ach":"card";return s&&s.payBy==="ach"?"ach":"card"};
const sPrice=(s,v)=>DP().on&&payBy(s)==="card"?cardP(v):+v||0;
const REV={week:["Weekly","wk"],"2week":["Every 2 weeks","2 wks"],month:["Monthly","mo"],year:["Yearly","yr"]};
const rAddM=(d,n)=>{const [y,m,dd]=d.split("-").map(Number);const t=new Date(y,m-1+n,1);const last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(dd,last));return ymd(t)};
const recOcc=(r,k)=>r.every==="week"?addDays(r.start,7*k):r.every==="2week"?addDays(r.start,14*k):r.every==="year"?rAddM(r.start,12*k):rAddM(r.start,k);
const recEnded=r=>(r.ends==="date"&&r.until&&r.until<today())||(r.ends==="count"&&+r.count>0&&recOcc(r,+r.count-1)<today());
const recOn=r=>!r.paused&&r.start&&!recEnded(r);
const recActive=s=>(s.rec||[]).some(recOn);
const recNext=r=>{if(!recOn(r))return "";const t=today();for(let k=0;k<1000;k++){const d=recOcc(r,k);if(r.ends==="count"&&k>=+r.count)return "";if(r.ends==="date"&&r.until&&d>r.until)return "";if(d>=t)return d}return ""};
const recMo=r=>(+r.amt||0)*({week:52/12,"2week":26/12,month:1,year:1/12}[r.every]||1);
const recTotal=s=>(s.rec||[]).filter(recOn).reduce((a,r)=>a+recMo(r),0);
const sDue=s=>recActive(s)?0:sPrice(s,mDue(memOf(s)));
const dualTxt=v=>DP().on?`${money(v)} bank · ${money(cardP(v))} card`:money(v);
const memSum=m=>{if(!m)return"";const l=+m.len||0,full=m.bill==="full",parts=[full?`${dualTxt(m.pif)} paid in full`:`${dualTxt(m.price)}/mo`];if(l)parts.push(LEN.find(x=>x[0]===l)?.[1]||l+" months");if(m.pif&&!full)parts.push(`or ${dualTxt(m.pif)} paid in full`);if(+m.sib||+m.sib3)parts.push(`family ${[m.sib,m.sib3].filter(x=>+x).map(x=>x+"%").join("/")} off`);if(+m.cpw)parts.push(m.cpw+"×/"+(m.per==="month"?"month":"week"));if(m.active===false)parts.push("hidden");return parts.join(" · ")};
function memEd(i){const n=i==null,m=Object.assign({name:"",price:150,len:0,pif:0,cpw:0,fee:0,sib:0,progs:[],desc:"",active:true},n?{}:D.cfg.mems[i]);
  panel(`<div class="ch"><h2>${n?"New membership":"Edit membership"}</h2><button class="btn sm" data-close>Close</button></div>
  <form class="form" data-form="memSave" data-i="${n?"":i}">
  <label><span>Name <span class="req">*</span></span><input name="name" value="${esc(m.name)}" placeholder="e.g. 1 Year · 2x/week"></label>
  <label>Billing<select name="bill">${[["month","Monthly payments"],["full","Paid in full (one payment)"]].map(([v,l])=>`<option value="${v}" ${(m.bill||"month")===v?"selected":""}>${l}</option>`).join("")}</select></label>
  <div class="two"><label>${DP().on?"Monthly price · bank / ACH ($)":"Monthly price ($)"}<input name="price" type="number" min="0" step="1" value="${m.price}" data-in="dpHint">${DP().on?`<small class="mut" id="dpH">Card price: <b>${money(cardP(m.price))}</b></small>`:""}</label><label>Length<select name="len">${LEN.map(([v,l])=>`<option value="${v}" ${v===+m.len?"selected":""}>${l}</option>`).join("")}</select></label></div>
  <div class="two"><label>Paid-in-full price ($)<input name="pif" type="number" min="0" value="${m.pif||""}" placeholder="—"></label><label>Check-in limit<span style="display:flex;gap:6px"><input name="cpw" type="number" min="0" value="${m.cpw||""}" placeholder="Unlimited" style="flex:1"><select name="per" style="width:auto">${[["week","per week"],["month","per month"]].map(([v,l])=>`<option value="${v}" ${(m.per||"week")===v?"selected":""}>${l}</option>`).join("")}</select></span></label></div>
  <div class="two"><label>Sign-up / uniform fee ($)<input name="fee" type="number" min="0" value="${m.fee||""}" placeholder="0"></label><span></span></div>
  <div class="two"><label>2nd family member discount (%)<input name="sib" type="number" min="0" max="100" value="${m.sib||""}" placeholder="0"></label><label>3rd+ family member discount (%)<input name="sib3" type="number" min="0" max="100" value="${m.sib3||""}" placeholder="0"></label></div>
  <div><span style="font-size:14px;font-weight:600">Programs this membership is for</span><div class="chips" style="margin-top:6px">${D.cfg.programs.map(p=>`<label class="chk"><input type="checkbox" name="pg" value="${esc(p.name)}" ${(m.progs||[]).includes(p.name)?"checked":""}>${esc(p.name)}</label>`).join("")}</div><small class="mut">Leave all unchecked for any program.</small></div>
  <label>Description (what families get)<textarea name="desc" placeholder="e.g. Unlimited classes, free uniform, 10% off events">${esc(m.desc||"")}</textarea></label>
  <label class="chk"><input type="checkbox" name="active" ${m.active!==false?"checked":""}> Offer for new sign-ups</label>
  <p class="err" id="fErr"></p>
  <div class="row">${n?"":`<button type="button" class="btn ghost" data-a="memDup" data-i="${i}">Duplicate</button>`}<button class="btn pri sp">${n?"Add membership":"Save"}</button></div></form>`)}
P.memEd=d=>memEd(+d.i);P.memNew=()=>memEd(null);
P.memDup=d=>{const m=JSON.parse(JSON.stringify(D.cfg.mems[+d.i]));let nm=m.name+" (copy)";while(D.cfg.mems.some(x=>x.name===nm))nm+="+";m.name=nm;D.cfg.mems.splice(+d.i+1,0,m);save();render();memEd(+d.i+1);toast("Duplicated.")};
P.memSave=f=>{const v=k=>f[k].value.trim(),num=k=>Math.max(0,+f[k].value||0),i=f.dataset.i===""?null:+f.dataset.i,name=v("name");
  if(!name)return $("#fErr").textContent="Please give it a name.";if(f.bill.value==="full"&&!num("pif"))return $("#fErr").textContent="Add the paid-in-full price.";if(D.cfg.mems.some((x,j)=>j!==i&&x.name.toLowerCase()===name.toLowerCase()))return $("#fErr").textContent="Another membership has this name.";
  const data={name,price:num("price"),len:+f.len.value,pif:num("pif"),cpw:num("cpw"),per:f.per.value,fee:num("fee"),sib:Math.min(100,num("sib")),sib3:Math.min(100,num("sib3")),bill:f.bill.value,progs:[...f.querySelectorAll("[name=pg]:checked")].map(x=>x.value),desc:v("desc"),active:f.active.checked};
  if(i==null){D.cfg.mems.push(data);save();closePanel();render();return toast(`Added “${name}”.`)}
  const m=D.cfg.mems[i],old=JSON.parse(JSON.stringify(m));if(old.name!==name)lRename("mems",old.name,name);Object.assign(m,data);save();closePanel();render();toast("Membership saved.",()=>{if(old.name!==name)lRename("mems",name,old.name);Object.keys(m).forEach(k=>delete m[k]);Object.assign(m,old)})};

/* ---- Memberships & Programs pages ---- */
/* ================= REPORTS ================= */
const RP={tab:"overview",yr:+today().slice(0,4),prog:""};
const MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const mKeys=y=>MN.map((_,i)=>y+"-"+String(i+1).padStart(2,"0"));
const mLast=k=>{const d=parseD(k+"-01");d.setMonth(d.getMonth()+1);d.setDate(0);return ymd(d)};
const mShift=(k,n)=>{const d=parseD(k+"-01");d.setMonth(d.getMonth()+n);return ymd(d).slice(0,7)};
const PAL=["#1656b0","#d6262d","#137a3e","#c77700","#7a3fb0","#0f8a8a","#b0166e","#646a78"];
const pct=(a,b)=>b?Math.round(a/b*100):0;
function offDate(s){if(stat(s)==="active")return "";if(s.offAt)return s.offAt;const g=(s.log||[]).filter(x=>/Status changed to/.test(x.ev)).pop();if(g)return g.at.slice(0,10);return (lastVisit(s)||s.since||s.joined||"").slice(0,10)}
const activeAt=(s,day)=>(s.joined||"")<=day&&(stat(s)==="active"||offDate(s)>day);
const rProgOk=p=>!RP.prog||p===RP.prog;
const rStu=()=>D.S.filter(s=>rProgOk(s.prog));
const cutDay=k=>{const e=mLast(k),t=today();return e<t?e:t};
const isFut=k=>k>today().slice(0,7);
function grow(k){const st=k+"-01",L=rStu();
  return {k,fut:isFut(k),
    nw:L.filter(s=>(s.joined||"").slice(0,7)===k),
    lost:L.filter(s=>stat(s)==="inactive"&&offDate(s).slice(0,7)===k),
    prom:L.filter(s=>(s.hist||[]).slice(1).some(h=>(h.date||"").slice(0,7)===k)),
    act:isFut(k)?null:L.filter(s=>activeAt(s,cutDay(k))).length,
    start:L.filter(s=>activeAt(s,addDays(st,-1))).length}}
const rLeadStage=l=>({trial:!!l.trial||["Trial Booked","Trial Done","Enrolled"].includes(l.status),won:l.status==="Enrolled"});
/* charts */
function rBars(keys,series,o={}){const vals=series.flatMap(s=>s.v.map(x=>o.stack?0:x||0));
  const tot=keys.map((_,i)=>series.reduce((a,s)=>a+(s.v[i]||0),0));const mx=Math.max(1,...(o.stack?tot:vals));const fmt=o.fmt||(x=>x.toLocaleString("en-US"));const lab=o.lab??series.length-1;
  return `<div class="rch" role="img" aria-label="${esc(o.aria||"Chart")}">${keys.map((k,i)=>{const fut=series.every(s=>s.v[i]==null);
    const ttl=`${esc(o.lbl?o.lbl[i]:k)}: `+series.map(s=>`${esc(s.n)} ${s.v[i]==null?"—":fmt(s.v[i])}`).join(", ");
    const inner=o.stack?`<div class="rstk" style="height:${tot[i]/mx*100}%">${tot[i]?`<i>${fmt(tot[i])}</i>`:""}${series.map(s=>s.v[i]?`<span style="background:${s.c};flex:${s.v[i]}"></span>`:"").join("")}</div>`
      :series.map((s,j)=>s.v[i]==null?"":`<span class="rb" style="height:${s.v[i]?`max(3px,${s.v[i]/mx*100}%)`:"0"};background:${s.c}">${j===lab&&s.v[i]?`<i>${fmt(s.v[i])}</i>`:""}</span>`).join("");
    return `<div class="rcol${fut?" fut":""}" title="${ttl}"><div class="rgrp">${inner}</div><small>${esc(o.lbl?o.lbl[i]:k)}</small></div>`}).join("")}</div>`}
const rLeg=series=>`<div class="rleg">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join("")}</div>`;
function hbars(rows,o={}){const mx=Math.max(1,...rows.map(r=>r[1]));const fmt=o.fmt||(x=>x.toLocaleString("en-US"));
  return rows.length?`<div class="hb">${rows.map(([l,v,c])=>`<div class="hbr"><span>${esc(l)}</span><div><i style="width:${v/mx*100}%;background:${c||"var(--blue)"}"></i></div><b>${fmt(v)}</b></div>`).join("")}</div>`:'<p class="empty">Nothing yet.</p>'}
function spark(v,c){const n=v.length,mx=Math.max(1,...v),mn=Math.min(...v),r=mx-mn||1;const pts=v.map((x,i)=>`${(i/(n-1)*100).toFixed(1)},${(26-(x-mn)/r*22).toFixed(1)}`).join(" ");
  return `<svg class="spk" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${c||"currentColor"}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
function rKpi(lbl,val,prev,o={}){const d=prev==null?null:val-prev;const good=o.inv?d<0:d>0;
  return `<div class="rk"><span>${esc(lbl)}</span><b>${o.fmt?o.fmt(val):val.toLocaleString("en-US")}</b><div class="rkf">${d==null||!d?`<em class="mut">${d===0?"No change":"&nbsp;"}</em>`:`<em class="${good?"up":"dn"}">${d>0?"▲":"▼"} ${o.fmt?o.fmt(Math.abs(d)):Math.abs(d).toLocaleString("en-US")}</em>`}${o.sp?spark(o.sp,o.c):""}</div>${o.note?`<small>${o.note}</small>`:""}</div>`}
function rTable(head,rows,foot,csv){RP.csv={head,rows:csv||rows};return `<div class="card rtbl"><div class="ch"><h2>Details</h2><button class="btn sm" data-a="rCsv">Export CSV</button></div><div class="tscroll"><table><thead><tr>${head.map((h,i)=>`<th${i?' class="n"':""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${i?' class="n"':""}>${c}</td>`).join("")}</tr>`).join("")}</tbody>${foot?`<tfoot><tr>${foot.map((c,i)=>`<td${i?' class="n"':""}><b>${c}</b></td>`).join("")}</tr></tfoot>`:""}</table></div></div>`}
const yrNav=()=>`<div class="ryr"><button data-a="rYr" data-d="-1" aria-label="Previous year">‹</button><b>${RP.yr}</b><button data-a="rYr" data-d="1" aria-label="Next year" ${RP.yr>=+today().slice(0,4)?"disabled":""}>›</button></div>`;
const progSel=()=>`<select class="rsel" data-ch="rProg" aria-label="Program"><option value="">All programs</option>${D.cfg.programs.map(p=>`<option ${RP.prog===p.name?"selected":""}>${esc(p.name)}</option>`).join("")}</select>`;
const RT=[["overview","Overview"],["attendance","Attendance"],["growth","Growth"],["retention","Retention"],["leads","Leads"],["revenue","Revenue"]];
V.reports=()=>{const t=RP.tab;RP.csv=null;
  const bar=`<div class="rtop"><div class="seg rtabs">${RT.filter(([k])=>k!=="revenue"||revOk()).map(([k,l])=>`<button data-a="rTab" data-t="${k}" aria-pressed="${t===k}">${l}</button>`).join("")}</div>${t==="overview"||t==="retention"?"":`<div class="rfil">${yrNav()}${t==="leads"?"":progSel()}</div>`}</div>`;
  return ["Reports",bar+(t==="revenue"&&!revOk()?'<p class="empty">Revenue is only visible to the owner.</p>':R[t]()),""]};
P.rTab=d=>{RP.tab=d.t;render()};P.rYr=d=>{RP.yr+= +d.d;render()};IN.rProg=t=>{RP.prog=t.value;render()};
const R={};
const KP=(()=>{try{return JSON.parse(localStorage.getItem("amaHub.kpi")||"null")||{}}catch(e){return {}}})();RP.per=KP.per||"month";RP.cmp=KP.cmp||"prev";
const kpKeep=()=>{try{localStorage.setItem("amaHub.kpi",JSON.stringify({per:RP.per,cmp:RP.cmp}))}catch(e){}};
const PERS=[["week","Week",0],["month","Month",1],["quarter","Quarter",3],["half","6 Months",6],["year","Year",12]];
const shiftM=(d,n)=>{const [y,m,dd]=d.split("-").map(Number),x=new Date(y,m-1+n,1),last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(dd,last));return ymd(x)};
function kpRange(per,cmp){const b=today(),d=parseD(b);let a;
  if(per==="week"){const w=(d.getDay()+6)%7;a=addDays(b,-w)}else{const m=d.getMonth(),sm=per==="month"?m:per==="quarter"?m-m%3:per==="half"?(m<6?0:6):0;a=ymd(new Date(d.getFullYear(),sm,1))}
  const mo=PERS.find(p=>p[0]===per)[2];let pa,pb;
  if(cmp==="prev"){if(per==="week"){pa=addDays(a,-7);pb=addDays(b,-7)}else{pa=shiftM(a,-mo);pb=shiftM(b,-mo)}}
  else{const y=cmp==="y1"?-12:-24;pa=shiftM(a,y);pb=shiftM(b,y)}
  return {a,b,pa,pb}}
function kpCalc(a,b){const inR=x=>x&&x>=a&&x<=b;
  const tri=D.L.filter(l=>inR((l.trial||"").slice(0,10))),past=tri.filter(l=>l.trial.slice(0,10)<=today()),showed=past.filter(l=>["Trial Done","Enrolled"].includes(l.status)||(l.stAt&&l.stAt["Trial Done"])||tVisits(l).length).length;
  return {act:D.S.filter(s=>!isStaffProg(s.prog)&&activeAt(s,b)).length,nw:D.S.filter(s=>!isStaffProg(s.prog)&&inR(s.joined)).length,drop:D.S.filter(s=>stat(s)==="inactive"&&inR(offDate(s))).length,
    leads:D.L.filter(l=>inR(l.created)).length,trials:tri.length,showed,rate:past.length?Math.round(showed/past.length*100):null,rev:D.pays.filter(p=>inR(p.date)).reduce((x,p)=>x+p.amount,0)}}
function kpCard(lbl,cur,prv,o={}){const f=o.fmt||(x=>x==null?"—":x.toLocaleString("en-US"));let ch="";
  if(cur==null||prv==null)ch=`<em class="mut">No data to compare</em>`;
  else if(o.pts){const d=cur-prv;ch=d?`<em class="${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${Math.abs(d)} pts</em>`:`<em class="mut">No change</em>`}
  else if(!prv)ch=cur?`<em class="${o.inv?"dn":"up"}">▲ New</em>`:`<em class="mut">No change</em>`;
  else{const p=Math.round((cur-prv)/prv*100),good=o.inv?p<0:p>0;ch=p?`<em class="${good?"up":"dn"}">${p>0?"▲":"▼"} ${Math.abs(p)}%</em>`:`<em class="mut">No change</em>`}
  return `<div class="kp"><span>${lbl}</span><b>${f(cur)}</b><div>${ch}${prv==null?"":`<small>was ${f(prv)}</small>`}</div>${o.k?`<button class="kpgo" data-a="kpDrill" data-k="${o.k}" aria-label="See who: ${esc(lbl)}" title="See who"></button>`:""}</div>`}
/* tap a number to see who is behind it */
P.kpDrill=d=>{const {a,b}=kpRange(RP.per,RP.cmp),inR=x=>x&&x>=a&&x<=b,k=d.k;
  if(k==="rev")return kpRev(a,b,inR);
  const tri=D.L.filter(l=>inR((l.trial||"").slice(0,10))),shw=l=>["Trial Done","Enrolled"].includes(l.status)||(l.stAt&&l.stAt["Trial Done"])||tVisits(l).length;
  const T={act:"Active students",nw:"New students enrolled",drop:"Cancels / drops",leads:"New leads",trials:"Intro trials booked",showed:"Trials showed up"}[k]||"";
  let S=[],L=[];
  if(k==="act")S=D.S.filter(s=>!isStaffProg(s.prog)&&activeAt(s,b)).sort((x,y)=>name(x).localeCompare(name(y)));
  if(k==="nw")S=D.S.filter(s=>!isStaffProg(s.prog)&&inR(s.joined)).sort((x,y)=>String(y.joined).localeCompare(String(x.joined)));
  if(k==="drop")S=D.S.filter(s=>stat(s)==="inactive"&&inR(offDate(s))).sort((x,y)=>String(offDate(y)).localeCompare(String(offDate(x))));
  if(k==="leads")L=D.L.filter(l=>inR(l.created)).sort((x,y)=>String(y.created).localeCompare(String(x.created)));
  if(k==="trials")L=tri.slice().sort((x,y)=>String(y.trial).localeCompare(String(x.trial)));
  if(k==="showed")L=tri.filter(l=>l.trial.slice(0,10)<=today()&&shw(l)).sort((x,y)=>String(y.trial).localeCompare(String(x.trial)));
  const sRow=s=>`<div class="li rowb" data-a="rOpen" data-id="${s.id}" tabindex="0">${sw(s.belt)}<div class="t"><b>${esc(name(s))}</b><small>${esc(s.prog||"")}${k==="nw"?" · joined "+fmtD(s.joined):k==="drop"?" · left "+fmtD(offDate(s)):""}</small></div></div>`;
  const lName=l=>esc([l.first,l.last].filter(Boolean).join(" ")||l.parent||"Lead");
  const lRow=l=>`<div class="li rowb" data-a="kpLead" data-id="${l.id}" tabindex="0"><div class="t"><b>${lName(l)}</b><small>${esc(l.status||"")}${k==="leads"?" · added "+fmtD(String(l.created).slice(0,10)):" · trial "+fmtD(String(l.trial).slice(0,10))}${l.src?" · "+esc(l.src):""}</small></div></div>`;
  const n=S.length+L.length;
  sheet(`<h3 style="font-size:22px">${T} · ${n}</h3><p class="mut sm" style="margin:0 0 8px">${fmtD(a)} – ${fmtD(b,{month:"short",day:"numeric",year:"numeric"})}</p>${n?`<div class="list">${S.map(sRow).join("")}${L.map(lRow).join("")}</div>`:'<p class="mut">No one in this period.</p>'}<button class="btn" style="width:100%;margin-top:10px" data-sx>Close</button>`)};
P.kpLead=d=>{closeSheet();leadPanel(d.id)};
/* Revenue card → what the money came from (owner / revenue permission only) */
function kpRev(a,b,inR){if(!revOk())return;const ps=D.pays.filter(p=>inR(p.date)).sort((x,y)=>String(y.date).localeCompare(String(x.date))),tot=ps.reduce((x,p)=>x+(+p.amount||0),0);
  const what=p=>{const i=p.inv&&INV().find(x=>x.id===p.inv);if(i)return invTitle(i);if(p.month){const [y,m]=String(p.month).split("-");return "Tuition · "+(m?new Date(+y,+m-1,1).toLocaleString("en-US",{month:"short",year:"numeric"}):p.month)}return p.note||"Payment"};
  const kind=p=>{const w=what(p);return /tuition|month|membership/i.test(w)?"Tuition":w.split(",")[0].replace(/\s*×\d+$/,"").trim()||"Other"};
  const G={};ps.forEach(p=>{const g=kind(p);G[g]=(G[g]||0)+(+p.amount||0)});const gs=Object.entries(G).sort((x,y)=>y[1]-x[1]);
  const row=p=>{const st=byId(p.sid);return `<div class="li rowb" ${st?`data-a="rOpen" data-id="${st.id}" tabindex="0"`:""}><div class="t"><b>${esc(st?name(st):"Payment")}</b><small>${esc(what(p))} · ${fmtD(p.date)}${p.method?" · "+esc(p.method):""}</small></div><b style="white-space:nowrap">${money(+p.amount||0)}</b></div>`};
  sheet(`<h3 style="font-size:22px">Revenue · ${money(tot)}</h3><p class="mut sm" style="margin:0 0 8px">${fmtD(a)} – ${fmtD(b,{month:"short",day:"numeric",year:"numeric"})} · ${ps.length} payment${ps.length===1?"":"s"}</p>
  ${ps.length?`<div class="card" style="padding:10px 14px;margin:0 0 10px">${gs.map(([g,v])=>`<div class="row" style="justify-content:space-between;padding:3px 0"><span>${esc(g)}</span><b>${money(v)}</b></div>`).join("")}</div><div class="list">${ps.map(row).join("")}</div>`:'<p class="mut">No payments in this period.</p>'}<button class="btn" style="width:100%;margin-top:10px" data-sx>Close</button>`)}
function kpBox(dash){const {a,b,pa,pb}=kpRange(RP.per,RP.cmp),C=kpCalc(a,b),Pv=kpCalc(pa,pb),fr=(x,y)=>`${fmtD(x)} – ${fmtD(y,{month:"short",day:"numeric",year:"numeric"})}`;
  const pl={week:"last week",month:"last month",quarter:"last quarter",half:"previous 6 months",year:"last year"}[RP.per];
  let h=`<div class="card kpwrap"><div class="kphead"><h2>KPIs</h2><div class="kpctl"><div class="seg">${PERS.map(([k,l])=>`<button data-a="kpPer" data-p="${k}" aria-pressed="${RP.per===k}">${l}</button>`).join("")}</div>
    <select class="rsel" data-ch="kpCmp" aria-label="Compare with">${[["prev","vs "+pl],["y1","vs same time last year"],["y2","vs 2 years ago"]].map(([k,l])=>`<option value="${k}" ${RP.cmp===k?"selected":""}>${l}</option>`).join("")}</select></div></div>
    <p class="mut sm" style="margin:2px 0 12px">${fr(a,b)} compared with ${fr(pa,pb)}</p>
    <div class="kps">
      ${kpCard("Total active students",C.act,Pv.act,{k:"act"})}
      ${kpCard("New students enrolled",C.nw,Pv.nw,{k:"nw"})}
      ${kpCard("Cancels / drops",C.drop,Pv.drop,{inv:1,k:"drop"})}
      ${kpCard("Total leads generated",C.leads,Pv.leads,{k:"leads"})}
      ${kpCard("Intro trials booked",C.trials,Pv.trials,{k:"trials"})}
      ${kpCard("Trials showed up",C.showed,Pv.showed,{k:"showed"})}
      ${kpCard("Show-up rate",C.rate,Pv.rate,{pts:1,fmt:x=>x==null?"—":x+"%",k:"trials"})}
      ${kpCard("Total gross revenue",C.rev,Pv.rev,{fmt:money,k:revOk()?"rev":""})}
    </div><p class="mut sm" style="margin:10px 0 0">Revenue counts payments entered in Kickly. Staff programs aren’t counted as students.</p></div>`;
  if(!revOk())h=h.replace(/\s*<div class="kp"><span>Total gross revenue[\s\S]*?<\/div><\/div>/,"").replace("Revenue counts payments entered in Kickly. ","");
  if(!dash)return h;
  const SH={"Total active students":"Active students","New students enrolled":"New students","Total leads generated":"New leads","Intro trials booked":"Trials booked","Trials showed up":"Trials showed","Total gross revenue":"Revenue","Cancels / drops":"Cancels / drops","Show-up rate":"Show-up rate"};h=h.replace(/<div class="kp"><span>([^<]+)<\/span>/g,(m,l)=>`<div class="kp"><span title="${l}">${SH[l]||l}</span>`);
  const pin=kpPinned(),open=pin||pref("kpOpen:"+(meId()||"x"))==="1",grid=(h.match(/<div class="kps">[\s\S]*?<\/div>\s*<p class="mut sm"/)||[""])[0].replace(/<p class="mut sm"$/,"");
  const PS=PERS.map(([k,l])=>`<button data-a="kpPer" data-p="${k}" aria-pressed="${RP.per===k}">${({half:"6M",quarter:"Qtr"})[k]||l}</button>`).join("");
  return `<details class="kpdet"${open?" open":""} data-kp><summary><b>📊 KPIs</b><span class="mut sm">${pin?"📌 Pinned on this device":open?"Hides after 1 min idle":"Hidden · tap to show"}</span></summary>
  <div class="kpbody"><div class="kpbar"><span class="kprng">${fmtD(a)} – ${fmtD(b)} <i>vs</i> ${fmtD(pa)} – ${fmtD(pb)}</span><div class="kpbtns"><div class="seg kpseg">${PS}</div>
  <select class="kpsel" data-ch="kpCmp" aria-label="Compare with">${[["prev","vs prev."],["y1","vs last year"],["y2","vs 2 yrs ago"]].map(([k,l])=>`<option value="${k}" ${RP.cmp===k?"selected":""}>${l}</option>`).join("")}</select>
  <button class="kppinb${pin?" on":""}" data-a="kpPin" title="${pin?"Unpin":"Keep open on this device"}" aria-label="${pin?"Unpin":"Keep open on this device"}">📌</button></div></div>${grid}</div></details>`}
const kpPinned=()=>pref("kpPin:"+(meId()||"x"))==="1";
P.kpPin=()=>{const on=!kpPinned();pref("kpPin:"+(meId()||"x"),on?"1":"0");pref("kpOpen:"+(meId()||"x"),on?"1":"0");render();toast(on?"KPIs stay open on this device. Don’t pin on the front-desk computer.":"KPIs will hide after 1 minute again.")};
let kpLast=Date.now();["pointerdown","keydown","scroll","mousemove","touchstart"].forEach(t=>addEventListener(t,()=>{kpLast=Date.now()},{passive:true,capture:true}));
setInterval(()=>{const d=document.querySelector("details[data-kp][open]");if(d&&!kpPinned()&&Date.now()-kpLast>60000){d.open=false;d.dataset.auto="1"}},5000);
document.addEventListener("toggle",e=>{const d=e.target;if(d.matches&&d.matches("details[data-kp]")){if(d.dataset.auto){delete d.dataset.auto;pref("kpOpen:"+(meId()||"x"),"0");const m=d.querySelector("summary .mut");if(m)m.textContent="Hidden after 1 min · tap to show";return}pref("kpOpen:"+(meId()||"x"),d.open?"1":"0");const m=d.querySelector("summary .mut");if(m)m.textContent=d.open?"Hides after 1 min idle":"Hidden · tap to show"}},true);
R.overview=()=>{const t=today(),{a,b,pa,pb}=kpRange(RP.per,RP.cmp),C=kpCalc(a,b),Pv=kpCalc(pa,pb);
  const fr=(x,y)=>`${fmtD(x)} – ${fmtD(y,{month:"short",day:"numeric",year:"numeric"})}`;
  const pl={week:"last week",month:"last month",quarter:"last quarter",half:"previous 6 months",year:"last year"}[RP.per];
  const byProg=D.cfg.programs.filter(p=>!p.staff).map(p=>[p.name,ACT().filter(s=>s.prog===p.name).length,p.color]).filter(r=>r[1]).sort((x,y)=>y[1]-x[1]);
  const wk=ACT().length?(D.A.filter(x=>x.ts.slice(0,10)>=addDays(t,-27)).length/4/ACT().length):0,yr=t.slice(0,4),YL=D.L.filter(l=>l.created.slice(0,4)===yr),won=YL.filter(l=>l.status==="Enrolled").length;
  const mia=ACT().filter(isMIA).length,ends=ACT().filter(s=>{const e=memEnd(s);return e&&e>=t&&e<=addDays(t,30)}).length;
  return `${kpBox()}
  <div class="rgrid" style="margin-top:16px">
    <div class="card"><div class="ch"><h2>Students by program</h2><span class="mut sm">${ACT().filter(s=>!isStaffProg(s.prog)).length} active</span></div>${hbars(byProg)}</div>
    <div class="card"><div class="ch"><h2>At a glance</h2></div><div class="rglance">
      <button data-a="rTab" data-t="retention"><b>${wk.toFixed(1)}</b><span>Classes / student / week</span></button>
      <button data-a="rTab" data-t="leads"><b>${pct(won,YL.length)}%</b><span>Leads enrolled in ${yr}</span></button>
      <button data-a="rTab" data-t="retention"><b class="${mia?"red":""}">${mia}</b><span>MIA ${D.cfg.mia}+ days</span></button>
      <button data-a="rTab" data-t="retention"><b>${ends}</b><span>Memberships ending in 30 days</span></button>
    </div></div>
  </div>`};
P.kpPer=d=>{RP.per=d.p;kpKeep();render()};IN.kpCmp=t=>{RP.cmp=t.value;kpKeep();render()};
R.attendance=()=>{const ks=mKeys(RP.yr),pk=mKeys(RP.yr-1);const A=D.A.filter(a=>rProgOk(a.prog));
  const cnt=k=>A.filter(a=>a.ts.startsWith(k)).length,uniq=k=>new Set(A.filter(a=>a.ts.startsWith(k)).map(a=>a.sid)).size;
  const cur=ks.map(k=>isFut(k)?null:cnt(k)),prev=pk.map(cnt);const S=[{n:String(RP.yr-1),c:"var(--line)",v:prev},{n:String(RP.yr),c:"var(--blue)",v:cur}];
  const YA=A.filter(a=>a.ts.startsWith(String(RP.yr)));
  const wd=[1,2,3,4,5,6,0].map(d=>[["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d],YA.filter(a=>parseD(a.ts).getDay()===d).length]);
  const cls=D.cfg.classes.filter(c=>!RP.prog||cProgs(c).includes(RP.prog)).map(c=>{const L=YA.filter(a=>a.cid===c.id),days=new Set(L.map(a=>a.ts.slice(0,10))).size;return [`${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][c.day]} ${t12(c.start)} · ${cName(c)}`,days?Math.round(L.length/days*10)/10:0,cCol(c)]}).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const rows=ks.filter(k=>!isFut(k)).map((k,i)=>{const c=cnt(k),u=uniq(k),p=prev[i];return [MN[i],c.toLocaleString(),u,u?(c/u).toFixed(1):"—",p?((c-p)/p*100>0?"+":"")+Math.round((c-p)/p*100)+"%":"—"]});
  const tot=YA.length;
  return `<div class="card"><div class="ch"><h2>Check-ins by month</h2>${rLeg(S)}</div>${rBars(MN,S,{aria:"Check-ins by month"})}</div>
  <div class="rgrid" style="margin-top:16px"><div class="card"><div class="ch"><h2>Busiest days</h2><span class="mut sm">${RP.yr}</span></div>${hbars(wd)}</div>
  <div class="card"><div class="ch"><h2>Avg students per class</h2><span class="mut sm">${RP.yr}</span></div>${hbars(cls)}</div></div>
  ${rTable(["Month","Check-ins","Students","Visits / student","vs "+(RP.yr-1)],rows,["Total",tot.toLocaleString(),new Set(YA.map(a=>a.sid)).size,"",""])}`};
R.growth=()=>{const ks=mKeys(RP.yr),G=ks.map(grow);
  const S=[{n:"New",c:"var(--ok)",v:G.map(g=>g.fut?null:g.nw.length)},{n:"Dropped",c:"var(--red)",v:G.map(g=>g.fut?null:g.lost.length)},{n:"Promoted",c:"#c77700",v:G.map(g=>g.fut?null:g.prom.length)}];
  const past=G.filter(g=>!g.fut),f=past[0],l=past[past.length-1];
  const sum=k=>past.reduce((a,g)=>a+g[k].length,0);
  const dl=(g,k,n)=>n?`<button class="lnk" data-a="rDrill" data-k="${k}" data-m="${g.k}">${n}</button>`:"0";
  const rows=past.map(g=>{const gr=g.start?Math.round((g.act-g.start)/g.start*1000)/10:0;return [MN[+g.k.slice(5)-1],dl(g,"nw",g.nw.length),dl(g,"lost",g.lost.length),dl(g,"prom",g.prom.length),g.act,`<span class="${gr>0?"okc":gr<0?"redc":""}">${gr>0?"+":""}${gr}%</span>`]});
  const csv=past.map(g=>[MN[+g.k.slice(5)-1],g.nw.length,g.lost.length,g.prom.length,g.act,g.start?Math.round((g.act-g.start)/g.start*1000)/10+"%":"0%"]);
  const net=f?l.act-f.start:0;
  return `<div class="rks rks4">
    <div class="rk"><span>Active now</span><b>${l?l.act:0}</b><small>Started ${RP.yr} with ${f?f.start:0}</small></div>
    <div class="rk"><span>Net growth</span><b class="${net>0?"okc":net<0?"redc":""}">${net>0?"+":""}${net}</b><small>${f&&f.start?(net>=0?"+":"")+Math.round(net/f.start*100)+"%":"&nbsp;"} this year</small></div>
    <div class="rk"><span>New students</span><b>${sum("nw")}</b><small>${RP.yr}</small></div>
    <div class="rk"><span>Dropped</span><b>${sum("lost")}</b><small>Set to Inactive</small></div></div>
  <div class="card"><div class="ch"><h2>New, dropped & promoted</h2>${rLeg(S)}</div>${rBars(MN,S,{aria:"Growth by month",lab:-1})}</div>
  ${rTable(["Month","New","Dropped","Promoted","Active","Growth"],rows,["Total",sum("nw"),sum("lost"),sum("prom"),"",""],csv)}
  <p class="mut sm">Tap a number to see who. Frozen students aren’t counted as dropped.</p>`};
P.rDrill=d=>{const g=grow(d.m),L=g[d.k],T={nw:"New students",lost:"Dropped",prom:"Promoted"}[d.k];
  sheet(`<h3 style="font-size:22px">${T} · ${fmtD(d.m+"-01",{month:"long",year:"numeric"})}</h3><div class="list">${L.map(s=>`<div class="li rowb" data-a="rOpen" data-id="${s.id}" tabindex="0">${sw(s.belt)}<div class="t"><b>${esc(name(s))}</b><small>${esc(s.prog)} · ${esc(bOf(s.belt).name)}${d.k==="nw"?" · joined "+fmtD(s.joined):d.k==="lost"?" · "+fmtD(offDate(s)):""}</small></div></div>`).join("")}</div><button class="btn" data-sx>Close</button>`)};
P.rOpen=d=>{closeSheet();studentPanel(d.id)};
R.retention=()=>{const t=today(),A30=addDays(t,-29),P30=addDays(t,-59);
  const ret=n=>{const day=addDays(t,-n),base=D.S.filter(s=>activeAt(s,day));return [pct(base.filter(s=>stat(s)==="active").length,base.length),base.length]};
  const [r3,b3]=ret(90),[r6,b6]=ret(182),[r12,b12]=ret(365);
  const mo=s=>{const e=stat(s)==="active"?t:offDate(s);return Math.max(0,(parseD(e)-parseD(s.joined||e))/2629800000)};
  const act=ACT(),ten=act.length?act.reduce((a,s)=>a+mo(s),0)/act.length:0,gone=D.S.filter(s=>stat(s)==="inactive"&&s.joined),tenG=gone.length?gone.reduce((a,s)=>a+mo(s),0)/gone.length:0;
  const risk=act.map(s=>{const a=attOf(s.id),now=a.filter(x=>x.ts.slice(0,10)>=A30).length,bef=a.filter(x=>{const d=x.ts.slice(0,10);return d>=P30&&d<A30}).length,lv=lastVisit(s);
    const mia=isMIA(s),drop=bef>=4&&now<=bef/2;return {s,now,bef,lv,mia,drop}}).filter(x=>x.mia||x.drop).sort((a,b)=>(b.mia-a.mia)||((a.lv||"").localeCompare(b.lv||"")));
  const ends=act.map(s=>({s,e:memEnd(s)})).filter(x=>x.e&&x.e>=t&&x.e<=addDays(t,45)).sort((a,b)=>a.e.localeCompare(b.e));
  return `<div class="rks rks4">
    <div class="rk"><span>Still here after 3 months</span><b>${r3}%</b><small>of ${b3} students active 3 months ago</small></div>
    <div class="rk"><span>After 6 months</span><b>${r6}%</b><small>of ${b6} students</small></div>
    <div class="rk"><span>After 12 months</span><b>${r12}%</b><small>of ${b12} students</small></div>
    <div class="rk"><span>Avg time training</span><b>${ten.toFixed(1)} <em class="u">mo</em></b><small>${gone.length?`Students who left stayed ${tenG.toFixed(1)} mo`:"Active students"}</small></div></div>
  ${(()=>{const yr=today().slice(0,4),G=D.S.filter(s=>stat(s)==="inactive"&&offDate(s).slice(0,4)===yr),m={};G.forEach(s=>{const k=s.dropReason||"Not recorded";m[k]=(m[k]||0)+1});const rows=Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v],i)=>[k,v,PAL[i%PAL.length]]);const fz=D.S.filter(s=>stat(s)==="frozen");
    return `<div class="rgrid" style="margin-bottom:16px"><div class="card"><div class="ch"><h2>Why students left · ${yr}</h2><span class="mut sm">${G.length} dropped</span></div>${hbars(rows)}</div><div class="card"><div class="ch"><h2>Frozen now · ${fz.length}</h2></div><div class="list">${fz.map(s=>`<div class="li rowb" data-a="rOpen" data-id="${s.id}" tabindex="0">${sw(s.belt)}<div class="t"><b>${esc(name(s))}</b><small>${esc(s.freeze?.why||"")}</small></div><span class="tag b">${s.freeze&&s.freeze.to?"Back "+fmtD(s.freeze.to):"No end date"}</span></div>`).join("")||'<p class="empty">No one is frozen.</p>'}</div></div></div>`})()}
  <div class="rgrid"><div class="card"><div class="ch"><h2>At risk · ${risk.length}</h2></div><p class="mut sm" style="margin:-4px 0 6px">MIA, or coming half as often as the month before. A quick call helps.</p><div class="list">${risk.length?risk.slice(0,30).map(x=>`<div class="li rowb" data-a="rOpen" data-id="${x.s.id}" tabindex="0">${sw(x.s.belt)}<div class="t"><b>${esc(name(x.s))}</b><small>${x.lv?"Last class "+(daysAgo(x.lv)===0?"today":daysAgo(x.lv)+" days ago"):"No classes yet"} · ${esc(x.s.phone||"")}</small></div>${x.mia?'<span class="tag r">MIA</span>':`<span class="tag n">${x.bef} → ${x.now}</span>`}</div>`).join(""):'<p class="empty">No one at risk. 🎉</p>'}</div></div>
  <div class="card"><div class="ch"><h2>Memberships ending · ${ends.length}</h2></div><p class="mut sm" style="margin:-4px 0 6px">Next 45 days — time to talk renewal.</p><div class="list">${ends.length?ends.map(x=>`<div class="li rowb" data-a="rOpen" data-id="${x.s.id}" tabindex="0">${sw(x.s.belt)}<div class="t"><b>${esc(name(x.s))}</b><small>${esc(x.s.mem||"")}</small></div><span class="tag ${daysAgo(x.e)>-14?"r":"n"}">${fmtD(x.e)}</span></div>`).join(""):'<p class="empty">None in the next 45 days.</p>'}</div></div></div>`};
R.leads=()=>{const ks=mKeys(RP.yr),YL=D.L.filter(l=>l.created.slice(0,4)===String(RP.yr));const src=SRC().concat([...new Set(D.L.map(l=>l.source).filter(x=>x&&!SRC().includes(x)))]);
  const S=src.map((n,i)=>({n,c:PAL[i%PAL.length],v:ks.map(k=>isFut(k)?null:YL.filter(l=>l.source===n&&l.created.startsWith(k)).length)})).filter(s=>s.v.some(Boolean));
  const st=YL.map(rLeadStage),tr=st.filter(x=>x.trial).length,won=st.filter(x=>x.won).length;
  const rows=src.map(n=>{const L=YL.filter(l=>l.source===n),s=L.map(rLeadStage),w=s.filter(x=>x.won).length;return [esc(n),L.length,s.filter(x=>x.trial).length,w,L.length?pct(w,L.length)+"%":"—"]}).filter(r=>r[1]);
  const fn=[["Leads",YL.length,"#c77700"],["Booked a trial",tr,"var(--blue)"],["Enrolled",won,"var(--ok)"]];
  return `<div class="rks rks4">
    <div class="rk"><span>Leads</span><b>${YL.length}</b><small>${RP.yr}</small></div>
    <div class="rk"><span>Trial rate</span><b>${pct(tr,YL.length)}%</b><small>${tr} booked a trial</small></div>
    <div class="rk"><span>Enroll rate</span><b>${pct(won,YL.length)}%</b><small>${won} enrolled</small></div>
    <div class="rk"><span>Trial → enrolled</span><b>${pct(won,tr)}%</b><small>How well trials close</small></div></div>
  <div class="card"><div class="ch"><h2>Leads by source</h2>${rLeg(S)}</div>${rBars(MN,S,{stack:1,aria:"Leads by month and source"})}</div>
  <div class="card" style="margin-top:16px"><div class="ch"><h2>Funnel</h2><span class="mut sm">${RP.yr}</span></div><div class="rfun">${fn.map(([l,v,c],i)=>`<div><div class="rfb" style="width:${Math.max(4,pct(v,YL.length||1))}%;background:${c}"></div><span><b>${v}</b> ${l}${i?` <em class="mut">${pct(v,fn[i-1][1])}%</em>`:""}</span></div>`).join("")}</div></div>
  ${rTable(["Source","Leads","Trials","Enrolled","Enroll rate"],rows,["Total",YL.length,tr,won,pct(won,YL.length)+"%"])}`};
R.revenue=()=>{const ks=mKeys(RP.yr),pk=mKeys(RP.yr-1);const PY=D.pays.filter(p=>rProgOk(byId(p.sid)?.prog));
  const sm=k=>PY.filter(p=>(p.date||"").startsWith(k)).reduce((a,p)=>a+p.amount,0);
  const cur=ks.map(k=>isFut(k)?null:sm(k)),prev=pk.map(sm);const S=[{n:String(RP.yr-1),c:"var(--line)",v:prev},{n:String(RP.yr),c:"var(--ok)",v:cur}];
  const Y=PY.filter(p=>(p.date||"").startsWith(String(RP.yr))),tot=Y.reduce((a,p)=>a+p.amount,0),ptot=prev.reduce((a,b)=>a+b,0);
  const grp=f=>{const m={};Y.forEach(p=>{const k=f(p)||"Other";m[k]=(m[k]||0)+p.amount});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
  const byMem=grp(p=>byId(p.sid)?.mem).map(([n,v],i)=>[n,v,PAL[i%PAL.length]]),byHow=grp(p=>p.method).map(([n,v],i)=>[n,v,PAL[(i+2)%PAL.length]]);
  const past=ks.filter(k=>!isFut(k)),avg=past.length?tot/past.length:0;
  const rows=past.map((k,i)=>{const c=cur[i],p=prev[i];return [MN[i],money(c),money(p),p?((c-p)/p*100>0?"+":"")+Math.round((c-p)/p*100)+"%":"—"]});
  return `<div class="rinfo">Counts payments entered in Kickly only. Payments taken in another system aren’t included.</div>
  <div class="rks rks4">
    <div class="rk"><span>${RP.yr} total</span><b>${money(tot)}</b><small>${ptot?(tot>=ptot?"▲ ":"▼ ")+money(Math.abs(tot-ptot))+" vs "+(RP.yr-1)+" total":"&nbsp;"}</small></div>
    <div class="rk"><span>Monthly average</span><b>${money(avg)}</b><small>${past.length} months</small></div>
    <div class="rk"><span>This month</span><b>${money(cur[+today().slice(5,7)-1]||0)}</b><small>${RP.yr===+today().slice(0,4)?"So far":"&nbsp;"}</small></div>
    <div class="rk"><span>Per active student</span><b>${money(ACT().length?avg/ACT().length:0)}</b><small>Avg per month</small></div></div>
  <div class="card"><div class="ch"><h2>Revenue by month</h2>${rLeg(S)}</div>${rBars(MN,S,{fmt:x=>x>=1000?"$"+(x/1000).toFixed(x>=10000?0:1)+"k":"$"+x,aria:"Revenue by month"})}</div>
  <div class="rgrid" style="margin-top:16px"><div class="card"><div class="ch"><h2>By membership</h2></div>${hbars(byMem,{fmt:money})}</div><div class="card"><div class="ch"><h2>By payment method</h2></div>${hbars(byHow,{fmt:money})}</div></div>
  ${rTable(["Month",String(RP.yr),String(RP.yr-1),"Change"],rows,["Total",money(tot),money(ptot),ptot?Math.round((tot-ptot)/ptot*100)+"%":"—"])}`};
P.rCsv=()=>{const c=RP.csv;if(!c)return;const strip=x=>String(x).replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").replace(/&nbsp;/g," ");const q=x=>{x=strip(x);return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};
  const txt=[c.head,...c.rows].map(r=>r.map(q).join(",")).join("\n"),fn=`AMA-Hub-${RP.tab}-${RP.yr}.csv`;
  try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/csv"}));a.download=fn;document.body.appendChild(a);a.click();a.remove()}catch(e){}
  sheet(`<h3 style="font-size:22px">Export CSV</h3><p class="mut sm" style="margin:0">If the download didn’t start, copy this and paste into Google Sheets or Excel.</p><textarea id="csvT" readonly style="width:100%;min-height:180px;font:13px/1.4 ui-monospace,monospace;border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--soft)">${esc(txt)}</textarea><div class="row"><button class="btn sp" data-sx>Close</button><button class="btn pri" data-a="csvCopy" data-go>Copy</button></div>`)};
P.csvCopy=()=>{const t=$("#csvT");t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast("Copied."),()=>{document.execCommand("copy");toast("Copied.")})}catch(e){document.execCommand("copy");toast("Copied.")}};
/* ================= AGREEMENTS ================= */
const AGF=[["school","School name",()=>SCHL().name],["student","Student name",s=>name(s)],["first","Student first name",s=>s.first],["parent","Parent / guardian",s=>s.parent||""],["dob","Student birthday",s=>s.dob?fmtD(s.dob,{month:"long",day:"numeric",year:"numeric"}):""],["program","Program",s=>s.prog||""],["membership","Membership",s=>s.mem||""],["price","Monthly price",s=>{const m=memOf(s);return m?(m.bill==="full"?money(m.pif)+" paid in full":money(m.price)+"/month"):""}],["start","Membership start",s=>s.mStart?fmtD(s.mStart,{month:"long",day:"numeric",year:"numeric"}):""],["end","Membership end",s=>memEnd(s)?fmtD(memEnd(s),{month:"long",day:"numeric",year:"numeric"}):""],["phone","Phone",s=>s.phone||""],["email","Email",s=>s.email||""],["date","Today’s date",()=>fmtD(today(),{month:"long",day:"numeric",year:"numeric"})],["school","School name",()=>((SCHL().name))]];
const SIGT=[["box","Signature box"],["check","Checkbox"],["none","No signature"]];
const AGT=()=>D.cfg.agTpl||(D.cfg.agTpl=[]);
function agClean(html){const doc=new DOMParser().parseFromString(`<div>${html||""}</div>`,"text/html"),OK=new Set(["B","STRONG","I","EM","U","P","BR","DIV","SPAN","UL","OL","LI","H1","H2","H3","A","HR","BLOCKQUOTE"]);
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1||!OK.has(c.tagName)){if(c.nodeType===1&&!["SCRIPT","STYLE","IFRAME","OBJECT"].includes(c.tagName)){walk(c);c.replaceWith(...c.childNodes)}else c.remove();return}
    const al=c.style&&c.style.textAlign,href=c.getAttribute("href");[...c.attributes].forEach(a=>c.removeAttribute(a.name));if(al&&/^(left|center|right|justify)$/.test(al))c.setAttribute("style","text-align:"+al);
    if(c.tagName==="A"&&href&&/^(https?:|mailto:)/i.test(href)){c.setAttribute("href",href);c.setAttribute("target","_blank");c.setAttribute("rel","noopener")}walk(c)})};
  walk(doc.body.firstChild);return doc.body.firstChild.innerHTML}
const agFill=(html,s)=>String(html||"").replace(/\{\{(\w+)\}\}/g,(m,k)=>{const f=AGF.find(x=>x[0]===k);return f?(s?`<b>${esc(f[2](s))||"________"}</b>`:`<span class="agtok">${esc(f[1])}</span>`):m});
function agMigrate(){if(D.cfg.agTpl)return false;const memo=D.cfg.memNote||"";
  const body={"Membership agreement":`<h2 style="text-align:center">Membership Agreement</h2><p>This agreement is between <b>{{school}}</b> and {{parent}}, parent or guardian of {{student}}.</p><p><b>Program:</b> {{program}}<br><b>Membership:</b> {{membership}}<br><b>Tuition:</b> {{price}}<br><b>Starts:</b> {{start}} · <b>Ends:</b> {{end}}</p><p>${esc(memo)}</p><p><i>Replace this sample with your own membership terms.</i></p><p>Date: {{date}}</p>`,
    "Liability waiver":`<h2 style="text-align:center">Liability Waiver</h2><p>I, {{parent}}, am the parent or guardian of {{student}} and give permission for my child to take part in Taekwondo classes and activities at {{school}}.</p><p><i>Replace this sample with your own waiver text.</i></p><p>Date: {{date}}</p>`,
    "Photo & media release":`<h2 style="text-align:center">Photo &amp; Media Release</h2><p>I give {{school}} permission to use photos and videos of {{student}} taken during classes and events on its website and social media.</p><p><i>Replace this sample with your own release text.</i></p><p>Date: {{date}}</p>`};
  D.cfg.agTpl=(D.cfg.agreements||["Membership agreement","Liability waiver","Photo & media release"]).map(t=>({id:uid("t"),title:t,sig:"box",body:body[t]||`<h2 style="text-align:center">${esc(t)}</h2><p>{{student}} · {{parent}}</p><p>Date: {{date}}</p>`}));return true}
const agSync=()=>{D.cfg.agreements=AGT().map(t=>t.title)};
const allAgr=()=>D.S.flatMap(s=>(s.agr||[]).map(x=>({s,x})));
const AG={tab:"list",f:"all",q:"",ed:null,add:null};
/* ---- rich editor ---- */
const agTools=()=>`<div class="agbar" role="toolbar" aria-label="Formatting"><button type="button" data-a="agCmd" data-c="bold" aria-label="Bold"><b>B</b></button><button type="button" data-a="agCmd" data-c="italic" aria-label="Italic"><i>I</i></button><button type="button" data-a="agCmd" data-c="underline" aria-label="Underline"><u>U</u></button><span></span>
  <button type="button" data-a="agCmd" data-c="formatBlock" data-v="h2" aria-label="Heading">H</button><button type="button" data-a="agCmd" data-c="insertUnorderedList" aria-label="Bullet list">•≡</button><span></span>
  <button type="button" data-a="agCmd" data-c="justifyLeft" aria-label="Align left">⇤</button><button type="button" data-a="agCmd" data-c="justifyCenter" aria-label="Center">≡</button><button type="button" data-a="agCmd" data-c="justifyRight" aria-label="Align right">⇥</button><span></span>
  <select data-ch="agField" aria-label="Insert field"><option value="">+ Insert field</option>${AGF.map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join("")}</select><button type="button" data-a="agLink" aria-label="Add link">🔗</button></div>`;
let agRng=null;document.addEventListener("selectionchange",()=>{const ed=$("#agEd"),sel=getSelection();if(ed&&sel.rangeCount&&ed.contains(sel.anchorNode))agRng=sel.getRangeAt(0).cloneRange()});
document.addEventListener("mousedown",e=>{if(e.target.closest(".agbar button"))e.preventDefault()});
const agRestore=()=>{const ed=$("#agEd");ed.focus();if(agRng&&ed.contains(agRng.startContainer)){const sel=getSelection();sel.removeAllRanges();sel.addRange(agRng)}};
P.agCmd=(d,b,e)=>{e.preventDefault();agRestore();document.execCommand(d.c,false,d.v?`<${d.v}>`:null);agPrev()};
P.agLink=()=>{const u=prompt("Link address (https://…)");if(u&&/^(https?:|mailto:)/i.test(u)){agRestore();document.execCommand("createLink",false,u);agPrev()}};
IN.agField=t=>{const k=t.value;t.value="";if(!k)return;agRestore();document.execCommand("insertText",false,`{{${k}}}`);agPrev()};
IN.agEdIn=()=>agPrev();
function agPrev(){const ed=$("#agEd"),pv=$("#agPv");if(!ed||!pv)return;const s=AG.add?agOwn(AG.add.sid):null;const sig=(document.querySelector("[name=agSig]:checked")||{}).value||"box";
  pv.innerHTML=`<div class="agdoc">${agFill(agClean(ed.innerHTML),s)}${agSigPrev(sig)}</div>`}
const agSigPrev=sig=>sig==="box"?`<div class="agsigp"><div class="agline"></div><small>Parent / guardian signature</small></div>`:sig==="check"?`<div class="agsigp"><label class="chk"><input type="checkbox" disabled> I have read and agree to the above.</label></div>`:"";
/* ---- views ---- */
V.agreements=()=>{if(AG.ed)return agTplView();if(AG.add)return agAddView();
  const seg=`<div class="seg"><button data-a="agTab" data-t="list" aria-pressed="${AG.tab==="list"}">Agreements</button><button data-a="agTab" data-t="tpl" aria-pressed="${AG.tab==="tpl"}">Templates</button></div>`;
  if(AG.tab==="tpl")return ["Agreements",`<div class="row" style="margin-bottom:14px">${seg}</div><div class="card" style="max-width:820px"><div class="list">${AGT().map(t=>`<div class="li rowb" data-a="agTplEd" data-id="${t.id}" tabindex="0"><span class="agic">✍︎</span><div class="t"><b>${esc(t.title)}</b><small>${SIGT.find(x=>x[0]===t.sig)?.[1]||""} · ${allAgr().filter(a=>a.x.tplId===t.id||a.x.title===t.title).length} sent</small></div><span class="mut">›</span></div>`).join("")||'<p class="empty">No templates yet.</p>'}</div></div>`,`<button class="btn pri" data-a="agTplNew">+ Template</button>`];
  const q=AG.q.toLowerCase();let L=allAgr().filter(({s,x})=>!q||name(s).toLowerCase().includes(q)||x.title.toLowerCase().includes(q)||(s.parent||"").toLowerCase().includes(q));
  const cnt={all:L.length,un:L.filter(a=>!a.x.signed).length,ok:L.filter(a=>a.x.signed).length};if(AG.f==="un")L=L.filter(a=>!a.x.signed);if(AG.f==="ok")L=L.filter(a=>a.x.signed);
  L.sort((a,b)=>(b.x.sent||"").localeCompare(a.x.sent||""));
  return ["Agreements",`<div class="row" style="margin-bottom:14px">${seg}<input type="search" class="search" placeholder="Search student, parent or agreement…" value="${esc(AG.q)}" data-in="agQ" aria-label="Search agreements"></div>
  <div class="row" style="margin-bottom:12px"><div class="seg">${[["all","All"],["un","Unsigned"],["ok","Signed"]].map(([k,l])=>`<button data-a="agF" data-f="${k}" aria-pressed="${AG.f===k}">${l} <span class="mut">${cnt[k]}</span></button>`).join("")}</div></div>
  <div class="card" style="padding:4px 16px" id="agList"><table class="stack"><thead><tr><th>Student</th><th>Agreement</th><th>Status</th><th>Created</th><th>Signed</th></tr></thead><tbody>${L.map(({s,x})=>`<tr class="rowb" data-a="agOpen" data-id="${s.id}" data-x="${x.id}" tabindex="0"><td data-l="Student"><b>${esc(name(s))}</b></td><td data-l="Agreement">${esc(x.title)}</td><td data-l="Status">${x.signed?'<span class="tag g">Signed</span>':'<span class="tag r">Unsigned</span>'}</td><td data-l="Created">${dLong(x.sent)}</td><td data-l="Signed">${x.signed?dLong(x.signed):"—"}</td></tr>`).join("")||`<tr><td colspan="5" class="empty">No agreements here.</td></tr>`}</tbody></table></div>`,`<button class="btn pri" data-a="agNew">+ Agreement</button>`]};
P.agTab=d=>{AG.tab=d.t;render()};P.agF=d=>{AG.f=d.f;render()};IN.agQ=t=>{AG.q=t.value;const p=t.selectionStart;render();const i=$("[data-in=agQ]");i.focus();i.setSelectionRange(p,p)};
/* template editor */
P.agTplNew=()=>{AG.ed={id:"",title:"",sig:"box",body:"<p></p>"};render()};
P.agTplEd=d=>{AG.ed=JSON.parse(JSON.stringify(AGT().find(t=>t.id===d.id)));render()};
function agTplView(){const t=AG.ed;
  return [t.id?"Edit template":"New template",`<div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="agBack">‹ Back</button></div><div class="agwrap"><div class="agleft">
  <div class="card"><div class="ch"><h2>Template details</h2></div><div class="form"><label><span>Title <span class="req">*</span></span><input id="agTitle" value="${esc(t.title)}" placeholder="e.g. Liability waiver"></label>
  <fieldset class="pchk"><legend>Signature type</legend>${SIGT.map(([k,l])=>`<label class="chk"><input type="radio" name="agSig" value="${k}" ${t.sig===k?"checked":""} data-ch="agEdIn"> ${l}</label>`).join("")}</fieldset></div></div>
  <div class="card"><div class="ch"><h2>Content</h2></div>${agTools()}<div id="agEd" class="aged" contenteditable="true" data-in="agEdIn" role="textbox" aria-multiline="true" aria-label="Agreement content">${t.body}</div><p class="mut sm" style="margin:8px 0 0">Fields like “Student name” fill in automatically for each family.</p></div>
  <div class="row">${t.id?`<button class="btn ghost" style="color:var(--red)" data-a="agTplDel">Delete template</button>`:""}<button class="btn pri sp" data-a="agTplSave">Save template</button></div></div>
  <div class="card agright"><div class="ch"><h2>Live preview</h2></div><div id="agPv" class="agpv"></div></div></div>`,""]}
P.agBack=()=>{AG.ed=null;AG.add=null;render()};
P.agTplSave=()=>{const t=AG.ed,title=$("#agTitle").value.trim();if(!title)return toast("Give the template a title.");if(AGT().some(x=>x.id!==t.id&&x.title.toLowerCase()===title.toLowerCase()))return toast("Another template has this title.");
  const data={title,sig:document.querySelector("[name=agSig]:checked").value,body:agClean($("#agEd").innerHTML)};
  if(t.id){const x=AGT().find(y=>y.id===t.id),old=x.title;Object.assign(x,data);if(old!==title)D.S.forEach(s=>(s.agr||[]).forEach(a=>{if(a.tplId===t.id&&!a.signed)a.title=title}))}else AGT().push(Object.assign({id:uid("t")},data));
  agSync();save();AG.ed=null;AG.tab="tpl";render();toast("Template saved.")};
P.agTplDel=()=>{const i=AGT().findIndex(x=>x.id===AG.ed.id),[x]=AGT().splice(i,1);agSync();save();AG.ed=null;render();toast("Template deleted. Agreements already sent are kept.",()=>{AGT().splice(i,0,x);agSync();save();render()})};
/* add agreement */
P.agNew=d=>{AG.add={sid:d&&d.id||"",tpl:""};AG.ed=null;if(view!=="agreements")location.hash="agreements";else render()};
function agAddView(){const a=AG.add,s=agOwn(a.sid),t=AGT().find(x=>x.id===a.tpl);
  return ["Add new agreement",`<div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="agBack">‹ Back</button></div><div class="agwrap"><div class="agleft">
  <div class="card"><div class="ch"><h2>Agreement details</h2></div><div class="form">
  <label><span>Student / family <span class="req">*</span></span><select data-ch="agWho"><option value="">Choose a student…</option>${lead(a.sid)?`<option value="${a.sid}" selected>${esc(name(lead(a.sid)))} — trial (lead)</option>`:""}${D.S.filter(x=>stat(x)!=="inactive"||x.id===a.sid).slice().sort((x,y)=>name(x).localeCompare(name(y))).map(x=>`<option value="${x.id}" ${x.id===a.sid?"selected":""}>${esc(name(x))}${x.parent?" — "+esc(x.parent):""}</option>`).join("")}</select></label>
  <label>Agreement template<select data-ch="agTplPick"><option value="">No template</option>${AGT().map(x=>`<option value="${x.id}" ${x.id===a.tpl?"selected":""}>${esc(x.title)}</option>`).join("")}</select></label>
  <label><span>Title <span class="req">*</span></span><input id="agTitle" value="${esc(t?t.title:a.title||"")}" placeholder="e.g. Liability waiver"></label>
  <fieldset class="pchk"><legend>Signature type <span class="req">*</span></legend>${SIGT.map(([k,l])=>`<label class="chk"><input type="radio" name="agSig" value="${k}" ${(t?t.sig:a.sig||"box")===k?"checked":""} data-ch="agEdIn"> ${l}</label>`).join("")}</fieldset></div></div>
  <div class="card"><div class="ch"><h2>Agreement content</h2></div>${agTools()}<div id="agEd" class="aged" contenteditable="true" data-in="agEdIn" role="textbox" aria-multiline="true" aria-label="Agreement content">${t?t.body:a.body||""}</div><p class="mut sm" style="margin:8px 0 0">Changes here are only for this agreement — the template stays the same.</p></div>
  <div class="row"><button class="btn" data-a="agAddSave" data-sign="0">Save as unsigned</button><button class="btn blu" data-a="agAddSave" data-sign="link">Save & send link</button><button class="btn pri sp" data-a="agAddSave" data-sign="1">Save & sign now</button></div>
  ${s?`<p class="mut sm" style="margin:0">Hand the tablet to ${esc(s.parent||"the parent")} after tapping “Save & sign now”.</p>`:""}</div>
  <div class="card agright"><div class="ch"><h2>Live preview</h2>${s?`<span class="mut sm">${esc(name(s))}</span>`:""}</div><div id="agPv" class="agpv"></div></div></div>`,""]}
const agKeep=()=>{const ed=$("#agEd");if(ed&&AG.add){AG.add.body=ed.innerHTML;AG.add.title=$("#agTitle").value;AG.add.sig=(document.querySelector("[name=agSig]:checked")||{}).value}};
IN.agWho=t=>{agKeep();AG.add.sid=t.value;render()};
IN.agTplPick=t=>{AG.add.tpl=t.value;AG.add.body=null;AG.add.title=null;AG.add.sig=null;render()};
P.agAddSave=d=>{const a=AG.add,s=agOwn(a.sid);if(!s)return toast("Choose a student first.");const title=$("#agTitle").value.trim();if(!title)return toast("Give the agreement a title.");
  const sig=document.querySelector("[name=agSig]:checked").value,body=agFill(agClean($("#agEd").innerHTML),s);if(!body.replace(/<[^>]*>/g,"").trim())return toast("Add some agreement text.");
  const x={id:uid("g"),title,tplId:a.tpl||"",sig,body,sent:today(),signed:sig==="none"?today():""};(s.agr||(s.agr=[])).push(x);if(s.log||!lead(s.id))logH(s,`Agreement added: ${title}`);save();const back=AG.back;AG.add=null;AG.back=null;if(back)location.hash=back;else render();if(back)setTimeout(()=>leadPanel(s.id),200);
  if(d.sign==="1"&&sig!=="none")agSignOpen(s.id,x.id);else if(d.sign==="link"&&sig!=="none")P.agSendLink({id:s.id,x:x.id});else toast(sig==="none"?"Agreement saved (no signature needed).":"Saved as unsigned.")};
/* ---- view & sign ---- */
const agOv=()=>{let o=$("#agov");if(!o){o=document.createElement("div");o.id="agov";o.className="agov";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");document.body.appendChild(o)}return o};
const agClose=()=>{const o=$("#agov");if(o){o.classList.remove("on");o.innerHTML=""}document.body.classList.remove("printing")};
P.agClose=agClose;
P.agOpen=d=>{const s=agOwn(d.id),x=(s.agr||[]).find(y=>y.id===d.x);if(!x)return;const o=agOv();
  o.innerHTML=`<div class="agpaper"><div class="agtop noprint"><button class="btn sm" data-a="agClose">‹ Close</button><span class="sp"></span>${x.signed?"":`<button class="btn sm" data-a="agSendLink" data-id="${s.id}" data-x="${x.id}">${x.tok?"Signing link":"Send signing link"}</button><button class="btn pri sm" data-a="agSignGo" data-id="${s.id}" data-x="${x.id}">Sign now</button>`}<button class="btn sm" data-a="agPrint">Print / PDF</button><button class="btn sm ghost" data-a="agrRm" data-id="${s.id}" data-x="${x.id}" style="color:var(--red)">Delete</button></div>
  <div class="agdoc">${x.body||`<h2 style="text-align:center">${esc(x.title)}</h2><p class="mut">No text was saved with this older agreement.</p>`}${x.signed?agSigDone(x):agSigPrev(x.sig||"box")}</div>${!x.signed&&x.tok?`<p class="noprint" style="margin:0;padding:0 32px 24px;color:#555;font-size:13px">Signing link sent ${dLong(x.linkAt)} — waiting for the family to sign.</p>`:""}</div>`;o.classList.add("on");o.scrollTop=0};
const agSigDone=x=>`<div class="agsigp">${x.sigImg?`<img src="${esc(x.sigImg)}" alt="Signature" class="agsigimg">`:x.sig==="check"?`<p>☑ I have read and agree to the above.</p>`:""}<div class="agline"></div><small>Signed${x.via==="link"?" online":""} by <b>${esc(x.signer||"—")}</b> on ${x.signedAt?fmtD(x.signedAt,{month:"long",day:"numeric",year:"numeric"})+" at "+t12(x.signedAt.slice(11,16)):dLong(x.signed)}</small></div>`;
P.agPrint=()=>{document.body.classList.add("printing");setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove("printing"),400)},50)};
P.agSignGo=d=>agSignOpen(d.id,d.x);
function agSignOpen(sid,xid){const s=agOwn(sid),x=s.agr.find(y=>y.id===xid),o=agOv();
  o.innerHTML=`<div class="agpaper"><div class="agtop"><button class="btn sm" data-a="agClose">Cancel</button><span class="sp"></span><b>Please read and sign</b></div><div class="agdoc">${x.body}</div>
  <form class="agsignf" data-form="agSignSave" data-id="${s.id}" data-x="${x.id}"><label><span>Your full name <span class="req">*</span></span><input name="who" value="${esc(s.parent||"")}" autocomplete="name"></label>
  ${x.sig==="box"?`<div><div class="row" style="justify-content:space-between;margin-bottom:6px"><b style="font-size:14px">Sign below</b><button type="button" class="btn sm ghost" data-a="agPadClear">Clear</button></div><canvas id="agPad" class="agpad" aria-label="Signature pad"></canvas></div>`:""}
  <label class="chk"><input type="checkbox" name="ok"> I have read and agree to the above.</label><p class="err" id="agErr"></p><button class="btn pri" style="min-height:52px;font-size:17px">Sign agreement</button></form></div>`;
  o.classList.add("on");o.scrollTop=0;if(x.sig==="box")agPad()}
function agPad(){const c=$("#agPad"),r=c.getBoundingClientRect(),dpr=devicePixelRatio||1;c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext("2d");g.scale(dpr,dpr);g.lineWidth=2.4;g.lineCap="round";g.lineJoin="round";g.strokeStyle="#111";c.dataset.ink="";let on=false,lx=0,ly=0;
  const pt=e=>{const b=c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);on=true;[lx,ly]=pt(e);g.beginPath();g.arc(lx,ly,1.1,0,7);g.fillStyle="#111";g.fill();c.dataset.ink="1"});
  c.addEventListener("pointermove",e=>{if(!on)return;const [x,y]=pt(e);g.beginPath();g.moveTo(lx,ly);g.lineTo(x,y);g.stroke();lx=x;ly=y});
  const up=()=>on=false;c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up)}
P.agPadClear=()=>{const c=$("#agPad");c.getContext("2d").clearRect(0,0,c.width,c.height);c.dataset.ink=""};
P.agSignSave=f=>{const s=agOwn(f.dataset.id),x=s.agr.find(y=>y.id===f.dataset.x),who=f.who.value.trim(),err=m=>$("#agErr").textContent=m;
  if(!who)return err("Please type your full name.");const c=$("#agPad");if(c&&!c.dataset.ink)return err("Please sign in the box.");if(!f.ok.checked)return err("Please check the box to agree.");
  if(c){const o=document.createElement("canvas"),W=480,H=Math.round(W*c.height/c.width);o.width=W;o.height=H;const g=o.getContext("2d");g.drawImage(c,0,0,W,H);x.sigImg=o.toDataURL("image/png")}
  x.signer=who;x.signedAt=nowTs();x.signed=today();if(x.tok)signReqDel(x.tok);logH(s,`Agreement signed: ${x.title} (by ${who})`);save();render();
  const o=agOv();o.innerHTML=`<div class="agpaper agdone"><div class="big">✓</div><h2>Thank you, ${esc(who.split(" ")[0])}!</h2><p class="mut">“${esc(x.title)}” is signed.</p><button class="btn pri" data-a="agClose">Done — hand back to staff</button></div>`};
/* ---- link signing ---- */
const sgTok=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const signUrl=t=>location.origin+location.pathname+SQ()+"#s-"+t;
const SIGN_DAYS=30;
async function signReqPut(s,x){const t=x.tok||(x.tok=sgTok());x.linkAt=today();const req={title:x.title,body:x.body,sig:x.sig||"box",first:s.first,parent:s.parent||"",exp:addDays(today(),SIGN_DAYS)};
  if(CLOUD){await fbInit();await FB.fs.setDoc(fdoc("signreq",t),{j:JSON.stringify(req),by:CS.user?CS.user.uid:"",at:nowTs()})}else{(D.signreq||(D.signreq={}))[t]=req}save();return t}
async function signReqDel(t){if(!t)return;try{if(CLOUD){await FB.fs.deleteDoc(fdoc("signreq",t))}else if(D.signreq)delete D.signreq[t]}catch(e){}}
P.agSendLink=async d=>{const s=agOwn(d.id),x=(s.agr||[]).find(y=>y.id===d.x);if(!x)return;let t;try{t=await signReqPut(s,x)}catch(e){return toast("Couldn’t make the link. Check your connection and try again.")}
  logH(s,`Signing link made: ${x.title}`);save();const url=signUrl(t),msg=`Hi ${s.parent?s.parent.split(" ")[0]:"there"}! Please review and sign “${x.title}” for ${s.first} at ${SCHL().name}: ${url}`;
  const ph=(s.phone||"").replace(/\D/g,"");
  sheet(`<h3 style="font-size:22px">Signing link ready</h3><p class="mut" style="margin:0">Send this link to ${esc(s.parent||"the family")}. They can sign on their phone — no account needed. It works for ${SIGN_DAYS} days.</p>
  <div class="row"><input class="inp" readonly value="${esc(url)}" id="sgL" style="flex:1"><button class="btn" data-a="copy" data-t="sgL">Copy</button></div>
  <div class="row">${ph?`<a class="btn blu sp" href="sms:${ph}?&body=${encodeURIComponent(msg)}">Text ${esc(s.phone)}</a>`:""}${s.email?`<a class="btn sp" href="mailto:${esc(s.email)}?subject=${encodeURIComponent("Please sign: "+x.title)}&body=${encodeURIComponent(msg)}">Email</a>`:""}</div>
  ${CLOUD?"":`<p class="mut sm" style="margin:0">Prototype: this link only works on this device. On your live site it works anywhere.</p>`}<button class="btn" data-sx>Done</button>`);render();if($("#agov.on"))P.agOpen({id:s.id,x:x.id})};
/* public signing page */
let SG=null;
async function signRoute(t){document.body.classList.add("pub");document.body.classList.remove("gate","kmode");closePanel();closeSheet();const pg=$("#page");pg.innerHTML=`<div class="sgwrap"><p class="mut" style="text-align:center;padding:40px">Loading…</p></div>`;
  let req=null;try{if(CLOUD){await fbInit();const d=await FB.fs.getDoc(fdoc("signreq",t));if(d.exists())req=JSON.parse(d.data().j)}else req=(D.signreq||{})[t]||null}catch(e){}
  const shell=h=>`<div class="sgwrap"><div class="sghead"><img src="${esc(LOGO())}" alt=""><b>${esc(SCHL().name)}</b></div>${h}</div>`;
  if(!req||req.exp<today()){pg.innerHTML=shell(`<div class="agpaper agdone"><h2>This link isn’t active</h2><p class="mut">It may already be signed or expired. Please call ${esc(SCHL().name)} at ${esc(SCHL().phone)} for a new link.</p></div>`);return}
  SG={t,req};
  pg.innerHTML=shell(`<div class="agpaper"><div class="agdoc">${agClean(req.body)}</div><form class="agsignf" data-form="sgSave"><label><span>Your full name <span class="req">*</span></span><input name="who" value="${esc(req.parent)}" autocomplete="name"></label>
  ${req.sig==="box"?`<div><div class="row" style="justify-content:space-between;margin-bottom:6px"><b style="font-size:14px">Sign below with your finger or mouse</b><button type="button" class="btn sm ghost" data-a="agPadClear">Clear</button></div><canvas id="agPad" class="agpad" aria-label="Signature pad"></canvas></div>`:""}
  <label class="chk"><input type="checkbox" name="ok"> I have read and agree to the above.</label><p class="err" id="agErr"></p><button class="btn pri" style="min-height:52px;font-size:17px">Sign agreement</button></form></div>`);
  scrollTo(0,0);if(req.sig==="box")agPad()}
P.sgSave=async f=>{const who=f.who.value.trim(),err=m=>$("#agErr").textContent=m;if(!who)return err("Please type your full name.");const c=$("#agPad");if(c&&!c.dataset.ink)return err("Please sign in the box.");if(!f.ok.checked)return err("Please check the box to agree.");
  let img="";if(c){const o=document.createElement("canvas"),W=480,H=Math.round(W*c.height/c.width);o.width=W;o.height=H;o.getContext("2d").drawImage(c,0,0,W,H);img=o.toDataURL("image/png")}
  const res={who,img,at:nowTs()},btn=f.querySelector("button.pri");btn.disabled=true;btn.textContent="Saving…";
  try{if(CLOUD)await FB.fs.setDoc(fdoc("signdone",SG.t),{j:JSON.stringify(res),at:res.at});else signApply(SG.t,res)}catch(e){btn.disabled=false;btn.textContent="Sign agreement";return err("Couldn’t save — this link may already be signed. Please try again or call us.")}
  $("#page").innerHTML=`<div class="sgwrap"><div class="sghead"><img src="${esc(LOGO())}" alt=""><b>${esc(SCHL().name)}</b></div><div class="agpaper agdone"><div class="big">✓</div><h2>Thank you, ${esc(who.split(" ")[0])}!</h2><p class="mut">“${esc(SG.req.title)}” is signed. You can close this page.</p></div></div>`;scrollTo(0,0)};
function signApply(t,res){for(const s of [...D.S,...D.L])for(const x of s.agr||[])if(x.tok===t){if(!x.signed){x.signer=res.who;x.sigImg=res.img||"";x.signedAt=res.at;x.signed=res.at.slice(0,10);x.via="link";logH(s,`Agreement signed online: ${x.title} (by ${res.who})`);save();if(!CLOUD&&D.signreq)delete D.signreq[t];return s}return null}return null}
function signDoneSnap(snap){const todo=snap.docChanges().filter(c=>c.type!=="removed"&&c.doc.exists()).map(c=>[c.doc.id,c.doc.data().j]);if(!todo.length)return;const go=()=>{if(!CS.loaded.has("students")||!CS.loaded.has("leads"))return setTimeout(go,800);
  todo.forEach(async([t,j])=>{let r;try{r=JSON.parse(j)}catch(e){return}const s=signApply(t,r);if(s){render();toast(`${name(s)}’s agreement was signed online.`)}
    if(s||![...D.S,...D.L].some(x=>(x.agr||[]).some(a=>a.tok===t)))try{await FB.fs.deleteDoc(fdoc("signdone",t));await FB.fs.deleteDoc(fdoc("signreq",t))}catch(e){}})};go()}
/* ================= KICKSITE IMPORT ================= */
function csvParse(t){const rows=[];let row=[],f="",q=false;t=t.replace(/^﻿/,"");for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===","){row.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;row.push(f);f="";if(row.some(x=>x!==""))rows.push(row);row=[]}else f+=c}
  row.push(f);if(row.some(x=>x!==""))rows.push(row);const h=rows.shift()||[];return rows.map(r=>Object.fromEntries(h.map((k,i)=>[k.trim(),(r[i]||"").trim()])))}
const KS_PROG={"little alpha":"Little Alpha","alpha warrior":"Alpha Warrior","alpha warrior int":"Alpha Intermediate","alpha warrior adv":"Alpha Advanced","alpha warrior adv plus":"Alpha Advanced Plus","alpha black belt":"Black Belt Club","instructor/staff":"Alpha One","alpha teen/adult":"Teen & Adult","alpha power fitness":"Fitness"};
const KS_PRI=["Black Belt Club","Alpha Advanced Plus","Alpha Advanced","Alpha Intermediate","Alpha Warrior","Little Alpha","Teen & Adult","Fitness","Alpha One"];
const progFind=n=>{const P=D.cfg.programs,l=n.toLowerCase();return (P.find(p=>p.name.toLowerCase()===l)||P.find(p=>p.name.toLowerCase().replace(/^alpha /,"")===l.replace(/^alpha /,""))||{}).name};
const bNorm=x=>String(x||"").toLowerCase().replace(/ - midterm passed/,"").replace(/\bbelt\b/g,"").replace(/\s+/g," ").trim();
function ksBelt(rank,prog){const r=bNorm(rank),B=BL(),little=prog&&/little/i.test(prog);
  const deg=r.match(/(\d)(st|nd|rd|th) degree/);if(deg||r==="black"){const n=deg?+deg[1]:1,want=["1st Degree","2nd Degree","3rd Degree","4th Degree","5th Degree"][n-1];const b=B.find(b=>bNorm(b.name).startsWith(bNorm(want)));if(b)return b.id}
  if(!r||r==="n/a")return (B.find(b=>little?b.track==="little":b.track!=="little")||B[0]||{}).id;
  const pool=B.filter(b=>little?b.track==="little":b.track!=="little");const hit=pool.find(b=>bNorm(b.name)===r)||pool.find(b=>bNorm(b.name)===r+" stripe")||B.find(b=>bNorm(b.name)===r)||B.find(b=>bNorm(b.name)===r+" stripe");return hit?hit.id:null}
let KSI=null;
function ksPlan(rows){const today_=today(),out=[],warn=[],need=new Set();const keyN=s=>(s.first+" "+s.last).toLowerCase().replace(/\s+/g," ").trim();
  for(const r of rows){const first=r["First Name"]||"",last=r["Last Name"]||"",nm=(first+" "+last).trim();if(!nm)continue;
    const progs=(r["Programs"]||"").split(",").map(x=>x.trim()),ranks=(r["Current Ranks"]||"").split(",").map(x=>x.trim());
    let pi=-1,pn="";progs.forEach((p,i)=>{const m=KS_PROG[p.toLowerCase()];if(m&&(pi<0||KS_PRI.indexOf(m)<KS_PRI.indexOf(pn))){pi=i;pn=m}});
    const age=+r["Age"]||0;if(!pn){pn=age&&age<=6?"Little Alpha":"Alpha Warrior";warn.push(`${nm}: no program in Kicksite → ${pn}`)}
    const prog=progFind(pn)||pn;if(!progFind(pn))need.add(pn);
    const rank=pi>=0?ranks[pi]||"":"";let belt=ksBelt(rank,prog);if(!belt){belt=ksBelt("",prog);if(rank)warn.push(`${nm}: belt “${rank}” not found → ${bOf(belt).name}`)}
    const emails=(r["Email Address(es)"]||"").split(/[;,]/).map(x=>x.trim()).filter(Boolean).filter((x,i,a)=>a.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i);
    const phone=normPhone(r["Phone Number"]||"")||normPhone(r["SMS Phone"]||"")||"";
    const guard=(r["Guardian(s)"]||"").split(";").map(x=>x.trim()).filter(Boolean)[0]||"";
    const frozen=/frozen/i.test(r["Status"]||""),lc=(r["Last Class"]||"").slice(0,10);
    if(/\d/.test(last)||!last)warn.push(`${nm}: check the last name`);if(!phone)warn.push(`${nm}: no phone`);if(!emails.length)warn.push(`${nm}: no email`);
    const src=r["Student Source"]||"";
    const data={pin:(r["PIN"]||"").replace(/\D/g,""),first,last,parent:guard,phone,email:emails[0]||"",emails2:emails.slice(1),gender:/^m/i.test(r["Sex"]||"")?"Male":/^f/i.test(r["Sex"]||"")?"Female":"",dob:/^\d{4}-\d\d-\d\d$/.test(r["Birthdate"]||"")?r["Birthdate"]:"",
      joined:(r["Date Added"]||"").slice(0,10)||today_,status:frozen?"frozen":"active",prog,belt,src,addr:r["Full Address"]||"",bsize:/^n\/?a$/i.test(r["Belt Size"]||"")?"":(r["Belt Size"]||""),sms:/^yes$/i.test(r["Send SMS"]||""),
      e1n:(r["Emergency Contact(s)"]||"").replace(/^[;\s]+|[;\s]+$/g,""),fam:r["Family Name"]||"",lastSeen:lc,ks:{programs:r["Programs"]||"",ranks:r["Current Ranks"]||"",note:r["Pinned Comments"]||"",freezeUntil:r["Freeze Until"]||""}};
    const ex=D.S.find(s=>(data.pin&&s.pin===data.pin)||keyN(s)===keyN(data))||(pn==="Alpha One"?D.S.find(s=>isStaffProg(s.prog)):null);
    out.push({data,ex,mid:/midterm passed/i.test(rank),rank})}
  const pins={};out.forEach(o=>{if(o.data.pin)(pins[o.data.pin]=pins[o.data.pin]||[]).push(o)});Object.values(pins).filter(a=>a.length>1).forEach(a=>a.slice(1).forEach(o=>{warn.push(`${o.data.first} ${o.data.last}: PIN ${o.data.pin} is used twice → new PIN`);o.data.pin=""}));
  return {out,warn,need:[...need]}}
IN.ksFile=async t=>{const f=t.files[0];t.value="";if(!f)return;let rows;try{rows=csvParse(await f.text())}catch(e){return toast("Couldn’t read that file.")}
  if(!rows.length||!("First Name" in rows[0])||!("PIN" in rows[0]))return toast("This doesn’t look like a Kicksite People export.");
  KSI=ksPlan(rows);const o=KSI.out,nw=o.filter(x=>!x.ex).length,up=o.length-nw,cnt={};o.forEach(x=>cnt[x.data.prog]=(cnt[x.data.prog]||0)+1);
  sheet(`<h3 style="font-size:22px">Import ${o.length} students from Kicksite</h3>
  <div class="kps" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kp"><span>New</span><b>${nw}</b></div><div class="kp"><span>Update</span><b>${up}</b></div><div class="kp"><span>Frozen</span><b>${o.filter(x=>x.data.status==="frozen").length}</b></div></div>
  <div><b style="font-size:14px">Programs</b>${hbars(Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k+(KSI.need.includes(k)?" (new)":""),v,prog(k).color]))}</div>
  ${KSI.warn.length?`<details><summary class="mut sm" style="cursor:pointer">${KSI.warn.length} things to tidy up later (it still imports)</summary><ul class="sm" style="max-height:200px;overflow:auto;margin:6px 0;padding-left:18px">${KSI.warn.map(w=>`<li>${esc(w)}</li>`).join("")}</ul></details>`:""}
  <p class="mut sm" style="margin:0">Kicksite PINs, belts, families and last class dates come over. Memberships, attendance history and promotion dates aren’t in this file. Frozen students stay frozen with no end date. You can undo right after.</p>
  <div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="ksGo" data-go>Import ${o.length} students</button></div>`)};
P.ksGo=()=>{if(!KSI)return;const snap=JSON.stringify({S:D.S,programs:D.cfg.programs,classes:D.cfg.classes,sources:D.cfg.sources});
  KSI.need.forEach(n=>{if(!progFind(n))D.cfg.programs.push(Object.assign({name:n,color:n==="Fitness"?"#646a78":n==="Teen & Adult"?"#0f8a8a":"#888"},/alpha one/i.test(n)?{staff:true}:{}))});
  D.cfg.classes.forEach(c=>{if(!cProgs(c).length&&c.name){const p=progFind(c.name);if(p){c.progs=[p];c.prog=p}}});
  const srcs=D.cfg.sources||(D.cfg.sources=SOURCES.slice());let n=0,u=0;
  for(const o of KSI.out){const d=o.data;if(d.src&&!srcs.includes(d.src))srcs.push(d.src);if(!progFind(d.prog)){const p=progFind(d.prog);if(p)d.prog=p}
    if(o.ex){const s=o.ex,keep=isStaffProg(s.prog)?{first:s.first,last:s.last}:{};if(d.belt!==s.belt){s.hist=s.hist||[];s.hist.push({belt:d.belt,date:today()});s.since=today()}Object.assign(s,d,keep);if(!s.pin)s.pin=newPin();logH(s,"Updated from Kicksite");u++}
    else{const s=Object.assign({id:uid("s"),since:today(),hist:[{belt:d.belt,date:d.joined}]},d);if(!s.pin)s.pin=newPin();
      if(d.status==="frozen")s.freeze={from:today(),to:"",why:"From Kicksite",started:1};
      if(d.ks.note)s.cmt=[{id:uid("c"),text:d.ks.note,pin:true,at:nowTs(),by:"Kicksite"}];
      logH(s,`Imported from Kicksite${o.mid?" · "+o.rank:""}`);D.S.push(s);n++}}
  save();closeSheet();KSI=null;render();toast(`Imported ${n} new · updated ${u}.`,()=>{const x=JSON.parse(snap);D.S=x.S;D.cfg.programs=x.programs;D.cfg.classes=x.classes;D.cfg.sources=x.sources;save();render()})};
/* ================= ATTENDANCE HISTORY IMPORT (Kicksite + Master K) ================= */
let AHI=null;
const ahKey=(f,l)=>(String(f||"")+" "+String(l||"")).toLowerCase().replace(/[^a-z0-9\- ]/g," ").replace(/\s+/g," ").trim();
const ahProg=(raw,s)=>{const r=String(raw||"").trim(),l=r.toLowerCase();if(!r)return s.prog;const m=KS_PROG[l];if(m)return progFind(m)||m;
  if(/beast/.test(l))return progFind("Beast Leadership")||progFind("Alpha Beast")||progFind("Beast")||r;
  if(/degree|black belt/.test(l))return progFind("Black Belt Club")||"Black Belt Club";
  if(/teen|adult/.test(l))return progFind("Teen & Adult")||"Teen & Adult";
  if(/^instructor/.test(l))return progFind("Alpha One")||"Alpha One";
  if(/fitness/.test(l))return progFind("Fitness")||"Fitness";
  return progFind(r)||r};
const ahBeltProg=raw=>/little alpha|alpha warrior|alpha black belt|teen|adult|degree|black belt/i.test(raw||"");
const ahStart=(prog,day)=>{const dw=parseD(day).getDay();const c=D.cfg.classes.filter(c=>+c.day===dw&&cProgs(c).includes(prog)).sort((a,b)=>a.start.localeCompare(b.start))[0];return c?c.start:"16:00"};
function ahPlan(F){const idx=new Map(),dup=new Set();
  for(const s of D.S){const k=ahKey(s.first,s.last);if(idx.has(k))dup.add(k);else idx.set(k,s)}
  const per=new Map(),miss=new Map(),amb=new Set(),tests=F.tests||[];
  const get=k=>{if(dup.has(k)){amb.add(k);return null}return idx.get(k)||null};
  for(const [f,l,rows] of F.ks||[]){const k=ahKey(f,l),s=get(k);if(!s){if(!dup.has(k)){const last=rows[rows.length-1][0];const o=miss.get(k)||{n:(f+" "+l).trim(),last:""};if(last>o.last)o.last=last;miss.set(k,o)}continue}
    const p=per.get(s.id)||{s,ks:[],mk:[]};p.ks.push(...rows);per.set(s.id,p)}
  for(const [nm,rows] of F.mk||[]){const k=ahKey(nm,""),s=get(k);if(!s){if(!dup.has(k)){const last=rows.length?rows[rows.length-1][0]:"";const o=miss.get(k)||{n:nm,last:""};if(last>o.last)o.last=last;miss.set(k,o)}continue}
    const p=per.get(s.id)||{s,ks:[],mk:[]};p.mk.push(...rows);per.set(s.id,p)}
  const plans=[];let nKs=0,nMk=0,nDup=0;
  for(const p of per.values()){const s=p.s;p.ks.sort((a,b)=>(a[0]+a[1]).localeCompare(b[0]+b[1]));p.mk.sort((a,b)=>a[0].localeCompare(b[0]));
    /* belt timeline from Kicksite ranks */
    const hist=[],mids=[];let cur=null,prevD="",prevRank="",prevRaw="";
    for(const [d,,raw,rank] of p.ks){if(!rank||/^n\/a$/i.test(rank)||!ahBeltProg(raw))continue;const b=ksBelt(rank,ahProg(raw,s));if(!b)continue;
      if(cur===null){hist.push({belt:b,date:d});cur=b}
      else if(b!==cur){const T=tests.filter(t=>t.date>prevD&&t.date<=d&&(!t.progs||t.progs.includes(prevRaw)||t.progs.includes(raw))).map(t=>t.date).sort().pop();
        hist.push({belt:b,date:T||d,rec:d,test:!!T});cur=b}
      else if(/midterm passed/i.test(rank)&&!/midterm passed/i.test(prevRank)){const T=tests.filter(t=>t.date>prevD&&t.date<=d).map(t=>t.date).sort().pop();mids.push({belt:b,date:T||d})}
      prevD=d;prevRank=rank;prevRaw=raw}
    const ksLast=p.ks.length?p.ks[p.ks.length-1][0]:"";
    const later=(s.hist||[]).filter(h=>h.date>ksLast&&ksLast&&D.promo.some(x=>x.sid===s.id&&x.date===h.date&&x.belt===h.belt));
    let H=hist.length?hist.concat(later):(s.hist||[]).slice();
    if(H.length&&H[H.length-1].belt!==s.belt){H.push({belt:s.belt,date:(s.since&&s.since>(H[H.length-1].date||""))?s.since:H[H.length-1].date})}
    const beltAt=d=>{let b=H.length?H[0].belt:s.belt;for(const h of H)if(h.date<=d)b=h.belt;return b};
    /* attendance records */
    const have=new Set(attOf(s.id).map(a=>a.ts.slice(0,10)+"|"+a.prog)),add=[];
    const push=(day,time,prog,src,rankBelt)=>{const key=day+"|"+prog;if(have.has(key)){nDup++;return}have.add(key);
      const ts=day+"T"+time;add.push({id:("h"+src+"_"+s.id+"_"+ts+"_"+prog).replace(/[^\w-]/g,"-"),sid:s.id,ts,cid:"",prog,belt:rankBelt||beltAt(day),src})};
    for(const [d,t,raw,rank] of p.ks){if(/^clock (in|out)$/i.test(raw))continue;const pr=ahProg(raw,s);const b=rank&&!/^n\/a$/i.test(rank)&&ahBeltProg(raw)?ksBelt(rank,pr):null;push(d,t||"00:00",pr,"ks",b);}
    const kc=add.length;nKs+=kc;
    for(const [d,raw] of p.mk){const pr=ahProg(raw,s);push(d,ahStart(pr,d),pr,"mk",null)}
    nMk+=add.length-kc;
    plans.push({s,H,mids,add,ksN:kc,mkN:add.length-kc,kh:hist.length>0})}
  const recent=[...miss.values()].filter(o=>o.last>=addDays(today(),-75)).sort((a,b)=>b.last.localeCompare(a.last));
  return {plans,nKs,nMk,nDup,miss:miss.size,recent,amb:[...amb]}}
IN.attFile=async t=>{const f=t.files[0];t.value="";if(!f)return;let F;try{F=JSON.parse(await f.text())}catch(e){return toast("Couldn’t read that file.")}
  if(!F||F.kind!=="kickly-att-import")return toast("This isn’t an attendance history file.");
  AHI=ahPlan(F);const o=AHI,hb=o.plans.filter(p=>p.H.length>1).length;
  sheet(`<h3 style="font-size:22px">Import attendance history</h3>
  <div class="kps" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kp"><span>Students</span><b>${o.plans.length}</b></div><div class="kp"><span>Kicksite classes</span><b>${o.nKs.toLocaleString()}</b></div><div class="kp"><span>Master K classes</span><b>${o.nMk.toLocaleString()}</b></div></div>
  <p class="mut sm" style="margin:0">Each class keeps its date, program and the belt the student had that day. Belt history and the date of each student’s last test are rebuilt from Kicksite ranks, so “classes since last test” counts from the real test. ${o.nDup?`${o.nDup.toLocaleString()} classes already in Kickly are skipped.`:""} ${o.miss} people in the file aren’t students here, so they’re skipped.</p>
  ${o.recent.length?`<details><summary class="mut sm" style="cursor:pointer">${o.recent.length} skipped people came to class in the last 75 days — check the names</summary><ul class="sm" style="max-height:200px;overflow:auto;margin:6px 0;padding-left:18px">${o.recent.map(x=>`<li>${esc(x.n)} · last class ${fmtD(x.last)}</li>`).join("")}</ul><p class="mut sm" style="margin:0">If one of these is a current student with a different spelling here, fix the name in their profile, then import again. Nothing gets doubled.</p></details>`:""}
  ${o.amb.length?`<p class="sm" style="margin:0;color:var(--red)">Two students share these names, so they’re skipped: ${o.amb.map(esc).join(", ")}</p>`:""}
  <p class="mut sm" style="margin:0">${hb} students get their belt history. You can undo right after.</p>
  <div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="attGo" data-go>Import</button></div>`)};
P.attGo=()=>{if(!AHI)return;const o=AHI;AHI=null;const prev=o.plans.map(p=>({s:p.s,hist:JSON.parse(JSON.stringify(p.s.hist||[])),since:p.s.since,lastSeen:p.s.lastSeen}));const pLen=D.promo.length,ids=new Set();
  for(const p of o.plans){const s=p.s;D.A.push(...p.add);p.add.forEach(a=>ids.add(a.id));
    if(!p.kh&&p.add.length&&(s.hist||[]).length<=1){const f0=p.add.reduce((m,a)=>a.ts<m?a.ts:m,"9").slice(0,10);if(!s.since||f0<s.since){s.since=f0;if(s.hist&&s.hist[0])s.hist[0].date=f0}}
    else if(p.H.length){s.hist=p.H.map(h=>({belt:h.belt,date:h.date}));const L=s.hist[s.hist.length-1];if(L.belt===s.belt)s.since=L.date;
      p.H.slice(1).forEach(h=>{if(!D.promo.some(x=>x.sid===s.id&&x.belt===h.belt))D.promo.push({sid:s.id,date:h.date,belt:h.belt})});
      if(p.mids.length)s.mids=p.mids}
    const lv=p.add.reduce((m,a)=>a.ts>m?a.ts:m,"");if(lv&&lv.slice(0,10)>(s.lastSeen||""))s.lastSeen=lv.slice(0,10);
    logH(s,`Attendance history imported (${p.ksN} Kicksite · ${p.mkN} Master K)`)}
  save();closeSheet();render();
  toast(`Imported ${(o.nKs+o.nMk).toLocaleString()} classes for ${o.plans.length} students.`,()=>{D.A=D.A.filter(a=>!ids.has(a.id));D.promo.splice(pLen);prev.forEach(x=>{x.s.hist=x.hist;x.s.since=x.since;x.s.lastSeen=x.lastSeen});save();render()});
  setTimeout(()=>attSummary(o.plans.map(p=>p.s.id)),400)};
const ATS={sids:null};
/* by level: one card per program, students sorted by classes since their last test, with Pass right there */
const LVO=new Set();
function lvHTML(sids,keep){const S=sids?D.S.filter(s=>sids.includes(s.id)):ACT();const act=S.filter(s=>stat(s)==="active"&&canTest(s));const by={};act.forEach(s=>(by[s.prog]=by[s.prog]||[]).push(s));
  const order=D.cfg.programs.map(p=>p.name);const ks=Object.keys(by).sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  const pt=new Set(D.promo.filter(p=>p.date===today()).map(p=>p.sid));
  return (ks.map(k=>{const L=by[k].sort((a,b)=>sinceCount(b)-sinceCount(a));const ds={};L.forEach(s=>ds[s.since]=(ds[s.since]||0)+1);const top=Object.entries(ds).sort((a,b)=>b[1]-a[1])[0];const avg=Math.round(L.reduce((m,s)=>m+sinceCount(s),0)/L.length);
    return `<details class="card lvsum" data-p="${esc(k)}" style="margin:0 0 8px"${(keep?keep.open.includes(k):LVO.has(k))?" open":""}><summary style="cursor:pointer;display:flex;gap:8px;align-items:center"><span class="dot" style="background:${prog(k).color}"></span><b>${esc(k)}</b><span class="mut sm">· ${L.length} students · avg ${avg} classes${top?` · most since ${dLong(top[0])}`:""}</span></summary>
    <div class="list">${L.map(s=>{const n=sinceCount(s),R=reqOf(s);return `<div class="li rowb" data-nm="${esc(name(s).toLowerCase())}" data-a="openStudent" data-id="${s.id}">${sw(s.belt)}<div class="t"><b>${esc(name(s))}</b><small>${bName(s.belt)} · since ${dLong(s.since)}${(s.hist||[]).length<=1?" · no test yet":""}</small></div><b style="white-space:nowrap">${n} / ${R}</b>${pt.has(s.id)?'<span class="tag g" style="margin-left:8px;white-space:nowrap">🎉 Passed today</span>':`<button class="btn sm${n>=R?" pri":""}" style="margin-left:8px" data-a="passSum" data-id="${s.id}">Pass ✓</button>`}</div>`}).join("")}</div></details>`}).join("")||'<p class="empty">No students.</p>')}
function attSummary(sids,keep){ATS.sids=sids||null;
  sheet(`<div class="ch"><h2>Classes since last belt test</h2><button class="btn sm" data-sx>Close</button></div><input class="inp" type="search" placeholder="Search a student" data-in="bsQ" aria-label="Search students" style="margin:0 0 10px">${lvHTML(sids,keep)}`);
  if(keep){const i=$("#sheet [data-in=bsQ]");if(i&&keep.q){i.value=keep.q;IN.bsQ(i)}if(keep.sc){const b=$("#sheet").firstElementChild;if(b)b.scrollTop=keep.sc}}}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.matches&&d.matches("#page details.lvsum")){if(d.open)LVO.add(d.dataset.p);else LVO.delete(d.dataset.p)}},true);
P.attSum=()=>attSummary();
/* ================= TIME CLOCK (staff) ================= */
const SH=()=>D.shifts||(D.shifts=[]);
const tcMe=()=>me()?.id||"local",tcName=id=>{const m=TEAM().find(x=>x.id===id);return m?(m.name||m.email):id==="local"?"You":"Former staff"};
const tcBoss=()=>CLOUD?CS.staff?.role==="owner":(!me()||me().role==="owner");
const JOBS=()=>D.cfg.jobs||["Teaching","Front desk","Admin","Event"];
const tcOpen=id=>SH().find(s=>s.uid===id&&!s.out);
const onBreak=s=>!!(s&&(s.breaks||[]).some(b=>!b.e));
const tsMs=ts=>new Date(ts.length===16?ts+":00":ts).getTime();
const brkMin=s=>s.brk!=null?+s.brk:(s.breaks||[]).reduce((a,b)=>a+Math.max(0,Math.round(((b.e?tsMs(b.e):Date.now())-tsMs(b.s))/60000)),0);
const shMin=s=>Math.max(0,Math.round(((s.out?tsMs(s.out):Date.now())-tsMs(s.in))/60000)-brkMin(s));
const hm=m=>`${Math.floor(m/60)}h ${String(m%60).padStart(2,"0")}m`;
const hDec=m=>(Math.round(m/6)/10).toFixed(1);
const tT=ts=>t12(ts.slice(11,16));
const TC={tab:"me",wk:null,job:null};
const wkOf=d=>wkStartOf(d);
function tcBar(){const o=tcOpen(tcMe()),br=onBreak(o),old=o&&o.in.slice(0,10)<today();
  return `<div class="tcbar${o?(br?" brk":" on"):""}${old?" warn":""}"><div><b>${!o?"Clocked out":br?"On break":old?"Still clocked in from "+fmtD(o.in,{weekday:"short"}):"On the clock"}</b><span>${o?`since ${tT(o.in)}${o.job?" · "+esc(o.job):""} · <span data-tclive="${o.id}">${hm(shMin(o))}</span>`:"Tap to start your shift"}</span></div>
  <div class="row" style="gap:6px;flex-wrap:nowrap">${o&&!br?'<button class="btn" data-a="tcBreak">Break</button>':""}${br?'<button class="btn pri" data-a="tcBreak">End break</button>':`<button class="btn ${o?"":"pri"}" data-a="tcToggle">${o?"Clock out":"Clock in"}</button>`}</div></div>`}
P.tcJob=d=>{TC.job=d.j;render()};
P.tcToggle=()=>{const id=tcMe(),o=tcOpen(id),t=nowTs();
  if(o){(o.breaks||[]).forEach(b=>{if(!b.e)b.e=t});o.out=t;save();render();toast(`Clocked out · ${hm(shMin(o))} worked.`,()=>{delete o.out;save();render()})}
  else{const last=SH().filter(s=>s.uid===id).sort((a,b)=>b.in.localeCompare(a.in))[0];const job=TC.job||last?.job||JOBS()[0]||"";const s={id:uid("sh"),uid:id,name:me()?.name||"You",in:t,job,breaks:[]};SH().push(s);TC.job=null;save();render();toast(`Clocked in at ${tT(t)}${job?" · "+job:""}. Have a great shift!`,()=>{SH().splice(SH().indexOf(s),1);save();render()})}};
P.tcBreak=()=>{const o=tcOpen(tcMe());if(!o)return;const B=o.breaks||(o.breaks=[]),cur=B.find(b=>!b.e),t=nowTs();if(cur){cur.e=t;toast("Break ended. Welcome back!")}else{B.push({s:t});toast("Break started.")}save();render()};
IN.tcNote=t=>{const o=SH().find(s=>s.id===t.dataset.id);if(!o)return;o.note=t.value.trim();save();toast("Note saved.")};
setInterval(()=>{document.querySelectorAll("[data-tclive]").forEach(e=>{const s=SH().find(x=>x.id===e.dataset.tclive);if(s)e.textContent=hm(onBreak(s)&&e.dataset.brk?brkMin(s):shMin(s))})},30000);
function tcWeek(uid,ws){return [...Array(7)].map((_,i)=>addDays(ws,i)).map(d=>{const L=SH().filter(s=>s.uid===uid&&s.in.slice(0,10)===d).sort((a,b)=>a.in.localeCompare(b.in));return {d,L,min:L.reduce((a,s)=>a+shMin(s),0)}})}
const shLine=s=>`${tT(s.in)} – ${s.out?tT(s.out):"now"}${brkMin(s)?` · ${brkMin(s)}m break`:""}${s.job?" · "+esc(s.job):""}`;
const payStart=d=>{const a=D.cfg.payAnchor||"2026-11-23",n=Math.floor((parseD(d)-parseD(a))/864e5/14);return addDays(a,n*14)};
const perDays=ps=>[...Array(14)].map((_,i)=>addDays(ps,i));
function tcIssues(id,days){const L=SH().filter(s=>s.uid===id&&days.includes(s.in.slice(0,10))),out=[];if(L.some(s=>!s.out&&s.in.slice(0,10)<today()))out.push("Missing clock-out");if(L.some(s=>s.req&&s.req.status==="pending"))out.push("Fix request");if(days.some(d=>L.filter(s=>s.in.slice(0,10)===d).reduce((a,s)=>a+shMin(s),0)>480))out.push("Over 8h");return out}
V.timeclock=()=>{const t=today(),ps=TC.ps||payStart(t),days=perDays(ps),boss=tcBoss();if(!boss){TC.tab="me";TC.emp=null}
  const nav=`<div class="row calnav"><button class="btn sm" data-a="tcPer" data-n="-14" aria-label="Previous pay period">‹</button><b>${fmtD(ps,{month:"numeric",day:"numeric"})} – ${fmtD(addDays(ps,13),{month:"numeric",day:"numeric"})}</b><button class="btn sm" data-a="tcPer" data-n="14" aria-label="Next pay period" ${addDays(ps,14)>t?"disabled":""}>›</button>${ps!==payStart(t)?'<button class="btn sm" data-a="tcPer" data-n="0">Current</button>':""}</div>`;
  const reqs=SH().filter(s=>s.req&&s.req.status==="pending");
  const seg=boss?`<div class="seg"><button data-a="tcTab" data-t="me" aria-pressed="${TC.tab==="me"}">My time</button><button data-a="tcTab" data-t="team" aria-pressed="${TC.tab==="team"}">Timesheets${reqs.length?` <span class="tcbadge">${reqs.length}</span>`:""}</button></div>`:"";
  const sum=(L,dd)=>{const tot=L.reduce((a,s)=>a+shMin(s),0),wd=new Set(L.filter(s=>shMin(s)>0).map(s=>s.in.slice(0,10))).size,ot=[0,7].reduce((a,o)=>{const w=L.filter(s=>dd.slice(o,o+7).includes(s.in.slice(0,10))).reduce((x,s)=>x+shMin(s),0);return a+Math.max(0,w-2400)},0);return {tot,wd,ot}};
  const sumBar=x=>`<div class="tcsum"><div><b>${hDec(x.tot-x.ot)}</b><span>Regular</span></div>${x.ot?`<div><b class="redc">${hDec(x.ot)}</b><span>Overtime</span></div>`:""}<div><b>${hDec(x.tot)}</b><span>Total hours</span></div><div><b>${x.wd}</b><span>Worked days</span></div></div>`;
  let body="";
  if(TC.tab==="team"&&boss&&TC.emp){const id=TC.emp,L=SH().filter(s=>s.uid===id&&days.includes(s.in.slice(0,10))).sort((a,b)=>a.in.localeCompare(b.in)),x=sum(L,days);
    TC.csv=[["Staff","Date","Job","In","Out","Break (min)","Hours","Approved","Note"],...L.map(s=>[tcName(s.uid),s.in.slice(0,10),s.job||"",tT(s.in),s.out?tT(s.out):"(open)",brkMin(s),hDec(shMin(s)),s.ok?"Yes":"No",s.note||""])];
    const wk=o=>L.filter(s=>days.slice(o,o+7).includes(s.in.slice(0,10))).reduce((a,s)=>a+shMin(s),0);
    const rowsFor=(d,i)=>{const DL=L.filter(s=>s.in.slice(0,10)===d),dt=DL.reduce((a,s)=>a+shMin(s),0),lab=`<b>${fmtD(d,{weekday:"short"})} ${fmtD(d,{month:"numeric",day:"numeric"})}</b>`;
      if(!DL.length)return `<tr class="tcempty"><td>${lab}</td><td colspan="6" class="mut">—</td><td class="n"><button class="btn sm ghost" data-a="tcAdd" data-u="${id}" data-d="${d}">+ Add</button></td></tr>`;
      return DL.map((s,k)=>`<tr${s.req&&s.req.status==="pending"?' class="tcrq"':""}><td>${k?"":lab}</td><td><select class="tcsel" data-ch="tcEd" data-id="${s.id}" data-f="job">${["",...JOBS()].map(j=>`<option ${j===(s.job||"")?"selected":""} value="${esc(j)}">${esc(j||"Select")}</option>`).join("")}</select></td>
        <td><input type="time" class="tcin" value="${s.in.slice(11,16)}" data-ch="tcEd" data-id="${s.id}" data-f="in" aria-label="Start"></td><td><input type="time" class="tcin" value="${s.out?s.out.slice(11,16):""}" data-ch="tcEd" data-id="${s.id}" data-f="out" aria-label="End"></td>
        <td class="n"><input type="number" min="0" class="tcin tcbr" value="${brkMin(s)}" data-ch="tcEd" data-id="${s.id}" data-f="brk" aria-label="Break minutes"></td><td class="n">${s.out?hDec(shMin(s)):'<span class="tag g">On now</span>'}</td><td class="n">${k?"":`<b class="${dt>480?"redc":""}">${hDec(dt)}</b>`}</td>
        <td class="n tcact">${s.req&&s.req.status==="pending"?`<button class="btn sm pri" data-a="tcReq" data-id="${s.id}" data-ok="1" title="Asks ${t12(s.req.in)}–${t12(s.req.out)}">Fix ✓</button>`:""}${k===DL.length-1?`<button class="btn sm ghost" data-a="tcAdd" data-u="${id}" data-d="${d}" aria-label="Add shift">+</button>`:""}<button class="btn sm ghost" data-a="tcDel1" data-id="${s.id}" aria-label="Delete shift">✕</button></td></tr>${s.note||(s.req&&s.req.note)?`<tr class="tcnote2"><td></td><td colspan="7" class="mut sm">${s.note?"📝 "+esc(s.note):""}${s.req&&s.req.note&&s.req.status==="pending"?" · Fix request: "+esc(s.req.note)+` (${t12(s.req.in)}–${t12(s.req.out)})`:""}</td></tr>`:""}`).join("")};
    body=`<div class="row" style="margin-bottom:10px"><button class="btn sm" data-a="tcEmp" data-u="">‹ All staff</button><h2 style="margin:0;font-size:22px">${esc(tcName(id))}</h2><span class="sp"></span><button class="btn sm" data-a="tcApprove" data-u="${id}">${L.length&&L.filter(s=>s.out).every(s=>s.ok)?"✓ Approved":"Approve period"}</button><button class="btn sm" data-a="tcCsv">Export</button></div>${sumBar(x)}
    <div class="card" style="padding:4px 12px"><div class="tscroll"><table class="tcdet"><thead><tr><th>Date</th><th>Job</th><th>Start</th><th>End</th><th class="n">Break</th><th class="n">Hours</th><th class="n">Daily</th><th></th></tr></thead>
    <tbody>${days.slice(0,7).map(rowsFor).join("")}<tr class="tcwk"><td colspan="6">Week 1 · ${fmtD(days[0],{month:"numeric",day:"numeric"})}–${fmtD(days[6],{month:"numeric",day:"numeric"})}</td><td class="n"><b class="${wk(0)>2400?"redc":""}">${hDec(wk(0))}</b></td><td></td></tr>${days.slice(7).map(rowsFor).join("")}<tr class="tcwk"><td colspan="6">Week 2 · ${fmtD(days[7],{month:"numeric",day:"numeric"})}–${fmtD(days[13],{month:"numeric",day:"numeric"})}</td><td class="n"><b class="${wk(7)>2400?"redc":""}">${hDec(wk(7))}</b></td><td></td></tr></tbody></table></div></div>
    <p class="mut sm" style="margin-top:10px">Change any time and it saves right away. Break is in minutes.</p>`}
  else if(TC.tab==="team"&&boss){const inP=s=>days.includes(s.in.slice(0,10));const q=(TC.q||"").toLowerCase();let ids=[...new Set([...TEAM().filter(m=>m.status==="active").map(m=>m.id),...SH().filter(inP).map(s=>s.uid)])];if(!ids.length)ids.push(tcMe());if(q)ids=ids.filter(id=>tcName(id).toLowerCase().includes(q));
    const all=SH().filter(s=>inP(s)&&ids.includes(s.uid)),x=sum(all,days),now=SH().filter(s=>!s.out);
    const cell=(id,d)=>{const L=SH().filter(s=>s.uid===id&&s.in.slice(0,10)===d),m=L.reduce((a,s)=>a+shMin(s),0);return `<td class="n"><button class="tccell${L.length?"":" z"}${m>480?" ot":""}${L.some(s=>s.req&&s.req.status==="pending")?" rq":""}" data-a="tcDay" data-u="${id}" data-d="${d}">${L.length?(L.some(s=>!s.out)?"●":hDec(m)):"–"}</button></td>`};
    const wsum=(id,o)=>SH().filter(s=>s.uid===id&&days.slice(o,o+7).includes(s.in.slice(0,10))).reduce((a,s)=>a+shMin(s),0);
    const rows=ids.map(id=>{const tot=wsum(id,0)+wsum(id,7),iss=tcIssues(id,days),Ls=SH().filter(s=>s.uid===id&&inP(s)&&s.out),ok=Ls.length&&Ls.every(s=>s.ok);
      return `<tr><td class="tcname"><button class="lnk mhs" data-a="tcEmp" data-u="${id}"><span class="av sm">${esc((tcName(id)[0]||"?").toUpperCase())}</span>${esc(tcName(id))}</button>${tcOpen(id)?` <i class="dot" style="background:${onBreak(tcOpen(id))?"var(--blue)":"var(--ok)"}" title="${onBreak(tcOpen(id))?"On break":"On the clock"}"></i>`:""}</td><td class="tciss">${iss.map(i=>`<span class="tag r">${i}</span>`).join(" ")}</td>
      ${days.slice(0,7).map(d=>cell(id,d)).join("")}<td class="n tcw"><b>${hDec(wsum(id,0))}</b></td>${days.slice(7).map(d=>cell(id,d)).join("")}<td class="n tcw"><b>${hDec(wsum(id,7))}</b></td><td class="n"><b class="${tot>4800?"redc":""}">${hDec(tot)}</b></td><td class="n">${Ls.length?`<button class="btn sm ${ok?"okb":""}" data-a="tcApprove" data-u="${id}">${ok?"✓":"Approve"}</button>`:""}</td></tr>`}).join("");
    TC.csv=[["Staff","Date","Job","In","Out","Break (min)","Hours","Approved","Note"],...all.sort((a,b)=>a.uid.localeCompare(b.uid)||a.in.localeCompare(b.in)).map(s=>[tcName(s.uid),s.in.slice(0,10),s.job||"",tT(s.in),s.out?tT(s.out):"(open)",brkMin(s),hDec(shMin(s)),s.ok?"Yes":"No",s.note||""])];
    const hd=d=>`<th class="n">${fmtD(d,{weekday:"short"})}<br><small>${fmtD(d,{month:"numeric",day:"numeric"})}</small></th>`;
    body=`${reqs.length?`<div class="card tcreq"><div class="ch"><h2>Fix requests · ${reqs.length}</h2></div><div class="list">${reqs.map(s=>`<div class="li"><div class="t"><b>${esc(tcName(s.uid))} · ${fmtD(s.in,{weekday:"short",month:"short",day:"numeric"})}</b><small>Now ${tT(s.in)} – ${s.out?tT(s.out):"open"} → asks ${t12(s.req.in)} – ${t12(s.req.out)}${s.req.note?" · “"+esc(s.req.note)+"”":""}</small></div><button class="btn sm" data-a="tcReq" data-id="${s.id}" data-ok="0">Decline</button><button class="btn sm pri" data-a="tcReq" data-id="${s.id}" data-ok="1">Approve</button></div>`).join("")}</div></div>`:""}
    <div class="row" style="margin-bottom:10px"><input type="search" class="search" placeholder="Search staff…" value="${esc(TC.q||"")}" data-in="tcQ" aria-label="Search staff" style="max-width:260px">${sumBar(x)}<span class="sp"></span><button class="btn sm" data-a="tcCsv">Export CSV</button></div>
    <div class="tcnow">${now.length?now.map(s=>`<span class="chip"><i class="dot" style="background:${onBreak(s)?"var(--blue)":"var(--ok)"}"></i>${esc(tcName(s.uid))} · ${tT(s.in)}${s.job?" · "+esc(s.job):""}</span>`).join(""):'<span class="mut sm">No one is on the clock right now.</span>'}</div>
    <div class="card" style="padding:4px 12px"><div class="tscroll"><table class="tct2"><thead><tr><th>Staff</th><th>Issues</th>${days.slice(0,7).map(hd).join("")}<th class="n tcw">Week 1</th>${days.slice(7).map(hd).join("")}<th class="n tcw">Week 2</th><th class="n">Total</th><th></th></tr></thead><tbody>${rows||'<tr><td colspan="20" class="empty">No staff match.</td></tr>'}</tbody></table></div></div>
    <p class="mut sm" style="margin-top:10px">Tap a name for the full timesheet, or a day to fix it. ● = on the clock now. <span class="redc">Red</span> = over 8h a day or 40h a week.</p>
    <div class="card" style="margin-top:16px"><div class="ch"><h2>Settings</h2></div><div class="two"><label class="sm" style="font-weight:600">Jobs (comma separated)<input class="inp" value="${esc(JOBS().join(", "))}" data-ch="tcJobs"></label><label class="sm" style="font-weight:600">Pay period starts on (any past Monday)<input type="date" class="inp" value="${esc(D.cfg.payAnchor||"2026-11-23")}" data-ch="tcAnchor"></label></div><p class="mut sm" style="margin:6px 0 0">Pay periods are 2 weeks long, counted from this date.</p></div>`}
  else{const L=SH().filter(s=>s.uid===tcMe()&&days.includes(s.in.slice(0,10))),x=sum(L,days),o=tcOpen(tcMe()),br=onBreak(o),last=SH().filter(s=>s.uid===tcMe()).sort((a,b)=>b.in.localeCompare(a.in))[0],job=TC.job||last?.job||JOBS()[0];const old=o&&o.in.slice(0,10)<t;
    body=`${old?`<div class="kalert tcwarn">You’re still clocked in from ${fmtD(o.in,{weekday:"long",month:"short",day:"numeric"})} at ${tT(o.in)}. Clock out, then use “Request fix” on that day.</div>`:""}
    <div class="tcbig${o?(br?" brk":" on"):""}">${false?`<div class="tcjobs">${JOBS().map(j=>`<button data-a="tcJob" data-j="${esc(j)}" aria-pressed="${j===job}">${esc(j)}</button>`).join("")}</div>`:""}
    <div class="tcring"><b data-tclive="${o?o.id:""}"${br?' data-brk="1"':""}>${o?hm(br?brkMin(o):shMin(o)):"0h 00m"}</b><span>${!o?"Not clocked in":br?"On break":"since "+tT(o.in)+(o.job?" · "+esc(o.job):"")}</span></div>
    <div class="row" style="justify-content:center;gap:10px">${o&&!br?'<button class="btn tcbtn2" data-a="tcBreak">☕ Break</button>':""}${br?'<button class="btn pri tcbtn" data-a="tcBreak">End break</button>':`<button class="btn ${o?"":"pri"} tcbtn" data-a="tcToggle">${o?"Clock out":"Clock in"}</button>`}</div>
    ${o?`<input class="inp tcnote" placeholder="Shift note (optional)" value="${esc(o.note||"")}" data-ch="tcNote" data-id="${o.id}" aria-label="Shift note">`:""}<p class="mut sm" style="margin:0">${esc(me()?.name||"You")}</p></div>
    <div style="margin-top:16px">${sumBar(x)}</div>
    <div class="card" style="margin-top:12px"><div class="ch"><h2>My timesheet</h2></div><div class="list">${days.slice().reverse().filter(d=>d<=t).map(d=>{const DL=L.filter(s=>s.in.slice(0,10)===d),m=DL.reduce((a,s)=>a+shMin(s),0);return `<div class="li${d===t?" tctoday":""}"><div class="t"><b>${fmtD(d,{weekday:"short",month:"short",day:"numeric"})}</b>${DL.length?DL.map(s=>`<small>${shLine(s)}${s.ok?' · <span class="okc">✓ approved</span>':""}${s.req&&s.req.status==="pending"?' · <span class="tag b">fix requested</span>':s.req&&s.req.status==="declined"?' · <span class="tag r">fix declined</span>':""}${s.out&&!s.ok&&!(s.req&&s.req.status==="pending")?` · <button class="lnk" data-a="tcAsk" data-id="${s.id}">Request fix</button>`:""}</small>`).join(""):"<small>—</small>"}</div><span class="${m?"":"mut"}">${m?hm(m):""}</span></div>`}).join("")}</div></div>`}
  return ["Time Clock",`<div class="row" style="margin-bottom:14px">${seg}${nav}</div>${body}`,""]};
P.tcPer=d=>{TC.ps=+d.n?addDays(TC.ps||payStart(today()),+d.n):null;render()};
P.tcEmp=d=>{TC.emp=d.u||null;render();scrollTo(0,0)};IN.tcQ=t=>{TC.q=t.value;const p=t.selectionStart;render();const i=$("[data-in=tcQ]");if(i){i.focus();i.setSelectionRange(p,p)}};
IN.tcAnchor=t=>{if(!t.value)return;D.cfg.payAnchor=t.value;TC.ps=null;save();render();toast("Pay period start saved.")};
P.tcAdd=d=>P.tcDay(d);
P.tcDel1=d=>{const i=SH().findIndex(s=>s.id===d.id);if(i<0)return;const [x]=SH().splice(i,1);save();render();toast("Shift deleted.",()=>{SH().push(x);save();render()})};
IN.tcEd=t=>{const s=SH().find(x=>x.id===t.dataset.id);if(!s)return;const f=t.dataset.f,day=s.in.slice(0,10),v=t.value;
  if(f==="in"){if(!v)return render();if(s.out&&s.out.slice(11,16)<=v)return toast("Start must be before end."),render();s.in=day+"T"+v}
  else if(f==="out"){if(!v){if(day<today())return toast("Past shifts need an end time."),render();delete s.out}else{if(v<=s.in.slice(11,16))return toast("End must be after start."),render();s.out=day+"T"+v}}
  else if(f==="brk")s.brk=Math.max(0,parseInt(v)||0);else if(f==="job")s.job=v;
  s.edited=who();s.ok=false;save();render();toast("Saved.")};
P.tcTab=d=>{TC.tab=d.t;render()};P.tcWk=d=>{TC.wk=+d.n?addDays(TC.wk||wkOf(today()),+d.n):null;render()};
IN.tcJobs=t=>{D.cfg.jobs=t.value.split(",").map(x=>x.trim()).filter(Boolean);save();toast("Jobs saved.")};
P.tcCsv=()=>{const c=TC.csv;if(!c)return;const k={t:RP.tab,y:RP.yr};RP.csv={head:c[0],rows:c.slice(1)};RP.tab="timesheet";RP.yr=TC.ps||payStart(today());P.rCsv();RP.tab=k.t;RP.yr=k.y};
P.tcApprove=d=>{const ds=perDays(TC.ps||payStart(today())),L=SH().filter(s=>s.uid===d.u&&s.out&&ds.includes(s.in.slice(0,10))),all=L.every(s=>s.ok);L.forEach(s=>{s.ok=!all;s.okBy=who()});save();render();toast(all?"Approval removed.":`${tcName(d.u)} — pay period approved.`)};
P.tcAsk=d=>{const s=SH().find(x=>x.id===d.id);if(!s)return;sheet(`<h3 style="font-size:22px">Request a fix · ${fmtD(s.in,{weekday:"short",month:"short",day:"numeric"})}</h3><p class="mut" style="margin:0">Now: ${shLine(s)}. The owner will approve it.</p>
  <form class="form" data-form="tcAskGo" data-id="${s.id}"><div class="two"><label>Should be in<input type="time" name="i" value="${s.in.slice(11,16)}"></label><label>Should be out<input type="time" name="o" value="${s.out?s.out.slice(11,16):""}"></label></div><label>Why? <span class="mut sm">(optional)</span><input name="n" maxlength="140" placeholder="e.g. Forgot to clock out after class"></label><p class="err" id="tcErr"></p>
  <div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Send request</button></div></form>`)};
P.tcAskGo=f=>{const s=SH().find(x=>x.id===f.dataset.id),i=f.i.value,o=f.o.value;if(!i||!o)return $("#tcErr").textContent="Add both times.";if(o<=i)return $("#tcErr").textContent="Out must be after in.";s.req={in:i,out:o,note:f.n.value.trim(),at:nowTs(),status:"pending"};save();closeSheet();render();toast("Request sent to the owner.")};
P.tcReq=d=>{const s=SH().find(x=>x.id===d.id);if(!s||!s.req)return;if(d.ok==="1"){const day=s.in.slice(0,10);s.in=day+"T"+s.req.in;s.out=day+"T"+s.req.out;s.req.status="approved";s.edited=who()}else s.req.status="declined";save();render();toast(d.ok==="1"?"Fix approved — hours updated.":"Request declined.")};
P.tcDay=d=>{const L=SH().filter(s=>s.uid===d.u&&s.in.slice(0,10)===d.d).sort((a,b)=>a.in.localeCompare(b.in));
  sheet(`<h3 style="font-size:22px">${esc(tcName(d.u))} · ${fmtD(d.d,{weekday:"long",month:"short",day:"numeric"})}</h3>
  <form class="form" data-form="tcSave" data-u="${d.u}" data-d="${d.d}">${L.map(s=>`<div class="tcrow"><div class="three"><label>In<input type="time" name="in_${s.id}" value="${s.in.slice(11,16)}"></label><label>Out<input type="time" name="out_${s.id}" value="${s.out?s.out.slice(11,16):""}"></label><label>Break (min)<input type="number" min="0" name="br_${s.id}" value="${brkMin(s)}"></label></div>
    <div class="row" style="gap:8px"><select name="job_${s.id}" style="flex:1">${["",...JOBS()].map(j=>`<option ${j===(s.job||"")?"selected":""} value="${esc(j)}">${esc(j||"— no job —")}</option>`).join("")}</select><button type="button" class="btn ghost" data-a="tcDel" data-id="${s.id}" data-u="${d.u}" data-d="${d.d}" style="color:var(--red)">Delete</button></div>${s.note?`<small class="mut">Note: ${esc(s.note)}</small>`:""}${s.edited?`<small class="mut">Edited by ${esc(s.edited)}</small>`:""}</div>`).join("")||'<p class="mut" style="margin:0">No shifts this day.</p>'}
  <div class="two"><label>Add shift — in<input type="time" name="nin"></label><label>Out<input type="time" name="nout"></label></div><p class="err" id="tcErr"></p>
  <div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Save</button></div></form>`)};
P.tcSave=f=>{const d=f.dataset.d,err=m=>$("#tcErr").textContent=m,L=SH().filter(s=>s.uid===f.dataset.u&&s.in.slice(0,10)===d);
  for(const s of L){const i=f["in_"+s.id].value,o=f["out_"+s.id].value,br=f["br_"+s.id].value;if(!i)return err("Every shift needs a start time.");if(o&&o<=i)return err("Out must be after in.");if(!o&&d<today())return err("Add an out time for past days.");
    const ni=d+"T"+i,no=o?d+"T"+o:null,nb=Math.max(0,parseInt(br)||0),nj=f["job_"+s.id].value;if(ni!==s.in||no!==(s.out||null)||nb!==brkMin(s)||nj!==(s.job||"")){s.in=ni;if(no)s.out=no;else delete s.out;s.brk=nb;s.job=nj;s.edited=who();s.ok=false}}
  const ni=f.nin.value,no=f.nout.value;if(ni||no){if(!ni||!no)return err("Add both in and out for the new shift.");if(no<=ni)return err("Out must be after in.");SH().push({id:uid("sh"),uid:f.dataset.u,name:tcName(f.dataset.u),in:d+"T"+ni,out:d+"T"+no,breaks:[],edited:who()})}
  save();closeSheet();render();toast("Timesheet saved.")};
P.tcDel=d=>{const i=SH().findIndex(s=>s.id===d.id);if(i<0)return;const [x]=SH().splice(i,1);save();P.tcDay({u:d.u,d:d.d});render();toast("Shift deleted.",()=>{SH().push(x);save();render()})};
/* ---------- Alpha One (staff checklists, tasks, manual) ---------- */
const AOD=()=>D.ao||(D.ao=[]),AOCK=()=>D.aock||(D.aock=[]),STK=()=>D.stk||(D.stk=[]);
const AO={tab:null,day:null,cat:null,pos:null,peek:false,force:false,team:null};
const AOF=[["daily","Daily","#d6262d"],["weekly","Weekly","#1656b0"],["monthly","Monthly","#16a34a"],["quarterly","Quarterly","#9a6b00"],["asneeded","As needed","#8a8f99"]];
const aoPosL=()=>AOD().filter(x=>x.k==="pos").sort((a,b)=>a.ord-b.ord);
const aoTeams=()=>(AOD().find(x=>x.k==="teams")||{list:[]}).list;
const aoNorm=n=>String(n||"").toLowerCase().replace(/^(ms|mr|mrs|miss|master|coach|sabumnim)\.?\s+/,"").trim().split(/\s+/)[0]||"";
const aoIsOwner=id=>TEAM().some(m=>m.id===id&&m.role==="owner")||(id==="local"&&!me());
function aoStaff(id){if(aoIsOwner(id))return null;const r=AOD().find(x=>x.k==="staff"&&x.uid===id);if(r)return r;const tm=TEAM().find(m=>m.id===id);if(tm&&tm.pos)return {k:"staff",uid:id,pos:tm.pos,lv:""};const n=aoNorm(tcName(id));return n?AOD().find(x=>x.k==="hint"&&aoNorm(x.name)===n)||null:null}
const aoItems=(pos,f)=>AOD().filter(x=>x.k==="item"&&x.pos===pos&&(!f||x.f===f)).sort((a,b)=>a.ord-b.ord);
function aoPk(f,d){const y=d.slice(0,4),m=+d.slice(5,7);return f==="daily"?d:f==="weekly"?"w"+wkStartOf(d):f==="monthly"?d.slice(0,7):f==="quarterly"?y+"-q"+Math.ceil(m/3):"x"}
function aoDue(f,d){if(f==="weekly")return addDays(wkStartOf(d),6);if(f==="monthly"){const x=parseD(d);return ymd(new Date(x.getFullYear(),x.getMonth()+1,0))}if(f==="quarterly"){const x=parseD(d),q=Math.ceil((x.getMonth()+1)/3);return ymd(new Date(x.getFullYear(),q*3,0))}return d}
const aoRec=(u,f,d)=>AOCK().find(r=>r.id===u+"_"+aoPk(f,d));
const aoMark=(u,it,d)=>(aoRec(u,it.f,d)||{v:{}}).v[it.id];
function aoProg(u,d,f="daily"){const st=aoStaff(u);if(!st)return{done:0,tot:0,left:[]};const L=aoItems(st.pos,f),left=L.filter(it=>!aoMark(u,it,d));return{done:L.length-left.length,tot:L.length,left}}
const aoClean=h=>String(h||"").replace(/<script[\s\S]*?<\/script>/gi,"").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,"").replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi,"");
const aoIni=n=>(String(n||"?").replace(/^(ms|mr|mrs|master|coach)\.?\s+/i,"")[0]||"?").toUpperCase();
const aoCol=n=>["#d6262d","#1656b0","#111","#7c3aed","#0f766e","#b45309","#be185d"][[...String(n)].reduce((a,c)=>a+c.charCodeAt(0),0)%7];
/* 🔒 private tasks: only the person it's for (and whoever made it) can see it */
function tkVis(t){return !t.priv||t.to===tcMe()||t.by===who()}
function aoMyTasks(u,d){const nm=aoNorm(tcName(u)),T=STK().filter(t=>(t.to===u||t.to==="all")&&(!t.done?.[u]||t.done[u].slice(0,10)===d)).map(t=>({k:"t",id:t.id,t:t.t,note:t.note,due:t.due,by:t.by,priv:!!t.priv,done:!!t.done?.[u],o:t.o,on:t.on}));
  const A=[];if(nm)D.S.forEach(s=>(s.tasks||[]).forEach(x=>{if(x.with&&aoNorm(x.with)===nm&&(!x.date||x.date<=d)&&(!x.done||x.doneAt===d))A.push({k:"a",id:x.id,sid:s.id,t:x.title,note:name(s),due:x.date,time:x.time,done:!!x.done})}));
  return [...T,...A].sort((a,b)=>(a.done-b.done)||(a.due||"9").localeCompare(b.due||"9"))}
const aoRow=(u,it,d,ro)=>{const m=aoMark(u,it,d);return `<div class="aock${m==="d"?" dn":m==="n"?" na":""}"><div class="tx">${esc(it.t)}${it.ref?`<button class="aoref" data-a="aoRef" data-r="${esc(it.ref)}">→ ${esc(it.ref)}</button>`:""}</div>${ro?`<span class="tag ${m==="d"?"g":m==="n"?"n":"r"}">${m==="d"?"Done":m==="n"?"N/A":"Not yet"}</span>`:`<div class="aoseg"><button data-a="aoMk" data-i="${it.id}" data-u="${String(u).startsWith("pos-")?u:""}" data-v="d" aria-pressed="${m==="d"}">Done</button><button data-a="aoMk" data-i="${it.id}" data-u="${String(u).startsWith("pos-")?u:""}" data-v="n" aria-pressed="${m==="n"}">N/A</button></div>`}</div>`};
/* coverage: a position with no one working today is covered by the closest higher position that is working */
const aoPosOf=u=>{const st=aoStaff(u);return st&&aoPosL().find(p=>p.name===st.pos)};
const aoIn=(u,d)=>SH().filter(s=>s.uid===u&&s.in.slice(0,10)===d).sort((a,b)=>a.in.localeCompare(b.in))[0];
function aoExpected(u,d){if(aoIn(u,d))return true;if(d!==today()||typeof scShifts!=="function")return false;const L=scShifts(u,d);if(!L.length)return false;const n=new Date(),nm=n.getHours()*60+n.getMinutes();return nm<scMin(L[0].start)+30}
function aoCoverer(P,d){const W=aoStaffIds().filter(u=>{const q=aoPosOf(u);return q&&q.team===P.team&&q.rank>P.rank&&aoIn(u,d)});if(!W.length)return null;W.sort((a,b)=>aoPosOf(a).rank-aoPosOf(b).rank||aoIn(a,d).in.localeCompare(aoIn(b,d).in));return W[0]}
function aoCovered(d){const ids=aoStaffIds(),out=[];aoPosL().forEach(P=>{if(ids.some(u=>aoPosOf(u)?.name===P.name&&aoExpected(u,d)))return;const c=aoCoverer(P,d);if(c)out.push({P,by:c,key:"pos-"+P.id})});return out}
const aoNt=t=>String(t).toLowerCase().replace(/\s*\(→[^)]*\)/g,"").replace(/[^a-z0-9]/g,"");
function aoCovItems(u,d){const st=aoStaff(u),seen=new Set(st?aoItems(st.pos,"daily").map(i=>aoNt(i.t)):[]);return aoCovered(d).filter(c=>c.by===u).sort((a,b)=>b.P.rank-a.P.rank).map(c=>({...c,items:aoItems(c.P.name,"daily").filter(i=>{const k=aoNt(i.t);if(seen.has(k))return false;seen.add(k);return true})})).filter(c=>c.items.length)}
const aoCovProg=(c,d)=>{const done=c.items.filter(i=>aoMark(c.key,i,d)).length;return {done,tot:c.items.length,left:c.items.filter(i=>!aoMark(c.key,i,d))}};
function aoCovCards(u,d,ro){const C=aoCovItems(u,d);if(!C.length)return "";const P=C.map(c=>({c,p:aoCovProg(c,d)})),dn=P.reduce((a,x)=>a+x.p.done,0),tt=P.reduce((a,x)=>a+x.p.tot,0),first=P.findIndex(x=>x.p.done<x.p.tot);
  return `<div class="card aocov"><div class="ch"><h2 class="aosec"><i style="background:var(--blue)"></i>Covering</h2><span class="tag ${dn===tt?"g":"b"}">${dn}/${tt}</span></div><p class="mut sm" style="margin:-6px 0 4px">No one else in ${C.length>1?"these positions":"this position"} is working today.</p>
  ${P.map(({c,p},k)=>`<details class="aocvd" ${!ro&&k===first||ro?"open":""}><summary><b>${esc(c.P.name)}</b><span class="aocvb"><i style="width:${Math.round(p.done*100/p.tot)}%"></i></span><span class="mut sm">${p.done===p.tot?"✓":p.done+"/"+p.tot}</span></summary>${c.items.map(it=>aoRow(c.key,it,d,ro)).join("")}</details>`).join("")}</div>`}
function aoList(u,f,d,ro){const st=aoStaff(u);if(!st)return"";const L=aoItems(st.pos,f);if(!L.length)return"";const F=AOF.find(x=>x[0]===f),p=aoProg(u,d,f);
  if(f==="asneeded")return `<details class="card aoas"><summary><h2 class="aosec"><i style="background:${F[2]}"></i>${F[1]}</h2><span class="mut sm">${L.length} items</span></summary><ul>${L.map(it=>`<li>${esc(it.t)}${it.ref?` <button class="aoref" data-a="aoRef" data-r="${esc(it.ref)}">→ ${esc(it.ref)}</button>`:""}</li>`).join("")}</ul></details>`;
  return `<div class="card"><div class="ch"><h2 class="aosec"><i style="background:${F[2]}"></i>${F[1]}</h2><span class="${f==="daily"?"mut sm":"tag n"}">${f==="daily"?fmtD(d,{weekday:"short",month:"short",day:"numeric"}):"Due "+fmtD(aoDue(f,d))} · ${p.done}/${p.tot}</span></div>${L.map(it=>aoRow(u,it,d,ro)).join("")}</div>`}
function aoTaskCard(u,d,ro){const L=aoMyTasks(u,d),boss=canP("assign");
  return `<div class="card"><div class="ch"><h2>${ro?"Tasks":"My tasks"}</h2>${boss?`<button class="btn sm blu" data-a="aoTask" data-u="${ro?u:""}">+ Assign</button>`:""}</div>${L.length?L.map(x=>{const late=!x.done&&x.due&&x.due<d;return `<div class="aotask${x.done?" dn":""}"><input type="checkbox" class="tchk" ${ro?"disabled":""} data-ch="aoTDone" data-k="${x.k}" data-id="${x.id}" data-s="${x.sid||""}" ${x.done?"checked":""} aria-label="Done"><div class="t"${x.k==="t"&&!ro?` data-a="tkEdit" data-id="${x.id}" role="button" tabindex="0" title="Edit task" style="cursor:pointer"`:""}><b>${esc(x.t)}</b><small style="${late?"color:var(--red)":""}">${x.k==="a"?"Appointment · "+esc(x.note)+(x.time?" · "+t12(x.time):""):x.note&&x.note!=="From Team Chat"?"📝 "+esc(tkShort(x.note)):"From "+esc(x.by||"Master Woo")}${x.due?" · "+(late?"overdue · ":"")+fmtD(x.due,{weekday:"short",month:"short",day:"numeric"}):""}</small>${tkOrig(x)}</div></div>`}).join(""):'<p class="mut sm" style="margin:0">Nothing assigned right now.</p>'}</div>`}
function aoKits(st){const K=AOD().filter(x=>x.k==="doc"&&x.cat==="kit").sort((a,b)=>a.ord-b.ord),P=st&&AOD().find(x=>x.k==="doc"&&x.cat==="position"&&x.pos===st.pos);
  return `<div class="card"><div class="ch"><h2>Safety & manual</h2></div>${K.length?`<div class="aokit">${K.map(k=>`<button style="background:${esc(k.color||"#111")}" data-a="aoDoc" data-id="${k.id}">${esc(k.title.split("·")[0].trim())}<small>${esc((k.title.split("·")[1]||"").trim())}</small></button>`).join("")}</div>`:""}${P?`<button class="btn" style="width:100%;margin-top:10px" data-a="aoDoc" data-id="${P.id}">📘 My position: ${esc(st.pos)}</button>`:""}</div>`}
function aoReports(u){const st=aoStaff(u),me1=st&&aoPosL().find(p=>p.name===st.pos);if(!me1)return [];return aoStaffIds().filter(x=>{if(x===u)return false;const p=aoPosL().find(q=>q.name===aoStaff(x)?.pos);return p&&p.team===me1.team&&p.rank<me1.rank})}
function aoMyTeam(u,d){const L=aoReports(u);if(!L.length)return "";return `<div class="card aotg"><h3 class="aotgh">My team today · positions below you</h3>${L.map(x=>{const st=aoStaff(x),p=aoProg(x,d),S=SH().filter(s=>s.uid===x&&s.in.slice(0,10)===d),on=S.find(s=>!s.out),pc=p.tot?Math.round(p.done*100/p.tot):0,nm=tcName(x);
  return `<button class="aotr" data-a="aoWho" data-u="${x}"><div class="aoav" style="background:${aoCol(nm)}">${aoIni(nm)}</div><div class="aotm2"><b>${esc(nm)}</b><small>${esc(st.pos)}${st.lv?" "+esc(st.lv):""} · ${on?"on since "+tT(on.in):S.length?"worked today":"off"}</small><div class="aotb"><div class="aobar"><i style="width:${pc}%;background:${!S.length?"var(--line)":pc>=80?"var(--ok)":pc>=50?"#d08a00":"var(--red)"}"></i></div><span>${S.length?p.done+"/"+p.tot:"Off"}</span></div></div><span class="mut">›</span></button>`}).join("")}</div>`}
function aoToday(){const u=tcMe(),d=today(),st=aoStaff(u),o=tcOpen(u),br=onBreak(o),boss=isBoss(),p=aoProg(u,d),tasks=aoMyTasks(u,d).filter(x=>!x.done);
  const last=SH().filter(s=>s.uid===u).sort((a,b)=>b.in.localeCompare(a.in))[0],job=TC.job||last?.job||JOBS()[0];
  const hd=`<div class="card aohd"><div class="aowho"><div class="aoav" style="background:${aoCol(tcName(u))}">${aoIni(tcName(u))}</div><div><b>${esc(me()?.name||"You")}</b><div class="mut sm">${st?esc(st.pos)+(st.lv?" "+esc(st.lv):""):!me()||me().role==="owner"?"Owner":"No position yet"}${o?` · ${br?"On break":"Clocked in "+tT(o.in)}${o.job?" · "+esc(o.job):""}`:" · Clocked out"}</div></div></div>
    ${p.tot?`<div class="aopg"><div><b>${p.done} / ${p.tot}</b> <span class="mut sm">done today</span>${(()=>{const k=aoStreak(u);return k>1?` <span class="aostk">🔥 ${k} days in a row all done</span>`:""})()}</div><div class="aobar"><i style="width:${Math.round(p.done*100/p.tot)}%;background:${p.done===p.tot?"var(--ok)":"var(--red)"}"></i></div>${o?(()=>{const C=aoCovItems(u,d);if(!C.length)return "";const q=C.map(c=>aoCovProg(c,d)),a=q.reduce((x,y)=>x+y.done,0),b=q.reduce((x,y)=>x+y.tot,0);return `<div class="sm" style="margin-top:5px;color:var(--blue);font-weight:600">↻ + ${a}/${b} covering ${C.length} position${C.length>1?"s":""}</div>`})():""}</div>`:""}
    ${o||AO.peek||(!st&&!boss)?`<div class="row aoclk">${o&&!br?'<button class="btn" data-a="tcBreak">☕ Break</button>':""}${br?'<button class="btn pri" data-a="tcBreak">End break</button>':`<button class="btn ${o?"":"pri"}" data-a="tcToggle">${o?"Clock out":"Clock in"}</button>`}</div>`:""}</div>`;
  if(!st&&!boss)return hd+`<div class="card"><p style="margin:0">Your position hasn’t been set yet. Ask the owner to set it in <b>${esc(SCHL().hub)} → Setup</b>.</p></div>`;
  if(!o&&!AO.peek)return hd+`<div class="card aoout">${false?`<div class="tcjobs">${JOBS().map(j=>`<button data-a="tcJob" data-j="${esc(j)}" aria-pressed="${j===job}">${esc(j)}</button>`).join("")}</div>`:""}
    <div class="aolock">🔒</div><h2 style="margin:4px 0">Clock in to start your day</h2><p class="mut" style="margin:0 0 14px">${st?`${p.tot} daily items`:"Your checklist"}${tasks.length?` · ${tasks.length} task${tasks.length>1?"s":""} assigned`:""} will show here.</p>
    <button class="btn pri tcbtn" data-a="tcToggle">Clock in</button>${boss?'<p style="margin:12px 0 0"><button class="btn sm ghost" data-a="aoPeek">Just look without clocking in</button></p>':""}</div>`+(st?(()=>{const L=aoItems(st.pos,"daily"),ns=myNextShift(u);return `<div class="grid2"><div class="col"><div class="card"><div class="ch"><h2>Today’s checklist</h2><span class="mut sm">preview</span></div>${L.length?`<div class="aoprev">${L.slice(0,8).map(it=>`<div>○ ${esc(it.t)}</div>`).join("")}${L.length>8?`<div class="mut sm">+ ${L.length-8} more</div>`:""}</div>`:'<p class="mut sm" style="margin:0">No daily items yet.</p>'}</div></div><div class="col"><div class="card"><div class="ch"><h2>📅 My next shift</h2><a class="btn sm" href="#schedule">Full schedule</a></div>${ns?`<b style="font-size:17px">${ns.d===today()?"Today":ns.d===addDays(today(),1)?"Tomorrow":fmtD(ns.d,{weekday:"long",month:"short",day:"numeric"})}</b><div class="mut">${t12(ns.x.start)}${ns.x.end?" – "+t12(ns.x.end):""}${ns.x.job?" · "+esc(ns.x.job):""}</div>`:'<p class="mut sm" style="margin:0">Nothing scheduled in the next 2 weeks.</p>'}</div>${aoTaskCard(u,d)}</div></div>`})():"");
  if(!st)return hd+`<div class="grid2"><div class="col">${aoTaskCard(u,d)}</div><div class="col">${aoKits(null)}</div></div>`;
  return hd+`<div class="grid2"><div class="col">${aoList(u,"daily",d)}${aoCovCards(u,d)}${aoList(u,"asneeded",d)}${aoMyTeam(u,d)}</div><div class="col">${svCard(u)}${aoTaskCard(u,d)}${aoList(u,"weekly",d)}${aoList(u,"monthly",d)}${aoList(u,"quarterly",d)}${aoKits(st)}</div></div>`}
const toOpts=(sel,ids,all1=true)=>{const me=tcMe(),L=[...new Set(ids.concat(TEAM().filter(m=>m.status==="active").map(m=>m.id)))].filter(u=>u!==me);return `<option value="${me}" ${sel===me?"selected":""}>🙋 Me (${esc(tcName(me))})</option>`+(all1?`<option value="all" ${sel==="all"?"selected":""}>Everyone</option>`:"")+L.map(u=>`<option value="${u}" ${u===sel?"selected":""}>${esc(tcName(u))}</option>`).join("")};
function aoStaffIds(){const T=TEAM().filter(m=>m.status==="active"&&m.role!=="owner").map(m=>m.id);AOD().filter(x=>x.k==="staff").forEach(x=>{if(!T.includes(x.uid)&&!aoIsOwner(x.uid)&&TEAM().some(m=>m.id===x.uid&&m.status==="active"))T.push(x.uid)});return T.filter(id=>aoStaff(id))}
function aoRate(u,per){const t=today(),st=aoStaff(u);if(!st)return null;const T=parseD(t);let from=per==="week"?wkStartOf(t):per==="month"?t.slice(0,8)+"01":per==="quarter"?ymd(new Date(T.getFullYear(),Math.floor(T.getMonth()/3)*3,1)):t.slice(0,4)+"-01-01";
  const S=SH().filter(s=>s.uid===u).map(s=>s.in.slice(0,10)),first=S.length?S.reduce((a,b)=>a<b?a:b):null;if(!first)return null;if(first>from)from=first;if(from>t)return null;
  const days=[...new Set(S)].filter(d=>d>=from&&d<=t);let due=0,done=0;const D1=aoItems(st.pos,"daily");days.forEach(d=>D1.forEach(it=>{due++;if(aoMark(u,it,d))done++}));
  ["weekly","monthly","quarterly"].forEach(f=>{const seen=new Set();for(let d=from;d<=t;d=addDays(d,1)){const k=aoPk(f,d);if(seen.has(k))continue;seen.add(k);aoItems(st.pos,f).forEach(it=>{if(aoMark(u,it,d)){due++;done++}else if(aoDue(f,d)<t)due++})}});
  return due?Math.round(done*100/due):null}
function aoTeam(){const d=AO.day||today(),ids=aoStaffIds(),t=today();
  const nav=`<div class="row calnav" style="margin-bottom:14px"><button class="btn sm" data-a="aoDay" data-n="-1" aria-label="Previous day">‹</button><b>${fmtD(d,{weekday:"long",month:"short",day:"numeric"})}</b><button class="btn sm" data-a="aoDay" data-n="1" aria-label="Next day" ${d>=t?"disabled":""}>›</button>${d!==t?'<button class="btn sm" data-a="aoDay" data-n="0">Today</button>':""}<span class="mut sm" style="margin-left:auto">${ids.filter(u=>SH().some(s=>s.uid===u&&s.in.slice(0,10)===d)).length} worked · ${ids.length} on the team</span></div>`;
  if(!ids.length)return nav+`<div class="card"><p style="margin:0">No one has a position yet. Go to <b>Setup</b> to import from Alpha One Hub and set each person’s position.</p></div>`;
  const R={},P=["week","month","quarter","year"];ids.forEach(u=>R[u]=P.map(p=>aoRate(u,p)));
  const avg=k=>{const v=ids.map(u=>R[u][k]).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null};
  const tp=ids.reduce((a,u)=>{const p=aoProg(u,d);return SH().some(s=>s.uid===u&&s.in.slice(0,10)===d)?[a[0]+p.done,a[1]+p.tot]:a},[0,0]),tdy=tp[1]?Math.round(tp[0]*100/tp[1]):null;
  const cls=v=>v==null?"":v>=80?"g":v>=50?"y":"r",openT=STK().filter(tkVis).filter(x=>x.to==="all"?!ids.every(u=>x.done?.[u]):!x.done?.[x.to]).length;
  const tile=(v,l,c)=>`<div class="card aokpi"><b class="${c||""}">${v}</b><span>${l}</span></div>`;
  const tiles=`<div class="aokpis">${tile(tdy==null?"–":tdy+"%",d===t?"Today":fmtD(d,{weekday:"short"}),cls(tdy))}${tile(openT,"Open tasks")}${tile(avg(0)==null?"–":avg(0)+"%","This week",cls(avg(0)))}${tile(avg(1)==null?"–":avg(1)+"%","This month",cls(avg(1)))}</div>`;
  const covLine=C=>C.length?`<div class="aocvl"><span class="aocvt">↻ Covered today</span>${C.map(c=>{const q=aoCovProg(c,d);return `<button class="aocvc" data-a="aoWho" data-u="${c.by}"><b>${esc(c.P.name.replace(/ Specialist$/,""))}</b><span>${esc(String(tcName(c.by)).replace(/^(ms|mr|mrs|master|coach)\.?\s+/i,"").split(" ")[0])} · ${q.done===q.tot?"✓":q.done+"/"+q.tot}</span></button>`}).join("")}</div>`:"";
  const card=u=>{const st=aoStaff(u),p=aoProg(u,d),L=SH().filter(s=>s.uid===u&&s.in.slice(0,10)===d).sort((a,b)=>a.in.localeCompare(b.in)),on=L.find(s=>!s.out),pc=p.tot?Math.round(p.done*100/p.tot):0,nm=tcName(u);
    return `<button class="aotr" data-a="aoWho" data-u="${u}"><div class="aoav" style="background:${aoCol(nm)}">${aoIni(nm)}</div><div class="aotm2"><b>${esc(nm)}</b><small>${esc(st.pos)}${st.lv?" "+esc(st.lv):""} · ${on?"on since "+tT(on.in):L.length?"worked "+tT(L[0].in)+"–"+tT(L[L.length-1].out||L[L.length-1].in):"off"}${(()=>{const n=L.filter(x=>x.note).pop();return n?` · 📝 “${esc(n.note.slice(0,80))}”`:""})()}</small>
      <div class="aotb"><div class="aobar"><i style="width:${pc}%;background:${!L.length?"var(--line)":pc>=80?"var(--ok)":pc>=50?"#d08a00":"var(--red)"}"></i></div><span>${L.length?p.done+"/"+p.tot:"Off"}</span></div></div>
      <div class="aorps">${R[u].map((v,k)=>`<span class="aorp ${cls(v)}"><i>${"WMQY"[k]}</i>${v==null?"–":v}</span>`).join("")}</div></button>`};
  const teams=aoTeams(),grp=teams.length?teams.map(T=>[T.name,ids.filter(u=>(aoPosL().find(p=>p.name===aoStaff(u).pos)||{}).team===T.id)]):[["Team",ids]];const rest=ids.filter(u=>!grp.some(g=>g[1].includes(u)));if(rest.length)grp.push(["Other",rest]);
  const wk=wkStartOf(t),past=[...Array(7)].map((_,i)=>addDays(wk,i)).filter(x=>x<t),miss={};
  ids.forEach(u=>past.forEach(x=>{if(!SH().some(s=>s.uid===u&&s.in.slice(0,10)===x))return;aoProg(u,x).left.forEach(it=>{const k=u+"|"+it.id;(miss[k]||(miss[k]={u,it,days:[]})).days.push(x)})}));
  const M=Object.values(miss).sort((a,b)=>b.days.length-a.days.length);
  const open=STK().filter(tkVis).filter(x=>x.to==="all"?!ids.every(u=>x.done?.[u]):!x.done?.[x.to]).sort((a,b)=>(a.due||"9").localeCompare(b.due||"9"));
  return nav+tiles+`<div class="grid2 aoeq">${grp.filter(g=>g[1].length).map(([n,L])=>{const T=teams.find(x=>x.name===n),C=T?ids.flatMap(u=>aoCovItems(u,d)).filter(c=>c.P.team===T.id):[];return `<div class="col"><div class="card aotg"><h3 class="aotgh">${esc(n)}</h3>${L.map(card).join("")}${covLine(C)}</div></div>`}).join("")}</div>
  <p class="mut sm" style="margin:-4px 0 14px">W / M / Q / Y = completion this week, month, quarter and year. Done and N/A both count. Daily items count only on days the person clocked in.</p>
  <div class="grid2"><div class="col"><div class="card"><div class="ch"><h2>Missed this week</h2></div>${M.length?`<div class="list">${M.slice(0,12).map(m=>`<div class="li"><div class="t"><b>${esc(m.it.t)}</b><small>${esc(tcName(m.u))} · ${m.days.map(x=>fmtD(x,{weekday:"short"})).join(", ")}</small></div>${m.days.length>1?`<span class="tag r">${m.days.length}×</span>`:""}</div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">Nothing missed on days people worked. 👏</p>'}</div></div>
  <div class="col"><div class="card"><div class="ch"><h2>Open tasks</h2><button class="btn sm blu" data-a="aoTask">+ Assign</button></div>${open.length?`<div class="list">${open.map(x=>`<div class="li">${x.to===tcMe()?`<input type="checkbox" class="tchk" data-ch="aoTDone" data-k="t" data-id="${x.id}" aria-label="Done" style="margin-right:10px">`:""}<div class="t"><b>${esc(x.t)}</b><small>${x.to==="all"?"Everyone":x.to===tcMe()?"🙋 Me":esc(tcName(x.to))}${x.due?" · due "+fmtD(x.due,{weekday:"short",month:"short",day:"numeric"}):""}</small>${tkOrig(x)}</div><button class="btn sm ghost" data-a="aoTRm" data-id="${x.id}" aria-label="Delete">✕</button></div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">No open tasks.</p>'}</div></div></div>`}
const AOCAT=[["position","Positions"],["manual","Manual"],["sheet","Procedure sheets"],["kit","Safety kits"],["policy","Team policy"],["training","Trainer guides"]];
function aoManual(){const docs=AOD().filter(x=>x.k==="doc"),st=aoStaff(tcMe());if(!docs.length)return `<div class="card"><p style="margin:0">No manual yet.${canP("manage")?` Write your first page — policies, opening and closing steps, safety, anything your team should know.</p><button class="btn blu" style="margin-top:10px" data-a="aoDocEd">+ New page</button><p style="display:none">`:""}</p></div>`;
  const cat=AO.cat||"position",L=docs.filter(x=>x.cat===cat).sort((a,b)=>a.ord-b.ord),teams=aoTeams();
  const chips=`<div class="aochips">${AOCAT.filter(([k])=>docs.some(x=>x.cat===k)).map(([k,l])=>`<button data-a="aoCat" data-c="${k}" aria-pressed="${k===cat}">${l}</button>`).join("")}${canP("manage")?'<button data-a="aoDocEd" style="border-style:dashed">+ Page</button>':""}</div>`;
  const row=x=>`<button class="li rowb aodl" data-a="aoDoc" data-id="${x.id}"><div class="t"><b>${x.cat==="kit"?`<i class="aodot" style="background:${esc(x.color)}"></i>`:""}${esc(x.title)}${st&&x.pos===st.pos&&x.cat==="position"?' <span class="tag b">You</span>':""}</b>${x.sub?`<small>${esc(x.sub)}</small>`:""}</div><span class="mut">›</span></button>`;
  const body=cat==="position"&&teams.length?teams.map(T=>`<div class="card"><div class="ch"><h2>${esc(T.name)}</h2></div><div class="list">${L.filter(x=>x.team===T.id).map(row).join("")}</div></div>`).join("")+(L.some(x=>!teams.some(T=>T.id===x.team))?`<div class="card"><div class="list">${L.filter(x=>!teams.some(T=>T.id===x.team)).map(row).join("")}</div></div>`:""):`<div class="card"><div class="list">${L.map(row).join("")}</div></div>`;
  return chips+body}
P.aoCat=d=>{AO.cat=d.c;render()};
P.aoDoc=d=>{const x=AOD().find(y=>y.id===d.id);if(!x)return;const pos=x.cat==="position"&&aoPosL().find(p=>p.name===x.pos),staff=pos?[...TEAM().filter(m=>aoStaff(m.id)?.pos===x.pos).map(m=>m.name)]:[];
  panel(`<div class="ch"><h2>${esc(x.title)}</h2><div class="row">${canP("manage")?`<button class="btn sm" data-a="aoDocEd" data-id="${x.id}">Edit</button>`:""}<button class="btn sm" data-close>Close</button></div></div><div class="aodoc">${aoClean(x.html)}${staff.length?`<p class="mut sm" style="margin-top:14px">On this position: ${staff.map(esc).join(", ")}</p>`:""}</div>`);$("#pan").classList.add("panw");document.querySelectorAll("#pan .aoleg").forEach(l=>{const m=l.querySelector(".mut");if(m)m.textContent="Show:";l.querySelector("[data-a=aoHl]")?.insertAdjacentHTML("beforebegin",'<button type="button" class="pall" data-a="aoHl" data-p="" aria-pressed="true">All positions</button>')})};
function aoHl(p){const d=$("#pan .aodoc");if(!d)return;const on=!!p&&d.dataset.hl!==p;d.dataset.hl=on?p:"";d.querySelectorAll("[data-a=aoHl]").forEach(b=>b.setAttribute("aria-pressed",on?b.dataset.p===p:!b.dataset.p));d.querySelectorAll(".aokv[data-p]").forEach(k=>k.classList.toggle("dim",on&&k.dataset.p!==p));d.querySelectorAll(".aocard").forEach(c=>{const has=!!c.querySelector(".aokv[data-p]:not(.dim)");c.classList.toggle("dim",on&&!!c.querySelector(".aokv[data-p]")&&!has)})}
P.aoHl=d=>aoHl(d.p);
P.aoRef=d=>{const r=d.r,x=AOD().find(y=>y.k==="doc"&&y.cat==="sheet"&&r.startsWith(y.title))||AOD().find(y=>y.k==="doc"&&y.title.toLowerCase().includes(r.toLowerCase()));if(x)P.aoDoc({id:x.id});else toast("That sheet isn’t in the manual yet.")};
P.aoDocEd=d=>{const x=d.id?AOD().find(y=>y.id===d.id):{id:"",title:"",cat:AO.cat||"manual",html:"<p></p>"};
  panel(`<div class="ch"><h2>${d.id?"Edit page":"New page"}</h2><button class="btn sm" data-close>Close</button></div><form class="form" data-form="aoDocSave" data-id="${x.id}"><label>Title<input name="t" value="${esc(x.title)}" required></label><label>Section<select name="c">${AOCAT.map(([k,l])=>`<option value="${k}" ${k===x.cat?"selected":""}>${l}</option>`).join("")}</select></label>
  ${agTools().replace(/data-a="agCmd"/g,'data-a="aoCmd"').replace(/data-a="agLink"/g,'data-a="aoLink"').replace(/<select[\s\S]*?<\/select>/g,"")}<div id="aoEd" class="aged aodoc" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Page content">${aoClean(x.html)}</div>
  <div class="row" style="margin-top:12px">${d.id?'<button type="button" class="btn ghost" data-a="aoDocRm" data-id="'+x.id+'" style="color:var(--red)">Delete page</button>':""}<button class="btn pri sp">Save</button></div></form>`)};
P.aoCmd=(d,b,e)=>{e.preventDefault();$("#aoEd").focus();document.execCommand(d.c,false,d.v?`<${d.v}>`:null)};
P.aoLink=()=>{const u=prompt("Link address (https://…)");if(u&&/^(https?:|mailto:)/i.test(u)){$("#aoEd").focus();document.execCommand("createLink",false,u)}};
P.aoDocSave=f=>{const t=f.t.value.trim();if(!t)return;let x=AOD().find(y=>y.id===f.dataset.id);if(!x){x={id:uid("doc"),k:"doc",ord:AOD().filter(y=>y.k==="doc").length+1,team:"",pos:""};AOD().push(x)}x.title=t;x.cat=f.c.value;x.html=aoClean($("#aoEd").innerHTML);save();closePanel();AO.cat=x.cat;render();toast("Page saved.")};
P.aoDocRm=d=>{const i=AOD().findIndex(y=>y.id===d.id);if(i<0||!confirm("Delete this page?"))return;const [x]=AOD().splice(i,1);save();closePanel();render();toast("Page deleted.",()=>{AOD().push(x);save();render()})};
P.aoMk=d=>{const u=d.u&&aoCovItems(tcMe(),today()).some(c=>c.key===d.u)?d.u:tcMe(),it=AOD().find(x=>x.id===d.i);if(!it)return;const day=today(),id=u+"_"+aoPk(it.f,day);let r=AOCK().find(x=>x.id===id);if(!r){r={id,uid:u,pk:aoPk(it.f,day),v:{}};AOCK().push(r)}
  if(r.v[it.id]===d.v)delete r.v[it.id];else r.v[it.id]=d.v;r.at=nowTs();save();const y=scrollY;render();scrollTo(0,y);aoLeftSync();const p=aoLeftAll(tcMe(),day);if(it.f==="daily"&&p.tot&&!p.left.length&&d.v){const k=aoStreak(tcMe());toast(`🎉 All done — thanks for closing the loop!${k>1?` ${k} days in a row 🔥`:""}`)}};
IN.aoTDone=t=>{const u=tcMe(),v=t.checked;if(t.dataset.k==="a"){const s=byId(t.dataset.s),x=s&&(s.tasks||[]).find(y=>y.id===t.dataset.id);if(!x)return;x.done=v;x.doneAt=v?today():null;logH(s,`${v?"Done":"Reopened"}: ${x.title}`)}
  else{const x=STK().find(y=>y.id===t.dataset.id);if(!x)return;x.done=x.done||{};if(v)x.done[u]=nowTs();else delete x.done[u]}save();const y=scrollY;render();scrollTo(0,y);if(CH.mini.open&&!CH.mini.k)chMiniRefresh();if(v)toast("Task done.")};
P.aoPeek=()=>{AO.peek=true;render()};
P.aoDay=d=>{AO.day=+d.n?addDays(AO.day||today(),+d.n):null;render()};
P.aoTab=d=>{AO.tab=d.t;render();scrollTo(0,0)};
P.aoWho=d=>{const u=d.u,day=AO.day||today(),st=aoStaff(u);sheet(`<h3 style="font-size:22px;margin:0">${esc(tcName(u))}</h3><p class="mut" style="margin:2px 0 12px">${esc(st.pos)}${st.lv?" "+esc(st.lv):""} · ${fmtD(day,{weekday:"long",month:"short",day:"numeric"})}</p>
  <div class="aowl">${aoList(u,"daily",day,true)}${aoCovCards(u,day,true)}${["weekly","monthly","quarterly"].map(f=>aoList(u,f,day,true)).join("")}${aoTaskCard(u,day,true)}</div><button class="btn" style="width:100%;margin-top:10px" data-a="closeSheet">Close</button>`)};
P.closeSheet=()=>closeSheet();
P.aoTask=d=>{if(!canP("assign"))return toast("You don’t have permission to assign tasks.");const ids=aoStaffIds();sheet(`<h3 style="font-size:22px">Assign a task</h3><form class="form" data-form="aoTaskGo"><label>Task<input name="t" placeholder="e.g. Call the Lee family about testing" required></label><label>To<select name="to">${toOpts(d.u||"all",ids)}</select></label><label>Due<input name="d" type="date" value="${today()}"></label><label class="tkpv"><input type="checkbox" name="pv" ${(d.u||"")===tcMe()?"checked":""}> 🔒 Only me <small>— for tasks you give yourself</small></label><label>Details (optional)<textarea name="n" rows="4" placeholder="Steps, links, who to call, what done looks like…"></textarea></label><button class="btn pri" style="width:100%">Assign</button></form>`)};
P.aoTaskGo=f=>{const t=f.t.value.trim();if(!t)return;STK().push({id:uid("tk"),t,to:f.to.value,due:f.d.value,note:f.n.value.trim(),by:who(),at:nowTs(),done:{},priv:!!(f.pv&&f.pv.checked&&f.to.value===tcMe())});save();closeSheet();render();if(CH.mini.open&&!CH.mini.k)chMiniRefresh();if(f.to.value!==tcMe())staffMail(f.to.value==="all"?aoStaffIds().map(staffMailOf):staffMailOf(f.to.value),`New task · ${t}`,`<p>${esc(who())} assigned you a task:</p><p><b>${esc(t)}</b>${f.d.value?"<br>Due "+esc(fmtD(f.d.value,{weekday:"short",month:"short",day:"numeric"})):""}${f.n.value.trim()?"<br>"+esc(f.n.value.trim()):""}</p><p>It shows on your ${esc(SCHL().hub)} checklist when you clock in.</p>`,"#aone");toast(`Task assigned to ${f.to.value==="all"?"everyone":tcName(f.to.value)}.`)};
/* edit a task: tap its text (assignee can fix wording/date/note; people who can assign can also reassign or delete) */
const tkSeeAll=()=>{if(!CLOUD)return true;const m=me();return !!m&&!accOf(m).jr};
const tkShort=n=>{const l=String(n||"").split("\n").find(x=>x.trim())||"";return l.length>60?l.slice(0,58)+"…":l};
/* translate tasks the team can see into English (Kickly AI) */
const KO=/[\u3131-\uD79D]/;
/* after a translation, the words as first written show under the item */
const tkOrig=x=>x&&x.o?`<small class="tkor">🌐 ${esc(x.o)}${x.on?" · "+esc(tkShort(x.on)):""}</small>`:"";
const tkOrigSet=(x,t,n)=>{if(!x.o){x.o=t;x.on=n&&n!=="From Team Chat"?n:""}};
const tkOrigBox=x=>x&&x.o?`<p class="tkorb"><small>🌐 Original</small>${esc(x.o)}${x.on?`<br><span>${esc(x.on)}</span>`:""}</p>`:"";
const tkKo=()=>STK().filter(t=>!t.priv&&(t.to===tcMe()||t.by===who())&&!(t.to!=="all"&&t.done?.[t.to])&&(KO.test(t.t)||KO.test(t.note||"")));
async function tkTranslate(L){const msgs=[{role:"user",content:"Translate these martial-arts school staff to-do items into short, natural English for American staff. Keep names, numbers, and terms like H.T, Kibon, Poomsae, Beast as they are. Reply with ONLY a JSON array of objects {\"t\":title,\"n\":details} in the same order.\n\n"+JSON.stringify(L.map(x=>({t:x.t,n:x.note&&x.note!=="From Team Chat"?x.note:""})))}];
  const r=await aiCall(msgs);const txt=(r.content||[]).filter(c=>c.type==="text").map(c=>c.text).join("");const m=txt.match(/\[[\s\S]*\]/);if(!m)throw new Error("No translation came back.");const out=JSON.parse(m[0]);if(!Array.isArray(out)||out.length!==L.length)throw new Error("The translation didn’t match.");return out}
P.tkEnAll=async(d,el)=>{const L=tkKo();if(!L.length)return;if(el){el.disabled=true;el.textContent="Translating…"}
  try{const out=await tkTranslate(L);const undo=L.map(t=>({t,o:t.t,n:t.note,oo:t.o,on:t.on}));L.forEach((t,i)=>{tkOrigSet(t,t.t,t.note);if(out[i].t)t.t=String(out[i].t).slice(0,200);if(out[i].n)t.note=String(out[i].n).slice(0,2000)});save();if(CH.mini.open&&!CH.mini.k)chMiniRefresh();render();
    toast(`🌐 ${L.length} task${L.length>1?"s":""} now in English.`,()=>{undo.forEach(u=>{u.t.t=u.o;u.t.note=u.n;u.t.o=u.oo;u.t.on=u.on;if(!u.oo){delete u.t.o;delete u.t.on}});save();if(CH.mini.open&&!CH.mini.k)chMiniRefresh();render()})}
  catch(e){console.warn(e);if(el){el.disabled=false;el.textContent="Translate to English"}toast(e.message||"Couldn’t translate right now.")}};
P.tkEn1=async(d,el)=>{const f=el.closest("form");if(!f)return;el.disabled=true;el.textContent="Translating…";if(!f.dataset.ot){f.dataset.ot=f.t.value.trim();f.dataset.on=f.n.value.trim()}try{const [o]=await tkTranslate([{t:f.t.value,note:f.n.value}]);if(o.t)f.t.value=o.t;if(o.n)f.n.value=o.n}catch(e){toast(e.message||"Couldn’t translate right now.")}el.disabled=false;el.textContent="🌐 English"};
P.tkPrivAll=()=>{let n=0;STK().forEach(t=>{if(t.to===tcMe()&&t.by===who()&&!t.priv){t.priv=true;n++}});save();if(CH.mini.open&&!CH.mini.k)chMiniRefresh();render();toast(`🔒 ${n} task${n>1?"s are":" is"} now only visible to you.`)};
P.tkEdit=d=>{const x=STK().find(y=>y.id===d.id);if(!x)return;const boss=canP("assign")||x.by===who(),ids=aoStaffIds();if(!boss&&x.to!==tcMe()&&x.to!=="all")return toast(`Assigned to ${tcName(x.to)} — only they or whoever assigned it can change it.`);
  sheet(`<h3 style="font-size:22px">Edit task</h3><form class="form" data-form="tkEditGo" data-id="${x.id}"><label>Task<input name="t" value="${esc(x.t)}" required></label>${boss?`<label>To<select name="to">${toOpts(x.to,ids)}</select></label>`:""}<label>Due<input name="d" type="date" value="${esc(x.due||"")}"></label>${tkOrigBox(x)}${aiOk()?`<button type="button" class="btn sm" style="justify-self:start" data-a="tkEn1">🌐 English</button>`:""}<label class="tkpv"><input type="checkbox" name="pv" ${x.priv?"checked":""}> 🔒 Only me <small>— keep it off the team’s lists (works when it’s for you)</small></label><label>Details (optional)<textarea name="n" rows="5" placeholder="Steps, links, who to call, what done looks like…">${esc(x.note&&x.note!=="From Team Chat"?x.note:"")}</textarea></label><button class="btn pri" style="width:100%">Save</button></form>${boss?`<button class="btn ghost" style="width:100%;margin-top:8px;color:var(--red)" data-a="tkDel" data-id="${x.id}">Delete task</button>`:""}`)};
P.tkEditGo=f=>{const x=STK().find(y=>y.id===f.dataset.id);if(!x)return;const t=f.t.value.trim();if(!t)return;if(f.dataset.ot&&t!==f.dataset.ot)tkOrigSet(x,f.dataset.ot,f.dataset.on);x.t=t;x.due=f.d.value;x.note=f.n.value.trim()||(x.src?"From Team Chat":"");x.priv=!!(f.pv&&f.pv.checked);if(f.to)x.to=f.to.value;x.ed=nowTs();save();closeSheet();render();if(CH.mini.open&&!CH.mini.k)chMiniRefresh();toast("Task updated.")};
/* finished tasks you may remove: one-person tasks that are done, that you made, are yours, or you manage (tasks for everyone stay) */
const tkDoneClr=()=>{const me=tcMe(),boss=tkSeeAll();return STK().filter(t=>t.to!=="all"&&t.done&&t.done[t.to]&&tkVis(t)&&(t.to===me||t.by===who()||(boss&&isBoss())))};
P.tkClr=()=>{const L=tkDoneClr();if(!L.length)return;const ids=new Set(L.map(t=>t.id)),keep=STK().filter(t=>!ids.has(t.id));D.stk=keep;save();render();if(CH.mini.open&&!CH.mini.k)chMiniRefresh();
  toast(`🧹 ${L.length} finished task${L.length>1?"s":""} cleared.`,()=>{D.stk=[...STK(),...L];save();render();if(CH.mini.open&&!CH.mini.k)chMiniRefresh()})};
P.tkDel=d=>{closeSheet();P.aoTRm(d);if(CH.mini.open&&!CH.mini.k)chMiniRefresh()};
P.aoTRm=d=>{const i=STK().findIndex(x=>x.id===d.id);if(i<0)return;const [x]=STK().splice(i,1);save();render();toast("Task deleted.",()=>{STK().push(x);save();render()})};
/* ===== Meeting agenda: jot items any time → they land in the next Weekly Report (5. New Business) or Today’s Round (Pending / New Issues).
   🔒 "Only me" items live in each person’s own folder (myag/{uid}/items) that only they can read. ===== */
const MAGD=()=>D.agd||(D.agd=[]);
const MAGS={p:new Map()};
const MAGP=()=>CLOUD?[...MAGS.p.values()]:(D.agdp||(D.agdp=[]));
const MAGF={workbook:"Weekly Report",round:"Today’s Round"};
const magMine=a=>a.bu===tcMe()||a.by===who();
function magWatch(uid){return FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"myag/"+uid+"/items"),s=>{s.docChanges().forEach(x=>{if(x.type==="removed")MAGS.p.delete(x.doc.id);else try{MAGS.p.set(x.doc.id,JSON.parse(x.doc.data().j))}catch(e){}});magRefresh()},()=>{})}
function magRefresh(){if(CH.mini.open&&!CH.mini.k)chMiniRefresh();if(view==="chat"&&CH.sec==="tasks")render()}
async function magPPut(x){if(!CLOUD){const L=MAGP(),i=L.findIndex(y=>y.id===x.id);if(i>=0)L[i]=x;else L.push(x);save();return true}
  MAGS.p.set(x.id,x);try{await FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"myag/"+tcMe()+"/items",x.id),{j:JSON.stringify(x),by:tcMe(),at:Date.now()});return true}catch(e){console.warn(e);MAGS.p.delete(x.id);toast("Couldn’t save it. Check the internet and try again.");return false}}
async function magPDel(id){if(!CLOUD){D.agdp=MAGP().filter(y=>y.id!==id);save();return}MAGS.p.delete(id);try{await FB.fs.deleteDoc(FB.fs.doc(FB.db,TEN+"myag/"+tcMe()+"/items",id))}catch(e){console.warn(e)}}
const magFind=id=>{const s=MAGD().find(a=>a.id===id);if(s)return {a:s,p:false};const p=MAGP().find(a=>a.id===id);return p?{a:p,p:true}:null};
async function magAdd(t,n,mf,priv,ot){const a=Object.assign({id:uid("ag"),t:t.slice(0,200),n:(n||"").slice(0,3000),mf:mf==="round"?"round":"workbook",by:who(),bu:tcMe(),at:nowTs(),mid:"",md:""},ot||{});
  if(priv){if(!await magPPut(a))return false}else{MAGD().push(a);save()}magRefresh();render();return a}
function magRow(a,p){const sent=!!a.mid;return `<div class="chtkr agr${sent?" agsent":""}"><span class="chtks${sent?" ok":""}" aria-hidden="true">${p?"🔒":sent?"✓":"•"}</span><span class="chtkt" data-a="magEdit" data-id="${a.id}" role="button" tabindex="0" title="Edit agenda item"><b>${esc(a.t)}</b><small>${sent?`<b style="display:inline;color:var(--ok);font-weight:600;font-size:inherit">✓ Added</b> · ${esc(MAGF[a.mf]||"meeting")} ${esc(fmtD(a.md,{month:"short",day:"numeric"}))}`:p?"Only you · not on a meeting yet":"Next "+esc(MAGF[a.mf]||"Weekly Report")}${magMine(a)?"":" · from "+esc(a.by||"")}${a.n?" · 📝 "+esc(tkShort(a.n)):""}</small>${tkOrig(a)}</span></div>`}
function magListHTML(){const old=addDays(today(),-14),seeAll=mtgOk();
  const P=MAGP().slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  const W=MAGD().filter(a=>!a.mid&&(magMine(a)||seeAll)).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
  const S=MAGD().filter(a=>a.mid&&magMine(a)&&String(a.md)>=old).sort((a,b)=>String(b.md).localeCompare(String(a.md)));
  const grp=f=>{const L=W.filter(a=>(a.mf||"workbook")===f);return L.length?`<div class="chtkh">Next ${MAGF[f]} · ${L.length}</div>${L.map(a=>magRow(a,false)).join("")}`:""};
  const ko=magKo().length;
  return `<button class="btn sm blu" style="margin:10px 12px 4px" data-a="magNew">+ Add agenda item</button>${ko&&aiOk()?`<div class="tkold tken">🌐 ${ko} agenda item${ko>1?"s are":" is"} in Korean. <button class="btn sm" data-a="magEnAll">Translate to English</button></div>`:""}${grp("workbook")}${grp("round")}${P.length?`<div class="chtkh">🔒 Only me · ${P.length}</div>${P.map(a=>magRow(a,true)).join("")}`:""}${S.length?`<div class="chtkh">Added to meetings</div>${S.map(a=>magRow(a,false)).join("")}`:""}${!W.length&&!P.length&&!S.length?'<p class="mut sm" style="padding:12px 16px">Nothing on the agenda yet. Add an item here, or type <b>/안건</b> in any chat. It shows up in the next Weekly Report under “5. New Business”.</p>':""}`}
const magSeg=()=>{const t=CH.tkTab==="a"?"a":"t",n=MAGD().filter(a=>!a.mid&&magMine(a)).length+MAGP().length;return `<div class="agseg" role="tablist"><button role="tab" aria-selected="${t==="t"}" class="${t==="t"?"on":""}" data-a="magTab" data-t="t">Tasks</button><button role="tab" aria-selected="${t==="a"}" class="${t==="a"?"on":""}" data-a="magTab" data-t="a">Agenda${n?` <b>${n}</b>`:""}</button></div>`};
/* translate shared agenda items still waiting for a meeting (only-me items stay as they are) */
const magKo=()=>MAGD().filter(a=>!a.mid&&magMine(a)&&(KO.test(a.t)||KO.test(a.n||"")));
P.magEnAll=async(d,el)=>{const L=magKo();if(!L.length)return;if(el){el.disabled=true;el.textContent="Translating…"}
  try{const out=await tkTranslate(L.map(a=>({t:a.t,note:a.n||""})));const undo=L.map(a=>({a,t:a.t,n:a.n,oo:a.o,on:a.on}));L.forEach((a,i)=>{if(!a.o){a.o=a.t;a.on=a.n||""}if(out[i].t)a.t=String(out[i].t).slice(0,200);if(out[i].n)a.n=String(out[i].n).slice(0,3000)});save();magRefresh();render();
    toast(`🌐 ${L.length} agenda item${L.length>1?"s":""} now in English.`,()=>{undo.forEach(u=>{u.a.t=u.t;u.a.n=u.n;u.a.o=u.oo;u.a.on=u.on;if(!u.oo){delete u.a.o;delete u.a.on}});save();magRefresh();render()})}
  catch(e){console.warn(e);if(el){el.disabled=false;el.textContent="Translate to English"}toast(e.message||"Couldn’t translate right now.")}};
P.magTab=d=>{CH.tkTab=d.t;if(CH.mini.open&&!CH.mini.k)chMiniRefresh();render()};
const magForm=(a,p,pre)=>`<form class="form" data-form="magGo" data-id="${a?a.id:""}"><label>Agenda item<input name="t" maxlength="200" required value="${esc(a?a.t:pre?pre.t:"")}" placeholder="e.g. January Bring a Friend Day promo"></label><label>Details (optional)<textarea name="n" rows="5" placeholder="Background, numbers, what you want decided…">${esc(a?a.n||"":pre?pre.n:"")}</textarea></label>${aiOk()?`<button type="button" class="btn sm" style="justify-self:start" data-a="tkEn1">🌐 English</button>`:""}${a&&a.mid?"":`<label>Meeting<select name="mf"><option value="workbook" ${!a||a.mf!=="round"?"selected":""}>📊 Next Weekly Report · 5. New Business</option><option value="round" ${a&&a.mf==="round"?"selected":""}>☀️ Next Today’s Round · Pending / New Issues</option></select></label><label class="tkpv"><input type="checkbox" name="pv" ${p?"checked":""}> 🔒 Only me <small>— not on the meeting until you turn this off</small></label>`}<button class="btn pri" style="width:100%">${a?"Save":"Add to agenda"}</button></form>`;
P.magNew=()=>sheet(`<h3 style="font-size:22px">Add agenda item</h3>${magForm(null,false)}`);
P.magEdit=d=>{const r=magFind(d.id);if(!r)return;const {a,p}=r,mine=p||magMine(a)||isBoss();if(!mine)return toast("Only whoever added it (or a manager) can change it.");
  sheet(`<h3 style="font-size:22px">${p?"🔒 ":""}Agenda item</h3>${a.mid?`<p class="mut sm" style="margin:2px 0 8px">Already in ${esc(MAGF[a.mf]||"the meeting")} · ${esc(fmtD(a.md,{weekday:"short",month:"short",day:"numeric"}))}. Changes here don’t change the meeting.</p>`:""}${tkOrigBox(a)}${magForm(a,p)}<button class="btn ghost" style="width:100%;margin-top:8px;color:var(--red)" data-a="magDel" data-id="${a.id}">Delete</button>`)};
P.magGo=async f=>{const t=f.t.value.trim();if(!t)return;const n=f.n.value.trim(),mf=f.mf?f.mf.value:"workbook",pv=!!(f.pv&&f.pv.checked),id=f.dataset.id;
  const ot=f.dataset.ot&&t!==f.dataset.ot?{o:f.dataset.ot,on:f.dataset.on||""}:null;
  if(!id){const a=await magAdd(t,n,mf,pv,ot);if(!a)return;closeSheet();return toast(pv?"🔒 Saved — only you can see it.":`📋 On the next ${MAGF[a.mf]} agenda.`)}
  const r=magFind(id);if(!r)return closeSheet();const a=Object.assign({},r.a,{t,n,mf:r.a.mid?r.a.mf:mf});if(ot&&!a.o)Object.assign(a,ot);
  if(r.p&&!pv){await magPDel(id);MAGD().push(a);save()}else if(!r.p&&pv&&!a.mid){const i=MAGD().findIndex(y=>y.id===id);if(i>=0)MAGD().splice(i,1);save();if(!await magPPut(a))return}
  else if(r.p){if(!await magPPut(a))return}else{Object.assign(r.a,a);save()}closeSheet();magRefresh();render();toast(!r.p&&pv?"🔒 Now only you can see it.":r.p&&!pv?`📋 On the next ${MAGF[a.mf]} agenda.`:"Saved.")};
P.magDel=async d=>{const r=magFind(d.id);if(!r)return closeSheet();closeSheet();if(r.p){await magPDel(d.id)}else{const i=MAGD().findIndex(y=>y.id===d.id);if(i>=0){const [x]=MAGD().splice(i,1);save();magRefresh();render();return toast("Deleted.",()=>{MAGD().push(x);save();magRefresh();render()})}}magRefresh();render();toast("Deleted.")};
/* opening a Weekly Report / Today’s Round (today or later) pulls in the waiting shared items */
function mtPullAg(m){if(!m||!m.data||!(m.form==="workbook"||m.form==="round")||m.date<today())return;
  const L=MAGD().filter(a=>!a.mid&&(a.mf||"workbook")===m.form&&String(a.at).slice(0,10)<=m.date);if(!L.length)return;
  L.forEach(a=>{const og=a.o?"(🌐 "+a.o+(a.on?" — "+a.on:"")+")":"";if(m.form==="workbook"){(m.data.newb||(m.data.newb=[])).push({rid:mtRid(),topic:a.t,steps:[a.n||"",og].filter(Boolean).join("\n"),who:"",due:""})}else{const ls=m.data.lists||(m.data.lists={});(ls.pending||(ls.pending=[])).push({rid:mtRid(),t:a.t+(a.n?" — "+a.n:"")+(og?" "+og:""),done:false,since:m.date})}a.mid=m.id;a.md=m.date});
  mtSave(m);save();toast(`📋 ${L.length} agenda item${L.length>1?"s":""} added to ${m.form==="workbook"?"5. New Business":"Pending / New Issues"}.`)}
/* chat: /안건 title (next lines = details) · add #나만 to keep it only you · #오늘 for Today’s Round */
const CHA_RE=/^\/(a|agenda|안건)(\s+|$)/i;
async function chAgenda(k,x){let b=x.replace(CHA_RE,"");const pv=/(^|\s)#(나만|me|only)(?=\s|$)/i.test(b),rd=/(^|\s)#(오늘|round|라운드)(?=\s|$)/i.test(b);b=b.replace(/(^|\s)#(나만|me|only|오늘|round|라운드)(?=\s|$)/ig," ");
  const ls=b.split("\n"),t=ls.shift().replace(/\s+/g," ").trim(),n=ls.join("\n").trim();if(!t){chClearComp(k);return P.magNew()}
  const a=await magAdd(t,n,rd?"round":"workbook",pv);if(!a)return;chClearComp(k);toast(pv?"🔒 Agenda saved — only you can see it.":`📋 On the next ${MAGF[a.mf]} agenda.`)}
/* setup */
/* Meetings tab: owner/managers always; staff only if their position is checked (default: Head Instructor and above, and the top position of each other team) */
function mtgPosDef(){const P=aoPosL(),out=[];[...new Set(P.map(p=>p.team||""))].forEach(t=>{const L=P.filter(p=>(p.team||"")===t);if(!L.length)return;const hi=L.find(p=>/head\s*instructor/i.test(p.name)),thr=hi?+hi.rank||0:Math.max(...L.map(p=>+p.rank||0));L.filter(p=>(+p.rank||0)>=thr).forEach(p=>out.push(p.name))});return out}
const mtgPos=()=>D.cfg.mtgPos||mtgPosDef();
const mtgOk=()=>{if(!CLOUD||isBoss())return true;const st=aoStaff(tcMe());return !!st&&mtgPos().includes(st.pos)};
IN.mtgPos=t=>{const L=new Set(mtgPos());if(t.checked)L.add(t.value);else L.delete(t.value);D.cfg.mtgPos=[...L];save();toast("Saved.")};
/* ---- per-dojang staff permissions (config/perm — the database checks these too) ---- */
let PERM={};const PERM_DEL=new Set(["students","leads","events","promotions","mail","media","appointments","shifts","aone","autos","mtemplates"]);
function permCard(){if(!CLOUD||!isBoss())return "";const tg=(k,t,sub)=>`<label class="mtgck" style="align-items:flex-start"><input type="checkbox" data-ch="permSet" data-k="${k}" ${PERM[k]?"checked":""}> <span><b>${t}</b><small class="mut" style="display:block">${sub}</small></span></label>`;
  return `<div class="card"><div class="ch"><h2>🔐 Staff permissions</h2></div><p class="mut sm" style="margin:-4px 0 8px">Owner and managers can always do these. Check a box to limit it to owner &amp; managers.</p>
  ${tg("delBoss","Only owner & managers can delete records","Students, leads, events, belt promotions, time clock, email history, media, schedules, automations. Staff can still add and edit. (Undoing a check-in still works.)")}
  ${tg("outboxBoss","Only owner & managers can see outgoing email","Sent emails, including staff invite links.")}</div>`}
IN.permSet=async t=>{const v=Object.assign({delBoss:false,outboxBoss:false},PERM,{[t.dataset.k]:t.checked});try{await FB.fs.setDoc(fdoc("config","perm"),{delBoss:!!v.delBoss,outboxBoss:!!v.outboxBoss,by:CS.user.uid,at:Date.now()});PERM=v;toast("Saved.")}catch(e){t.checked=!t.checked;toast("Couldn’t save. Publish the latest Firestore rules first.")}};
/* ---- School profile (Setup) ---- */
/* public copy of the school profile (name, contact, logo) so booking pages, sign forms and the family portal can show it */
const PUBK=["name","short","phone","email","street","city","state","zip","web","tag","logo"];
function pubSchSync(ok){if(!CLOUD||!FB||!isBossRole())return;const s=SCHL(),o={at:Date.now()};PUBK.forEach(k=>o[k]=s[k]||"");if(D.cfg.starter){o.cls=(D.cfg.classes||[]).map(c=>({d:+c.day,s:c.start,e:c.end,m:+c.mat||1,p:(c.progs&&c.progs.length?c.progs:[c.prog]).filter(Boolean),n:c.name||""}));o.lv=D.cfg.programs.filter(p=>!p.staff).map(p=>p.name)}FB.fs.setDoc(fdoc("site","school"),o).then(()=>ok&&ok()).catch(e=>console.warn("site",e))}
function logoShrink(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,512/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error("img")),"image/png")};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("img"))};im.src=u})}
IN.schLogo=async t=>{const f=t.files[0];t.value="";if(!f)return;if(!/^image\//.test(f.type))return toast("Pick an image file.");toast("Uploading logo…");try{const b=await logoShrink(f);const url=await CHB().upload(`site/logo-${Date.now()}.png`,b,"image/png");D.cfg.school=Object.assign({},SCH0B(),D.cfg.school||{},{logo:url});save();pubSchSync();logoPaint();render();toast("Logo saved.")}catch(e){console.warn(e);toast("Couldn’t upload the logo. Try a smaller image.")}};
P.schLogoDel=()=>{if(!confirm("Remove your logo?"))return;D.cfg.school=Object.assign({},SCH0B(),D.cfg.school||{},{logo:""});save();pubSchSync();logoPaint();render()};
function schSaveOnce(){if(!CLOUD||!CS.ready||!isBossRole())return;if(D.cfg.school&&!D.cfg.school.pubSet&&!window.__pubTry){window.__pubTry=1;setTimeout(()=>pubSchSync(()=>{D.cfg.school.pubSet=1;save()}),0)}if(!D.cfg.school){D.cfg.school=Object.assign({},ALPHA0,{hub:"Alpha One"});save();setTimeout(()=>{try{buildNav()}catch(e){}},0)}else if(!D.cfg.school.hubSet&&!D.cfg.starter){D.cfg.school.hubSet=1;if(!D.cfg.school.hub||D.cfg.school.hub==="Staff Hub")D.cfg.school.hub="Alpha One";save();setTimeout(()=>{try{buildNav()}catch(e){}},0)}}/* one-time: this deployment is Alpha, which keeps its "Alpha One" name */
function schCard(){if(!isBoss())return "";const s=SCHL(),f=(k,l,ph,t)=>`<label>${l}<input ${t?`type="${t}"`:""} value="${esc((D.cfg.school||{})[k]??(D.cfg.starter?"":s[k]))}" placeholder="${esc(ph||"")}" data-ch="schSet" data-k="${k}"></label>`;
  return `<div class="card"><div class="ch"><h2>🏫 School profile</h2></div><p class="mut sm" style="margin:-4px 0 8px">Used on emails, invoices, the family portal, booking pages and texts.</p>
  <div class="schlogo"><img src="${esc(LOGO())}" alt=""><div><b>Logo</b><small class="mut">Square works best (PNG with a clear background is ideal).</small><div class="row" style="gap:6px;margin-top:6px"><label class="btn sm">Upload logo<input type="file" accept="image/*" data-ch="schLogo" hidden></label>${(D.cfg.school||{}).logo&&(D.cfg.school||{}).logo!=="logo.png"?`<button class="btn sm" data-a="schLogoDel">Remove</button>`:""}</div></div></div>
  ${f("name","School name","Tiger Taekwondo Academy")}<div class="two">${f("short","Short name","Tiger TKD")}${f("hub","Staff team name","Staff Hub")}</div>
  <div class="two">${f("phone","Phone","(925) 555-0100","tel")}${f("email","Email","info@yourschool.com","email")}</div>
  ${f("street","Street address","123 Main St")}<div class="two">${f("city","City","")}${f("state","State","CA")}</div><div class="two">${f("zip","ZIP","")}${f("web","Website","https://","url")}</div>
  ${f("tag","Tagline (email signature)","")}</div>`}
IN.schSet=t=>{D.cfg.school=Object.assign({},SCH0B(),D.cfg.school||{},{[t.dataset.k]:t.value.trim()});save();pubSchSync();toast("Saved.");if(t.dataset.k==="hub"){buildNav();render()}};
function mtgSetupCard(){const P=aoPosL(),T=aoTeams(),on=new Set(mtgPos());if(!P.length)return "";
  return `<div class="card"><div class="ch"><h2>Who sees Meetings</h2></div><p class="mut sm" style="margin:-4px 0 8px">Owner and managers always see it. Check the positions that should see the Meetings tab.</p>${(T.length?T:[{id:"",name:"Positions"}]).map(t=>{const L=P.filter(p=>!T.length||p.team===t.id).sort((a,b)=>(+b.rank||0)-(+a.rank||0));return L.length?`<div style="font-weight:700;font-size:12.5px;color:var(--mut);margin:8px 0 4px;text-transform:uppercase;letter-spacing:.06em">${esc(t.name)}</div>${L.map(p=>`<label class="mtgck"><input type="checkbox" value="${esc(p.name)}" data-ch="mtgPos" ${on.has(p.name)?"checked":""}> ${esc(p.name)}</label>`).join("")}`:""}).join("")}</div>`}
function aoSetup(){const ids=TEAM().filter(m=>m.status==="active"&&m.role!=="owner").map(m=>m.id),P=aoPosL(),teams=aoTeams(),ep=AO.pos||P[0]?.name;
  const posSel=(cur,u)=>`<select data-ch="aoPos" data-u="${u}" aria-label="Position"><option value="">— No checklist —</option>${(teams.length?teams:[{id:"",name:"Positions"}]).map(T=>`<optgroup label="${esc(T.name)}">${P.filter(p=>!teams.length||p.team===T.id).map(p=>`<option ${p.name===cur?"selected":""}>${esc(p.name)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  const hintTag=u=>{const r=AOD().find(x=>x.k==="staff"&&x.uid===u),h=!r&&aoStaff(u);return h?`<span class="tag b" title="Matched by name from Alpha One Hub">auto</span>`:""};
  return `<div class="grid2"><div class="col">${aoPosCard()}${HOMEL()?`<div class="card"><div class="ch"><h2>Meeting notes</h2></div><p class="mut sm" style="margin:0 0 10px">Bring in Today’s Rounds and Weekly Staff Meetings from the old Staff Notes page. Running it again updates them.</p><button class="btn" data-a="mtImp">Choose meeting notes file…</button></div>`:""}
  <div class="card"><div class="ch"><h2>Staff positions</h2></div><p class="mut sm" style="margin:-4px 0 8px">The time box is when they usually finish. If they have open checklist items, ${esc(SCHL().hub)} sends them a friendly Team Chat reminder 30 minutes before (or before their scheduled shift ends).</p>${ids.length?`<div class="list aostf">${ids.map(u=>{const st=aoStaff(u);return `<div class="li"><div class="t"><b>${esc(tcName(u))} ${hintTag(u)}</b></div>${posSel(st?.pos||"",u)}<input class="inp" style="width:74px" placeholder="Lv." value="${esc(st?.lv||"")}" data-ch="aoLv" data-u="${u}" aria-label="Level"><input class="inp" type="time" style="width:116px" value="${esc(st?.end||"")}" data-ch="aoEnd" data-u="${u}" title="Usually finishes at — used for the checklist reminder on days without a scheduled shift" aria-label="Usually finishes at"></div>`}).join("")}</div>`:'<p class="mut sm" style="margin:0">No staff accounts yet. Invite staff in <b>Admin → Team</b>; they show up here after they accept.</p>'}
  ${tcMe()==="local"||!me()?"":""}</div>${schCard()}${mtgSetupCard()}${permCard()}</div>
  <div class="col"><div class="card"><div class="ch"><h2>Checklists</h2></div>${P.length?`<select data-ch="aoEP" aria-label="Position to edit" style="margin-bottom:10px">${P.map(p=>`<option ${p.name===ep?"selected":""}>${esc(p.name)}</option>`).join("")}</select>
   ${AOF.map(([f,l,c])=>{const L=aoItems(ep,f);return `<h3 class="pmon aosec"><i style="background:${c}"></i>${l}</h3>${L.map(it=>`<div class="aoedr"><input class="inp" value="${esc(it.t)}" data-ch="aoIt" data-id="${it.id}" aria-label="Item"><select data-ch="aoItF" data-id="${it.id}" aria-label="How often">${AOF.map(([k,l2])=>`<option value="${k}" ${k===it.f?"selected":""}>${l2}</option>`).join("")}</select><button class="btn sm ghost" data-a="aoItRm" data-id="${it.id}" aria-label="Delete">✕</button></div>`).join("")}<button class="btn sm ghost" data-a="aoItAdd" data-f="${f}">+ Add ${l.toLowerCase()} item</button>`}).join("")}`:'<p class="mut sm" style="margin:0">Import first, or the list will be empty.</p>'}</div></div></div>`}
IN.aoEP=t=>{AO.pos=t.value;render()};
function aoSetSt(u,k,v){let r=AOD().find(x=>x.k==="staff"&&x.uid===u);if(!r){const h=aoStaff(u);r={id:"st-"+u,k:"staff",uid:u,pos:h?.pos||"",lv:h?.lv||""};AOD().push(r)}r[k]=v;save();render()}
IN.aoEnd=t=>{aoSetSt(t.dataset.u,"end",t.value);toast(t.value?"Finish time saved.":"Finish time cleared.")};
IN.aoPos=t=>{aoSetSt(t.dataset.u,"pos",t.value);toast("Position saved.")};
/* ---- Positions & teams: make them by hand, or start from a simple template ---- */
function aoPosCard(){if(!isBoss())return "";const P=aoPosL(),T=aoTeams();
  const teamSel=p=>`<select data-ch="aoPT" data-id="${p.id}" aria-label="Team" style="width:130px"><option value="">No team</option>${T.map(t=>`<option value="${esc(t.id)}" ${p.team===t.id?"selected":""}>${esc(t.name)}</option>`).join("")}</select>`;
  const row=(p,i)=>`<div class="aoedr"><input class="inp" value="${esc(p.name)}" data-ch="aoPN" data-id="${p.id}" aria-label="Position name">${T.length?teamSel(p):""}<button class="btn sm ghost" data-a="aoPMv" data-id="${p.id}" data-d="-1" aria-label="Move up" ${i?"":"disabled"}>↑</button><button class="btn sm ghost" data-a="aoPMv" data-id="${p.id}" data-d="1" aria-label="Move down" ${i<P.length-1?"":"disabled"}>↓</button><button class="btn sm ghost" data-a="aoPRm" data-id="${p.id}" aria-label="Delete position">✕</button></div>`;
  return `<div class="card"><div class="ch"><h2>${T.length?"Positions & teams":"Positions"}</h2><button class="btn sm" data-a="aoPAdd">+ Position</button></div>
  ${P.length?`<p class="mut sm" style="margin:-4px 0 8px">Top of the list = most senior. Each position has its own checklist (right).</p>${P.map(row).join("")}`:`<p class="mut sm" style="margin:-4px 0 10px">No positions yet. Start with a simple template and change it to fit your school, or add your own.</p><button class="btn blu" data-a="aoTpl">✨ Start with a template</button>`}
  ${T.length?`<h3 class="pmon" style="margin-top:14px">Teams</h3>${T.map(t=>`<div class="aoedr"><input class="inp" value="${esc(t.name)}" data-ch="aoTN" data-id="${esc(t.id)}" aria-label="Team name"><button class="btn sm ghost" data-a="aoTmRm" data-id="${esc(t.id)}" aria-label="Delete team">✕</button></div>`).join("")}<button class="btn sm ghost" data-a="aoTAdd">+ Team</button>`:`<button class="btn sm ghost" style="margin-top:8px" data-a="aoTAdd" title="Optional: group positions, for example Teaching and Front Desk">+ Group positions into teams (optional)</button>`}</div>`}
const aoRank=()=>{const P=aoPosL();P.forEach((p,i)=>{p.ord=i+1;p.rank=P.length-i})};
const aoTeamRec=()=>{let r=AOD().find(x=>x.k==="teams");if(!r){r={id:"teams",k:"teams",list:[]};AOD().push(r)}return r};
P.aoPAdd=()=>{const n=aoPosL().length+1;let nm="New position";for(let i=2;aoPosL().some(p=>p.name===nm);i++)nm="New position "+i;AOD().push({id:uid("pos"),k:"pos",name:nm,team:"",ord:n,rank:0});aoRank();save();render();const L=[...document.querySelectorAll("[data-ch=aoPN]")];const el=L[L.length-1];if(el){el.focus();el.select()}};
IN.aoPN=t=>{const p=AOD().find(x=>x.id===t.dataset.id);if(!p)return;const nm=t.value.trim();if(!nm){t.value=p.name;return}if(nm===p.name)return;if(aoPosL().some(x=>x.id!==p.id&&x.name===nm)){t.value=p.name;return toast("Another position already has that name.")}
  const old=p.name;p.name=nm;AOD().forEach(x=>{if((x.k==="item"||x.k==="staff"||x.k==="doc")&&x.pos===old)x.pos=nm});if(D.cfg.mtgPos)D.cfg.mtgPos=D.cfg.mtgPos.map(x=>x===old?nm:x);if(AO.pos===old)AO.pos=nm;save();render();toast("Renamed.")};
IN.aoPT=t=>{const p=AOD().find(x=>x.id===t.dataset.id);if(!p)return;p.team=t.value;save();render()};
P.aoPMv=d=>{const P=aoPosL(),i=P.findIndex(p=>p.id===d.id),j=i+(+d.d);if(i<0||j<0||j>=P.length)return;[P[i],P[j]]=[P[j],P[i]];P.forEach((p,k)=>p.ord=k+1);aoRank();save();render()};
P.aoPRm=d=>{const p=AOD().find(x=>x.id===d.id);if(!p)return;const n=AOD().filter(x=>x.k==="item"&&x.pos===p.name).length,who=AOD().filter(x=>x.k==="staff"&&x.pos===p.name).length;
  if(!confirm(`Delete “${p.name}”?${n?` Its ${n} checklist item${n>1?"s":""} go too.`:""}${who?` ${who} staff will have no position.`:""}`))return;
  const before=D.ao.slice();D.ao=AOD().filter(x=>!(x.id===p.id||(x.k==="item"&&x.pos===p.name)));D.ao.forEach(x=>{if(x.k==="staff"&&x.pos===p.name)x.pos=""});if(AO.pos===p.name)AO.pos=null;aoRank();save();render();toast("Position deleted.",()=>{D.ao=before;save();render()})};
P.aoTAdd=()=>{const r=aoTeamRec();r.list.push({id:uid("tm"),name:"New team"});save();render();const L=[...document.querySelectorAll("[data-ch=aoTN]")];const el=L[L.length-1];if(el){el.focus();el.select()}};
IN.aoTN=t=>{const r=aoTeamRec(),x=r.list.find(y=>y.id===t.dataset.id);if(!x)return;const nm=t.value.trim();if(!nm){t.value=x.name;return}x.name=nm;save();render()};
P.aoTmRm=d=>{const r=aoTeamRec(),i=r.list.findIndex(y=>y.id===d.id);if(i<0||!confirm("Delete this team? Its positions stay, with no team."))return;const [x]=r.list.splice(i,1);aoPosL().forEach(p=>{if(p.team===x.id)p.team=""});save();render();toast("Team deleted.")};
/* a plain starting point any dojang can edit */
const AOTPL={pos:[
  ["Instructor",{daily:["Arrive 15 minutes early and set up the mat","Greet every student by name","Teach each class from the lesson plan","Clean the mat and put equipment away"],weekly:["Review next week’s lesson plan","Note students who need extra help"],monthly:["Check who is ready for belt testing"]}],
  ["Front Desk",{daily:["Open the desk and turn on the check-in tablet","Answer calls, messages and email","Welcome trial students and their families","Follow up with new leads","Tidy the lobby before closing"],weekly:["Check overdue payments and declined cards","Call students absent for 2 weeks"],monthly:["Check memberships ending soon"]}]]};
P.aoTpl=()=>{if(aoPosL().length&&!confirm("Add the template positions too?"))return;
  let k=0;AOTPL.pos.forEach(([n,F])=>{if(aoPosL().some(p=>p.name===n))return;AOD().push({id:uid("pos"),k:"pos",name:n,team:"",ord:999+k++,rank:0});let o=1;Object.entries(F).forEach(([f,L])=>L.forEach(t=>AOD().push({id:uid("it"),k:"item",pos:n,f,t,ref:"",ord:o++})))});
  aoRank();save();render();toast("Template added. Rename or change anything to fit your school.")};IN.aoLv=t=>{aoSetSt(t.dataset.u,"lv",t.value.trim());toast("Level saved.")};
IN.aoIt=t=>{const x=AOD().find(y=>y.id===t.dataset.id);if(!x)return;if(!t.value.trim())return P.aoItRm({id:x.id});x.t=t.value.trim();save();toast("Saved.")};
IN.aoItF=t=>{const x=AOD().find(y=>y.id===t.dataset.id);if(!x)return;x.f=t.value;save();render()};
P.aoItAdd=d=>{const ep=AO.pos||aoPosL()[0]?.name;AOD().push({id:uid("it"),k:"item",pos:ep,f:d.f,t:"New item",ref:"",ord:aoItems(ep).length+200});save();render();const L=[...document.querySelectorAll("[data-ch=aoIt]")];const i=L.find(x=>x.value==="New item");if(i){i.focus();i.select()}};
P.aoItRm=d=>{const i=AOD().findIndex(y=>y.id===d.id);if(i<0)return;const [x]=AOD().splice(i,1);save();render();toast("Item removed.",()=>{AOD().push(x);save();render()})};
P.aoImp=()=>{const f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.onchange=()=>{const x=f.files[0];if(!x)return;const r=new FileReader();r.onload=()=>{let j;try{j=JSON.parse(r.result)}catch(e){return toast("That file couldn’t be read.")}if(j.kind!=="ama-alpha-one")return toast("That isn’t an Alpha One import file.");
  const keep=AOD().filter(y=>y.k==="staff"||(y.k==="doc"&&String(y.id).startsWith("doc")&&!String(y.id).startsWith("doc-"))),add=[{id:"teams",k:"teams",list:j.teams},{id:"training",k:"training",...j.training},...(j.src?[{id:"src",k:"src",...j.src}]:[]),...j.positions,...j.items,...j.docs,...j.staff.map(s=>({id:"hint-"+aoNorm(s.name),k:"hint",...s}))];
  D.ao=[...keep,...add];save();render();toast(`Imported ${j.positions.length} positions, ${j.items.length} checklist items and ${j.docs.length} manual pages.`)};r.readAsText(x)};f.click()};
V.manual=()=>["Manual & Kits",aoManual(),""];
V.aone=()=>{const boss=isBoss();if(window.__aoTab){AO.tab=window.__aoTab;window.__aoTab=null}if(AOD().some(x=>x.k==="staff"&&aoIsOwner(x.uid))&&tcBoss()){D.ao=AOD().filter(x=>!(x.k==="staff"&&aoIsOwner(x.uid)));save()}if(AO.tab==="schedule"||AO.tab==="manual"){const t=AO.tab;AO.tab=null;setTimeout(()=>location.hash="#"+t,0)}if(AO.tab==="kpi"||(AO.tab==="meet"&&!mtgOk())||(AO.tab==="growth"&&!grOk()))AO.tab=null;if(!AO.tab)AO.tab=boss&&!aoStaff(tcMe())?"team":"today";if((!boss&&(AO.tab==="team"||AO.tab==="setup"))||(AO.tab==="owner"&&!tcBoss()))AO.tab="today";
  const tabs=[["today","Today"],...(boss?[["team","Team today"]]:[]),...(mtgOk()?[["meet","Meetings"]]:[]),...(grOk()?[["growth","📈 Event Report"]]:[]),...(tcBoss()?[["owner","Owner 🔒"]]:[]),...(boss?[["setup","Setup"]]:[])];
  const body=AO.tab==="meet"?aoMeet():AO.tab==="growth"?grBody():AO.tab==="today"&&SV.open?svForm():AO.tab==="schedule"?V.schedule()[1]:AO.tab==="owner"?owOwner():AO.tab==="team"?aoTeam():AO.tab==="manual"?aoManual():AO.tab==="setup"?aoSetup():aoToday();
  return [SCHL().hub,`<div class="ptabs" role="tablist" ${tabs.length<2?"hidden":""}>${tabs.map(([k,l])=>`<button role="tab" data-a="aoTab" data-t="${k}" aria-selected="${k===AO.tab}">${l}</button>`).join("")}</div>${body}`,tcBoss()?`<a class="btn" href="#timeclock">⏱ Timesheets</a>`:""]};
/* clock in → open checklist; clock out → remind about unfinished items */
const AOMSG=["Get the job done 💪 You’ve got this.","We finish what we start.","Almost there — finish strong!","Leaders close the loop. Just a few more."];
const aoMsg=()=>AOMSG[(parseD(today()).getDate()+tcMe().length)%AOMSG.length];
function aoLeftAll(u,d){const p=aoProg(u,d),C=aoCovItems(u,d).map(c=>({c,q:aoCovProg(c,d)}));
  return {done:p.done+C.reduce((n,x)=>n+x.q.done,0),tot:p.tot+C.reduce((n,x)=>n+x.q.tot,0),left:[...p.left.map(it=>({it,u:""})),...C.flatMap(x=>x.q.left.map(it=>({it,u:x.c.key})))]}}
function aoOutSheet(){const u=tcMe(),P0=aoLeftAll(u,today()),nm=(me()?.name||"").replace(/^(Master|Mr\.?|Ms\.?|Mrs\.?)\s+/i,"").split(" ")[0]||"there";
  if(!P0.left.length)return sheet(`<div class="aoout2"><div class="aoemo">🎉</div><h3>All done, ${esc(nm)}!</h3><p class="mut">Thanks for closing the loop today. See you next time.</p><button class="btn pri" style="width:100%" data-a="aoOutAnyway">Clock out</button></div>`);
  sheet(`<div class="aoout2"><div class="aoemo">🥋</div><h3>Almost there, ${esc(nm)}</h3><p class="mut">${esc(aoMsg())} ${P0.left.length} thing${P0.left.length>1?"s":""} left before you head out:</p>
  <div class="aoleft">${P0.left.map(({it,u:k})=>`<div class="aolr"><span>${esc(it.t)}</span><span class="aoseg"><button data-a="aoOutMk" data-i="${it.id}" data-u="${k}" data-v="d">Done</button><button data-a="aoOutMk" data-i="${it.id}" data-u="${k}" data-v="n">N/A</button></span></div>`).join("")}</div>
  ${P0.done?`<div class="aogood">${P0.done} of ${P0.tot} done today — great work</div>`:""}
  <button class="btn pri" style="width:100%;margin-top:12px" data-a="aoGoList">Finish up</button>
  <p class="aonote">Need to leave? <a href="#" data-a="aoOutNote">Clock out with a note</a></p></div>`)}
{const _tg=P.tcToggle;P.tcToggle=()=>{const u=tcMe(),o=tcOpen(u);
  if(o&&!AO.force&&aoStaff(u)){if(aoLeftAll(u,today()).left.length)return aoOutSheet()}
  AO.force=false;if(!o){const st=aoStaff(u),tm=st&&(aoPosL().find(p=>p.name===st.pos)||{}).team;TC.job=tm==="teach"?"Teaching":tm==="admin"?"Admin":"Teaching"}_tg();aoLeftSync(true);if(!o){AO.peek=false;if(view!=="aone"&&aoStaff(u)){AO.tab="today";location.hash="#aone"}}}}
P.aoGoList=()=>{closeSheet();AO.tab="today";if(view!=="aone")location.hash="#aone";else render()};
P.aoOutAnyway=()=>{closeSheet();AO.force=true;P.tcToggle()};
P.aoOutMk=d=>{P.aoMk(d);aoOutSheet()};
P.aoOutNote=(d,el,e)=>{e&&e.preventDefault();const n=aoLeftAll(tcMe(),today()).left.length;sheet(`<h3 style="font-size:22px">Leave a quick note</h3><p class="mut sm" style="margin:2px 0 10px">${n} item${n>1?"s":""} will carry over to your next shift. A few words help whoever picks it up.</p><form class="form" data-form="aoOutNoteGo"><textarea class="inp" name="n" rows="3" required placeholder="Ran out of time — will restock first thing tomorrow."></textarea><button class="btn pri" style="width:100%">Clock out</button></form>`)};
P.aoOutNoteGo=f=>{const o=tcOpen(tcMe()),t=f.n.value.trim();if(!t)return;if(o){o.note=t;o.left=aoLeftAll(tcMe(),today()).left.length}closeSheet();AO.force=true;P.tcToggle()};
/* tell the server what's still open, so it can send a friendly reminder 30 min before you finish */
const AOL={j:"",t:0};
function aoLeftSync(force){if(!CLOUD||!FB||!CS.user)return;const u=tcMe(),st=aoStaff(u);if(!st)return;const d=today(),P0=aoLeftAll(u,d),sh=scShifts(u,d),ends=sh.map(x=>x.end).filter(Boolean).sort();
  const worked=!!sh.length||SH().some(x=>x.uid===u&&(x.in||"").slice(0,10)===d)||P0.done>0;
  const doc={d,left:P0.left.length,done:P0.done,tot:P0.tot,items:P0.left.slice(0,6).map(x=>x.it.t.slice(0,80)),end:ends.length?ends[ends.length-1]:(st.end||""),on:worked,at:Date.now()};
  const j=JSON.stringify([doc.d,doc.left,doc.end,doc.on,doc.items]);if(!force&&j===AOL.j)return;AOL.j=j;
  FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"aoleft",CS.user.uid),doc).catch(e=>console.warn("aoleft",e))}
setInterval(()=>{try{aoLeftSync()}catch(e){}},120000);
/* how many work days in a row you finished everything */
function aoStreak(u){let n=0;for(let i=0;i<60;i++){const d=addDays(today(),-i),worked=SH().some(x=>x.uid===u&&(x.in||"").slice(0,10)===d)||scShifts(u,d).length;if(!worked)continue;const p=aoLeftAll(u,d);if(!p.tot)continue;if(p.left.length){if(i===0)continue;break}n++}return n}

/* ---------- Alpha One · Owner (Beast evaluation, staff evaluation, 1:1 meetings) — owner only ---------- */
const AOP=()=>D.aop||(D.aop=[]);
const OW={tab:"beast",bs:null,bcur:null,btab:"all",bq:"",bsum:false,cp:null,ecur:null,eq:"",mstaff:null,mdate:null,mq:"",setup:null};
const EVS=()=>D.evsub||(D.evsub=[]);
const owGet=(kind,key)=>(AOP().find(r=>r.id===kind+"~"+key)||(kind==="submit"&&EVS().find(r=>r.id==="sb~"+key))||{}).data;
function owPut(kind,key,data){let r=AOP().find(x=>x.id===kind+"~"+key);if(!r){r={id:kind+"~"+key,kind,key};AOP().push(r)}data.updatedAt=new Date().toISOString();r.data=data;if(kind==="prereq"){let m=AOD().find(x=>x.id==="evset-"+key);if(!m){m={id:"evset-"+key,k:"evset",hid:key};AOD().push(m)}Object.assign(m,{mode:data.mode||"prereq",items:data.items||[],target:data.target||""})}save()}
const owAll=kind=>[...AOP().filter(r=>r.kind===kind),...(kind==="submit"?EVS().filter(r=>!AOP().some(x=>x.id==="submit~"+r.key)):[])];
const owSaved=()=>{const el=$("#owSaved");if(el)el.textContent="Saved "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})};
const owPosRank=pos=>(aoPosL().find(p=>p.name===pos)||{}).rank??0;
const aoHid=u=>{const n=aoNorm(tcName(u)),h=n&&AOD().find(x=>x.k==="hint"&&aoNorm(x.name)===n);return h?h.hid:u};
function owStaff(){const H=AOD().filter(x=>x.k==="hint").map(h=>{const u=TEAM().find(m=>m.status==="active"&&aoNorm(m.name)===aoNorm(h.name)),st=u&&aoStaff(u.id);return {...h,...(st?{pos:st.pos,lv:st.lv}:{}),uid:u?.id,rank:owPosRank(st?st.pos:h.pos),team:(aoPosL().find(p=>p.name===(st?st.pos:h.pos))||{}).team||h.team}});
  aoStaffIds().filter(u=>!H.some(h=>h.uid===u)).forEach(u=>{const st=aoStaff(u),P=aoPosL().find(p=>p.name===st.pos)||{};H.push({hid:u,uid:u,name:tcName(u),pos:st.pos,lv:st.lv,team:P.team||"",rank:P.rank??0})});
  return H.sort((a,b)=>String(a.team).localeCompare(String(b.team))||b.rank-a.rank)}
const owS=hid=>owStaff().find(x=>x.hid===hid);
const owTitle=s=>s?s.pos+(s.lv?" "+s.lv:""):"";
const owIni=s=>s.ini||aoIni(s.name);
const owSd=s=>fmtD(s,{month:"short",day:"numeric"});
/* Beast */
const BPRE={"34":{t:"Steps to be a Beast Leader · Lv.3 & 4",items:["Dedicated member of AMA","Purple Red Stripe belt or higher","Know all kicking combinations, stances, Poomsae, kicks, and sparring techniques up to your level",["Live Trainings",15],["Beast Classes",20],["Regular Classes",35],["Special Events assisted",4],"Kicking Combination Certification","Complete and submit all required videos"]},
 "56":{t:"Steps to be a Senior Beast Leader · Lv.5 & 6",items:["The same as Lv.1 Members",["Live Trainings",20],["Beast Classes",20],["Regular Classes",35],["Special Events assisted",4],"How to Take a Message Certification","Kicking Combination re-certification","Attend meetings consistently","Complete and submit all required videos"]},
 "78":{t:"Steps to be a Head Beast Leader · Lv.7 & 8",items:["The same as Lv.3 Team Members (know all curriculum up to your rank too)","Complete and submit all Lv.3 videos",["Live Trainings",50],["Beast Classes",20],["Regular Classes",40],["Special Events assisted",6],"Kicking Combination and How to Take a Message re-certification"]}};
const BDEMO=[["dtech","Technique","Clean, sharp moves"],["denergy","Energy & spirit","Kihap, power, showmanship"],["dsync","Timing & sync","Moves together with the team"],["dmemo","Routine memorized","Knows the routine without help"],["dattend","Practice attendance","Comes to demo practice consistently"]];
const BRF=["Attitude / behavior","Effort / focus","Not leading by example","Attendance","Skills behind level","Family / outside","Other"];
const bRf=id=>{const e=bE(id);return !!(e&&e.rf)};
const BNOTES=[["pwin","Personal Win"],["bwin","Business Win"],["shout","Shout out"],["strengths","Strength"],["workon","Work on"]];
const bItem=it=>Array.isArray(it)?(it[0]==="Special Events assisted"?`Must assist ${it[1]} Special Events`:`Must attend ${it[1]} ${it[0]}`):it;
const bRoster=()=>((owGet("broster","list")||{}).list||[]).map(r=>{const s=r.sid&&byId(r.sid);return Object.assign({},r,{n:s?name(s):r.n})}).sort((a,b)=>a.n.localeCompare(b.n));
const bE=id=>owGet("beast",OW.bs+"|"+id);
const bSessions=()=>{const s=new Set(owAll("beast").map(r=>r.key.split("|")[0]));if(OW.bs)s.add(OW.bs);return [...s].sort().reverse()};
function bSet(s,e){if(e.preSet)return e.preSet;const l=+e.level;if(l)return l<=2?"34":l<=4?"56":"78";return s.p==="LP"?"78":"34"}
function bPre(s,e){const k=bSet(s,e),it=BPRE[k].items;return [it.filter((_,i)=>e["pre"+k+"_"+i]).length,it.length,k]}
function bSt(id){const e=bE(id);if(!e)return "none";return e.result?"done":Object.keys(e).some(k=>!["updatedAt","name","program","demo","session"].includes(k)&&e[k]!==""&&e[k]!=null)?"part":"none"}
const bAvg=e=>{const n=BDEMO.map(x=>+e[x[0]]).filter(Boolean);return n.length?(n.reduce((a,b)=>a+b,0)/n.length).toFixed(1):"–"};
function bVis(){const q=OW.bq.trim().toLowerCase();return bRoster().filter(s=>(OW.btab==="all"||(OW.btab==="todo"?bSt(s.id)!=="done":OW.btab==="rf"?bRf(s.id):s.p===OW.btab))&&(!q||s.n.toLowerCase().includes(q)))}
const bSeg=(key,vals,e)=>`<div class="owseg">${vals.map(v=>`<button data-a="bSet" data-k="${key}" data-v="${esc(v)}" aria-pressed="${String(e[key])===String(v)}">${esc(v)}</button>`).join("")}</div>`;
function owBeast(){if(!OW.bs)OW.bs=bSessions()[0]||today();const R=bRoster(),done=R.filter(s=>bSt(s.id)==="done").length,ses=bSessions();
  const tabs=[["all","All",R.length],["LP","Leadership+",R.filter(s=>s.p==="LP").length],["L","Leadership",R.filter(s=>s.p==="L").length],["todo","Not done",R.filter(s=>bSt(s.id)!=="done").length],["rf","🚩 Red flag",R.filter(s=>bRf(s.id)).length]];
  const list=`<div class="card owside"><label class="mut sm">Session<select data-ch="bSes">${ses.map(x=>`<option value="${x}" ${x===OW.bs?"selected":""}>${fmtD(x,{month:"short",day:"numeric",year:"numeric"})}</option>`).join("")}<option value="new">+ New session…</option></select></label>
    <div class="aobar" style="margin:10px 0 4px"><i style="width:${R.length?done/R.length*100:0}%;background:var(--ok)"></i></div><div class="mut sm">${done} of ${R.length} done</div>
    <div class="aochips" style="margin:10px 0 8px">${tabs.map(([k,l,c])=>`<button data-a="bTab" data-t="${k}" aria-pressed="${OW.btab===k}">${l} · ${c}</button>`).join("")}</div>
    <input class="inp" data-in="bQ" placeholder="Search a name" value="${esc(OW.bq)}" aria-label="Search">
    <div class="owlist">${bVis().map(s=>`<button class="owstu" data-a="bStu" data-id="${s.id}" aria-current="${OW.bcur===s.id}"><span class="owdot ${bSt(s.id)}"></span><b>${esc(s.n)}</b>${bRf(s.id)?'<span class="owrf" title="Red flag">🚩</span>':""}<span class="owtg ${s.p}">${s.p==="LP"?"L+":"L"}</span>${s.demo?'<span class="owtg D">DEMO</span>':""}</button>`).join("")||'<p class="mut sm">No students yet.</p>'}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-a="bSum" data-v="1">Summary</button><button class="btn sm" data-a="bRos">Edit roster</button></div></div>`;
  return `<div class="owwrap ${OW.bcur||OW.bsum?"has":""}">${list}<div class="owmain">${OW.bsum?bSumV():OW.bcur?bFormV():'<div class="card mut" style="text-align:center;padding:40px 16px">Pick a student to start.</div>'}</div></div>`}
function bFormV(){const s=bRoster().find(x=>x.id===OW.bcur);if(!s)return "";const e=bE(s.id)||{},lv=s.p==="LP"?[5,6,7,8]:[1,2,3,4];
  const results=s.p==="LP"?["Stay at current level","Level up +1","Level up +2","Needs review"]:["Stay at current level","Level up +1","Promote to Leadership+","Needs review"];
  const vis=bVis(),i=vis.findIndex(x=>x.id===s.id),k=bSet(s,e),P=BPRE[k],[n,tot]=bPre(s,e);
  return `<div class="card"><button class="btn sm owback" data-a="bStu" data-id="">‹ All students</button><div class="owhd"><div><h2 style="margin:0">${esc(s.n)}</h2><span class="owtg ${s.p}">${s.p==="LP"?"LEADERSHIP+ · Levels 5–8":"LEADERSHIP · Levels 1–4"}</span>${s.demo?' <span class="owtg D">DEMO TEAM</span>':""}<div class="mut sm" id="owSaved">${e.updatedAt?"Saved "+new Date(e.updatedAt).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}):""}</div></div>
   <div class="row"><button class="btn sm" data-a="bGo" data-i="${i-1}" ${i<=0?"disabled":""}>‹ Prev</button><button class="btn sm pri" data-a="bGo" data-i="${i+1}" ${i>=vis.length-1?"disabled":""}>Next ›</button></div></div></div>
  ${(()=>{const on=!!e.rf,w=e.rfw||[],st=s.sid&&byId(s.sid),shared=st&&rfOn(st),prev=bSessions().filter(x=>x<OW.bs).find(x=>(owGet("beast",x+"|"+s.id)||{}).rf);
   return `<div class="card owrfc${on?" on":""}"><div class="owrow" style="border:0;padding-top:0"><div><b>🚩 Red flag</b><small>${on?"This student needs extra attention.":"Flag students who need extra care so the team keeps an eye on them."}${prev?` · Flagged on ${fmtD(prev,{month:"short",day:"numeric"})} too`:""}</small></div><button class="btn sm ${on?"owrfon":""}" data-a="bSet" data-k="rf" data-v="1">${on?"🚩 Flagged":"Flag"}</button></div>
   ${on?`<div class="owchips">${BRF.map(x=>`<button data-a="bRfW" data-w="${esc(x)}" aria-pressed="${w.includes(x)}">${esc(x)}</button>`).join("")}</div><label class="mut sm">What’s going on / plan<textarea data-in="bTxt" data-k="rfnote" placeholder="e.g. Talks back to juniors; Master Kim to check in weekly">${esc(e.rfnote||"")}</textarea></label>
   ${st?(shared?`<p class="mut sm" style="margin:6px 0 0">✅ Also on the team’s red flag list (dashboard alerts).</p>`:`<button class="btn sm" style="margin-top:6px" data-a="bRfShare">Share with the team (dashboard red flag list)</button><p class="mut sm" style="margin:4px 0 0">Only you see Beast evaluations. Sharing puts ${esc(s.n.split(" ")[0])} on the team’s red flag list with the reasons above — your notes stay private.</p>`):""}`:""}</div>`})()}
  <div class="card"><div class="ch"><h2>Level</h2></div><div class="owrow"><div><b>Current level</b><small>Before today</small></div>${bSeg("level",lv,e)}</div>
   <div class="owrow"><div><b>Result</b><small>Tap one when you are done</small></div>${bSeg("result",results,e)}</div>
   <div class="owrow"><div><b>New level</b><small>After today</small></div>${bSeg("newLevel",[1,2,3,4,5,6,7,8],e)}</div></div>
  <div class="card"><div class="ch"><h2>Pre-Requisites · ${n} of ${tot} met</h2></div><div class="owseg" style="margin-bottom:6px">${Object.keys(BPRE).map(x=>`<button data-a="bSet" data-k="preSet" data-v="${x}" aria-pressed="${x===k}">Lv.${x[0]} & ${x[1]}</button>`).join("")}</div>
   <p class="mut sm" style="margin:0 0 6px"><b>${esc(P.t)}</b> · picked from the current level; tap another to change.</p>
   ${P.items.map((it,j)=>{const key="pre"+k+"_"+j,on=!!e[key],num=Array.isArray(it);return `<div class="owrow"><div><b style="font-weight:500">${esc(bItem(it))}</b>${num?`<small>Count so far: <input type="number" inputmode="numeric" min="0" class="inp owcnt" data-in="bCnt" data-k="cnt${k}_${j}" value="${esc(e["cnt"+k+"_"+j]??"")}"> / ${it[1]}</small>`:""}</div><button class="btn sm ${on?"owok":""}" data-a="bSet" data-k="${key}" data-v="1">${on?"✓ Met":"Not yet"}</button></div>`}).join("")}</div>
  <div class="card"><div class="ch"><h2>Demo Team · avg ${bAvg(e)}</h2><span class="mut sm">1 needs work – 5 excellent</span></div>${BDEMO.map(([kk,l,d])=>`<div class="owrow"><div><b>${l}</b><small>${d}</small></div>${bSeg(kk,[1,2,3,4,5],e)}</div>`).join("")}
   <label class="mut sm">Demo notes<textarea data-in="bTxt" data-k="dnotes">${esc(e.dnotes||"")}</textarea></label></div>
  <div class="card"><div class="ch"><h2>Video submission</h2></div><div class="owrow"><div><b>Video submitted?</b><small>Check after the student passes</small></div>${bSeg("video",["Submitted","Not yet","N/A"],e)}</div></div>
  <div class="card"><div class="ch"><h2>Notes</h2></div><p class="mut sm" style="margin:0 0 6px">Tip: tap a box, then the microphone on the keyboard to talk instead of typing.</p>${BNOTES.map(([kk,l])=>`<label class="mut sm">${l}<textarea data-in="bTxt" data-k="${kk}">${esc(e[kk]||"")}</textarea></label>`).join("")}</div>`}
function bLines(){return bRoster().filter(s=>bE(s.id)).map(s=>{const e=bE(s.id),[n,tot,k]=bPre(s,e);const miss=BPRE[k].items.map((it,i)=>e["pre"+k+"_"+i]?null:bItem(it)+(Array.isArray(it)&&e["cnt"+k+"_"+i]!==undefined&&e["cnt"+k+"_"+i]!==""?` (${e["cnt"+k+"_"+i]}/${it[1]})`:"")).filter(Boolean);
  return [`${e.rf?"🚩 ":""}${s.n} (${s.p==="LP"?"Leadership+":"Leadership"}${s.demo?", Demo":""})`,e.rf?`RED FLAG: ${(e.rfw||[]).join(", ")||"needs extra attention"}${e.rfnote?" — "+e.rfnote:""}`:"",`Level: ${e.level||"–"} → ${e.newLevel||"–"} · Result: ${e.result||"not finished"} · Video: ${e.video||"–"}`,`Pre-requisites (${BPRE[k].t}): ${n}/${tot} met`+(miss.length?` · Not yet: ${miss.join("; ")}`:""),`Demo: ${BDEMO.map(([kk,l])=>l+" "+(e[kk]||"–")).join(", ")}`+(e.dnotes?" · "+e.dnotes:""),...BNOTES.map(([kk,l])=>e[kk]?l+": "+e[kk]:"")].filter(Boolean).join("\n")}).join("\n\n")}
function bSumV(){const rows=bRoster().map(s=>{const e=bE(s.id)||{},[n,tot,k]=bPre(s,e);return `<tr><td><b>${esc(s.n)}</b> ${e.rf?"🚩 ":""}<span class="owtg ${s.p}">${s.p==="LP"?"L+":"L"}</span>${e.rf&&(e.rfw||[]).length?`<div class="mut sm">${esc(e.rfw.join(", "))}</div>`:""}</td><td>${e.level||"–"} → <b>${e.newLevel||"–"}</b></td><td>${esc(e.result||"—")}</td><td>${bE(s.id)?n+"/"+tot:"–"}</td><td>${bAvg(e)}</td><td>${esc(e.video||"–")}</td><td>${esc(e.shout||"")}</td><td>${esc(e.workon||"")}</td></tr>`}).join("");
  return `<div class="card"><div class="ch"><h2>Summary · ${fmtD(OW.bs,{month:"short",day:"numeric",year:"numeric"})}</h2><div class="row"><button class="btn sm pri" data-a="bCopy">Copy all notes</button><button class="btn sm" data-a="bSum" data-v="0">Close</button></div></div>
  <div class="tscroll"><table class="tbl rtbl"><thead><tr><th>Student</th><th>Level</th><th>Result</th><th>Pre-req</th><th>Demo</th><th>Video</th><th>Shout out</th><th>Work on</th></tr></thead><tbody>${rows}</tbody></table></div></div>`}
function bChange(k,v,re){const s=bRoster().find(x=>x.id===OW.bcur);if(!s)return;const key=OW.bs+"|"+s.id,e=Object.assign({name:s.n,program:s.p==="LP"?"Leadership+":"Leadership",demo:s.demo,session:OW.bs},owGet("beast",key)||{},{[k]:v});
  if(k==="result"&&v==="Promote to Leadership+"&&!e.newLevel)e.newLevel=5;owPut("beast",key,e);if(re){const y=scrollY;render();scrollTo(0,y)}else owSaved()}
P.bRfW=d=>{const e=bE(OW.bcur)||{},w=new Set(e.rfw||[]);w.has(d.w)?w.delete(d.w):w.add(d.w);bChange("rfw",[...w],1)};
P.bRfShare=()=>{const r=bRoster().find(x=>x.id===OW.bcur),st=r&&r.sid&&byId(r.sid),e=bE(OW.bcur)||{};if(!st)return;const why=(e.rfw||[]).map(x=>"Beast: "+x);
  st.rf=Object.assign(st.rf&&st.rf.on?st.rf:{on:1,at:today(),by:who(),log:[]},{why:[...new Set([...(st.rf&&st.rf.on?st.rf.why||[]:[]),...(why.length?why:["Beast: needs extra attention"])])]});st.rf.log=st.rf.log||[];st.rf.log.push({t:nowTs(),by:who(),x:"Flagged from Beast evaluation"});save();const y=scrollY;render();scrollTo(0,y);toast(`🚩 ${st.first} is on the team’s red flag list.`)};
P.bSet=d=>{const e=bE(OW.bcur)||{},v=/^\d+$/.test(d.v)?+d.v:d.v;bChange(d.k,e[d.k]===v?"":v,1)};
IN.bTxt=t=>{clearTimeout(OW.t);OW.t=setTimeout(()=>bChange(t.dataset.k,t.value),500)};IN.bCnt=t=>bChange(t.dataset.k,t.value===""?"":+t.value);
IN.bQ=t=>{OW.bq=t.value;const p=t.selectionStart;render();const n=$("[data-in=bQ]");if(n){n.focus();n.setSelectionRange(p,p)}};
IN.bSes=t=>{if(t.value==="new"){const v=prompt("Date of the new evaluation session (YYYY-MM-DD)",today());if(v&&/^\d{4}-\d\d-\d\d$/.test(v)){OW.bs=v;OW.bcur=null}render();return}OW.bs=t.value;OW.bcur=null;render()};
P.bTab=d=>{OW.btab=d.t;render()};P.bStu=d=>{OW.bcur=d.id||null;OW.bsum=false;render();scrollTo(0,0)};P.bGo=d=>{const v=bVis()[+d.i];if(v){OW.bcur=v.id;render();scrollTo(0,0)}};
P.bSum=d=>{OW.bsum=d.v==="1";if(OW.bsum)OW.bcur=null;render();scrollTo(0,0)};
P.bCopy=()=>{const t=bLines();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Copied. Paste it into a chat with Claude for a summary."),()=>toast("Copy isn’t allowed here."))};
P.bRos=()=>{const L=(owGet("broster","list")||{}).list||[],act=D.S.filter(s=>stat(s)!=="inactive").sort((a,b)=>name(a).localeCompare(name(b)));
  panel(`<div class="ch"><h2>Beast roster</h2><button class="btn sm" data-close>Close</button></div><p class="mut sm" style="margin:0">Pick students and their group. Changes save right away.</p>
  <input class="inp" placeholder="Search students" data-in="bRosQ" aria-label="Search"><div class="list" id="bRosL">${act.map(s=>{const r=L.find(x=>x.sid===s.id);return `<div class="li" data-n="${esc(name(s).toLowerCase())}"><div class="t"><b>${esc(name(s))}</b><small>${esc(s.prog||"")}</small></div><select data-ch="bRosP" data-id="${s.id}" aria-label="Group"><option value="">—</option><option value="L" ${r?.p==="L"?"selected":""}>Leadership</option><option value="LP" ${r?.p==="LP"?"selected":""}>Leadership+</option></select><label class="chk"><input type="checkbox" data-ch="bRosD" data-id="${s.id}" ${r?.demo?"checked":""}> Demo</label></div>`}).join("")}</div>
  ${L.filter(r=>!r.sid).length?`<h3 class="pmon">From Alpha One Hub (not matched to a student)</h3><div class="list">${L.filter(r=>!r.sid).map(r=>`<div class="li"><div class="t"><b>${esc(r.n)}</b><small>${r.p==="LP"?"Leadership+":"Leadership"}</small></div><select data-ch="bRosLink" data-id="${r.id}" aria-label="Match to student"><option value="">Match to…</option>${act.map(s=>`<option value="${s.id}">${esc(name(s))}</option>`).join("")}</select><button class="btn sm ghost" data-a="bRosRm" data-id="${r.id}" aria-label="Remove">✕</button></div>`).join("")}</div>`:""}`)};
IN.bRosQ=t=>{const q=t.value.toLowerCase();document.querySelectorAll("#bRosL .li").forEach(x=>x.style.display=x.dataset.n.includes(q)?"":"none")};
function bRosSave(f){const R=owGet("broster","list")||{list:[]};f(R.list);owPut("broster","list",R);render()}
IN.bRosP=t=>bRosSave(L=>{const i=L.findIndex(x=>x.sid===t.dataset.id);if(!t.value){if(i>=0)L.splice(i,1);return}if(i>=0)L[i].p=t.value;else L.push({id:t.dataset.id,sid:t.dataset.id,p:t.value,demo:false})});
IN.bRosD=t=>bRosSave(L=>{const r=L.find(x=>x.sid===t.dataset.id);if(r)r.demo=t.checked;else{t.checked=false;toast("Pick a group first.")}});
IN.bRosLink=t=>{if(!t.value)return;bRosSave(L=>{const r=L.find(x=>x.id===t.dataset.id);if(r){r.sid=t.value}});P.bRos()};
P.bRosRm=d=>{if(!confirm("Remove from the roster? Past evaluations stay saved."))return;bRosSave(L=>{const i=L.findIndex(x=>x.id===d.id);if(i>=0)L.splice(i,1)});P.bRos()};
/* Staff evaluation */
const EV_OUT={on:"On track",risk:"At risk",fail:"Likely to fail"};
const EV_MODES=[["prereq","Checklist + prerequisites"],["perf","Checklist + job performance"],["feedback","Feedback notes only"]];
const EV_PERF=[["quality","Quality of work"],["time","Timeliness"],["own","Ownership & follow-through"],["comm","Communication"],["solve","Problem solving"]];
const EVQ=[["What was your biggest personal win since the last evaluation?","Anything in life: school, family, health, a habit. Celebrate it with them."],["What was your biggest business win here at Alpha?","A class, a student, a skill, an event. Ask: “What did you do that made it work?”"],["If you were the Master of this school, who would you promote, and why?","Ask for a specific reason or example. Keep their answer confidential."],["If you were the Master, who would you let go, and why?","Make it safe to be honest; it is not a vote. Keep their answer confidential and never share who said it."],["Do you have any questions for me?","About their role, the school, their future, or anything from today."],["Is there anything I’m not getting to right now that you could help me with?","Listen for interest in more responsibility. It can point to their next role."]];
const EVF=[["f_grades","Checklist grades"],["f_strengths","Strengths"],["f_grow","Areas to grow"],["f_goals","Goals"],["f_prereq","Prerequisites to watch"],["f_by","Evaluated by"],["f_avg","Average grade · result"]];
function evCps(){const y=+today().slice(0,4),a=[];for(let yy=y-1;yy<=y+1;yy++)[["02-05","mid"],["05-05","final"],["08-05","mid"],["11-05","final"]].forEach(x=>a.push({date:yy+"-"+x[0],kind:x[1]}));
  a.forEach((c,i)=>{let j=i-1;while(j>=0&&a[j].kind!=="final")j--;c.to=addDays(c.date,-1);c.from=j>=0?a[j].date:addDays(c.date,-182);c.label=fmtD(c.date,{month:"short",day:"numeric",year:"numeric"})+" · "+(c.kind==="final"?"Evaluation":"Mid-point check")});return a}
function evCp(){const a=evCps();return a.find(c=>c.date===OW.cp)||a.find(c=>addDays(c.date,30)>=today())||a[a.length-1]}
const evKey=(sid,cp)=>sid+"_"+cp;
const owItems=s=>s?aoItems(s.pos).filter(x=>x.f!=="asneeded"):[];
function evSubSum(s,sb){const its=owItems(s),g=sb.grades||{},gn=sb.gnotes||{},cnt={A:0,B:0,C:0},cs=[];let gr=0,sum=0,n=its.length;
  its.forEach(it=>{const v=g[it.id];if(cnt[v]!=null){cnt[v]++;gr++;sum+={A:3,B:2,C:1}[v];if(v==="C")cs.push(it.t)}});
  if(sb.mode==="perf"){n+=EV_PERF.length;EV_PERF.forEach(q=>{const v=(sb.perf||{})[q[0]];if(cnt[v]!=null){cnt[v]++;gr++;sum+={A:3,B:2,C:1}[v];if(v==="C")cs.push(q[1])}})}
  const avg=gr?sum/gr:null,letter=avg==null?"":avg>=2.5?"A":avg>=1.5?"B":"C",result=cs.length?"FAIL":gr&&gr===n?"PASS":gr?"In progress ("+(n-gr)+" ungraded)":"Not graded";
  const pre=(sb.prereqItems||(owGet("prereq",s.hid)||{}).items||[]).filter(p=>(sb.prereq||{})[p.id]&&sb.prereq[p.id]!=="on").map(p=>p.t+" — "+EV_OUT[sb.prereq[p.id]]+((sb.pnotes||{})[p.id]?" ("+sb.pnotes[p.id]+")":""));
  const bc=its.filter(it=>g[it.id]==="B"||g[it.id]==="C").map(it=>g[it.id]+": "+it.t+(gn[it.id]?" ("+gn[it.id]+")":""));
  return {cnt,letter,avg,result,pre,bc,goals:(sb.goals||[]).filter(x=>x&&x.t).map((x,i)=>(i+1)+". "+x.t+(x.by?" (by "+owSd(x.by)+")":""))}}
function owEval(){const cp=evCp();OW.cp=cp.date;
  const sel=`<div class="card"><div class="row" style="gap:10px;align-items:center"><b>Checkpoint</b><select data-ch="evCp" style="width:auto">${evCps().map(c=>`<option value="${c.date}" ${c.date===cp.date?"selected":""}>${c.label}</option>`).join("")}</select><span class="mut sm">Review period: ${owSd(cp.from)} – ${owSd(cp.to)}, ${cp.to.slice(0,4)}</span></div>
   <p class="mut sm" style="margin:8px 0 0">Formal evaluations on <b>Nov 5</b> and <b>May 5</b>, with a mid-point check on <b>Feb 5</b> and <b>Aug 5</b>.</p></div>`;
  if(OW.ecur){const s=owS(OW.ecur);if(s)return sel+evFormV(s,cp)}
  const teams=aoTeams();
  return sel+`<div class="grid2 aoeq">${teams.map(T=>`<div class="col"><div class="card"><div class="ch"><h2>${esc(T.name)}</h2></div><div class="list">${owStaff().filter(s=>s.team===T.id).map(s=>{const e=owGet("eval",evKey(s.hid,cp.date))||{},sb=owGet("submit",evKey(s.hid,cp.date)),started=Object.keys(e).some(k=>!["staff","checkpoint","updatedAt"].includes(k)&&e[k]);
    return `<button class="li rowb aodl" data-a="evOpen" data-id="${s.hid}"><div class="aoav" style="width:36px;height:36px;font-size:13px;background:${aoCol(s.name)}">${esc(owIni(s))}</div><div class="t"><b>${esc(s.name)} ${e.st1&&e.st2?'<span class="tag g">Completed</span>':started?'<span class="tag b">In progress</span>':'<span class="tag n">Not started</span>'}</b><small>${esc(owTitle(s))}${sb?" · 📥 from "+esc((owS(sb.by)||{name:sb.by}).name):""}${e.date?" · meeting "+owSd(e.date):""}${e.newpos?" · new: "+esc(e.newpos):""}</small></div><span class="mut">›</span></button>`}).join("")}</div></div></div>`).join("")}</div>${evAllV()}`}
function evAllV(){const cps=evCps(),q=OW.eq.toLowerCase();const keys=new Set([...owAll("eval").filter(r=>Object.keys(r.data||{}).some(x=>!["staff","checkpoint","updatedAt"].includes(x)&&r.data[x])).map(r=>r.key),...owAll("submit").map(r=>r.key)]);
  const rows=[...keys].map(k=>{const i=k.lastIndexOf("_"),sid=k.slice(0,i),cpd=k.slice(i+1),s=owS(sid)||{name:sid},e=owGet("eval",k)||{},c=cps.find(x=>x.date===cpd);return {k,s,e,cpd,label:c?c.label.split(" · ")[0]:cpd,sb:owGet("submit",k)}}).filter(r=>!q||r.s.name.toLowerCase().includes(q)||JSON.stringify(r.e).toLowerCase().includes(q)).sort((a,b)=>b.cpd.localeCompare(a.cpd)||a.s.name.localeCompare(b.s.name));
  return `<div class="card"><div class="ch"><h2>All evaluations</h2><input class="inp" style="max-width:240px" data-in="evQ" placeholder="Search a name or a word" value="${esc(OW.eq)}" aria-label="Search"></div>${rows.length?`<div class="list">${rows.map(r=>`<button class="li rowb aodl" data-a="evRec" data-k="${esc(r.k)}"><div class="t"><b>${esc(r.label)} · ${esc(r.s.name)}</b><small>${r.e.st1&&r.e.st2?"✅ Completed":r.e.date?"Meeting "+owSd(r.e.date):"Not met yet"}${r.sb?" · 📥 from "+esc((owS(r.sb.by)||{name:r.sb.by}).name):""}${r.e.newpos?" · New: "+esc(r.e.newpos):""}</small></div><span class="mut">›</span></button>`).join("")}</div>`:'<p class="mut sm" style="margin:0">Nothing saved yet.</p>'}</div>`}
function evFormV(s,cp){const e=owGet("eval",evKey(s.hid,cp.date))||{};
  const fld=(k,ph,type,v)=>`<input class="inp" ${type?`type="${type}"`:""} data-in="evF" data-k="${k}" placeholder="${ph||""}" value="${esc(v??e[k]??"")}">`;
  const ta=(k,h)=>`<textarea data-in="evF" data-k="${k}" style="min-height:${h||60}px">${esc(e[k]||"")}</textarea>`;
  return `<div class="card"><button class="btn sm owback" data-a="evOpen" data-id="">‹ All staff</button><div class="aotierh">ALPHA MARTIAL ARTS · EVALUATION MEETING</div><h2 style="margin:2px 0">Evaluation Meeting: ${esc(s.name)}</h2><div class="mut sm" id="owSaved">${e.updatedAt?"Saved "+new Date(e.updatedAt).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}):""}</div>
   <div class="owgrid"><label>Date${fld("date","","date")}</label><label>Position${fld("position","","",e.position??owTitle(s))}</label><label>Checkpoint<input class="inp" value="${esc(cp.label)}" disabled></label><label>Start / end time${fld("time","e.g. 3:00 – 3:30 PM")}</label></div></div>
  ${evSubV(s,cp)}
  <div class="card"><div class="ch"><h2>From the evaluation form</h2></div><p class="mut sm" style="margin:0 0 8px">Copy the key points from the submitted evaluation. Go over these together before the questions.</p>${EVF.map(([k,l])=>`<label class="owkv"><b>${l}</b>${ta(k,44)}</label>`).join("")}</div>
  <div class="card"><div class="ch"><h2>Questions</h2></div><p class="mut sm" style="margin:0 0 8px">Ask in order. Listen more than you talk, and ask for an example after each answer.</p>${EVQ.map(([q,h],i)=>`<div class="owq"><i>${i+1}</i><div style="flex:1"><b>${esc(q)}</b><div class="mut sm" style="margin:2px 0 6px"><em>${esc(h)}</em></div>${ta("q"+(i+1),70)}</div></div>`).join("")}</div>
  <div class="card"><div class="ch"><h2>Pay & Position</h2></div><p class="mut sm" style="margin:0 0 8px">Fill in before the meeting. Share the new pay and position at the end.</p>
   <div class="owgrid"><label>Current position${fld("curpos","","",e.curpos??owTitle(s))}</label><label>Current pay ($/hour)${fld("curpay","$ ____ / hour")}</label><label>New position${fld("newpos")}</label><label>New pay ($/hour)${fld("newpay","$ ____ / hour")}</label><label>Effective date${fld("eff","","date")}</label><label>Next review${fld("nextrev","","date")}</label></div></div>
  <div class="card"><div class="ch"><h2>Status</h2></div><label class="chk"><input type="checkbox" data-ch="evCk" data-k="st1" ${e.st1?"checked":""}> Went over the evaluation together</label><label class="chk"><input type="checkbox" data-ch="evCk" data-k="st2" ${e.st2?"checked":""}> Marked “Completed” with today’s date</label>
   <div class="owgrid" style="margin-top:8px"><label>Staff signature (type full name)${fld("sigstaff")}</label><label>Master Woo${fld("sigmaster")}</label></div><p class="mut sm" style="margin:8px 0 0">Saves automatically. Only you can see this page.</p></div>
  ${evSetupV(s)}`}
function evSubV(s,cp){const sb=owGet("submit",evKey(s.hid,cp.date));if(!sb)return "";const x=evSubSum(s,sb),by=(owS(sb.by)||{name:sb.by}).name;const line=(l,v)=>v?`<div class="owkv"><b>${l}</b><div style="white-space:pre-wrap">${v}</div></div>`:"";
  return `<div class="card" style="border:2px solid var(--blue)"><div class="ch"><h2>📥 Submitted by ${esc(by)} · ${owSd(ymd(new Date(sb.submittedAt||sb.updatedAt||Date.now())))}</h2><button class="btn sm pri" data-a="evCopy" data-id="${s.hid}">Copy into the form below</button></div>
   ${line("Average grade · result",(x.letter?x.letter+" ("+x.avg.toFixed(1)+") · ":"")+x.result)}${line("Checklist grades",`A ${x.cnt.A} · B ${x.cnt.B} · C ${x.cnt.C}`+(x.bc.length?"\n"+esc(x.bc.join("\n")):""))}
   ${sb.mode==="perf"?line("Job performance",EV_PERF.map(q=>q[1]+": "+((sb.perf||{})[q[0]]||"–")+((sb.perfn||{})[q[0]]?" ("+esc(sb.perfn[q[0]])+")":"")).join("\n")):line("Prerequisites to watch",esc(x.pre.join("\n"))||"All rated on track")}
   ${line("Strengths",esc(sb.strengths||""))}${line("Areas to grow",esc(sb.grow||""))}${line("Goals",esc(x.goals.join("\n")))}${line("Support needed",esc(sb.support||""))}</div>`}
function evSetupV(s){const P=owGet("prereq",s.hid)||{},ps=P.items||[],md=P.mode||"prereq",ev=owStaff().find(x=>x.team===s.team&&x.rank>s.rank&&!owStaff().some(y=>y.team===s.team&&y.rank>x.rank));
  return `<details class="card" ${OW.setup===s.hid?"open":""}><summary><b>⚙️ Evaluation setup</b> <span class="mut sm">· what ${ev?esc(ev.name):"the evaluator"} grades for ${esc(s.name)}</span></summary>
   <div class="owgrid" style="margin-top:10px"><label>Type<select data-ch="evMode" data-id="${s.hid}">${EV_MODES.map(([v,l])=>`<option value="${v}" ${md===v?"selected":""}>${l}</option>`).join("")}</select></label><label>Next position<input class="inp" data-ch="evTarget" data-id="${s.hid}" placeholder="e.g. Instructor Lv.1" value="${esc(P.target||"")}"></label></div>
   ${md==="prereq"?`<h3 class="pmon">Prerequisites</h3>${ps.map(p=>`<div class="aoedr"><span style="flex:1">${esc(p.t)}</span><button class="btn sm ghost" data-a="evDelQ" data-id="${s.hid}" data-q="${p.id}" aria-label="Remove">✕</button></div>`).join("")||'<p class="mut sm">None yet.</p>'}<div class="row" style="margin-top:8px"><input class="inp" style="flex:1" id="evNewQ" maxlength="200" placeholder="Add a prerequisite"><button class="btn" data-a="evAddQ" data-id="${s.hid}">Add</button></div>`:""}</details>`}
const evDoc=()=>{const k=evKey(OW.ecur,OW.cp);return Object.assign({staff:OW.ecur,checkpoint:OW.cp},owGet("eval",k)||{})};
const evPut=e=>owPut("eval",evKey(OW.ecur,OW.cp),e);
IN.evF=t=>{clearTimeout(OW.t);OW.t=setTimeout(()=>{const e=evDoc();e[t.dataset.k]=t.value;evPut(e);owSaved()},500)};
IN.evCk=t=>{const e=evDoc();e[t.dataset.k]=t.checked;evPut(e);owSaved()};
IN.evCp=t=>{OW.cp=t.value;render()};IN.evQ=t=>{OW.eq=t.value;const p=t.selectionStart;render();const n=$("[data-in=evQ]");if(n){n.focus();n.setSelectionRange(p,p)}};
P.evOpen=d=>{OW.ecur=d.id||null;render();scrollTo(0,0)};P.evRec=d=>{const i=d.k.lastIndexOf("_");OW.ecur=d.k.slice(0,i);OW.cp=d.k.slice(i+1);render();scrollTo(0,0)};
P.evCopy=d=>{const s=owS(d.id),cp=evCp(),sb=owGet("submit",evKey(s.hid,cp.date)),x=evSubSum(s,sb),e=evDoc();if(EVF.some(([k])=>e[k])&&!confirm("Replace what is already in “From the evaluation form”?"))return;
  Object.assign(e,{f_grades:`A ${x.cnt.A} · B ${x.cnt.B} · C ${x.cnt.C}`+(x.bc.length?"\n"+x.bc.join("\n"):""),f_strengths:sb.strengths||"",f_grow:sb.grow||"",f_goals:x.goals.join("\n"),f_prereq:sb.mode==="perf"?EV_PERF.map(q=>q[1]+": "+((sb.perf||{})[q[0]]||"–")).join("\n"):x.pre.join("\n"),f_by:(owS(sb.by)||{name:sb.by}).name+" · "+owSd(ymd(new Date(sb.submittedAt||Date.now()))),f_avg:(x.letter?x.letter+" ("+x.avg.toFixed(1)+") · ":"")+x.result});evPut(e);const y=scrollY;render();scrollTo(0,y)};
const pqDoc=sid=>Object.assign({items:[]},owGet("prereq",sid)||{});
IN.evMode=t=>{const P=pqDoc(t.dataset.id);P.mode=t.value;owPut("prereq",t.dataset.id,P);OW.setup=t.dataset.id;render()};
IN.evTarget=t=>{const P=pqDoc(t.dataset.id);P.target=t.value;owPut("prereq",t.dataset.id,P);toast("Saved.")};
P.evAddQ=d=>{const v=($("#evNewQ").value||"").trim();if(!v)return;const P=pqDoc(d.id);P.items=(P.items||[]).concat([{id:"p"+Date.now().toString(36),t:v}]);owPut("prereq",d.id,P);OW.setup=d.id;const y=scrollY;render();scrollTo(0,y)};
P.evDelQ=d=>{if(!confirm("Remove this prerequisite?"))return;const P=pqDoc(d.id);P.items=(P.items||[]).filter(p=>p.id!==d.q);owPut("prereq",d.id,P);OW.setup=d.id;const y=scrollY;render();scrollTo(0,y)};
P.evSetupT=(d,b,e)=>{if(e.target.closest("summary"))OW.setup=b.open?null:d.id};
/* 1:1 meetings */
const MQ=[["pwin","Personal Win"],["bwin","Business Win"],["questions","Questions"],["help","Any help needed"]];
function owMeet(){const sid=OW.mstaff,date=OW.mdate||today(),all=owAll("meeting").map(r=>r.data).filter(m=>m&&MQ.some(([k])=>m[k]));
  const chips=`<div class="card"><b>Meeting with</b><div class="aochips" style="margin:8px 0 0">${owStaff().map(s=>`<button data-a="mStaff" data-id="${s.hid}" aria-pressed="${s.hid===sid}">${esc(s.name)}</button>`).join("")}</div></div>`;
  if(!sid){const q=OW.mq.toLowerCase(),list=all.filter(m=>{const s=owS(m.staff)||{name:m.staff};return !q||s.name.toLowerCase().includes(q)||MQ.some(([k])=>(m[k]||"").toLowerCase().includes(q))}).sort((a,b)=>b.date.localeCompare(a.date));let last="";
    return chips+`<div class="card"><div class="ch"><h2>All meetings · ${all.length}</h2><input class="inp" style="max-width:240px" data-in="mQ" placeholder="Search a name or a word" value="${esc(OW.mq)}" aria-label="Search"></div>${list.map(m=>{const s=owS(m.staff)||{name:m.staff},mo=fmtD(m.date,{month:"long",year:"numeric"}),h=mo!==last?`<h3 class="pmon">${mo}</h3>`:"";last=mo;
      return h+`<button class="li rowb aodl" data-a="mOpen" data-id="${m.staff}" data-d="${m.date}"><div class="t"><b>${owSd(m.date)} · ${esc(s.name)}</b><small>${MQ.filter(([k])=>m[k]).map(([k,l])=>`${l}: ${esc(m[k].slice(0,60))}`).join(" · ")}</small></div><span class="mut">›</span></button>`}).join("")||`<p class="mut sm" style="margin:0">${all.length?"No match.":"No meetings yet. Pick a person above to start."}</p>`}</div>`}
  const s=owS(sid),m=owGet("meeting",sid+"_"+date)||{},past=all.filter(x=>x.staff===sid&&x.date!==date).sort((a,b)=>b.date.localeCompare(a.date));
  return chips+`<div class="card"><div class="owhd"><div><h2 style="margin:0">${esc(s.name)}</h2><div class="mut sm">${esc(owTitle(s))}</div></div><input type="date" class="inp" style="width:auto" data-ch="mDate" value="${date}" aria-label="Meeting date"></div><div class="mut sm" id="owSaved"></div>
   ${MQ.map(([k,l])=>`<label class="mut sm">${l}<textarea data-in="mF" data-k="${k}" style="min-height:80px">${esc(m[k]||"")}</textarea></label>`).join("")}<p class="mut sm" style="margin:6px 0 0">Saves automatically.</p></div>
  ${past.length?`<div class="card"><div class="ch"><h2>Past meetings with ${esc(s.name)}</h2></div>${past.map(x=>`<details class="owpast"><summary><b>${fmtD(x.date,{month:"short",day:"numeric",year:"numeric"})}</b></summary>${MQ.map(([k,l])=>x[k]?`<p><b>${l}:</b> ${esc(x[k])}</p>`:"").join("")}<button class="btn sm" data-a="mOpen" data-id="${sid}" data-d="${x.date}">Edit</button></details>`).join("")}</div>`:""}`}
P.mStaff=d=>{OW.mstaff=OW.mstaff===d.id?null:d.id;OW.mdate=today();render()};P.mOpen=d=>{OW.mstaff=d.id;OW.mdate=d.d;render();scrollTo(0,0)};
IN.mDate=t=>{if(t.value){OW.mdate=t.value;render()}};IN.mQ=t=>{OW.mq=t.value;const p=t.selectionStart;render();const n=$("[data-in=mQ]");if(n){n.focus();n.setSelectionRange(p,p)}};
IN.mF=t=>{clearTimeout(OW.t);const k=OW.mstaff+"_"+(OW.mdate||today()),f=t.dataset.k,v=t.value;OW.t=setTimeout(()=>{const m=Object.assign({staff:OW.mstaff,date:OW.mdate||today()},owGet("meeting",k)||{});m[f]=v;owPut("meeting",k,m);owSaved()},600)};
/* bring over old records from the Alpha One Hub Google Sheet */
P.owOld=()=>{const src=AOD().find(x=>x.k==="src");if(!src?.api)return toast("Import the newest Alpha One file in Setup first.");
  sheet(`<h3 style="font-size:22px">Bring over old records</h3><p class="mut" style="margin:0 0 10px">Copies Beast evaluations, staff evaluations, submitted evaluations, prerequisites and 1:1 meetings from the Alpha One Hub Google Sheet. Records already here with the same date are replaced. The password is used once and not saved.</p><form class="form" data-form="owOldGo"><label>Alpha One Hub owner password<input name="pw" type="password" autocomplete="off" required></label><p class="err" id="owErr"></p><button class="btn pri" style="width:100%">Bring them over</button></form>`)};
P.owOldGo=async f=>{const src=AOD().find(x=>x.k==="src"),err=m=>$("#owErr").textContent=m,btn=f.querySelector("button");btn.disabled=true;btn.textContent="Working…";
  const api=async b=>{const r=await fetch(src.api,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(b)});const j=await r.json();if(!j.ok)throw new Error(j.error||"Error");return j};
  try{const tk=(await api({a:"owner",pw:f.pw.value})).token;f.pw.value="";const [bg,...od]=await Promise.all([api({a:"beastGet",token:tk}),...["eval","prereq","meeting","submit"].map(k=>api({a:"odGet",token:tk,kind:k}))]);
    let n=0;["eval","prereq","meeting","submit"].forEach((k,i)=>od[i].rows.forEach(r=>{if(r.data){owPut(k,r.key,r.data);n++}}));
    const norm=x=>String(x||"").toLowerCase().replace(/[^a-z]/g,""),R=owGet("broster","list")||{list:[]},map={};
    bg.roster.forEach(o=>{const st=D.S.find(s=>norm(name(s))===norm(o.n))||D.S.find(s=>norm(s.first+s.last)===norm(o.n));const id=st?st.id:"x-"+o.id;map[o.id]=id;if(!R.list.some(r=>r.id===id))R.list.push({id,sid:st?st.id:"",n:o.n,p:o.p,demo:!!o.demo})});owPut("broster","list",R);
    bg.evals.forEach(x=>{owPut("beast",x.session+"|"+(map[x.id]||"x-"+x.id),x.data);n++});
    closeSheet();render();toast(`Brought over ${n} records${R.list.some(r=>!r.sid)?" · some Beast students need matching (Edit roster)":""}.`)}
  catch(e){btn.disabled=false;btn.textContent="Bring them over";err(e.message==="Wrong password"?"That password is not right.":/fetch|network|load failed/i.test(e.message)?"Could not reach Google. Check the internet and try again.":e.message)}};
function owOwner(){const tabs=[["beast","🐾 Beast Evaluation"],["eval",("⭐ "+SCHL().hub+" Evaluation")],["meet","💬 1:1 Meeting"]];
  return `<div class="owtop"><div class="aochips" style="margin:0">${tabs.map(([k,l])=>`<button data-a="owTab" data-t="${k}" aria-pressed="${OW.tab===k}">${l}</button>`).join("")}</div><button class="btn sm ghost" data-a="owOld">⇣ Bring over old records</button></div>`+(OW.tab==="eval"?owEval():OW.tab==="meet"?owMeet():owBeast())}
P.owTab=d=>{OW.tab=d.t;OW.ecur=null;OW.mstaff=null;render()};

/* ---------- Staff schedule & time off ---------- */
const SCH=()=>D.sch||(D.sch=[]),TOR=()=>D.tor||(D.tor=[]);
const SC={wk:null,mode:null,day:null,tab:"week"};
const SCJ={Teaching:"#5b7db1",Admin:"#2f4f5a","Front desk":"#7c5a8a",Event:"#b7791f"};
const scCol=j=>SCJ[j]||"#5f6b7a";
const scPeople=()=>TEAM().filter(m=>m.status==="active").sort((a,b)=>(a.role==="owner")-(b.role==="owner")||String(a.name).localeCompare(String(b.name)));
const scMin=t=>{const [h,m]=String(t||"0:0").split(":").map(Number);return h*60+(m||0)};
const scDur=s=>Math.max(0,scMin(s.end)-scMin(s.start));
const scT=t=>{const [h,m]=t.split(":").map(Number);return (h%12||12)+(m?":"+pad(m):"")+(h<12?"a":"p")};
const scOff=(u,d)=>TOR().find(r=>r.uid===u&&r.status==="approved"&&r.from<=d&&d<=(r.to||r.from));
/* closed days (holidays, winter break) — shared with Booking → Closed days: repeating shifts don't happen; a shift added for that one day still shows */
const scClosed=d=>(bcfg().closed||[]).includes(d);
function scShifts(u,d){const off=scOff(u,d);if(off&&off.allDay!==false)return [];const dow=parseD(d).getDay();
  const L=[...SCH().filter(x=>x.k==="one"&&x.uid===u&&x.date===d),...SCH().filter(x=>x.k==="rec"&&!scClosed(d)&&x.uid===u&&x.dow===dow&&x.from<=d&&(!x.to||d<=x.to)&&!SCH().some(y=>y.k==="skip"&&y.rec===x.id&&y.date===d))];
  return L.sort((a,b)=>a.start.localeCompare(b.start))}
const scLabel=(u,s)=>{const st=aoStaff(u);return s.job==="Event"?"Event":st?st.pos.replace(/ Specialist$/,"").replace(/^Probationary /,""):s.job||"Shift"};
function scNow(u,s,d){const t=today();if(d!==t)return "";const now=new Date(),nm=now.getHours()*60+now.getMinutes(),o=SH().find(x=>x.uid===u&&x.in.slice(0,10)===t&&!x.out),w=SH().some(x=>x.uid===u&&x.in.slice(0,10)===t);
  if(o)return '<span class="tag g">On now</span>';if(nm>scMin(s.end))return w?'<span class="tag n">Done</span>':'<span class="tag r">Missed?</span>';if(nm>scMin(s.start)+10)return '<span class="tag r">Not in yet</span>';return `<span class="tag b">Starts ${t12(s.start)}</span>`}
function scToday(){const d=today(),P=scPeople(),work=[],off=[];P.forEach(m=>{const L=scShifts(m.id,d),o=scOff(m.id,d);if(o)off.push([m,o]);if(L.length)work.push([m,L])});
  const soon=TOR().filter(r=>r.status==="approved"&&r.from>d&&r.from<=addDays(d,14)).sort((a,b)=>a.from.localeCompare(b.from));
  return `<div class="grid2"><div class="col"><div class="card"><div class="ch"><h2>Working today</h2><span class="mut sm">${fmtD(d,{weekday:"long",month:"short",day:"numeric"})}</span></div>${work.length?`<div class="list">${work.map(([m,L])=>`<div class="li"><div class="aoav" style="width:34px;height:34px;font-size:13px;background:${aoCol(m.name)}">${aoIni(m.name)}</div><div class="t"><b>${esc(m.name)}</b><small>${L.map(s=>t12(s.start)+" – "+t12(s.end)+" · "+esc(scLabel(m.id,s))).join(", ")}</small></div>${scNow(m.id,L[0],d)}</div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">No one is scheduled today.</p>'}</div></div>
   <div class="col"><div class="card"><div class="ch"><h2>Time off</h2><button class="btn sm blu" data-a="scTo">+ Request</button></div>${off.length||soon.length?`<div class="list">${off.map(([m,r])=>`<div class="li"><div class="t"><b>${esc(m.name)} · today</b><small>${esc(r.type)}${r.allDay===false?" · "+t12(r.start)+"–"+t12(r.end):""}</small></div><span class="tag r">Off</span></div>`).join("")}${soon.map(r=>`<div class="li"><div class="t"><b>${esc(tcName(r.uid))}</b><small>${esc(r.type)} · ${scRange(r)}</small></div><span class="tag n">${fmtD(r.from,{weekday:"short"})}</span></div>`).join("")}</div>`:'<p class="mut sm" style="margin:0">No one is off in the next 2 weeks.</p>'}</div></div></div>`}
const scSeg=()=>`<div class="seg scseg"><button data-a="scMode" data-m="week" aria-pressed="${SC.mode==="week"}">Week</button><button data-a="scMode" data-m="day" aria-pressed="${SC.mode==="day"}">Day</button></div>`;
const scRange=r=>r.to&&r.to!==r.from?fmtD(r.from,{month:"short",day:"numeric"})+" – "+fmtD(r.to,{month:"short",day:"numeric"}):fmtD(r.from,{weekday:"short",month:"short",day:"numeric"})+(r.allDay===false?" · "+t12(r.start)+"–"+t12(r.end):"");
function scWeek(){const ws=SC.wk||wkStartOf(today()),days=[...Array(7)].map((_,i)=>addDays(ws,i)),P=scPeople(),boss=tcBoss(),t=today();
  const nav=`<div class="row calnav" style="margin-bottom:12px">${scSeg()}<button class="btn sm" data-a="scWk" data-n="-7" aria-label="Previous week">‹</button><b>${fmtD(ws,{month:"short",day:"numeric"})} – ${fmtD(days[6],{month:"short",day:"numeric"})}</b><button class="btn sm" data-a="scWk" data-n="7" aria-label="Next week">›</button>${ws!==wkStartOf(t)?'<button class="btn sm" data-a="scWk" data-n="0">This week</button>':""}
    ${boss?'<span style="margin-left:auto" class="row"><button class="btn sm" data-a="scCopy">Copy last week</button></span>':'<span class="mut sm" style="margin-left:auto">Only the owner can change the schedule.</span>'}</div>`;
  const head=days.map(d=>{const L=P.flatMap(m=>scShifts(m.id,d)),mins=L.reduce((a,s)=>a+scDur(s),0),ppl=P.filter(m=>scShifts(m.id,d).length).length;return `<th class="${d===t?"today":""}"><b>${fmtD(d,{weekday:"short"})} ${fmtD(d,{month:"numeric",day:"numeric"})}</b><small>${scClosed(d)?"🏖️ Closed":ppl?`${ppl} people · ${Math.round(mins/6)/10}h`:"—"}</small></th>`}).join("");
  const rows=P.map(m=>{const st=aoStaff(m.id),wm=days.reduce((a,d)=>a+scShifts(m.id,d).reduce((x,s)=>x+scDur(s),0),0);
    return `<tr><th class="scn"><div class="scnm"><div class="aoav" style="width:32px;height:32px;font-size:12px;background:${aoCol(m.name)}">${aoIni(m.name)}</div><div><b>${esc(m.name)}</b><small>${st?esc(st.pos)+" · ":""}${Math.round(wm/6)/10}h</small></div></div></th>${days.map(d=>{const L=scShifts(m.id,d),o=scOff(m.id,d);
      return `<td class="${d===t?"today":""}${boss?" sced":""}" ${boss?`data-a="scAdd" data-u="${m.id}" data-d="${d}"`:""}>${o?`<div class="scoff" data-a="scOffV" data-id="${o.id}">🌴 ${esc(o.type)}${o.allDay===false?"<br>"+scT(o.start)+"–"+scT(o.end):""}</div>`:""}${L.map(s=>`<button class="scs" style="--sc:${scCol(s.job)}" data-a="scEd" data-id="${s.id}" data-d="${d}"><b>${scT(s.start)} – ${scT(s.end)}${s.k==="rec"?' <i title="Repeats weekly">↻</i>':""}</b><span>${esc(scLabel(m.id,s))}</span></button>`).join("")}</td>`}).join("")}</tr>`}).join("");
  return nav+`<div class="card scwrap"><table class="scg"><thead><tr><th class="scn"></th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
   <div class="scleg">${Object.entries(SCJ).map(([k,c])=>`<span><i style="background:${c}"></i>${k}</span>`).join("")}<span>↻ repeats every week</span><span>🌴 time off</span></div>`}
function scDay(){const d=SC.day||today(),P=scPeople(),boss=tcBoss();
  const nav=`<div class="row calnav" style="margin-bottom:12px">${scSeg()}<button class="btn sm" data-a="scDy" data-n="-1" aria-label="Previous day">‹</button><b>${fmtD(d,{weekday:"long",month:"short",day:"numeric"})}</b><button class="btn sm" data-a="scDy" data-n="1" aria-label="Next day">›</button>${d!==today()?'<button class="btn sm" data-a="scDy" data-n="0">Today</button>':""}</div>`;
  const L=P.map(m=>[m,scShifts(m.id,d),scOff(m.id,d)]),on=L.filter(x=>x[1].length),offL=L.filter(x=>x[2]),rest=L.filter(x=>!x[1].length&&!x[2]);
  return nav+`<div class="card">${on.length?on.map(([m,S])=>`<div class="scdr"><div class="aoav" style="width:36px;height:36px;font-size:13px;background:${aoCol(m.name)}">${aoIni(m.name)}</div><div style="flex:1;min-width:0"><b>${esc(m.name)}</b>${S.map(s=>`<button class="scs" style="--sc:${scCol(s.job)}" data-a="scEd" data-id="${s.id}" data-d="${d}"><b>${t12(s.start)} – ${t12(s.end)}${s.k==="rec"?" ↻":""}</b><span>${esc(scLabel(m.id,s))}</span></button>`).join("")}</div>${scNow(m.id,S[0],d)}</div>`).join(""):'<p class="mut" style="margin:0">No one is scheduled.</p>'}
   ${offL.length?`<h3 class="pmon">Time off</h3>${offL.map(([m,,o])=>`<div class="scdr"><b style="flex:1">${esc(m.name)}</b><span class="tag r">🌴 ${esc(o.type)}</span></div>`).join("")}`:""}
   ${boss&&rest.length?`<h3 class="pmon">Not scheduled</h3><div class="aochips">${rest.map(([m])=>`<button data-a="scAdd" data-u="${m.id}" data-d="${d}">+ ${esc(m.name)}</button>`).join("")}</div>`:""}</div>`}
function scReqs(){const boss=tcBoss(),u=tcMe(),L=TOR().filter(r=>boss||r.uid===u).sort((a,b)=>(a.status==="pending"?0:1)-(b.status==="pending"?0:1)||b.from.localeCompare(a.from));
  const row=r=>{const hit=scHit(r);return `<div class="li"><div class="t"><b>${boss?esc(tcName(r.uid))+" · ":""}${esc(r.type)}</b><small>${scRange(r)}${r.note?" · "+esc(r.note):""}${hit&&r.status!=="denied"?` · <span style="color:var(--red)">${hit} scheduled shift${hit>1?"s":""}</span>`:""}</small></div>
    ${r.status==="pending"?(boss?`<button class="btn sm pri" data-a="scDec" data-id="${r.id}" data-s="approved">Approve</button><button class="btn sm" data-a="scDec" data-id="${r.id}" data-s="denied">Deny</button>`:`<span class="tag b">Pending</span><button class="btn sm ghost" data-a="scToRm" data-id="${r.id}" aria-label="Cancel request">✕</button>`):`<span class="tag ${r.status==="approved"?"g":"r"}">${r.status==="approved"?"Approved":"Denied"}</span>${boss?`<button class="btn sm ghost" data-a="scToRm" data-id="${r.id}" aria-label="Delete">✕</button>`:""}`}</div>`};
  return `<div class="card"><div class="ch"><h2>${boss?"Time off requests":"My time off"}</h2><button class="btn sm blu" data-a="scTo">+ Request time off</button></div>${L.length?`<div class="list">${L.map(row).join("")}</div>`:'<p class="mut sm" style="margin:0">No requests yet.</p>'}</div>`}
const scHit=r=>{let n=0;for(let d=r.from;d<=(r.to||r.from);d=addDays(d,1)){const dow=parseD(d).getDay();n+=SCH().filter(x=>x.uid===r.uid&&((x.k==="one"&&x.date===d)||(x.k==="rec"&&x.dow===dow&&x.from<=d&&(!x.to||d<=x.to)))).length}return n};
V.schedule=()=>{if(!SC.mode)SC.mode=innerWidth<760?"day":"week";const pend=TOR().filter(r=>r.status==="pending").length,boss=tcBoss();
  const tabs=[["week","📅 Weekly schedule"],["req",boss?"🌴 Time off requests":"🌴 My time off"]];
  return ["Schedule",scToday()+`<div class="aochips" style="margin:14px 0 12px">${tabs.map(([k,l])=>`<button data-a="scTab" data-t="${k}" aria-pressed="${SC.tab===k}">${l}${k==="req"&&boss&&pend?` <span class="scbadge">${pend}</span>`:""}</button>`).join("")}</div>`+(SC.tab==="req"?scReqs():SC.mode==="day"?scDay():scWeek()),`${boss?`<button class="btn" data-a="scClose">🏖️ Closed days</button>`:""}<button class="btn" data-a="scTo">Request time off</button>`]};
P.scTab=d=>{SC.tab=d.t;render()};
/* close a range of days (winter break, holidays): no repeating shifts and no bookings those days */
P.scClose=()=>{const L=(bcfg().closed||[]).filter(x=>x>=today()).sort(),grp=[];L.forEach(d=>{const g=grp[grp.length-1];if(g&&addDays(g[1],1)===d)g[1]=d;else grp.push([d,d])});
  sheet(`<h3 style="font-size:22px">🏖️ Closed days</h3><p class="mut sm" style="margin:2px 0 10px">Repeating shifts are cleared and booking is off on these days. Holidays, winter break, studio closed.</p>
  <form class="form" data-form="scCloseGo"><div class="two"><label>From<input type="date" name="a" required></label><label>To<input type="date" name="b"></label></div><button class="btn pri">Close these days</button></form>
  ${grp.length?`<h3 class="pmon" style="margin-top:14px">Coming up</h3><div class="list">${grp.map(([a,b])=>`<div class="li"><div class="t"><b>${fmtD(a,{weekday:"short",month:"short",day:"numeric"})}${a!==b?" – "+fmtD(b,{weekday:"short",month:"short",day:"numeric"}):""}</b></div><button class="btn sm ghost" data-a="scOpenR" data-a1="${a}" data-b1="${b}" aria-label="Open these days again">✕</button></div>`).join("")}</div>`:""}`)};
P.scCloseGo=f=>{const a=f.a.value,b=f.b.value||a;if(!a||b<a)return toast("Pick the first and last day.");const c=bcfgEnsure(),add=[];for(let d=a;d<=b;d=addDays(d,1))add.push(d);if(add.length>120)return toast("That’s more than 4 months — please check the dates.");
  c.closed=[...new Set([...(c.closed||[]).filter(x=>x>=today()),...add])].sort();save();render();P.scClose();toast(`Closed ${add.length} day${add.length>1?"s":""}.`)};
P.scOpenR=d=>{const c=bcfgEnsure();c.closed=(c.closed||[]).filter(x=>x<d.a1||x>d.b1);save();render();P.scClose();toast("Open again.")};P.scMode=d=>{SC.mode=d.m;render()};
P.scWk=d=>{SC.wk=+d.n?addDays(SC.wk||wkStartOf(today()),+d.n):null;render()};P.scDy=d=>{SC.day=+d.n?addDays(SC.day||today(),+d.n):null;render()};
const scJobOf=u=>{const st=aoStaff(u),tm=st&&(aoPosL().find(p=>p.name===st.pos)||{}).team;return tm==="teach"?"Teaching":tm==="admin"?"Admin":JOBS()[0]||"Teaching"};
function scForm(t,u,d,s,isRec){const jobs=[...new Set([...JOBS(),"Teaching","Admin","Event"])];
  sheet(`<h3 style="font-size:22px;margin:0">${t}</h3><p class="mut" style="margin:2px 0 12px">${esc(tcName(u))} · ${fmtD(d,{weekday:"long",month:"short",day:"numeric"})}</p><form class="form" data-form="scSave" data-u="${u}" data-d="${d}" data-id="${s?.id||""}">
   <div class="two"><label>Start<input type="time" name="a" value="${s?.start||"15:10"}" required></label><label>End<input type="time" name="b" value="${s?.end||"20:30"}" required></label></div>
   <label>Job<select name="j">${jobs.map(j=>`<option ${j===(s?.job||scJobOf(u))?"selected":""}>${esc(j)}</option>`).join("")}</select></label>
   ${s?(isRec?`<label>Change<select name="w"><option value="one">Only ${fmtD(d,{weekday:"short",month:"short",day:"numeric"})}</option><option value="all">Every ${fmtD(d,{weekday:"long"})} from now on</option></select></label>`:""):`<label class="chk"><input type="checkbox" name="r" checked> Repeat every ${fmtD(d,{weekday:"long"})}</label>`}
   <p class="err" id="scErr"></p><div class="row"><button class="btn pri sp">${s?"Save":"Add shift"}</button>${s?`<button type="button" class="btn ghost" style="color:var(--red)" data-a="scDel" data-id="${s.id}" data-d="${d}">Delete…</button>`:""}</div></form>`)}
P.scAdd=(d,b,e)=>{if(!tcBoss()||e.target.closest(".scs,.scoff"))return;scForm("Add shift",d.u,d.d)};
P.scEd=(d,b,e)=>{e.stopPropagation();const s=SCH().find(x=>x.id===d.id);if(!s)return;
  if(!tcBoss())return sheet(`<h3 style="font-size:22px;margin:0">${t12(s.start)} – ${t12(s.end)}</h3><p class="mut" style="margin:4px 0 12px">${esc(tcName(s.uid))} · ${fmtD(d.d,{weekday:"long",month:"short",day:"numeric"})} · ${esc(s.job||"")}${s.k==="rec"?" · every week":""}</p>${s.uid===tcMe()?'<button class="btn" style="width:100%" data-a="scTo">Request time off</button>':""}<button class="btn" style="width:100%;margin-top:8px" data-a="closeSheet">Close</button>`);
  scForm("Edit shift",s.uid,d.d,s,s.k==="rec")};
P.scSave=f=>{const a=f.a.value,bb=f.b.value,u=f.dataset.u,d=f.dataset.d,j=f.j.value;if(bb<=a)return $("#scErr").textContent="End must be after start.";
  const s=SCH().find(x=>x.id===f.dataset.id);
  if(!s)SCH().push(f.r&&f.r.checked?{id:uid("sr"),k:"rec",uid:u,dow:parseD(d).getDay(),from:d,start:a,end:bb,job:j}:{id:uid("so"),k:"one",uid:u,date:d,start:a,end:bb,job:j});
  else if(s.k==="rec"&&f.w&&f.w.value==="one"){SCH().push({id:uid("sk"),k:"skip",rec:s.id,uid:u,date:d},{id:uid("so"),k:"one",uid:u,date:d,start:a,end:bb,job:j})}
  else if(s.k==="rec"&&d>s.from){s.to=addDays(d,-1);SCH().push({id:uid("sr"),k:"rec",uid:u,dow:s.dow,from:d,start:a,end:bb,job:j})}
  else Object.assign(s,{start:a,end:bb,job:j});
  save();closeSheet();render();toast("Schedule saved.")};
P.scDel=d=>{const s=SCH().find(x=>x.id===d.id);if(!s)return;if(s.k!=="rec"){if(!confirm("Delete this shift?"))return;SCH().splice(SCH().indexOf(s),1);save();closeSheet();render();return toast("Shift deleted.")}
  sheet(`<h3 style="font-size:22px">Delete repeating shift</h3><div class="list"><button class="btn" style="width:100%;margin-bottom:8px" data-a="scDel2" data-id="${s.id}" data-d="${d.d}" data-w="one">Only ${fmtD(d.d,{weekday:"short",month:"short",day:"numeric"})}</button><button class="btn" style="width:100%;color:var(--red)" data-a="scDel2" data-id="${s.id}" data-d="${d.d}" data-w="all">This and every week after</button></div>`)};
P.scDel2=d=>{const s=SCH().find(x=>x.id===d.id);if(!s)return;if(d.w==="one")SCH().push({id:uid("sk"),k:"skip",rec:s.id,uid:s.uid,date:d.d});else if(d.d<=s.from)SCH().splice(SCH().indexOf(s),1);else s.to=addDays(d.d,-1);save();closeSheet();render();toast("Shift removed.")};
P.scCopy=()=>{const ws=SC.wk||wkStartOf(today()),prev=addDays(ws,-7);let n=0;
  scPeople().forEach(m=>{for(let i=0;i<7;i++){const d0=addDays(prev,i),d1=addDays(ws,i);SCH().filter(x=>x.k==="one"&&x.uid===m.id&&x.date===d0).forEach(x=>{if(!SCH().some(y=>y.k==="one"&&y.uid===m.id&&y.date===d1&&y.start===x.start)){SCH().push({...x,id:uid("so"),date:d1});n++}})}});
  save();render();toast(n?`Copied ${n} one-time shift${n>1?"s":""} from last week. Repeating shifts are already there.`:"Nothing to copy. Repeating shifts already show every week.")};
P.scTo=()=>{const boss=tcBoss(),P1=scPeople();sheet(`<h3 style="font-size:22px">Request time off</h3><form class="form" data-form="scToGo">${boss?`<label>For<select name="u">${P1.map(m=>`<option value="${m.id}" ${m.id===tcMe()?"selected":""}>${esc(m.name)}</option>`).join("")}</select></label>`:""}
  <label>Type<select name="t"><option>Vacation</option><option>Sick</option><option>Personal</option><option>School</option><option>Other</option></select></label>
  <div class="two"><label>From<input type="date" name="a" value="${today()}" required></label><label>To<input type="date" name="b" value="${today()}"></label></div>
  <label class="chk"><input type="checkbox" name="part" onchange="this.form.querySelector('.sctm').hidden=!this.checked"> Only part of the day</label><div class="two sctm" hidden><label>From<input type="time" name="s" value="15:00"></label><label>Until<input type="time" name="e" value="18:00"></label></div>
  <label>Note (optional)<input name="n" placeholder="e.g. Family trip"></label><p class="err" id="scErr"></p><button class="btn pri" style="width:100%">${boss?"Add (approved)":"Send request"}</button></form>`)};
P.scToGo=f=>{const a=f.a.value,b=f.b.value||a;if(b<a)return $("#scErr").textContent="The end date is before the start date.";const boss=tcBoss(),part=f.part.checked;
  const r={id:uid("to"),uid:boss&&f.u?f.u.value:tcMe(),type:f.t.value,from:a,to:b,allDay:!part,start:part?f.s.value:"",end:part?f.e.value:"",note:f.n.value.trim(),status:boss?"approved":"pending",at:nowTs(),by:who()};if(boss)r.decidedBy=who();
  TOR().push(r);save();closeSheet();SC.tab="req";render();if(!boss)staffMail(ownerMails(),`Time off request · ${tcName(r.uid)}`,`<p><b>${esc(tcName(r.uid))}</b> asked for time off.</p><p>${esc(r.type)} · ${esc(scRange(r))}${r.note?"<br>Note: "+esc(r.note):""}</p>${scHit(r)?`<p style="color:#d6262d">${scHit(r)} scheduled shift(s) on these days.</p>`:""}`,"#schedule");toast(boss?"Time off added.":"Request sent to Master Woo.")};
P.scDec=d=>{const r=TOR().find(x=>x.id===d.id);if(!r||!tcBoss())return;r.status=d.s;r.decidedBy=who();r.decidedAt=nowTs();save();render();staffMail(staffMailOf(r.uid),`Time off ${d.s} · ${scRange(r)}`,`<p>Hi ${esc(String(tcName(r.uid)).split(" ")[0])},</p><p>Your time off request (${esc(r.type)} · ${esc(scRange(r))}) was <b>${d.s}</b> by ${esc(who())}.</p>`,"#schedule");toast(d.s==="approved"?`Approved. ${tcName(r.uid)} shows as off on the schedule.`:"Request denied.")};
P.scToRm=d=>{const i=TOR().findIndex(x=>x.id===d.id);if(i<0)return;const [x]=TOR().splice(i,1);save();closeSheet();render();toast("Removed.",()=>{TOR().push(x);save();render()})};
P.scOffV=(d,b,e)=>{e.stopPropagation();const r=TOR().find(x=>x.id===d.id);if(!r)return;sheet(`<h3 style="font-size:22px;margin:0">🌴 ${esc(tcName(r.uid))} · ${esc(r.type)}</h3><p class="mut" style="margin:4px 0 12px">${scRange(r)}${tcBoss()&&r.note?" · "+esc(r.note):""}</p>${tcBoss()?`<button class="btn" style="width:100%;color:var(--red)" data-a="scToRm" data-id="${r.id}">Remove time off</button>`:""}<button class="btn" style="width:100%;margin-top:8px" data-a="closeSheet">Close</button>`)};

/* ---------- Team leaders fill out evaluations and send them to the owner ---------- */
const SV={open:null,confirm:false};
function svCp(){const t=today(),fin=evCps().filter(c=>c.kind==="final"&&c.date<=t).pop();return fin&&addDays(fin.date,60)>=t?fin:null}
const svDue=cp=>addDays(cp.date,12);
function svList(u){const st=aoStaff(u),P=st&&aoPosL().find(p=>p.name===st.pos);if(!P)return [];const S=owStaff(),team=S.filter(x=>x.team===P.team);
  if(team.some(x=>x.uid!==u&&x.rank>P.rank))return [];return team.filter(x=>x.uid!==u&&x.rank<P.rank)}
const svDK=(hid,cp)=>"amaHub.evdraft."+tcMe()+"."+hid+"_"+cp;
const svDraft=(hid,cp)=>{try{return JSON.parse(localStorage.getItem(svDK(hid,cp)))||{}}catch(e){return {}}};
function svSet(fn){const k=svDK(SV.open,SV.cp.date),d=svDraft(SV.open,SV.cp.date);fn(d);try{localStorage.setItem(k,JSON.stringify(d))}catch(e){}SV.confirm=false}
const svSent=(hid,cp)=>AOD().find(x=>x.id==="evdone-"+hid+"_"+cp);
function svItemRate(uid,it,from,to){if(!uid)return {pct:null,done:0,due:0};const en=[to,today()].sort()[0];let due=0,done=0;const work=new Set(SH().filter(s=>s.uid===uid).map(s=>s.in.slice(0,10)));if(!work.size)return {pct:null,done:0,due:0};const first=[...work].sort()[0];if(first>from)from=first;if(from>en)return {pct:null,done:0,due:0};
  if(it.f==="daily"){for(let d=from;d<=en;d=addDays(d,1)){if(!work.has(d))continue;due++;if(aoMark(uid,it,d))done++}}
  else{const seen=new Set();for(let d=from;d<=en;d=addDays(d,1)){const k=aoPk(it.f,d);if(seen.has(k))continue;seen.add(k);if(aoMark(uid,it,d)){due++;done++}else if(aoDue(it.f,d)<today())due++}}
  return {pct:due?Math.round(done/due*100):null,done,due}}
const evSug=p=>p==null?"":p>=90?"A":p>=70?"B":"C";
function svCard(u){const L=svList(u),cp=svCp();if(!L.length||!cp)return "";const due=svDue(cp),od=today()>due;
  return `<div class="card svcard"><div class="ch"><h2>📝 Evaluations</h2><span class="tag ${od?"r":"n"}">${od?"Past due":"Due"} ${owSd(due)}</span></div><p class="mut sm" style="margin:-4px 0 8px">${esc(cp.label)} · Grade each person on your team and send it to Master Woo. Only Master Woo can see it after you send it.</p>
  <div class="list">${L.map(x=>{const sent=svSent(x.hid,cp.date),dr=Object.keys(svDraft(x.hid,cp.date)).length;return `<button class="li rowb aodl" data-a="svOpen" data-id="${x.hid}"><div class="aoav" style="width:34px;height:34px;font-size:12px;background:${aoCol(x.name)}">${esc(owIni(x))}</div><div class="t"><b>${esc(x.name)}</b><small>${esc(owTitle(x))}</small></div>${sent?`<span class="tag g">Sent ${owSd(sent.at.slice(0,10))}</span>`:dr?'<span class="tag b">Draft</span>':'<span class="tag n">Not started</span>'}<span class="mut">›</span></button>`}).join("")}</div></div>`}
const svSeg=(attr,val,opts)=>`<div class="owseg">${opts.map(([v,l])=>`<button data-a="svPick" ${attr} data-v="${v}" aria-pressed="${val===v}" class="ev${v}">${l}</button>`).join("")}</div>`;
function svForm(){const cp=SV.cp=svCp(),s=owStaff().find(x=>x.hid===SV.open);if(!cp||!s){SV.open=null;return aoToday()}
  const set=AOD().find(x=>x.id==="evset-"+s.hid)||{},md=set.mode||"prereq",ps=set.items||[],e=svDraft(s.hid,cp.date),g=e.grades||{},gn=e.gnotes||{},pst=e.prereq||{},pn=e.pnotes||{},its=owItems(s),sent=svSent(s.hid,cp.date);
  const R=its.map(it=>svItemRate(s.uid,it,cp.from,cp.to)),tot=R.reduce((a,r)=>({done:a.done+r.done,due:a.due+r.due}),{done:0,due:0});
  const gi=(()=>{const cnt={A:0,B:0,C:0},cs=[];let n=its.length,gr=0,sum=0;its.forEach(it=>{const v=g[it.id];if(cnt[v]!=null){cnt[v]++;gr++;sum+={A:3,B:2,C:1}[v];if(v==="C")cs.push(it.t)}});
    if(md==="perf"){n+=EV_PERF.length;EV_PERF.forEach(q=>{const v=(e.perf||{})[q[0]];if(cnt[v]!=null){cnt[v]++;gr++;sum+={A:3,B:2,C:1}[v];if(v==="C")cs.push(q[1])}})}const avg=gr?sum/gr:null;return {n,gr,avg,letter:avg==null?"":avg>=2.5?"A":avg>=1.5?"B":"C",result:cs.length?"fail":gr&&gr===n?"pass":gr?"progress":"",cs}})();
  const ABC=[["A","A"],["B","B"],["C","C"]];let n=1;
  let h=`<div class="card"><button class="btn sm" data-a="svOpen" data-id="">‹ Back</button><div class="aotierh">EVALUATION · ${esc(cp.label)}</div><h2 style="margin:2px 0">${esc(s.name)}</h2>
   <div class="mut sm">${esc(owTitle(s))} · Review period <b>${owSd(cp.from)} – ${owSd(cp.to)}</b> · Checklist ${tot.due?"<b>"+Math.round(tot.done/tot.due*100)+"%</b> ("+tot.done+"/"+tot.due+")":"– (no records yet)"}</div>
   ${sent?`<p class="tag g" style="margin:8px 0 0;display:inline-block">Sent ${owSd(sent.at.slice(0,10))} · sending again replaces it</p>`:""}</div>
  ${md!=="feedback"?`<div class="card"><div class="ch"><h2>${n++}. Checklist items</h2><span class="mut sm">A 90%+ · B 70–89% · C under 70%</span></div>${its.map((it,i)=>{const r=R[i],sg=evSug(r.pct);return `<div class="owrow"><div><b style="font-weight:500">${esc(it.t)}</b><small>${it.f} · ${r.pct==null?"no data yet":r.pct+"% ("+r.done+"/"+r.due+")"}${sg?" · suggests <b>"+sg+"</b>":""}</small></div>${svSeg(`data-k="grades" data-i="${it.id}"`,g[it.id]||"",ABC)}</div>${gn[it.id]||g[it.id]==="B"||g[it.id]==="C"?`<input class="inp" data-in="svTxt" data-k="gnotes" data-i="${it.id}" maxlength="300" placeholder="What needs to improve? (optional)" value="${esc(gn[it.id]||"")}">`:""}`}).join("")}</div>`:""}`;
  if(md==="perf"){const pf=e.perf||{},pfn=e.perfn||{};h+=`<div class="card"><div class="ch"><h2>${n++}. Job performance</h2></div>${EV_PERF.map(([k,l])=>`<div class="owrow"><div><b>${l}</b></div>${svSeg(`data-k="perf" data-i="${k}"`,pf[k]||"",ABC)}</div>${pfn[k]||pf[k]==="B"||pf[k]==="C"?`<input class="inp" data-in="svTxt" data-k="perfn" data-i="${k}" maxlength="300" placeholder="Example / what needs to improve (optional)" value="${esc(pfn[k]||"")}">`:""}`).join("")}</div>`}
  else if(md==="prereq")h+=`<div class="card"><div class="ch"><h2>${n++}. Prerequisites${set.target?" · for "+esc(set.target):""}</h2></div><p class="mut sm" style="margin:-4px 0 6px">If things keep going like this, will ${esc(s.name)} meet each one by the next evaluation?</p>${ps.length?ps.map(p=>`<div class="owrow"><div><b style="font-weight:500">${esc(p.t)}</b></div>${svSeg(`data-k="prereq" data-i="${p.id}"`,pst[p.id]||"",[["on","On track"],["risk","At risk"],["fail","Likely to fail"]])}</div>${pn[p.id]||pst[p.id]==="risk"||pst[p.id]==="fail"?`<input class="inp" data-in="svTxt" data-k="pnotes" data-i="${p.id}" maxlength="300" placeholder="What is missing? (optional)" value="${esc(pn[p.id]||"")}">`:""}`).join(""):'<p class="mut sm" style="margin:0">Master Woo hasn’t added prerequisites for this person yet.</p>'}</div>`;
  h+=`<div class="card"><div class="ch"><h2>${n}. Summary & goals</h2></div><div class="owgrid" style="margin-top:0"><label>Strengths<textarea data-in="svTxt" data-k="strengths">${esc(e.strengths||"")}</textarea></label><label>Areas to grow<textarea data-in="svTxt" data-k="grow">${esc(e.grow||"")}</textarea></label></div>
   <h3 class="pmon">Goals for next period</h3>${[0,1,2].map(i=>{const gl=(e.goals||[])[i]||{};return `<div class="row" style="gap:6px;margin-bottom:6px;flex-wrap:nowrap"><b style="width:16px">${i+1}</b><input class="inp" style="flex:1" data-in="svGoal" data-i="${i}" data-f="t" maxlength="300" placeholder="Goal" value="${esc(gl.t||"")}"><input type="date" class="inp" style="width:auto" data-in="svGoal" data-i="${i}" data-f="by" value="${esc(gl.by||"")}"></div>`}).join("")}
   <label class="mut sm">Support needed<textarea data-in="svTxt" data-k="support">${esc(e.support||"")}</textarea></label>
   ${md!=="feedback"?`<div class="svout ${gi.result}">Average <b>${gi.letter?gi.letter+" ("+gi.avg.toFixed(1)+")":"–"}</b> · Result <b>${gi.result==="fail"?"FAIL ("+gi.cs.length+" graded C)":gi.result==="pass"?"PASS":gi.result==="progress"?"In progress ("+(gi.n-gi.gr)+" not graded)":"Not graded yet"}</b><small>A = 3, B = 2, C = 1. Any C = Fail.</small></div>`:""}
   <div class="row" style="justify-content:space-between;margin-top:12px;flex-wrap:wrap;gap:10px"><span class="mut sm">Saved on this device until you send it.</span><button class="btn pri" data-a="svSend" data-id="${s.hid}">${SV.confirm?"Some items aren’t graded · tap again to send":"Send to Master Woo"}</button></div></div>`;
  return h}
P.svOpen=d=>{SV.open=d.id||null;SV.confirm=false;render();scrollTo(0,0)};
P.svPick=d=>{svSet(e=>{e[d.k]=e[d.k]||{};e[d.k][d.i]=e[d.k][d.i]===d.v?"":d.v});const y=scrollY;render();scrollTo(0,y)};
IN.svTxt=t=>svSet(e=>{if(t.dataset.i){e[t.dataset.k]=e[t.dataset.k]||{};e[t.dataset.k][t.dataset.i]=t.value}else e[t.dataset.k]=t.value});
IN.svGoal=t=>svSet(e=>{const i=+t.dataset.i;e.goals=e.goals||[{},{},{}];e.goals[i]=Object.assign({},e.goals[i]||{},{[t.dataset.f]:t.value})});
P.svSend=d=>{const cp=SV.cp,s=owStaff().find(x=>x.hid===d.id),set=AOD().find(x=>x.id==="evset-"+d.id)||{},md=set.mode||"prereq",e=svDraft(d.id,cp.date);
  const n=owItems(s).length+(md==="perf"?EV_PERF.length:0),gr=Object.values(e.grades||{}).filter(Boolean).length+(md==="perf"?Object.values(e.perf||{}).filter(Boolean).length:0);
  if(md!=="feedback"&&gr<n&&!SV.confirm){SV.confirm=true;render();return}
  const key=d.id+"_"+cp.date,at=new Date().toISOString(),data=Object.assign({},e,{mode:md,prereqItems:set.items||[],by:aoHid(tcMe()),submittedAt:at});
  let r=EVS().find(x=>x.id==="sb~"+key);if(!r){r={id:"sb~"+key,key};EVS().push(r)}r.data=data;
  let m=AOD().find(x=>x.id==="evdone-"+key);if(!m){m={id:"evdone-"+key,k:"evdone",key};AOD().push(m)}m.at=at;m.by=tcMe();
  save();try{localStorage.removeItem(svDK(d.id,cp.date))}catch(x){}SV.open=null;SV.confirm=false;render();scrollTo(0,0);toast(`Evaluation for ${s.name} sent to Master Woo.`);
  staffMail(ownerMails(),`Evaluation submitted · ${s.name}`,`<p><b>${esc(tcName(tcMe()))}</b> sent the ${esc(cp.label)} evaluation for <b>${esc(s.name)}</b>.</p><p>Open ${esc(SCHL().hub)} → Owner → ${esc(SCHL().hub)} Evaluation to see it.</p>`,"#aone")};

/* ---------- Meetings: Today's Round + Weekly Report (from Staff Notes) ---------- */
const MTG=()=>D.mtg||(D.mtg=[]);
const MT={day:null,q:"",edit:null,t:0};
const ROUNDB=[["shout","Shout Out for Team / Leaders / Students",""],["appts","Today’s Appointments",""],["pending","Pending / New Issues","Includes today’s order form & 90-day onboarding"],["tasks","Today’s Tasks",""],["alert","Alert Student List","Payment, absence, membership or red flag · first name + last initial"],["urgent","Urgency",""]];
const RWHO=["pending","tasks","urgent"],RCARRY=["pending","tasks","alert","urgent"];
const revOk=()=>!CLOUD||(me()&&me().role==="owner");
const WKPI=[["active","Active students"],["newst","New students"],["cancel","Cancels / Drops"],["leads","Leads"],["booked","Trials booked"],["showed","Trials showed"],["rate","Show-up rate %"],["upg","Program upgrades"],["exp","Expenses $"]];
const WCOLS={old:[["task","Task / issue from last meeting"],["how","How it was handled"],["status","sel:Resolved,Ongoing"]],wins:[["t","★ What went well"]],lessons:[["t","▲ What went wrong / lesson"]],
  newb:[["topic","New topic / issue"],["steps","Next steps"],["who","Assignee"],["due","date"]],events:[["date","date"],["name","Event & audience"],["goal","Goal"]],focus:[["focus","Focus area"],["action","Action step"],["who","Assigned to"],["due","date"],["status","sel:Done,In Progress"]]};
const WSEC=[["old","3. Old Business","Unresolved items from last week carry over"],["wins","4a. Wins & highlights",""],["lessons","4b. Lessons & breakdowns",""],["newb","5. New Business","Each line becomes a to-do"],["events","6. Upcoming Events & Campaigns",""],["focus","7. Top 3 Focus & Action Plan",""]];
const mtRid=()=>Math.random().toString(36).slice(2,10);
const mtById=id=>MTG().find(m=>m.id===id);
const mtSd=d=>fmtD(d,{month:"short",day:"numeric"});
function mtSave(m){m.updatedAt=new Date().toISOString();m.by=m.by||tcMe();if(m.form==="workbook")m.todos=(m.data.newb||[]).filter(r=>r.topic).map(r=>{const o=(m.todos||[]).find(t=>t.rid===r.rid)||{};return {rid:r.rid,t:r.topic+(r.steps?" — "+r.steps:""),who:r.who||"",due:r.due||"",done:!!o.done,...(o.u?{u:o.u}:{})}});
  clearTimeout(MT.t);MT.t=setTimeout(()=>{save();const el=$("#mtSaved");if(el)el.textContent="Saved "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})},500)}
function mtCarryRound(date){const pm=MTG().filter(m=>m.form==="round"&&m.date<date).sort((a,b)=>b.date.localeCompare(a.date))[0];const lists={};ROUNDB.forEach(([k])=>lists[k]=[]);if(!pm)return {lists,score:"",summary:""};
  RCARRY.forEach(k=>lists[k]=((pm.data.lists||{})[k]||[]).filter(r=>r&&r.t&&!r.done).map(r=>({rid:mtRid(),t:r.t,done:false,since:r.since||pm.date,...(r.who?{who:r.who}:{}),...(r.due?{due:r.due}:{})})));return {lists,score:"",summary:"",_from:pm.date}}
function mtCarryWb(date){const pm=MTG().filter(m=>m.form==="workbook"&&m.date<date).sort((a,b)=>b.date.localeCompare(a.date))[0];if(!pm)return [];const d=pm.data||{},out=[];
  (d.newb||[]).forEach(r=>{const t=(pm.todos||[]).find(x=>x.rid===r.rid);if(!(t&&t.done)&&r.topic)out.push({rid:mtRid(),task:r.topic+(r.who?" ("+r.who+")":""),how:r.steps||"",status:"Ongoing"})});
  (d.old||[]).forEach(r=>{if(r.status!=="Resolved"&&r.task)out.push({rid:mtRid(),task:r.task,how:r.how||"",status:"Ongoing"})});
  (d.focus||[]).forEach(r=>{if(r.status!=="Done"&&r.focus)out.push({rid:mtRid(),task:"Focus: "+r.focus+(r.action?" — "+r.action:""),how:"",status:""})});return out}
function mtNew(form){const d=MT.day||today();let id=form+"-"+d,m=mtById(id);if(!m){
  m={id,date:d,form,type:form==="round"?"Daily Meeting":form==="workbook"?"Weekly Staff Meeting":"Other",title:form==="round"?"Today’s Round":form==="workbook"?"Weekly Report · Week of "+mtSd(wkStartOf(d)):"",attendees:"",createdAt:new Date().toISOString(),todos:[],notes:"",decisions:"",
    data:form==="round"?mtCarryRound(d):form==="workbook"?{weekOf:wkStartOf(d),kpi:{},old:mtCarryWb(d),wins:[],lessons:[],newb:[],events:[],focus:[],one:"",help:"",owner:"",summary:"",mgr:"",own:""}:null};
  if(form==="note"){m.id=uid("mn");m.title="Meeting note"}MTG().push(m);mtSave(m)}mtPullAg(m);MT.edit=m.id;mtEditor()}
const mtAge=(since,date)=>{if(!since)return "";const n=Math.round((parseD(date)-parseD(since))/864e5);return n>0?`<span class="mtage${n>=3?" late":""}">↻ ${n}d</span>`:""};
/* ----- view ----- */
function mtRoundView(m){const L=m.data.lists||{};return `<div class="mtrg">${ROUNDB.map(([k,l])=>`<div class="mtbox${k==="urgent"?" urg":""}"><h5>${l}</h5>${(L[k]||[]).filter(r=>r.t).length?`<ul class="mtvl">${L[k].filter(r=>r.t).map(r=>`<li class="${r.done?"dn":""}"><button class="mtck${r.done?" on":""}" data-a="mtTog" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" aria-label="Done"></button><span>${esc(r.t)}${r.who?` <i class="mtwho">→ ${esc(r.who)}</i>`:""}${r.due?` <i class="mtdue${!r.done&&r.due<today()?" late":""}">${mtSd(r.due)}</i>`:""}${r.done?"":mtAge(r.since,m.date)}</span></li>`).join("")}</ul>`:'<p class="mut sm" style="margin:0">—</p>'}</div>`).join("")}</div>
  ${m.data.score?`<p class="mtscore">KPI score · <b>${esc(m.data.score)}</b></p>`:""}${m.data.summary?`<div class="mtbox"><h5>Summary</h5><p class="mtpre">${esc(m.data.summary)}</p></div>`:""}`}
function mtWbView(m){const d=m.data||{},k=d.kpi||{},boss=tcBoss();const rate=k.rate||(+k.booked>0&&k.showed!==""?Math.round(+k.showed/+k.booked*100):"");
  const tb=(rows,cols,fn)=>rows&&rows.length?`<div class="list">${rows.map(fn).join("")}</div>`:'<p class="mut sm" style="margin:0">—</p>';
  return `${d.summary?`<div class="mtbox"><h5>Meeting summary</h5><p class="mtpre">${esc(d.summary)}</p></div>`:""}
  <div class="mtkpi">${WKPI.filter(([x])=>boss||!["rev","exp"].includes(x)).map(([x,l])=>`<div><span>${l}</span><b>${esc(x==="rate"?(rate!==""?rate+"%":"—"):(k[x]||"—"))}</b></div>`).join("")}</div>
  <h4 class="mth">Old Business</h4>${tb(d.old,0,r=>`<div class="li"><div class="t"><b>${esc(r.task)}</b>${r.how?`<small>${esc(r.how)}</small>`:""}</div>${r.status?`<span class="tag ${r.status==="Resolved"?"g":"b"}">${esc(r.status)}</span>`:""}</div>`)}
  <div class="grid2 aoeq" style="margin:10px 0"><div class="col"><div><h4 class="mth">★ Wins</h4>${tb(d.wins,0,r=>`<div class="li"><div class="t">${esc(r.t)}</div></div>`)}</div></div><div class="col"><div><h4 class="mth">▲ Lessons</h4>${tb(d.lessons,0,r=>`<div class="li"><div class="t">${esc(r.t)}</div></div>`)}</div></div></div>
  <h4 class="mth">New Business · to-dos</h4>${tb(d.newb,0,r=>{const t=(m.todos||[]).find(x=>x.rid===r.rid)||{};return `<div class="li"><button class="mtck${t.done?" on":""}" data-a="mtTodo" data-id="${m.id}" data-r="${r.rid}" aria-label="Done"></button><div class="t"><b style="${t.done?"text-decoration:line-through;color:var(--mut)":""}">${esc(r.topic)}</b><small>${[r.steps,r.who&&"→ "+r.who,r.due&&"due "+mtSd(r.due)].filter(Boolean).map(esc).join(" · ")}</small></div></div>`})}
  <h4 class="mth">Upcoming events</h4>${tb(d.events,0,r=>`<div class="li"><div class="t"><b>${esc(r.name)}</b><small>${[r.date&&mtSd(r.date),r.goal].filter(Boolean).map(esc).join(" · ")}</small></div></div>`)}
  <h4 class="mth">Top 3 focus</h4>${tb(d.focus,0,r=>`<div class="li"><div class="t"><b>${esc(r.focus)}</b><small>${[r.action,r.who&&"→ "+r.who,r.due&&"due "+mtSd(r.due)].filter(Boolean).map(esc).join(" · ")}</small></div>${r.status?`<span class="tag ${r.status==="Done"?"g":"b"}">${esc(r.status)}</span>`:""}</div>`)}
  <div class="grid2 aoeq" style="margin-top:10px"><div class="col"><div class="mtbox"><h5>★ The One Priority</h5><p class="mtpre">${esc(d.one||"—")}</p></div></div><div class="col"><div class="mtbox"><h5>❓ Help needed</h5><p class="mtpre">${esc(d.help||"—")}</p></div></div></div>
  ${boss&&d.owner?`<div class="mtbox"><h5>📝 Notes for Owner</h5><p class="mtpre">${esc(d.owner)}</p></div>`:""}
  <p class="mut sm">Sign-off · Manager: ${esc(d.mgr||"—")} · Owner: ${esc(d.own||"—")}</p>`}
function mtCard(m){const who=tcName(m.by);return `<div class="card mtcard ${m.form||"note"}"><div class="ch"><div><span class="mttype">${m.form==="round"?"☀️ Today’s Round":m.form==="workbook"?"📊 Weekly Report":"📝 "+esc(m.type||"Note")}</span><h2>${esc(m.title||"Meeting note")}</h2>${m.attendees?`<div class="mut sm">Attended: ${esc(m.attendees)}</div>`:""}</div><div class="row">${mtEditingBy(m.id).length?`<span class="mtwh">✎ ${esc(mtEditingBy(m.id).join(", "))}</span>`:""}<button class="btn sm" data-a="mtEdit" data-id="${m.id}">${mtEditingBy(m.id).length?"Join":"Edit"}</button></div></div>
  ${m.form==="round"?mtRoundView(m):m.form==="workbook"?mtWbView(m):`${m.notes?`<p class="mtpre">${esc(m.notes)}</p>`:""}${m.decisions?`<div class="mtbox"><h5>Decisions</h5><p class="mtpre">${esc(m.decisions)}</p></div>`:""}`}
  <p class="mut sm" style="margin:8px 0 0">${who&&who!=="Former staff"?"Written by "+esc(who)+" · ":""}${m.updatedAt?fmtD(m.updatedAt.slice(0,10),{month:"short",day:"numeric"}):""}</p></div>`}
function aoMeet(){const d=MT.day||today(),t=today(),q=MT.q.trim().toLowerCase();
  const open=[];MTG().forEach(m=>{(m.todos||[]).forEach(x=>{if(!x.done&&x.t)open.push({x,m})});if(m.form==="round")RWHO.forEach(k=>((m.data.lists||{})[k]||[]).forEach(r=>{if(!r.done&&r.who&&r.t&&m.date===(MTG().filter(y=>y.form==="round").map(y=>y.date).sort().pop()))open.push({x:r,m,k})}))});
  open.sort((a,b)=>(a.x.due||"9").localeCompare(b.x.due||"9"));
  const nav=`<div class="row calnav" style="margin-bottom:12px"><button class="btn sm" data-a="mtDay" data-n="-1" aria-label="Previous day">‹</button><b>${fmtD(d,{weekday:"long",month:"short",day:"numeric"})}</b><button class="btn sm" data-a="mtDay" data-n="1" aria-label="Next day">›</button>${d!==t?'<button class="btn sm" data-a="mtDay" data-n="0">↩ Back to today</button>':""}
    <span class="row" style="margin-left:auto;gap:6px"><button class="btn sm mtbr" data-a="mtNew" data-f="round">☀️ + Today’s Round</button><button class="btn sm mtbw" data-a="mtNew" data-f="workbook">📊 + Weekly Report</button><button class="btn sm" data-a="mtNew" data-f="note">+ Note</button></span></div>`;
  const L=MTG().filter(m=>m.date===d).sort((a,b)=>(a.form==="round"?0:1)-(b.form==="round"?0:1));
  const hay=m=>JSON.stringify([m.title,m.attendees,m.notes,m.decisions,m.data,m.todos]).toLowerCase();
  const S=q?MTG().filter(m=>q.split(/\s+/).every(w=>hay(m).includes(w))).sort((a,b)=>b.date.localeCompare(a.date)):[];
  const line=m=>`<button class="li rowb aodl" data-a="mtGo" data-d="${m.date}"><span class="mtpill ${m.form||"note"}">${m.form==="round"?"Round":m.form==="workbook"?"Weekly":"Note"}</span><div class="t"><b>${fmtD(m.date,{weekday:"short",month:"short",day:"numeric"})} · ${esc(m.title||"")}</b><small>${esc(String(m.form==="round"?(m.data.summary||Object.values(m.data.lists||{}).flat().map(r=>r.t).slice(0,3).join(" · ")):m.form==="workbook"?(m.data.one?"★ "+m.data.one:""):m.notes||"").slice(0,110))}</small></div><span class="mut">›</span></button>`;
  const daily=MTG().filter(m=>m.form==="round").sort((a,b)=>b.date.localeCompare(a.date)).slice(0,7),weekly=MTG().filter(m=>m.form==="workbook").sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  return `<div class="card"><input class="inp" data-in="mtQ" placeholder="Search meeting notes, to-dos, names…" value="${esc(MT.q)}" aria-label="Search meeting notes">${q?`<div class="list" style="margin-top:8px">${S.slice(0,30).map(line).join("")||'<p class="mut sm" style="margin:6px 0 0">No match.</p>'}</div>`:""}</div>
  ${nav}${L.length?L.map(mtCard).join(""):`<div class="card mut" style="text-align:center;padding:26px">No meeting notes for this day yet.</div>`}
  <div class="grid2 aoeq"><div class="col"><div class="card"><div class="ch"><h2>☀️ Recent rounds</h2></div><div class="list">${daily.map(line).join("")||'<p class="mut sm">None yet.</p>'}</div></div></div><div class="col"><div class="card"><div class="ch"><h2>📊 Weekly reports</h2></div><div class="list">${weekly.map(line).join("")||'<p class="mut sm">None yet.</p>'}</div></div></div></div>`}
/* ----- editor (side panel, saves as you type) ----- */
function mtRowIn(m,k,r,cols){return `<div class="mtrow" data-r="${r.rid}">${cols.map(([c,ph])=>ph==="date"?`<input type="date" class="inp mtd" data-in="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="${c}" value="${esc(r[c]||"")}" aria-label="Date">`:ph.startsWith("sel:")?`<select data-ch="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="${c}" aria-label="Status"><option value="">Status</option>${ph.slice(4).split(",").map(o=>`<option ${r[c]===o?"selected":""}>${o}</option>`).join("")}</select>`:`<textarea rows="1" class="inp mtt" data-in="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="${c}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">${esc(r[c]||"")}</textarea>`).join("")}<button class="btn sm ghost" data-a="mtRm" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" aria-label="Remove">✕</button></div>`}
function mtEditor(quiet){const m=mtById(MT.edit);if(!m)return;MT.sig=JSON.stringify([m.data,m.title,m.attendees,m.notes,m.decisions]);const d=m.data||{};let body="";
  if(m.form==="round"){const L=d.lists;body=(d._from?`<p class="mut sm">↻ Unchecked items carried over from ${mtSd(d._from)}.</p>`:"")+ROUNDB.map(([k,l,h])=>`<div class="mtbox${k==="urgent"?" urg":""}"><h5>${l}</h5>${k==="alert"?`<div style="text-align:center;margin:-2px 0 8px"><button class="btn sm blu" data-a="mtAlert" data-id="${m.id}">↻ Fill from Kickly</button></div>`:""}${h?`<p class="mut sm" style="margin:-4px 0 6px;text-align:center">${h}</p>`:""}${(L[k]||[]).map(r=>`<div class="mtrow" data-r="${r.rid}"><input type="checkbox" data-ch="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="done" ${r.done?"checked":""} aria-label="Done"><textarea rows="1" class="inp mtt" data-in="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="t" aria-label="Item">${esc(r.t||"")}</textarea>${RWHO.includes(k)?`<input class="inp mtw" placeholder="👤 Who" data-in="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="who" value="${esc(r.who||"")}"><input type="date" class="inp mtd" data-in="mtF" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" data-c="due" value="${esc(r.due||"")}" aria-label="Due">`:""}${mtAge(r.since,m.date)}<button class="btn sm ghost" data-a="mtRm" data-id="${m.id}" data-k="${k}" data-r="${r.rid}" aria-label="Remove">✕</button></div>`).join("")}<button class="btn sm ghost mtadd" data-a="mtAdd" data-id="${m.id}" data-k="${k}">+ Add</button></div>`).join("")+
    `<div class="owgrid"><label>KPI · total score<input class="inp" data-in="mtV" data-id="${m.id}" data-k="score" value="${esc(d.score||"")}"></label></div><label class="mut sm">Summary<textarea data-in="mtV" data-id="${m.id}" data-k="summary" style="min-height:90px">${esc(d.summary||"")}</textarea></label>`}
  else if(m.form==="workbook"){const k=d.kpi||{},boss=tcBoss();body=`<p class="mtconf">Weekly Report · fill out before Thursday’s staff meeting. Keep answers short and clear.</p>
    <div class="owgrid"><label>Week of<input type="date" class="inp" data-in="mtV" data-id="${m.id}" data-k="weekOf" value="${esc(d.weekOf||"")}"></label></div>
    <div class="ch" style="margin-top:12px"><h3 class="pmon" style="margin:0">2. KPIs</h3><button class="btn sm blu" data-a="mtKpi" data-id="${m.id}">↻ Fill from Kickly</button></div>
    <div class="mtkpi ed">${WKPI.filter(([x])=>boss||!["rev","exp"].includes(x)).map(([x,l])=>`<label><span>${l}</span><input class="inp" inputmode="decimal" data-in="mtK" data-id="${m.id}" data-k="${x}" value="${esc(k[x]||"")}"></label>`).join("")}</div>`+
    WSEC.map(([s,l,h])=>`<h3 class="pmon">${l}${h?` <small class="mut">· ${h}</small>`:""}</h3>${(d[s]||[]).map(r=>mtRowIn(m,s,r,WCOLS[s])).join("")}<button class="btn sm ghost mtadd" data-a="mtAdd" data-id="${m.id}" data-k="${s}">+ Add</button>`).join("")+
    `<div class="owgrid"><label>★ The One Priority<textarea data-in="mtV" data-id="${m.id}" data-k="one">${esc(d.one||"")}</textarea></label><label>❓ Help needed<textarea data-in="mtV" data-id="${m.id}" data-k="help">${esc(d.help||"")}</textarea></label></div>
    <label class="mut sm">📝 Notes for Owner (only the owner sees these on the saved report)<textarea data-in="mtV" data-id="${m.id}" data-k="owner">${esc(d.owner||"")}</textarea></label>
    <label class="mut sm">8. Meeting summary<textarea data-in="mtV" data-id="${m.id}" data-k="summary" style="min-height:100px">${esc(d.summary||"")}</textarea></label>
    <div class="owgrid"><label>Manager sign-off<input class="inp" data-in="mtV" data-id="${m.id}" data-k="mgr" value="${esc(d.mgr||"")}"></label><label>Owner sign-off<input class="inp" data-in="mtV" data-id="${m.id}" data-k="own" value="${esc(d.own||"")}"></label></div>`}
  else body=`<label class="mut sm">Notes<textarea data-in="mtM" data-id="${m.id}" data-k="notes" style="min-height:160px">${esc(m.notes||"")}</textarea></label><label class="mut sm">Decisions<textarea data-in="mtM" data-id="${m.id}" data-k="decisions" style="min-height:70px">${esc(m.decisions||"")}</textarea></label>`;
  const y=$("#pan").scrollTop,html=(`<div class="ch"><h2>${m.form==="round"?"Today’s Round":m.form==="workbook"?"Weekly Report":"Meeting note"}</h2><div class="row"><span class="mut sm" id="mtSaved"></span><button class="btn sm pri" data-a="mtDone">Done</button></div></div><div class="mtlive" id="mtLive"></div>
   <div class="owgrid" style="margin-top:0"><label>Date<input type="date" class="inp" data-ch="mtDate" data-id="${m.id}" value="${m.date}"></label><label>Title<input class="inp" data-in="mtM" data-id="${m.id}" data-k="title" value="${esc(m.title||"")}"></label></div>
   <label class="mut sm">Who attended<input class="inp" data-in="mtM" data-id="${m.id}" data-k="attendees" value="${esc(m.attendees||"")}" placeholder="e.g. Master Woo, Master Kim, Mr. Jordan"></label>
   ${body}<div class="row" style="margin-top:14px">${tcBoss()?`<button class="btn ghost" data-a="mtDel" data-id="${m.id}" style="color:var(--red)">Delete note</button>`:""}<button class="btn pri sp" data-a="mtDone">Done</button></div>`);
  const pan=$("#pan"),same=$("#ov").classList.contains("on")&&pan.dataset.mt===m.id;
  /* someone else typed: only change the boxes that changed, so nothing moves under your fingers */
  if(quiet&&same&&mtPatch(html))return mtPresLine();
  const anc=same?mtAnchor():null;
  if(same){pan.innerHTML=html}else{panel(html);pan.dataset.mt=m.id;const a=document.activeElement;if(a&&a.closest&&a.closest("#pan")&&a.tagName==="BUTTON")a.blur()}
  pan.classList.add("panw");pan.querySelectorAll("textarea.mtt").forEach(mtFit);pan.scrollTop=y;if(anc)mtAnchorBack(anc);mtPresLine();if(!quiet)mtPres(null,0)}
const mtKey=x=>[x.dataset.in||x.dataset.ch||x.dataset.a||"",x.dataset.k,x.dataset.r||"",x.dataset.c||""].join("|");
function mtPatch(html){const pan=$("#pan"),t=document.createElement("div");t.innerHTML=html;const A=[...pan.querySelectorAll("[data-k]")],B=[...t.querySelectorAll("[data-k]")];
  if(A.length!==B.length||A.some((x,i)=>x.tagName!==B[i].tagName||mtKey(x)!==mtKey(B[i])))return false;
  const act=document.activeElement;A.forEach((x,i)=>{if(x===act)return;const b=B[i];if(x.type==="checkbox"){if(x.checked!==b.checked)x.checked=b.checked;return}if(!/INPUT|TEXTAREA|SELECT/.test(x.tagName))return;
    const v=b.value;if(x.value!==v){x.value=v;if(x.classList.contains("mtt"))mtFit(x)}});
  /* row look (done / struck through) follows the new copy too */
  const RA=[...pan.querySelectorAll(".mtrow,[data-r]")],RB=[...t.querySelectorAll(".mtrow,[data-r]")];if(RA.length===RB.length)RA.forEach((x,i)=>{if(x.className!==RB[i].className)x.className=RB[i].className});return true}
/* keep the box you were looking at in the same spot after the list changes */
function mtAnchor(){const pan=$("#pan"),top=pan.getBoundingClientRect().top,a=document.activeElement;let el=a&&a.closest&&a.closest("#pan")&&a.dataset&&a.dataset.k?a:[...pan.querySelectorAll("[data-k]")].find(x=>x.getBoundingClientRect().top>=top);return el?{k:mtKey(el),off:el.getBoundingClientRect().top-top}:null}
function mtAnchorBack(an){const pan=$("#pan"),el=[...pan.querySelectorAll("[data-k]")].find(x=>mtKey(x)===an.k);if(el)pan.scrollTop+=el.getBoundingClientRect().top-pan.getBoundingClientRect().top-an.off}
const mtFit=el=>{el.style.height="auto";el.style.height=(el.scrollHeight+2)+"px"};
const mtRowOf=(m,k,rid)=>(m.form==="round"?m.data.lists[k]:m.data[k]).find(r=>r.rid===rid);
IN.mtF=t=>{const m=mtById(t.dataset.id),r=m&&mtRowOf(m,t.dataset.k,t.dataset.r);if(!r)return;r[t.dataset.c]=t.type==="checkbox"?t.checked:t.value;r.u=Date.now();if(t.classList.contains("mtt"))mtFit(t);mtPres(t,1);mtSave(m)};
IN.mtV=t=>{const m=mtById(t.dataset.id);m.data[t.dataset.k]=t.value;mtStamp(m,"d."+t.dataset.k);mtPres(t,1);mtSave(m)};
IN.mtK=t=>{const m=mtById(t.dataset.id);(m.data.kpi=m.data.kpi||{})[t.dataset.k]=t.value.trim();mtStamp(m,"k."+t.dataset.k);mtPres(t,1);mtSave(m)};
IN.mtM=t=>{const m=mtById(t.dataset.id);m[t.dataset.k]=t.value;mtStamp(m,"m."+t.dataset.k);mtPres(t,1);mtSave(m)};
IN.mtDate=t=>{const m=mtById(t.dataset.id);if(!t.value)return;m.date=t.value;MT.day=t.value;mtSave(m)};
P.mtAdd=d=>{const m=mtById(d.id),r={rid:mtRid(),u:Date.now()};if(m.form==="round"){r.t="";r.done=false;(m.data.lists[d.k]=m.data.lists[d.k]||[]).push(r)}else(m.data[d.k]=m.data[d.k]||[]).push(r);mtSave(m);mtEditor();const el=document.querySelector(`#pan .mtrow[data-r="${r.rid}"] textarea`);if(el)el.focus()};
P.mtRm=d=>{const m=mtById(d.id),A=m.form==="round"?m.data.lists[d.k]:m.data[d.k],i=A.findIndex(r=>r.rid===d.r);if(i>=0)A.splice(i,1);(m._del=m._del||{})[d.r]=Date.now();mtSave(m);mtEditor()};
function alertPlain(){const t=today(),act=ACT(),bill=canP("billing"),by=new Map(),add=(st,w)=>{if(!by.has(st.id))by.set(st.id,{s:st,w:[]});by.get(st.id).w.push(w)};
  act.filter(isMIA).forEach(st=>{const lv=(lastVisit(st)||st.joined||st.since||"").slice(0,10);add(st,lv?`Absent ${daysAgo(lv)} days`:"No classes yet")});
  act.forEach(st=>{const e=memEnd(st);if(!e||e>addDays(t,30)||e<addDays(t,-30))return;const n=-daysAgo(e);add(st,n<0?`Membership expired ${-n} days ago`:n===0?"Membership ends today":`Membership ends ${fmtD(e)}`)});
  if(bill){const due={};INV().filter(i=>!i.void&&invLeft(i)>0&&(i.due||i.date)<t).forEach(i=>{due[i.sid]=(due[i.sid]||0)+invLeft(i)});act.forEach(st=>billDues(st).filter(x=>x.k<t.slice(0,7)).forEach(x=>{due[st.id]=(due[st.id]||0)+x.left}));
    Object.entries(due).forEach(([id,amt])=>{const st=byId(id);if(st&&amt>0)add(st,`Payment past due ${money(amt)}`)});act.filter(st=>isDecl(st)).forEach(st=>add(st,"Payment declined"))}
  D.S.filter(rfOn).forEach(st=>add(st,"🚩 Red flag"+((st.rf.why||[]).length?": "+st.rf.why.join(", "):"")));
  const sn=st=>`${(st.first||"").trim()} ${((st.last||"").trim()[0]||"")}${st.last?".":""}`.trim();
  return [...by.values()].map(({s:st,w})=>({key:sn(st),t:`${sn(st)} — ${w.join(" · ")}`}))}
P.mtAlert=d=>{const m=mtById(d.id),L=m.data.lists.alert=m.data.lists.alert||[],A=alertPlain();let add=0,upd=0;
  A.forEach(x=>{const r=L.find(y=>(y.t||"").startsWith(x.key+" —"));if(r){if(!r.done&&r.t!==x.t){r.t=x.t;upd++}}else{L.push({rid:mtRid(),t:x.t,done:false,since:m.date,u:Date.now()});add++}});
  mtSave(m);mtEditor();toast(A.length?`Alert list: ${add} added${upd?`, ${upd} updated`:""}.`:"No alert students right now 🎉")};
P.mtKpi=d=>{const m=mtById(d.id),a=m.data.weekOf||wkStartOf(m.date),b=addDays(a,6),C=kpCalc(a,b),k=m.data.kpi=m.data.kpi||{};Object.assign(k,{active:String(C.act),newst:String(C.nw),cancel:String(C.drop),leads:String(C.leads),booked:String(C.trials),showed:String(C.showed),rate:C.rate==null?"":String(C.rate)});if(tcBoss())k.rev=String(Math.round(C.rev));mtSave(m);mtEditor();toast(`KPIs filled from Kickly for ${mtSd(a)} – ${mtSd(b)}.`)};
P.mtDone=()=>{clearTimeout(MT.t);save();MT.edit=null;mtPresClear();closePanel();render()};
P.mtDel=d=>{if(!confirm("Delete this meeting note?"))return;const i=MTG().findIndex(m=>m.id===d.id);const [x]=MTG().splice(i,1);save();MT.edit=null;closePanel();render();toast("Note deleted.",()=>{MTG().push(x);save();render()})};
P.mtNew=d=>mtNew(d.f);P.mtEdit=d=>{MT.edit=d.id;mtPullAg(mtById(d.id));mtEditor()};
P.mtTog=d=>{const m=mtById(d.id),r=m&&mtRowOf(m,d.k,d.r);if(!r)return;r.done=!r.done;r.u=Date.now();mtSave(m);clearTimeout(MT.t);save();const y=scrollY;render();scrollTo(0,y)};
P.mtTodo=d=>{const m=mtById(d.id),t=(m.todos||[]).find(x=>x.rid===d.r);if(!t)return;t.done=!t.done;t.u=Date.now();m.updatedAt=new Date().toISOString();save();const y=scrollY;render();scrollTo(0,y)};
P.mtDay=d=>{MT.day=+d.n?addDays(MT.day||today(),+d.n):null;render()};P.mtGo=d=>{MT.day=d.d;MT.q="";render();scrollTo(0,0)};
IN.mtQ=t=>{MT.q=t.value;const p=t.selectionStart;render();const n=$("[data-in=mtQ]");if(n){n.focus();n.setSelectionRange(p,p)}};
P.mtImp=()=>{const f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.onchange=()=>{const x=f.files[0];if(!x)return;const r=new FileReader();r.onload=()=>{let j;try{j=JSON.parse(r.result)}catch(e){return toast("That file couldn’t be read.")}if(j.kind!=="ama-meetings")return toast("That isn’t a meeting notes file.");
  let n=0;j.meetings.forEach(m=>{const i=MTG().findIndex(y=>y.id===m.id);if(i>=0)MTG()[i]=m;else MTG().push(m);n++});save();render();toast(`Brought in ${n} meeting notes.`)};r.readAsText(x)};f.click()};

/* ----- live co-editing for meeting notes ----- */
const mtStamp=(m,k)=>{(m._fu=m._fu||{})[k]=Date.now()};
function mtMergeList(L,R,del){const out=[],seen=new Set(),Lm={};(L||[]).forEach(r=>{if(r&&r.rid)Lm[r.rid]=r});
  (R||[]).forEach(r=>{if(!r)return;if(!r.rid){out.push(r);return}if(del[r.rid])return;const l=Lm[r.rid];out.push(l&&(l.u||0)>(r.u||0)?l:r);seen.add(r.rid)});
  (L||[]).forEach(r=>{if(r&&r.rid&&!seen.has(r.rid)&&!del[r.rid])out.push(r)});return out}
function mtMerge(l,r){if(!l||!r||l.form!==r.form)return r;const del=Object.assign({},r._del||{},l._del||{}),fu=Object.assign({},r._fu||{}),lf=l._fu||{},out=JSON.parse(JSON.stringify(r));out._del=del;
  Object.keys(lf).forEach(k=>{if((lf[k]||0)>(fu[k]||0)){fu[k]=lf[k];const [t,f]=[k.slice(0,1),k.slice(2)];if(t==="m")out[f]=l[f];else if(t==="d")out.data[f]=l.data[f];else if(t==="k"){out.data.kpi=out.data.kpi||{};out.data.kpi[f]=(l.data.kpi||{})[f]}}});out._fu=fu;
  if(out.form==="round"){const LL=l.data.lists||{},RL=out.data.lists||(out.data.lists={});new Set([...Object.keys(LL),...Object.keys(RL)]).forEach(k=>RL[k]=mtMergeList(LL[k],RL[k],del))}
  else if(out.form==="workbook"){["old","wins","lessons","newb","events","focus"].forEach(k=>out.data[k]=mtMergeList(l.data[k],out.data[k],del));out.todos=mtMergeList(l.todos,out.todos,del)}
  return out}
/* refresh the open editor and the presence line when someone else changes the note */
function mtLive(){const pan=$("#ov");if(!MT.edit||!pan.classList.contains("on")||!$("#mtLive")){if(view==="aone"&&AO.tab==="meet"&&!pan.classList.contains("on"))return;return}
  const m=mtById(MT.edit);if(!m)return;const a=document.activeElement,key=a&&a.dataset?[a.dataset.in||a.dataset.ch,a.dataset.k,a.dataset.r||"",a.dataset.c||""].join("|"):"",s0=a&&a.selectionStart,s1=a&&a.selectionEnd,val=a&&a.value;
  const sig=JSON.stringify([m.data,m.title,m.attendees,m.notes,m.decisions]);if(sig!==MT.sig){MT.sig=sig;mtEditor(true);if(!key&&document.activeElement)document.activeElement.blur();
    if(key){const el=[...document.querySelectorAll("#pan [data-k]")].find(x=>[x.dataset.in||x.dataset.ch,x.dataset.k,x.dataset.r||"",x.dataset.c||""].join("|")===key);if(el){if(val!=null&&el.value!==val&&el.type!=="checkbox"){el.value=val;el.dispatchEvent(new Event("input",{bubbles:true}))}el.focus();try{el.setSelectionRange(s0,s1)}catch(e){}}}}
  mtPresLine()}
/* presence: who else has this note open, and where they are typing */
const PRES=()=>D.pres||(D.pres=[]);let mtPT=0;
function mtWhere(el){const b=el.closest(".mtbox");if(b&&b.querySelector("h5"))return b.querySelector("h5").textContent;let h=el.closest(".mtrow");while(h&&!h.matches("h3.pmon"))h=h.previousElementSibling;if(h)return h.textContent.split("·")[0].trim();const lab=el.closest("label");return lab?(lab.childNodes[0]||{}).textContent?.trim().slice(0,40)||"":""}
function mtPres(el,typing){if(!CLOUD||!MT.edit)return;const id=tcMe(),now=Date.now();let p=PRES().find(x=>x.id===id);if(!p){p={id};PRES().push(p)}const w=el?mtWhere(el):p.where;
  if(p.mid===MT.edit&&p.where===w&&now-(p.ts||0)<4000&&!(typing&&now-(p.tt||0)>8000))return;Object.assign(p,{name:me()?.name||"Someone",mid:MT.edit,where:w||"",ts:now,...(typing?{tt:now}:{})});clearTimeout(mtPT);mtPT=setTimeout(save,300)}
function mtPresClear(){const p=PRES().find(x=>x.id===tcMe());if(p&&p.mid){p.mid="";p.ts=Date.now();save()}}
function mtPresLine(){const el=$("#mtLive");if(!el)return;const now=Date.now(),O=PRES().filter(p=>p.id!==tcMe()&&p.mid===MT.edit&&now-(p.ts||0)<90000);
  el.innerHTML=CLOUD?`<span class="mtdot"></span><b>Live</b>${O.length?O.map(p=>now-(p.tt||0)<12000?`<span class="mtwh">✎ ${esc(p.name)}${p.where?" · "+esc(p.where):""}</span>`:`<span class="mtin">${esc(p.name)}</span>`).join(""):'<span class="mut">Only you right now</span>'}`:""}
const mtEditingBy=id=>{const now=Date.now();return PRES().filter(p=>p.id!==tcMe()&&p.mid===id&&now-(p.ts||0)<90000).map(p=>p.name)};
setInterval(()=>{if(MT.edit&&$("#mtLive")){mtPres(null,0);mtPresLine()}},20000);
document.addEventListener("focusin",e=>{if(MT.edit&&e.target.closest&&e.target.closest("#pan"))mtPres(e.target,0)});

/* ================= BILLING (student profile) ================= */
/* Invoices + payments in one place. Card charging and autopay come later through the payment processor (BASYS or Stripe). */
const INV=()=>D.inv||(D.inv=[]);
const BIL={f:"all",ln:{},how:{},disc:{},due:{},meth:{},note:{},cr:{}};
const QI0=[["Belt test fee",60],["Uniform",45],["Sparring gear",120],["Camp day",75]];
const qItems=()=>Array.isArray(D.cfg.qitems)&&D.cfg.qitems.length?D.cfg.qitems:QI0.map(([n,p])=>({n,p}));
const money2=n=>"$"+(+n||0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const invSub=i=>(i.items||[]).reduce((a,x)=>a+(+x.q||1)*(+x.p||0),0);
const invTotal=i=>Math.max(0,invSub(i)-(+i.disc||0)-(+i.cr||0));
const invPaid=i=>D.pays.filter(p=>p.inv===i.id).reduce((a,p)=>a+(+p.amount||0),0);
const invLeft=i=>Math.max(0,Math.round((invTotal(i)-invPaid(i))*100)/100);
function invStat(i){if(i.void)return {k:"void",l:"Void"};if(invLeft(i)<=0)return {k:"paid",l:"Paid"};const d=-daysAgo(i.due||i.date);if(d<0)return {k:"late",l:`Overdue ${-d} day${d===-1?"":"s"}`};if(d<=3)return {k:"soon",l:d===0?"Due today":`Due in ${d} day${d===1?"":"s"}`};return {k:"open",l:"Open"}}
const invTitle=i=>(i.items||[]).map(x=>x.n+((+x.q||1)>1?` ×${x.q}`:"")).join(", ")||"Invoice";
const invNo=()=>INV().reduce((a,i)=>Math.max(a,+i.no||0),1000)+1;
const billMonths=s=>[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}).filter(k=>!s.joined||k>=s.joined.slice(0,7));
function billDues(s){if(!D.cfg.duesOn)return [];const m=memOf(s),due=sDue(s);if(!due||stat(s)!=="active")return [];return billMonths(s).map(k=>({k,left:due-paidFor(s.id,k)})).filter(x=>x.left>0)}
function billBalance(s){return INV().filter(i=>i.sid===s.id&&!i.void).reduce((a,i)=>a+invLeft(i),0)+billDues(s).reduce((a,x)=>a+x.left,0)}

function billTab(s){if(!canP("billing"))return '<div class="card"><p class="mut" style="margin:0">Only the owner and managers can see billing.</p></div>';
  const m=memOf(s),yr=today().slice(0,4),pays=D.pays.filter(p=>p.sid===s.id),inv=INV().filter(i=>i.sid===s.id),dues=billDues(s),bal=billBalance(s),openN=inv.filter(i=>!i.void&&invLeft(i)>0).length+dues.length;
  const paidYr=pays.filter(p=>(p.date||"").slice(0,4)===yr);
  const rows=[];
  inv.forEach(i=>{const st=invStat(i);rows.push({d:i.date,f:st.k==="paid"?"paid":st.k==="void"?"void":"open",h:`<div class="btr" data-a="invOpen" data-id="${i.id}" tabindex="0"><span class="bd">${fmtD(i.date)}</span><span class="bt"><b>${esc(invTitle(i))}</b><small>Invoice #${i.no} · ${st.k==="paid"?"paid":"due "+fmtD(i.due||i.date)}${i.sent?" · emailed":""}</small></span><span><span class="bst ${st.k}">${st.l}</span></span><span class="ba">${money2(st.k==="paid"||st.k==="void"?invTotal(i):invLeft(i))}</span><span class="bx"><button class="btn sm ghost" data-a="invOpen" data-id="${i.id}">Open</button></span></div>`})});
  pays.filter(p=>!p.inv).forEach(p=>rows.push({d:p.date,f:"paid",h:`<div class="btr"><span class="bd">${fmtD(p.date)}</span><span class="bt"><b>${p.month?"Monthly tuition · "+fmtD(p.month+"-01",{month:"long"}):esc(p.note||"Payment")}</b><small>${esc(p.method||"")}</small></span><span><span class="bst paid">Paid</span></span><span class="ba">${money2(p.amount)}</span><span class="bx"><button class="btn sm ghost" data-a="rcptPrint" data-id="${p.id}">Receipt</button></span></div>`}));
  dues.forEach(x=>{const cur=x.k===today().slice(0,7);rows.push({d:x.k+"-01",f:"open",h:`<div class="btr"><span class="bd">${fmtD(x.k+"-01")}</span><span class="bt"><b>Monthly tuition · ${fmtD(x.k+"-01",{month:"long"})}</b><small>${esc(s.mem||"")}</small></span><span><span class="bst ${cur?"soon":"late"}">${cur?"Due this month":"Unpaid"}</span></span><span class="ba">${money2(x.left)}</span><span class="bx"><button class="btn sm pri" data-a="markPaid" data-id="${s.id}" data-m="${x.k}">Record</button></span></div>`})});
  if(!D.cfg.duesOn)rows.push({d:"0000",f:"open",h:`<div class="bdoff"><span>Monthly tuition isn’t tracked in Kickly yet.</span>${tcBoss()?`<button class="btn sm" data-a="duesOn">Start tracking tuition</button>`:""}</div>`});
  rows.sort((a,b)=>b.d.localeCompare(a.d));const F=BIL.f,shown=rows.filter(r=>F==="all"||r.f===F);
  return `<div class="bsum">
    <div class="bk"><small>Plan</small><b>${m?esc(m.name):"No plan"}</b><span>${recActive(s)?`Recurring ${money2(recTotal(s))}/mo`:m?memSum(m):"Set a membership"} · <a href="#" data-a="editStudent" data-id="${s.id}">Change</a></span></div>
    <div class="bk"><small>Payment method</small>${pmOf(s)?`<b style="font-size:16px">${pmTxt(pmOf(s))}</b><span>${(pcOf(s)||{}).status==="failed"?`<span style="color:var(--red)">Last payment failed</span> · `:""}${DP().on&&m&&mDue(m)?`${money(sDue(s))}/mo · `:""}<label class="aut"><input type="checkbox" data-ch="autoPay" data-id="${s.id}" ${s.auto?"checked":""}> Autopay</label></span><span class="pmact"><a href="#" data-a="payLink" data-id="${s.id}" data-send="1">Email new link</a> · <a href="#" data-a="payLink" data-id="${s.id}">Copy</a> · <a href="#" data-a="payDesk" data-id="${s.id}">Enter at desk</a> · <a href="#" data-a="payRm" data-id="${s.id}" style="color:var(--red)">Remove</a></span>`:CLOUD?`${(pcOf(s)||{}).pend?`<b style="font-size:15px">${pmTxt(pcOf(s).pend)}</b><span style="color:var(--warn,#b45309)">Verifying bank · the family confirms a small test deposit in 1–2 business days (Stripe emails them)</span>`:(pcOf(s)||{}).status==="failed"&&(pcOf(s)||{}).fail?`<b class="mut">Not set up</b><span style="color:var(--red)">${esc(pcOf(s).fail)}</span>`:`<b class="mut">Not set up</b>`}<span class="pmact"><button class="btn sm pri" data-a="payLink" data-id="${s.id}" data-send="1">📨 Send setup link</button><button class="btn sm" data-a="payLink" data-id="${s.id}">🔗 Copy</button><button class="btn sm" data-a="payDesk" data-id="${s.id}">🖥️ Enter at desk</button><button class="btn sm ghost" data-a="payRefresh" data-id="${s.id}" title="Already entered? Ask Stripe again">↻ Check again</button></span>${DP().on&&m&&mDue(m)?`<span>Until then: <span class="seg dpseg" role="group" aria-label="Payment method">${[["ach","Bank"],["card","Card"]].map(([k,l])=>`<button type="button" data-a="payBy" data-id="${s.id}" data-k="${k}" aria-pressed="${payBy(s)===k}">${l}</button>`).join("")}</span></span>`:""}`:`<b class="mut">Not set up</b><span>Online payments work on the live Kickly</span>`}</div>
    <div class="bk ${bal>0?"due":"ok"}"><small>Balance due</small><b>${money2(bal)}</b><span>${openN?`${openN} open item${openN>1?"s":""}`:"All paid up"}</span></div>
    <div class="bk${crOf(s)>0?" ok":""}"><small>Credit</small><b>${money2(crOf(s))}</b><span><a href="#" data-a="crOpen" data-id="${s.id}">Add / remove</a> · <a href="#" data-a="prOpen" data-id="${s.id}" data-mode="leave">Prorate</a></span></div>
    <div class="bk"><small>Paid this year</small><b>${money2(paidYr.reduce((a,p)=>a+(+p.amount||0),0))}</b><span>${paidYr.length} payment${paidYr.length===1?"":"s"}</span></div></div>
  <div class="bw">${billForm(s)}${recCard(s)}</div>
  <div class="card bcard"><div class="bh"><h2>Invoices & payments</h2>${[["all","All"],["open","Open"],["paid","Paid"]].map(([k,l])=>`<button class="bchip${F===k?" on":""}" data-a="blF" data-f="${k}">${l}</button>`).join("")}</div>
    ${shown.length?shown.map(r=>r.h).join(""):'<p class="mut" style="padding:16px;margin:0">Nothing here yet.</p>'}</div>`}

function billForm(s){const id=s.id,L=BIL.ln[id]||(BIL.ln[id]=[]),how=BIL.how[id]||"invoice",disc=+BIL.disc[id]||0,sub=L.reduce((a,x)=>a+(+x.q||1)*(+x.p||0),0),crU=BIL.cr[id]?Math.min(crOf(s),Math.max(0,sub-disc)):0,tot=Math.max(0,sub-disc-crU);
  const sibs=sibsOf(s).filter(x=>stat(x)==="active"),m=memOf(s),sibPct=m?(+m.sib||0):0;
  return `<div class="card bnew"><h2>Quick payment</h2><p class="mut sm" style="margin:-6px 0 10px">Charge now, send an invoice, record cash — or set it to repeat.</p>
  
  <div class="blbl">Quick items <a href="#" data-a="qiEdit">Edit</a></div>
  <div class="bpre">${qItems().map((q,i)=>`<button data-a="blAdd" data-id="${id}" data-i="${i}">${esc(q.n)} ${money(q.p)}</button>`).join("")}<button data-a="prOpen" data-id="${id}" data-mode="back">⚖️ Prorate</button><button data-a="blAdd" data-id="${id}" data-i="-1">+ Custom</button>${m&&sDue(s)>0?`<button data-a="blAdd" data-id="${id}" data-i="-2">Monthly tuition ${money(sDue(s))}</button>`:""}</div>
  ${L.length?L.map((x,i)=>`<div class="bli"><input class="inp" data-in="blLn" data-id="${id}" data-i="${i}" data-k="n" value="${esc(x.n)}" placeholder="Item" aria-label="Item"><input class="inp q" type="number" min="1" data-in="blLn" data-id="${id}" data-i="${i}" data-k="q" value="${x.q||1}" aria-label="Quantity"><input class="inp p" type="number" min="0" step="0.01" data-in="blLn" data-id="${id}" data-i="${i}" data-k="p" value="${x.p}" aria-label="Price"><button class="bxl" data-a="blRm" data-id="${id}" data-i="${i}" aria-label="Remove">✕</button></div>`).join(""):'<p class="mut sm" style="margin:6px 0 2px">Tap an item above to start.</p>'}
  ${L.length?`<div class="bli disc"><span>Discount${sibs.length&&sibPct?` <a href="#" data-a="blSib" data-id="${id}" data-p="${sibPct}">family ${sibPct}%</a>`:""}</span><input class="inp p" type="number" min="0" step="0.01" data-in="blDisc" data-id="${id}" value="${disc||""}" placeholder="0.00" aria-label="Discount"><span></span></div>${crOf(s)>0?`<label class="bli crl"><span><input type="checkbox" data-ch="blCr" data-id="${id}" ${BIL.cr[id]?"checked":""}> Use credit <span class="mut sm">(${money2(crOf(s))} available)</span></span><b style="color:var(--ok)">${crU?"−"+money2(crU):""}</b><span></span></label>`:""}
  <div class="btot"><span>Total</span><b id="blTot">${money2(tot)}</b></div>
  <div class="blbl">How</div><div class="bhow">
    ${pmOf(s)?`<div class="o${how==="charge"?" on":""}" role="radio" tabindex="0" aria-checked="${how==="charge"}" data-a="blHow" data-id="${id}" data-h="charge"><span class="rd"></span><span>Charge ${esc(pmTxt(pmOf(s)))} now<em>Paid on the saved ${pmOf(s).type==="us_bank_account"?"bank account":"card"} · receipt from Stripe</em></span></div>`:`<div class="o dis" aria-disabled="true"><span class="rd"></span><span>Charge card now<em>Send a payment setup link first (Payment method above)</em></span></div>`}
    <div class="o${how==="invoice"?" on":""}" role="radio" tabindex="0" aria-checked="${how==="invoice"}" data-a="blHow" data-id="${id}" data-h="invoice"><span class="rd"></span><span>Send invoice<em>${s.email?"Email to "+esc(s.email):"No email on file — you can print it"} · due in <input class="inp dd" type="number" min="0" max="90" data-in="blDue" data-id="${id}" value="${BIL.due[id]??7}" aria-label="Days until due"> days</em></span></div>
    <div class="o${how==="person"?" on":""}" role="radio" tabindex="0" aria-checked="${how==="person"}" data-a="blHow" data-id="${id}" data-h="person"><span class="rd"></span><span>Paid in person<em>${how==="person"?`<select class="inp" data-ch="blMeth" data-id="${id}">${["Cash","Check","Card at desk","Zelle / Venmo"].map(x=>`<option ${BIL.meth[id]===x?"selected":""}>${x}</option>`).join("")}</select>`:"Cash, check or card at the desk — just record it"}</em></span></div>
    <div class="o${how==="repeat"?" on":""}" role="radio" tabindex="0" aria-checked="${how==="repeat"}" data-a="blHow" data-id="${id}" data-h="repeat"><span class="rd"></span><span>Repeat on a schedule<em>Weekly, monthly… ${pmOf(s)?"autopay or invoice":"emailed invoice, or autopay once a card is saved"} — shows under Recurring billing</em></span></div></div>
  <input class="inp" style="margin-top:8px" data-in="blNote" data-id="${id}" value="${esc(BIL.note[id]||"")}" placeholder="Note for the family (optional)" aria-label="Note">
  <div class="bgos"><button class="btn bcx" data-a="blCancel" data-id="${id}">Cancel</button><button class="btn pri bgo" data-a="blGo" data-id="${id}">${how==="person"?"Record "+money2(tot)+" paid":how==="charge"?"Charge "+money2(tot):how==="repeat"?"Set up recurring · "+money2(tot):"Create invoice · "+money2(tot)}</button></div>`:""}</div>`}
const blRe=()=>{const y=scrollY;render();scrollTo(0,y)};
P.blF=d=>{BIL.f=d.f;blRe()};
P.duesOn=()=>sheet(`<h3 style="font-size:22px">Track monthly tuition in Kickly?</h3><p>Turn this on when families pay their tuition through Kickly (not another system). Then each student’s monthly dues show as due or paid here, and unpaid months appear in Past due invoices.</p><div class="row"><button class="btn" data-sx>Not yet</button><button class="btn pri sp" data-a="duesOnGo">Turn on</button></div>`);
P.duesOnGo=()=>{D.cfg.duesOn=1;save();closeSheet();blRe();toast("Tuition tracking is on.")};
P.blAdd=d=>{const s=byId(d.id),L=BIL.ln[d.id]||(BIL.ln[d.id]=[]);const i=+d.i;if(i===-2){const m=memOf(s);L.push({n:"Monthly tuition · "+fmtD(today().slice(0,7)+"-01",{month:"long"}),q:1,p:sDue(s),mo:today().slice(0,7)})}else if(i===-1)L.push({n:"",q:1,p:0});else{const q=qItems()[i];L.push({n:q.n,q:1,p:+q.p})}blRe();if(i===-1)setTimeout(()=>{const el=document.querySelectorAll('[data-in="blLn"][data-k="n"]');el[el.length-1]?.focus()},30)};
P.blRm=d=>{BIL.ln[d.id].splice(+d.i,1);blRe()};
P.blHow=(d,el,e)=>{if(e&&e.target.closest("input,select"))return;BIL.how[d.id]=d.h;blRe()};
P.blSib=(d,el,e)=>{const L=BIL.ln[d.id]||[],sub=L.reduce((a,x)=>a+(+x.q||1)*(+x.p||0),0);BIL.disc[d.id]=Math.round(sub*(+d.p)/100*100)/100;blRe()};
function blTotUI(id){const L=BIL.ln[id]||[],s0=Math.max(0,L.reduce((a,x)=>a+(+x.q||1)*(+x.p||0),0)-(+BIL.disc[id]||0)),t=Math.max(0,s0-(BIL.cr[id]?Math.min(crOf(byId(id)),s0):0)),el=$("#blTot");if(el)el.textContent=money2(t);const b=$('[data-a="blGo"]');if(b)b.textContent=(BIL.how[id]==="person"?"Record "+money2(t)+" paid":"Create invoice · "+money2(t))}
IN.blLn=t=>{const x=BIL.ln[t.dataset.id][+t.dataset.i];x[t.dataset.k]=t.dataset.k==="n"?t.value:+t.value;blTotUI(t.dataset.id)};
IN.blDisc=t=>{BIL.disc[t.dataset.id]=+t.value||0;blTotUI(t.dataset.id)};IN.blCr=t=>{BIL.cr[t.dataset.id]=t.checked;blRe()};
IN.blDue=t=>{BIL.due[t.dataset.id]=Math.max(0,+t.value||0)};
IN.blNote=t=>{BIL.note[t.dataset.id]=t.value};
IN.blMeth=t=>{BIL.meth[t.dataset.id]=t.value};
P.blCancel=d=>{BIL.ln[d.id]=[];BIL.disc[d.id]=0;BIL.note[d.id]="";BIL.cr[d.id]=false;BIL.how[d.id]="invoice";blRe?blRe():render()};
P.blGo=async d=>{const s=byId(d.id),L=(BIL.ln[d.id]||[]).filter(x=>x.n.trim()&&(+x.p||0)>=0);if(!L.length)return toast("Add at least one item with a name.");
  let how=BIL.how[d.id]||"invoice";if(how==="charge"&&!pmOf(s))how="invoice";
  if(how==="repeat"){const tot=Math.max(0,L.reduce((a,x)=>a+(+x.q||1)*(+x.p||0),0)-(+BIL.disc[d.id]||0));if(tot<0.5)return toast("The total must be at least $0.50.");return P.recOpen({id:s.id,pre:{n:L.map(x=>x.n.trim()).join(" + "),amt:Math.round(tot*100)/100,note:(BIL.note[d.id]||"").trim()},clear:1})}const t=today(),i={id:uid("iv"),no:invNo(),sid:s.id,date:t,due:how==="person"||how==="charge"?t:addDays(t,BIL.due[d.id]??7),items:L.map(x=>({n:x.n.trim(),q:+x.q||1,p:+x.p||0,...(x.mo?{mo:x.mo}:{})})),disc:+BIL.disc[d.id]||0,note:(BIL.note[d.id]||"").trim(),by:who(),at:nowTs()};if(BIL.cr[d.id]){const c=Math.min(crOf(s),Math.max(0,invSub(i)-i.disc));if(c>0)i.cr=c}
  if(invTotal(i)<=0&&how==="person")return toast("The total is $0.");
  INV().push(i);if(i.cr)crAdd(s,-i.cr,`Used on invoice #${i.no}`);
  if(how==="person"){const mo=(i.items.find(x=>x.mo)||{}).mo;D.pays.push({id:uid("p"),sid:s.id,inv:i.id,amount:invTotal(i),date:t,method:BIL.meth[d.id]||"Cash",...(mo?{month:mo}:{})})}
  BIL.ln[d.id]=[];BIL.disc[d.id]=0;BIL.note[d.id]="";BIL.cr[d.id]=false;save();blRe();
  if(how==="charge"){if(invTotal(i)<=0)return toast(`Invoice #${i.no} created.`);return P.invCharge({id:i.id})}
  if(how==="person")return toast(`Recorded ${money2(invTotal(i))} paid · Invoice #${i.no}.`);
  if(s.email&&mailLive()){await invMail(i);toast(`Invoice #${i.no} emailed to ${s.email}.`)}else{toast(`Invoice #${i.no} created.${s.email?" Email is off — turn it on in Settings, or print it.":" No email on file — print it."}`);invOpenSheet(i)}};

/* ---------- recurring billing (per student) ---------- */
function recCard(s){const L=s.rec||[],on=(D.cfg.rec||{}).on,pm=pmOf(s);
  return `<div class="card rcc"><div class="ch"><h2>Recurring billing</h2><span class="mut sm">${L.some(recOn)?`Total <b>${money2(recTotal(s))}</b>/mo`:""}</span><button class="btn sm" data-a="recOpen" data-id="${s.id}">+ Add recurring</button></div>
  ${L.length?`<div class="list">${L.map(r=>{const nx=recNext(r),ended=recEnded(r);return `<div class="li"><div class="t"><b>${esc(r.n||"Tuition")} · ${DP().on?dualTxt(+r.amt):money2(+r.amt)}/${REV[r.every][1]}</b><small>${r.paused?'<span class="tag n">Paused</span> ':ended?'<span class="tag n">Ended</span> ':""}${nx?`Next ${fmtD(nx,{month:"short",day:"numeric",year:nx.slice(0,4)!==today().slice(0,4)?"numeric":undefined})} · `:""}${r.how==="auto"?(pm?`Autopay ${pmTxt(pm)}`:'<span style="color:var(--red)">Autopay — no payment method yet (emails an invoice instead)</span>'):"Emails an invoice"}${r.ends==="count"?` · ${r.count} total`:r.ends==="date"&&r.until?` · until ${fmtD(r.until)}`:""}</small></div><button class="btn sm ghost" data-a="recOpen" data-id="${s.id}" data-r="${r.id}">Edit</button></div>`}).join("")}</div>${on?"":`<p class="sm" style="margin:8px 0 0;color:var(--warn,#b45309)">Recurring billing is off for the whole dojang — turn it on in Memberships → Online payments.</p>`}`:`<p class="mut sm" style="margin:0">Charge this student a set amount on a schedule — their own price, or extra things like private lessons or payment plans. Each time makes an invoice; Autopay pays it with the saved card or bank.</p>`}</div>`}
P.recOpen=d=>{const s=byId(d.id),r=(s.rec||[]).find(x=>x.id===d.r)||{n:(d.pre&&d.pre.n)||"Monthly tuition",amt:(d.pre&&d.pre.amt)||"",every:"month",start:addDays(today(),1),ends:"never",count:"",until:"",how:pmOf(s)?"auto":"invoice",dueIn:7,note:(d.pre&&d.pre.note)||""};const ed=!!d.r;
  sheet(`<h3 style="font-size:22px">${ed?"Edit":"Add"} recurring billing · ${esc(s.first)}</h3>
  <form id="recF" class="pform" data-id="${s.id}" data-r="${ed?r.id:""}" data-clear="${d.clear?1:""}">
  <div class="pf"><label>Item</label><input name="n" value="${esc(r.n)}" required placeholder="Monthly tuition"></div>
  <div class="two"><div class="pf"><label>Amount${DP().on?" (bank price)":""}</label><input name="amt" type="number" min="0.5" step="0.01" value="${esc(r.amt)}" required placeholder="199"></div>
  <div class="pf"><label>Every</label><select name="every">${Object.entries(REV).map(([k,v])=>`<option value="${k}" ${r.every===k?"selected":""}>${v[0]}</option>`).join("")}</select></div></div>
  <div class="two"><div class="pf"><label>First charge on</label><input name="start" type="date" value="${esc(r.start)}" required></div>
  <div class="pf"><label>Ends</label><select name="ends"><option value="never" ${r.ends==="never"?"selected":""}>Never</option><option value="count" ${r.ends==="count"?"selected":""}>After a number of charges</option><option value="date" ${r.ends==="date"?"selected":""}>On a date</option></select></div></div>
  <div class="two"><div class="pf"><label>Number of charges</label><input name="count" type="number" min="1" value="${esc(r.count)}" placeholder="e.g. 12"></div><div class="pf"><label>Last date</label><input name="until" type="date" value="${esc(r.until)}"></div></div>
  <div class="pf"><label>How</label><select name="how"><option value="auto" ${r.how==="auto"?"selected":""}>Autopay — charge the saved card or bank${pmOf(s)?" ("+pmTxt(pmOf(s)).replace(/<[^>]+>/g,"")+")":" (none yet)"}</option><option value="invoice" ${r.how==="invoice"?"selected":""}>Email an invoice each time</option></select></div>
  <div class="two"><div class="pf"><label>Invoice due in (days)</label><input name="dueIn" type="number" min="0" max="60" value="${esc(r.dueIn??7)}"></div><div class="pf"><label>Note on invoice</label><input name="note" value="${esc(r.note||"")}" placeholder="Optional"></div></div>
  ${DP().on?`<p class="mut sm" style="margin:0">Card payers are charged the card price (${esc(DP().pct)}% more), same as tuition.</p>`:""}
  <p class="mut sm" style="margin:0">Each charge date makes an invoice at 6:30 AM. While a student has recurring billing, their membership price isn’t charged or tracked separately — this replaces it.</p>
  <div class="row">${ed?`<button type="button" class="btn" data-a="recPause" data-id="${s.id}" data-r="${r.id}">${r.paused?"Resume":"Pause"}</button><button type="button" class="btn ghost" style="color:var(--red)" data-a="recDel" data-id="${s.id}" data-r="${r.id}">Delete</button>`:""}<button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Save</button></div></form>`)};
document.addEventListener("submit",e=>{if(e.target.id!=="recF")return;e.preventDefault();const f=e.target,s=byId(f.dataset.id),v=k=>(f[k].value||"").trim();
  const r={id:f.dataset.r||uid("r"),n:v("n")||"Tuition",amt:Math.round(+v("amt")*100)/100,every:v("every"),start:v("start"),ends:v("ends"),count:v("ends")==="count"?Math.max(1,+v("count")||1):"",until:v("ends")==="date"?v("until"):"",how:v("how"),dueIn:Math.max(0,+v("dueIn")||0),note:v("note")};
  if(!(r.amt>=0.5))return toast("Enter an amount of at least $0.50.");if(r.ends==="date"&&!r.until)return toast("Pick the last date.");
  const L=s.rec||(s.rec=[]),i=L.findIndex(x=>x.id===r.id);if(i>=0){r.paused=L[i].paused;L[i]=r}else L.push(r);
  if(f.dataset.clear){BIL.ln[s.id]=[];BIL.disc[s.id]=0;BIL.note[s.id]="";BIL.how[s.id]="invoice"}logH(s,`Recurring billing ${i>=0?"updated":"added"}: ${r.n} ${money2(r.amt)}/${REV[r.every][1]}`);save();closeSheet();render();toast(`Saved. Next charge ${fmtD(recNext(r)||r.start)}.`)});
P.recPause=d=>{const s=byId(d.id),r=s.rec.find(x=>x.id===d.r);r.paused=!r.paused;logH(s,`Recurring billing ${r.paused?"paused":"resumed"}: ${r.n}`);save();closeSheet();render();toast(r.paused?"Paused.":"Resumed.")};
P.recDel=d=>{const s=byId(d.id),i=s.rec.findIndex(x=>x.id===d.r);if(i<0)return;const [r]=s.rec.splice(i,1);logH(s,`Recurring billing removed: ${r.n}`);save();closeSheet();render();toast("Removed.",()=>{s.rec.splice(i,0,r);save();render()})};
IN.recOn=t=>{D.cfg.rec=Object.assign({},D.cfg.rec||{},{on:t.checked});save();render();toast(t.checked?"Recurring billing is on — invoices and charges run each morning.":"Recurring billing is off.")};

/* ---------- invoice view ---------- */
function invOpenSheet(i){const s=byId(i.sid),st=invStat(i),pays=D.pays.filter(p=>p.inv===i.id);
  sheet(`<div class="ivh"><div><h3 style="font-size:22px">Invoice #${i.no}</h3><p class="mut sm" style="margin:2px 0 0">${esc(s?name(s):"")} · issued ${fmtD(i.date)} · due ${fmtD(i.due||i.date)}</p></div><span class="bst ${st.k}">${st.l}</span></div>
  <div class="ivt">${(i.items||[]).map(x=>`<div><span>${esc(x.n)}${x.q>1?` <i>×${x.q}</i>`:""}</span><b>${money2(x.q*x.p)}</b></div>`).join("")}${i.disc?`<div><span>Discount</span><b style="color:var(--ok)">−${money2(i.disc)}</b></div>`:""}${i.cr?`<div><span>Credit applied</span><b style="color:var(--ok)">−${money2(i.cr)}</b></div>`:""}<div class="tt"><span>Total</span><b>${money2(invTotal(i))}</b></div>${pays.map(p=>`<div class="pd"><span>Paid ${fmtD(p.date)} · ${esc(p.method||"")}</span><b>−${money2(p.amount)}</b></div>`).join("")}${!i.void?`<div class="tt"><span>Balance</span><b>${money2(invLeft(i))}</b></div>`:""}</div>
  ${i.note?`<p class="mut sm">Note: ${esc(i.note)}</p>`:""}
  <div class="row" style="flex-wrap:wrap">${!i.void&&invLeft(i)>0&&s&&pmOf(s)?`<button class="btn pri" data-a="invCharge" data-id="${i.id}">Charge ${pmTxt(pmOf(s))}</button>`:""}${!i.void&&invLeft(i)>0?`<button class="btn${s&&pmOf(s)?"":" pri"}" data-a="invPay" data-id="${i.id}">Record payment</button>`:""}${!i.void&&s&&s.email?`<button class="btn" data-a="invMailGo" data-id="${i.id}">${i.sent?"Email again":"Email to family"}</button>`:""}<button class="btn" data-a="invPrint" data-id="${i.id}">Print / PDF</button>${!i.void&&!pays.length?`<button class="btn ghost" data-a="invVoid" data-id="${i.id}">Void</button>`:""}</div>`)}
P.invOpen=d=>{const i=INV().find(x=>x.id===d.id);if(i)invOpenSheet(i)};
P.invPay=d=>{const i=INV().find(x=>x.id===d.id);sheet(`<h3 style="font-size:22px">Record payment · #${i.no}</h3><form class="form" data-form="invPayGo" data-id="${i.id}"><div class="two"><label>Amount ($)<input type="number" name="amt" step="0.01" min="0.01" value="${invLeft(i)}" class="inp"></label><label>Paid by<select name="how" class="inp"><option>Cash</option><option>Check</option><option>Card at desk</option><option>Zelle / Venmo</option></select></label></div><button class="btn pri" style="width:100%">Save payment</button></form>`)};
P.invPayGo=f=>{const i=INV().find(x=>x.id===f.dataset.id),a=+f.amt.value||0;if(a<=0)return;const mo=(i.items.find(x=>x.mo)||{}).mo;D.pays.push({id:uid("p"),sid:i.sid,inv:i.id,amount:a,date:today(),method:f.how.value,...(mo?{month:mo}:{})});save();closeSheet();blRe();toast(invLeft(i)<=0?`Invoice #${i.no} is paid. 🎉`:`Payment saved. ${money2(invLeft(i))} left.`)};
P.invVoid=d=>{const i=INV().find(x=>x.id===d.id);i.void=1;if(i.cr&&byId(i.sid))crAdd(byId(i.sid),i.cr,`Returned from voided invoice #${i.no}`);save();closeSheet();blRe();toast(`Invoice #${i.no} voided.`,()=>{delete i.void})};
P.invMailGo=async d=>{const i=INV().find(x=>x.id===d.id);if(!mailLive())return toast("Email is off. Turn it on in Settings → Email.");await invMail(i);closeSheet();blRe();toast("Invoice emailed.")};
function invDocHTML(i,web){const s=byId(i.sid)||{},pays=D.pays.filter(p=>p.inv===i.id),st=invStat(i);
  const row=(a,b,c="")=>`<tr><td style="padding:8px 0;border-bottom:1px solid #eee;${c}">${a}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;${c}">${b}</td></tr>`;
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#121318;font-size:14px;line-height:1.5">
  <table style="width:100%;margin-bottom:14px"><tr><td><b style="font-size:20px">Invoice #${i.no}</b><br><span style="color:#646a78">Issued ${fmtD(i.date,{month:"long",day:"numeric",year:"numeric"})} · Due ${fmtD(i.due||i.date,{month:"long",day:"numeric",year:"numeric"})}</span></td><td style="text-align:right;vertical-align:top"><b style="color:${st.k==="paid"?"#137a3e":st.k==="void"?"#646a78":"#d6262d"}">${st.l.toUpperCase()}</b></td></tr></table>
  <p style="margin:0 0 12px"><b>Bill to:</b> ${esc(s.parent||"")}${s.parent?" · ":""}${esc(name(s))}<br>${esc(s.email||"")}${s.phone?" · "+esc(s.phone):""}</p>
  <table style="width:100%;border-collapse:collapse">${(i.items||[]).map(x=>row(`${esc(x.n)}${x.q>1?` × ${x.q}`:""}`,money2(x.q*x.p))).join("")}${i.disc?row("Discount","−"+money2(i.disc),"color:#137a3e"):""}${i.cr?row("Credit applied","−"+money2(i.cr),"color:#137a3e"):""}${row("<b>Total</b>","<b>"+money2(invTotal(i))+"</b>")}${pays.map(p=>row(`Paid ${fmtD(p.date)} · ${esc(p.method||"")}`,"−"+money2(p.amount),"color:#646a78")).join("")}${row("<b>Balance due</b>","<b>"+money2(invLeft(i))+"</b>","font-size:16px")}</table>
  ${i.note?`<p style="margin:14px 0 0">${esc(i.note)}</p>`:""}
  ${invLeft(i)>0&&web?(i.pk&&CLOUD?`<p style="text-align:center;margin:22px 0 6px"><a href="https://us-central1-ama-hub-6f6fc.cloudfunctions.net/invPay?i=${encodeURIComponent(i.id)}&k=${encodeURIComponent(i.pk)}${SID()?"&s="+SID():""}" style="background:#121318;color:#fff;text-decoration:none;padding:13px 26px;border-radius:10px;font-weight:bold;display:inline-block">Pay ${money2(invLeft(i))} now</a></p><p style="text-align:center;margin:0;color:#646a78;font-size:12.5px">Secure card payment by Stripe</p>`:"")+`<p style="margin:16px 0 0">You can also pay at the front desk (cash, check or card), or reply to this email with any questions.</p>`:""}</div>`}
async function invMail(i){const s=byId(i.sid);if(!s||!s.email)return;if(!i.pk){const b=new Uint8Array(12);crypto.getRandomValues(b);i.pk=btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");save()}try{await FB.fs.setDoc(fdoc("outbox","inv_"+i.id+"_"+Date.now()),{...OBX(),to:s.email,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:`${SCHL().name} · Invoice #${i.no} · ${money2(invLeft(i))} due ${fmtD(i.due||i.date,{month:"short",day:"numeric"})}`,html:mailHTML({body:`<p>Hi ${esc((s.parent||"").split(" ")[0]||"there")},</p><p>Here is an invoice for ${esc(s.first)}.</p>`+invDocHTML(i,true)+`<p>Thank you!<br>${esc(SCHL().name)}</p>`},{})},by:CS.user?.uid||"",at:nowTs()});i.sent=nowTs();save()}catch(e){console.warn(e);toast("Couldn’t send the email.")}}
function printDoc(title,html){const w=window.open("","_blank");if(!w)return toast("Allow pop-ups to print.");const site=location.origin+location.pathname.replace(/[^/]*$/,"");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{margin:18mm}body{max-width:720px;margin:24px auto;padding:0 16px}</style></head><body><table style="width:100%;margin-bottom:18px;font-family:Arial,Helvetica,sans-serif"><tr><td><img src="${/^https?:/.test(LOGO())?LOGO():site+"logo.png"}" width="56" height="56" style="border-radius:50%"></td><td style="text-align:right;font-size:12.5px;color:#646a78">${esc(SCHL().name)}<br>${esc(schAddr())}<br>${esc(SCHL().phone)} · ${esc(SCHL().email)}</td></tr></table>${html}<script>setTimeout(()=>print(),400)<\/script></body></html>`);w.document.close()}
P.invPrint=d=>{const i=INV().find(x=>x.id===d.id);printDoc("Invoice "+i.no,invDocHTML(i,false))};
P.rcptPrint=d=>{const p=D.pays.find(x=>x.id===d.id),s=byId(p.sid)||{};printDoc("Receipt",`<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px"><b style="font-size:20px">Payment receipt</b><p style="color:#646a78;margin:4px 0 14px">${fmtD(p.date,{month:"long",day:"numeric",year:"numeric"})}</p><p><b>Received from:</b> ${esc(s.parent||"")} · ${esc(name(s))}</p><p><b>For:</b> ${p.month?"Monthly tuition · "+fmtD(p.month+"-01",{month:"long",year:"numeric"}):esc(p.note||"Payment")}</p><p><b>Paid by:</b> ${esc(p.method||"")}</p><p style="font-size:20px"><b>Amount: ${money2(p.amount)}</b></p><p style="color:#646a78">Thank you!</p></div>`)};
P.qiEdit=(d,el,e)=>{e&&e.preventDefault();sheet(`<h3 style="font-size:22px">Quick items</h3><p class="mut sm" style="margin:2px 0 8px">One per line: <b>name | price</b></p><form class="form" data-form="qiGo"><textarea name="t" rows="8">${esc(qItems().map(q=>`${q.n} | ${q.p}`).join("\n"))}</textarea><button class="btn pri" style="width:100%">Save</button></form>`)};
P.qiGo=f=>{const L=f.t.value.split("\n").map(l=>l.split("|")).filter(x=>x[0].trim()&&!isNaN(parseFloat(x[1]))).map(x=>({n:x[0].trim(),p:parseFloat(x[1])}));D.cfg.qitems=L;save();closeSheet();blRe();toast("Quick items saved.")};

/* ================= ALERT STUDENT LIST + RED FLAGS ================= */
const RF_WHY=["Low motivation","Attendance dropping","Parent concern","Schedule conflict","Cost / money","Injury","Friend quit","Other"];
const rfOn=s=>!!(s.rf&&s.rf.on);
const ALS=()=>{try{return JSON.parse(localStorage.getItem("amaHub.alerts")||"{}")}catch(e){return {}}};
function alertLists(){const t=today(),act=ACT(),ph=can("people"),boss=canP("billing");
  const tel=s=>ph&&s.phone?`<a class="btn sm ghost" href="tel:${esc(s.phone.replace(/\D/g,""))}" title="Call ${esc(s.phone)}">📞</a>`:"";
  const flag=s=>rfOn(s)?"":`<button class="btn sm ghost" data-a="rfOpen" data-id="${s.id}" title="Red flag">🚩</button>`;
  const abs=act.filter(isMIA).map(s=>({s,lv:(lastVisit(s)||s.joined||s.since||"").slice(0,10)})).sort((a,b)=>a.lv.localeCompare(b.lv));
  const exp=act.map(s=>({s,e:memEnd(s)})).filter(x=>x.e&&x.e<=addDays(t,30)&&x.e>=addDays(t,-30)).sort((a,b)=>a.e.localeCompare(b.e));
  const past=[];if(boss){INV().filter(i=>!i.void&&invLeft(i)>0&&(i.due||i.date)<t).forEach(i=>{const s=byId(i.sid);if(s)past.push({s,what:"#"+i.no+" "+invTitle(i),due:i.due||i.date,amt:invLeft(i),inv:i.id})});act.forEach(s=>billDues(s).filter(x=>x.k<t.slice(0,7)).forEach(x=>past.push({s,what:"Tuition · "+fmtD(x.k+"-01",{month:"short"}),due:x.k+"-01",amt:x.left,mo:x.k})));past.sort((a,b)=>a.due.localeCompare(b.due))}
  const dec=boss?act.filter(s=>isDecl(s)).map(s=>({s})):[];
  const red=D.S.filter(rfOn).map(s=>({s})).sort((a,b)=>(a.s.rf.at||"").localeCompare(b.s.rf.at||""));
  const nm=s=>`<button class="alnm" data-a="openStudent" data-id="${s.id}">${esc(name(s))}</button>`;
  const L=[
    {k:"abs",i:"🚨",t:"Absent alert",sub:`${D.cfg.mia}+ days`,n:abs.length,rows:abs.map(({s,lv})=>[nm(s),esc(s.prog||""),lv?`${fmtD(lv)} · <b>${daysAgo(lv)} days</b>`:"Never",tel(s)+flag(s)]),head:["Student","Program","Last class",""]},
    {k:"exp",i:"📅",t:"Membership expiring",sub:"30 days",n:exp.length,rows:exp.map(({s,e})=>{const d=-daysAgo(e);return [nm(s),esc(s.mem||""),d<0?`<span class="alred">Expired ${-d} days ago</span>`:d===0?"<b>Today</b>":`${fmtD(e)} · in ${d} days`,tel(s)]}),head:["Student","Plan","Ends",""]},
    ...(boss?[{k:"dec",i:"💳",t:"Payment declined",sub:"",n:dec.length,rows:dec.map(({s})=>[nm(s),esc(s.mem||""),esc(s.declined||(pcOf(s)||{}).fail||""),tel(s)]),head:["Student","Plan","Declined",""],empty:"Shows declined autopay charges once card payments are connected."},
    {k:"due",i:"🧾",t:"Past due invoices",sub:past.length?money2(past.reduce((a,x)=>a+x.amt,0)):"",n:past.length,rows:past.map(x=>[nm(x.s),esc(x.what),`<span class="alred">${fmtD(x.due)}</span>`,`<b>${money2(x.amt)}</b> `+(x.inv?`<button class="btn sm ghost" data-a="invOpen" data-id="${x.inv}">Open</button>`:`<button class="btn sm ghost" data-a="markPaid" data-id="${x.s.id}" data-m="${x.mo}">Record</button>`)]),head:["Student","For","Past due","Amount"]}]:[]),
    {k:"red",i:"🚩",t:"Red flag students",sub:"",n:red.length,rows:red.map(({s})=>{const r=s.rf;return [nm(s),(r.why||[]).map(w=>`<span class="rfw">${esc(w)}</span>`).join(" ")||'<span class="mut">—</span>',`${daysAgo(r.at)} days${r.fu?` · follow up <b class="${r.fu<=t?"alred":""}">${fmtD(r.fu)}</b>`:""}${r.to?` · ${esc(tcName(r.to).split(" ").pop())}`:""}`,`<button class="btn sm ghost" data-a="rfView" data-id="${s.id}">Open</button>`]}),head:["Student","Why","Flagged","" ],empty:"No red flags. Use 🚩 on a student when they seem likely to quit."}];
  return L}
function alertCardHTML(){const L=alertLists(),st=ALS();
  return `<div class="card alc"><div class="ch"><h2>Alert student list</h2><span class="mut sm">${L.reduce((a,x)=>a+x.n,0)} total</span></div>${L.map(x=>{const open=st[x.k]!==undefined?st[x.k]:false;return `<details class="als" data-k="${x.k}" ${open?"open":""}><summary><span class="ali">${x.i}</span><b>${x.t}</b>${x.sub?`<small>${x.sub}</small>`:""}<em class="${x.n?(x.k==="red"||x.k==="dec"||x.k==="due"?"r":"y"):"z"}">${x.n}</em></summary>
    ${x.n?`<div class="alt"><table><tr>${x.head.map(h=>`<th>${h}</th>`).join("")}</tr>${x.rows.slice(0,st["m_"+x.k]?999:8).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>${x.rows.length>8&&!st["m_"+x.k]?`<button class="btn sm ghost almore" data-a="alMore" data-k="${x.k}">Show all ${x.rows.length}</button>`:""}</div>`:`<p class="mut sm alem">${x.empty||"Nobody right now 🎉"}</p>`}</details>`}).join("")}</div>`}
document.addEventListener("toggle",e=>{const d=e.target;if(!d.classList||!d.classList.contains("als"))return;const st=ALS();st[d.dataset.k]=d.open;try{localStorage.setItem("amaHub.alerts",JSON.stringify(st))}catch(x){}},true);
P.alMore=d=>{const st=ALS();st["m_"+d.k]=1;try{localStorage.setItem("amaHub.alerts",JSON.stringify(st))}catch(e){}const y=scrollY;render();scrollTo(0,y)};

/* ---------- red flag ---------- */
P.rfOpen=d=>{const s=byId(d.id),r=s.rf&&s.rf.on?s.rf:{why:[],note:"",fu:addDays(today(),7),to:""},ids=aoStaffIds();
  sheet(`<h3 style="font-size:22px">🚩 Red flag · ${esc(s.first)}</h3><p class="mut sm" style="margin:2px 0 10px">For students who might quit. The team sees them on the dashboard until they’re back on track.</p>
  <form class="form" data-form="rfGo" data-id="${s.id}"><div class="rfp">${RF_WHY.map(w=>`<label><input type="checkbox" name="w" value="${esc(w)}" ${r.why.includes(w)?"checked":""}><span>${esc(w)}</span></label>`).join("")}</div>
  <label>What’s going on?<textarea name="n" rows="3" placeholder="e.g. Said he’s bored with forms; mom mentioned soccer season">${esc(r.note||"")}</textarea></label>
  <div class="two"><label>Follow up by<input type="date" name="fu" value="${r.fu||""}"></label><label>Who follows up<select name="to"><option value="">—</option>${[...new Set([tcMe(),...ids])].filter(u=>TEAM().some(m=>m.id===u)).map(u=>`<option value="${u}" ${u===r.to?"selected":""}>${esc(tcName(u))}</option>`).join("")}</select></label></div>
  ${s.rf&&s.rf.on?"":`<label class="chk"><input type="checkbox" name="tk" checked> Also make an ${esc(SCHL().hub)} task for the follow-up</label>`}
  <button class="btn pri" style="width:100%">${s.rf&&s.rf.on?"Save":"Flag student"}</button></form>`)};
P.rfGo=f=>{const s=byId(f.dataset.id),why=[...f.querySelectorAll("[name=w]:checked")].map(x=>x.value),note=f.n.value.trim(),fu=f.fu.value,to=f.to.value,was=rfOn(s);
  if(!why.length&&!note)return toast("Pick a reason or write a note.");
  s.rf=Object.assign(s.rf&&s.rf.on?s.rf:{on:1,at:today(),by:who(),log:[]},{why,note,fu,to});s.rf.log=s.rf.log||[];s.rf.log.push({t:nowTs(),by:who(),x:was?"Updated":"Flagged"+(why.length?": "+why.join(", "):"")});
  if(!was&&f.tk&&f.tk.checked&&to&&aoStaffIds().includes(to)){STK().push({id:uid("tk"),t:`Follow up with ${name(s)} (red flag)`,to,due:fu||today(),note:[why.join(", "),note].filter(Boolean).join(" — "),by:who(),at:nowTs(),done:{}});if(to!==tcMe())staffMail(staffMailOf(to),`Red flag follow-up · ${name(s)}`,`<p>${esc(who())} flagged <b>${esc(name(s))}</b> and asked you to follow up${fu?" by "+esc(fmtD(fu,{weekday:"short",month:"short",day:"numeric"})):""}.</p><p>${esc(why.join(", "))}${note?"<br>"+esc(note):""}</p>`,"#aone")}
  save();closeSheet();const y=scrollY;render();scrollTo(0,y);toast(was?"Red flag updated.":`🚩 ${s.first} is on the red flag list.`)};
P.rfView=d=>{const s=byId(d.id),r=s.rf;if(!r)return;
  sheet(`<h3 style="font-size:22px">🚩 ${esc(name(s))}</h3><p class="mut sm" style="margin:2px 0 8px">Flagged ${fmtD(r.at)} by ${esc(r.by||"")} · ${daysAgo(r.at)} days ago${r.fu?` · follow up ${fmtD(r.fu)}`:""}${r.to?` · ${esc(tcName(r.to))}`:""}</p>
  <div class="rfwl">${(r.why||[]).map(w=>`<span class="rfw">${esc(w)}</span>`).join(" ")}</div>${r.note?`<p style="margin:8px 0">${esc(r.note)}</p>`:""}
  <div class="rflog">${(r.log||[]).slice().reverse().map(l=>`<div><b>${esc(l.by||"")}</b> <span class="mut sm">${fmtD(l.t.slice(0,10))}</span><br>${esc(l.x)}</div>`).join("")}</div>
  <form class="form" data-form="rfNoteGo" data-id="${s.id}" style="margin-top:8px"><div class="row"><input name="x" class="inp" placeholder="Add an update (e.g. talked with mom, coming back Tuesday)" style="flex:1"><button class="btn">Add</button></div></form>
  <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn" data-a="rfOpen" data-id="${s.id}">Edit</button><button class="btn" data-a="openStudent" data-id="${s.id}">Profile</button><span class="sp"></span><button class="btn pri" data-a="rfDone" data-id="${s.id}" data-h="ok">✓ Back on track</button><button class="btn ghost" data-a="rfDone" data-id="${s.id}" data-h="quit">Quit</button></div>`)};
P.rfNoteGo=f=>{const s=byId(f.dataset.id),x=f.x.value.trim();if(!x)return;s.rf.log=s.rf.log||[];s.rf.log.push({t:nowTs(),by:who(),x});save();P.rfView({id:s.id})};
P.rfDone=d=>{const s=byId(d.id),r=s.rf;r.on=0;r.end={t:nowTs(),by:who(),how:d.h};r.log=r.log||[];r.log.push({t:nowTs(),by:who(),x:d.h==="ok"?"✓ Back on track":"Quit"});(s.rfHist=s.rfHist||[]).push(JSON.parse(JSON.stringify(r)));delete s.rf;save();closeSheet();const y=scrollY;render();scrollTo(0,y);toast(d.h==="ok"?`${s.first} is back on track 🎉`:`${s.first} marked as quit.`,()=>{s.rf=s.rfHist.pop();s.rf.on=1;delete s.rf.end;s.rf.log.pop()})};

/* ================= TEAM CHAT ================= */
/* Channels (everyone on staff) + direct messages (only the people in them; the owner can't read DMs he isn't in).
   Cloud: chatch/{ch}/msgs/{id}, dmconv/{c} + dmconv/{c}/msgs/{id}, chread/{uid}, chmeta/usage; files in Storage chat/c|d/{conv}/…  */
const CH={on:false,ready:false,boot:0,me:"",dms:{},msgs:{},init:{},more:{},full:{},rd:{},since:0,rdOk:false,cur:null,sec:null,mob:"list",draft:{},pend:{},reply:{},usage:{b:0,n:0,al:0},unsub:{},base:[],mini:{open:false,k:null,tab:"all"},peek:null,q:"",pins:{},stick:true,newBelow:0,flash:null};
const CHE=["👍","❤️","😂","🎉","🙏","✅","👀","🔥"];
const CHX=["😀","😂","😊","😍","🥳","😎","🤔","😅","😢","🙌","👏","💪","🙏","👍","👀","🔥","🎉","❤️","✅","🥋","🏆","⭐","📌","📣"];
const CHMAX=1024*1024*1024;
const CHDEF=[["general","Everyone on the team"],["teaching","Classes, curriculum, poomsae"],["admin","Front desk, billing, families"],["belt-testing","Testing prep and results"],["events","Camps, PNO, outings"]];
const CHC=()=>D.chch||(D.chch=[]);
const chMe=()=>meId()||"local";
const chKey=(t,id)=>t+"_"+id;
const chT=k=>k.slice(0,1),chI=k=>k.slice(2);
const chCols=["#7c3aed","#0f766e","#b45309","#c2410c","#be185d","#0369a1","#4d7c0f","#9333ea","#0e7490","#a16207"];
const chCol=u=>{let h=0;for(const c of String(u))h=(h*31+c.charCodeAt(0))>>>0;return u===TEAM().find(m=>m.role==="owner")?.id?"#111":chCols[h%chCols.length]};
const chNm=u=>u==="kickly"?SCHL().hub:u===chMe()&&!TEAM().length?"You":tcName(u);
const chAv=(u,cls="")=>{const n=chNm(u).replace(/^(Master|Mr\.?|Ms\.?|Mrs\.?)\s+/i,"");return `<span class="chav ${cls}" style="background:${chCol(u)}" aria-hidden="true">${esc((n[0]||"?").toUpperCase())}${tcOpen&&tcOpen(u)?'<i class="chon" title="On the clock"></i>':""}</span>`};
const chTeam=()=>TEAM().filter(m=>m.status==="active");
const chTime=t=>new Date(t).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
const chDay=t=>{const d=ymd(new Date(t)),n=today();if(d===n)return "Today";const y=new Date();y.setDate(y.getDate()-1);if(d===ymd(y))return "Yesterday";return new Date(t).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:"numeric"})};
const chShort=t=>{const d=ymd(new Date(t));if(d===today())return chTime(t);const w=(Date.now()-t)/864e5;return w<6?new Date(t).toLocaleDateString("en-US",{weekday:"short"}):new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})};
const chSize=b=>b>=1073741824?(b/1073741824).toFixed(b>=10737418240?0:1)+" GB":b>=1048576?(b/1048576).toFixed(1)+" MB":Math.max(1,Math.round(b/1024))+" KB";

/* ---------- conversations ---------- */
const chIn=x=>!(x.mem&&x.mem.length)||x.mem.includes(chMe())||!CLOUD||(me()&&me().role==="owner");
const chMemPick=c=>{const L=TEAM().filter(m=>m.status!=="inactive"),on=c&&c.mem&&c.mem.length;return isBoss()||!CLOUD?`<fieldset class="chmem"><legend>Who’s in it</legend><label class="chr"><input type="radio" name="who" value="all" ${on?"":"checked"}> Everyone on staff</label><label class="chr"><input type="radio" name="who" value="some" ${on?"checked":""}> Only these people</label><div class="chmemL">${L.map(m=>`<label><input type="checkbox" name="mem" value="${esc(m.id)}" ${on&&c.mem.includes(m.id)?"checked":""}> ${esc(m.name||m.email)}</label>`).join("")}</div><p class="mut sm" style="margin:4px 0 0">People not on the list don’t see the channel. The owner can always see every channel.</p></fieldset>`:(on?`<p class="mut sm" style="margin:0">🔒 Only ${c.mem.length} people are in this channel.</p>`:"")};
const chMemRead=(f,c)=>{if(!f.who)return;if(f.who.value==="all"){c.mem=[];return}const ids=[...f.querySelectorAll("input[name=mem]:checked")].map(x=>x.value);if(!ids.includes(chMe()))ids.push(chMe());c.mem=ids};
const chOrd=L=>L.map((x,i)=>[x,i]).sort((a,b)=>((a[0].o??a[1])-(b[0].o??b[1]))||a[1]-b[1]).map(a=>a[0]);
/* reorder channels (owner/managers) — drag in the sidebar, or ↑↓ in the Reorder sheet */
function chReorder(ids){const live=chOrd(CHC().filter(x=>!x.arch));const seen=new Set(ids);const order=[...ids,...live.map(x=>x.id).filter(id=>!seen.has(id))];order.forEach((id,i)=>{const c=CHC().find(x=>x.id===id);if(c)c.o=i});save();chUI();if(view==="chat")render()}
P.chReord=()=>{const L=chOrd(CHC().filter(x=>!x.arch));sheet(`<h3 style="font-size:22px">Channel order</h3><p class="mut sm" style="margin:2px 0 10px">Everyone sees channels in this order. On a computer you can also drag them in the list.</p><div class="chro">${L.map((c,i)=>`<div class="chror"><span># ${esc(c.name)}</span><span><button class="btn sm" data-a="chMv" data-id="${c.id}" data-d="-1" ${i?"":"disabled"} aria-label="Move up">↑</button><button class="btn sm" data-a="chMv" data-id="${c.id}" data-d="1" ${i<L.length-1?"":"disabled"} aria-label="Move down">↓</button></span></div>`).join("")}</div><button class="btn pri" style="width:100%;margin-top:12px" data-sx>Done</button>`)};
P.chMv=d=>{const L=chOrd(CHC().filter(x=>!x.arch)).map(x=>x.id),i=L.indexOf(d.id),j=i+(+d.d);if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];chReorder(L);P.chReord()};
document.addEventListener("dragstart",e=>{const r=e.target.closest&&e.target.closest(".chsr[data-drag]");if(!r)return;CH.drag=r.dataset.k;e.dataTransfer.effectAllowed="move";r.classList.add("dragging")});
document.addEventListener("dragover",e=>{const r=e.target.closest&&e.target.closest(".chsr[data-drag]");if(!r||!CH.drag)return;e.preventDefault();document.querySelectorAll(".chsr.dropb,.chsr.dropa").forEach(x=>x.classList.remove("dropb","dropa"));const b=r.getBoundingClientRect();r.classList.add(e.clientY<b.top+b.height/2?"dropb":"dropa")});
document.addEventListener("dragend",()=>{CH.drag=null;document.querySelectorAll(".chsr.dragging,.chsr.dropb,.chsr.dropa").forEach(x=>x.classList.remove("dragging","dropb","dropa"))});
document.addEventListener("drop",e=>{const r=e.target.closest&&e.target.closest(".chsr[data-drag]");if(!r||!CH.drag)return;e.preventDefault();const from=chI(CH.drag),to=chI(r.dataset.k),after=r.classList.contains("dropa");CH.drag=null;if(from===to)return;
  const L=chOrd(CHC().filter(x=>!x.arch)).map(x=>x.id).filter(id=>id!==from);let i=L.indexOf(to);if(after)i++;L.splice(i,0,from);chReorder(L)});
function chConvs(){const me=chMe();
  const c=chOrd(CHC().filter(x=>!x.arch&&chIn(x))).map(x=>({k:chKey("c",x.id),t:"c",id:x.id,name:x.name,desc:x.desc||"",priv:!!(x.mem&&x.mem.length),ann:!!x.ann}));
  const d=Object.entries(CH.dms).filter(([id,x])=>x.mm&&x.mm[me]).map(([id,x])=>{const o=(x.ids||Object.keys(x.mm)).filter(u=>u!==me);return {k:chKey("d",id),t:"d",id,ids:o,self:!o.length,name:x.name||o.map(u=>chNm(u)).join(", ")||"📝 "+chNm(me)+" (you)",last:Math.max(x.last||0,x.at||0,chLast(chKey("d",id))?.t||0)}}).sort((a,b)=>(b.self-a.self)||b.last-a.last);
  return c.concat(d)}
const chConv=k=>chConvs().find(c=>c.k===k);
const chLabel=c=>c?(c.t==="c"?(c.ann?"📣 ":"")+(c.priv?"🔒 ":"")+c.name:c.name):"";
function chList(k){const m=CH.msgs[k];return m?[...m.values()].sort((a,b)=>a.t-b.t):[]}
function chLast(k){const L=chList(k);for(let i=L.length-1;i>=0;i--)if(!L[i].del)return L[i];return null}
const chRd=k=>CH.rd[k]||CH.since||0;
const chMine=m=>m.u===chMe();
const chCanPost=c=>!c||!c.ann||!CLOUD||isBoss();
const chAnnPick=c=>isBoss()||!CLOUD?`<label class="chr chann"><input type="checkbox" name="ann" ${c&&c.ann?"checked":""}> <span><b>📣 Announcements only</b><small>Only owner &amp; managers post. Everyone reads and can react 👍.</small></span></label>`:"";
const chForMe=m=>!chMine(m)&&((m.mt||[]).includes(chMe())||(m.q&&m.q.u===chMe()));
function chUnread(k){if(!CH.rdOk)return 0;const r=chRd(k);return chList(k).filter(m=>m.t>r&&!chMine(m)&&!m.del).length}
function chUnMent(k){if(!CH.rdOk)return 0;const r=chRd(k);return chList(k).filter(m=>m.t>r&&!m.del&&(chForMe(m)||(chT(k)==="d"&&!chMine(m)))).length}
function chTotals(){let n=0,at=0;chConvs().forEach(c=>{n+=chUnread(c.k);if(chList(c.k).some(m=>m.t>chRd(c.k)&&!m.del&&chForMe(m)))at=1});return {n,at}}

/* ---------- backend: Firestore (cloud) or this browser (prototype) ---------- */
const CHB_CLOUD={
  col:k=>chT(k)==="c"?FB.fs.collection(FB.db,TEN+"chatch",chI(k),"msgs"):FB.fs.collection(FB.db,TEN+"dmconv",chI(k),"msgs"),
  ops(p){const o={};for(const [k,v] of Object.entries(p))o[k]=v&&v.$add!==undefined?FB.fs.arrayUnion(v.$add):v&&v.$rm!==undefined?FB.fs.arrayRemove(v.$rm):v&&v.$inc!==undefined?FB.fs.increment(v.$inc):v;return o},
  listen(k,cb){const f=FB.fs;return f.onSnapshot(f.query(this.col(k),f.orderBy("t","desc"),f.limit(120)),s=>cb(s.docChanges().map(x=>({type:x.type,id:x.doc.id,d:x.doc.data()}))),e=>{console.warn("chat",k,e);cb([])})},
  async older(k,t,n){const f=FB.fs;const s=await f.getDocs(f.query(this.col(k),f.where("t","<",t),f.orderBy("t","desc"),f.limit(n)));return s.docs.map(x=>Object.assign({id:x.id},x.data()))},
  async all(k){const f=FB.fs;const s=await f.getDocs(f.query(this.col(k),f.orderBy("t","asc")));return s.docs.map(x=>Object.assign({id:x.id},x.data()))},
  async pinned(k){const f=FB.fs;const s=await f.getDocs(f.query(this.col(k),f.where("pin","==",1)));return s.docs.map(x=>Object.assign({id:x.id},x.data()))},
  add(k,id,d){return FB.fs.setDoc(FB.fs.doc(this.col(k),id),d)},
  upd(k,id,p){return FB.fs.updateDoc(FB.fs.doc(this.col(k),id),this.ops(p))},
  listenDMs(cb){const f=FB.fs;return f.onSnapshot(f.query(f.collection(FB.db,TEN+"dmconv"),f.where("mm."+chMe(),"==",true)),s=>cb(s.docChanges().map(x=>({type:x.type,id:x.doc.id,d:x.doc.data()}))),e=>{console.warn("dm",e);cb([])})},
  newDM(id,d){return FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"dmconv",id),d)},
  updDM(id,p){return FB.fs.updateDoc(FB.fs.doc(FB.db,TEN+"dmconv",id),p)},
  listenRead(cb){return FB.fs.onSnapshot(FB.fs.doc(FB.db,TEN+"chread",chMe()),s=>cb(s.exists()?s.data():null),()=>cb({since:Date.now(),m:{}}))},
  setRead(p){return FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"chread",chMe()),p,{merge:true})},
  listenUse(cb){return FB.fs.onSnapshot(FB.fs.doc(FB.db,TEN+"chmeta","usage"),s=>cb(s.exists()?s.data():{}),()=>{})},
  addUse(b,n){return FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"chmeta","usage"),{b:FB.fs.increment(b),n:FB.fs.increment(n)},{merge:true})},
  setAlert(l){return FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"chmeta","usage"),{al:l},{merge:true})},
  async upload(path,file,type,prog){const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const st=await import(base+"firebase-storage.js");const S=st.getStorage(FB.app);if(window.AMA_FB_EMU&&!S.__emu){try{st.connectStorageEmulator(S,"127.0.0.1",9199)}catch(e){}S.__emu=1}const r=st.ref(S,TEN+path);
    await new Promise((ok,no)=>{const t=st.uploadBytesResumable(r,file,{contentType:type||"application/octet-stream"});t.on("state_changed",s=>prog&&prog(s.bytesTransferred/(s.totalBytes||1)),no,ok)});return st.getDownloadURL(r)}
};
const CHL="amaHub.chat.v1";
const CHB_LOCAL={L:{m:{},dm:[],rd:[],u:[]},
  db(){try{return JSON.parse(localStorage.getItem(CHL))||{m:{},dm:{},rd:{},u:{}}}catch(e){return {m:{},dm:{},rd:{},u:{}}}},
  put(x){try{localStorage.setItem(CHL,JSON.stringify(x))}catch(e){toast("This device is out of space for chat files.")}},
  fire(){const x=this.db();Object.entries(this.L.m).forEach(([k,ls])=>ls.forEach(l=>l.diff(x.m[k]||{})));this.L.dm.forEach(l=>l.diff(x.dm||{}));this.L.rd.forEach(f=>f((x.rd||{})[chMe()]||null));this.L.u.forEach(f=>f(x.u||{}))},
  differ(cb,filter){let last={};return src=>{const ch=[];const now={};Object.entries(src).forEach(([id,d])=>{if(filter&&!filter(d))return;now[id]=JSON.stringify(d);if(!(id in last))ch.push({type:"added",id,d});else if(last[id]!==now[id])ch.push({type:"modified",id,d})});Object.keys(last).forEach(id=>{if(!(id in now))ch.push({type:"removed",id,d:{}})});last=now;if(ch.length||!cb.__done){cb.__done=1;cb(ch)}}},
  listen(k,cb){const l={diff:this.differ(cb)};(this.L.m[k]||(this.L.m[k]=[])).push(l);setTimeout(()=>l.diff(this.db().m[k]||{}),5);return()=>{const a=this.L.m[k];a.splice(a.indexOf(l),1)}},
  async older(k,t,n){return Object.entries(this.db().m[k]||{}).map(([id,d])=>Object.assign({id},d)).filter(m=>m.t<t).sort((a,b)=>b.t-a.t).slice(0,n)},
  async all(k){return Object.entries(this.db().m[k]||{}).map(([id,d])=>Object.assign({id},d)).sort((a,b)=>a.t-b.t)},
  async pinned(k){return (await this.all(k)).filter(m=>m.pin===1)},
  async add(k,id,d){const x=this.db();(x.m[k]||(x.m[k]={}))[id]=d;this.put(x);this.fire()},
  apply(o,p){for(const [k,v] of Object.entries(p)){const ps=k.split(".");let t=o;for(let i=0;i<ps.length-1;i++)t=t[ps[i]]||(t[ps[i]]={});const f=ps[ps.length-1];if(v&&v.$add!==undefined){const a=t[f]||(t[f]=[]);if(!a.includes(v.$add))a.push(v.$add)}else if(v&&v.$rm!==undefined)t[f]=(t[f]||[]).filter(z=>z!==v.$rm);else if(v&&v.$inc!==undefined)t[f]=(t[f]||0)+v.$inc;else t[f]=v}},
  async upd(k,id,p){const x=this.db(),m=(x.m[k]||{})[id];if(!m)throw new Error("not-found");this.apply(m,p);this.put(x);this.fire()},
  listenDMs(cb){const l={diff:this.differ(cb,d=>d.mm&&d.mm[chMe()])};this.L.dm.push(l);setTimeout(()=>l.diff(this.db().dm||{}),5);return()=>this.L.dm.splice(this.L.dm.indexOf(l),1)},
  async newDM(id,d){const x=this.db();x.dm=x.dm||{};if(x.dm[id])throw new Error("exists");x.dm[id]=d;this.put(x);this.fire()},
  async updDM(id,p){const x=this.db();Object.assign(x.dm[id],p);this.put(x);this.fire()},
  listenRead(cb){this.L.rd.push(cb);setTimeout(()=>cb((this.db().rd||{})[chMe()]||null),5);return()=>this.L.rd.splice(this.L.rd.indexOf(cb),1)},
  async setRead(p){const x=this.db();x.rd=x.rd||{};const r=x.rd[chMe()]||(x.rd[chMe()]={m:{}});if(p.since)r.since=p.since;Object.assign(r.m||(r.m={}),p.m||{});this.put(x);this.fire()},
  listenUse(cb){this.L.u.push(cb);setTimeout(()=>cb(this.db().u||{}),5);return()=>{}},
  async addUse(b,n){const x=this.db();x.u=x.u||{};x.u.b=(x.u.b||0)+b;x.u.n=(x.u.n||0)+n;this.put(x);this.fire()},
  async setAlert(l){const x=this.db();x.u=x.u||{};x.u.al=l;this.put(x);this.fire()},
  async upload(path,file,type,prog){prog&&prog(.5);const u=file.size<2.5e6?await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file)}):URL.createObjectURL(file);prog&&prog(1);return u}
};
const CHB=()=>CLOUD?CHB_CLOUD:CHB_LOCAL;
if(!CLOUD)addEventListener("storage",e=>{if(e.key===CHL&&CH.on)CHB_LOCAL.fire()});

/* ---------- start / stop ---------- */
function chStart(){if(CH.on)return;if(CLOUD&&!CS.staff)return;if(!CLOUD&&hasAccounts()&&!me())return;CH.on=true;CH.boot=Date.now();CH.me=chMe();const B=CHB();
  CH.base.push(B.listenRead(r=>{if(!r){CH.since=Date.now();CH.rd={};B.setRead({since:CH.since,m:{}}).catch(()=>{})}else{CH.since=r.since||CH.boot;const m=r.m||{};for(const k in m)if(!CH.rd[k]||m[k]>CH.rd[k])CH.rd[k]=m[k]}CH.rdOk=true;chUI()}));
  CH.base.push(B.listenDMs(ch=>{ch.forEach(x=>{if(x.type==="removed")delete CH.dms[x.id];else CH.dms[x.id]=x.d});chSync();chUI()}));
  chSchedWatch();
  CH.base.push(B.listenUse(u=>{CH.usage={b:u.b||0,n:u.n||0,al:u.al||0};chUI()}));
  if(!CHC().length&&(isBoss()||!CLOUD))setTimeout(chSeed,CLOUD?2500:0);
  chSync();chFab()}
function chSeed(){if(CLOUD&&!CS.loaded.has("chatch"))return setTimeout(chSeed,1500);if(CHC().length||!(isBoss()||!CLOUD))return;CHDEF.forEach(([n,d],i)=>CHC().push({id:n,name:n,desc:d,o:i,by:chMe(),at:nowTs()}));save();chSync();chUI()}
function chStop(){try{aiStop()}catch(e){}Object.values(CH.seenU||{}).forEach(u=>{try{u()}catch(e){}});CH.seenU={};CH.seen={};Object.values(CH.unsub).forEach(u=>{try{u()}catch(e){}});CH.base.forEach(u=>{try{u()}catch(e){}});Object.assign(CH,{on:false,unsub:{},base:[],dms:{},msgs:{},init:{},more:{},full:{},rd:{},rdOk:false,cur:null,sec:null,peek:null,usage:{b:0,n:0,al:0}});chFab()}
function chSync(){if(!CH.on)return;const want=new Set(chConvs().map(c=>c.k));
  for(const k of want)if(!CH.unsub[k]){CH.msgs[k]=CH.msgs[k]||new Map();CH.unsub[k]=CHB().listen(k,ch=>chOnMsgs(k,ch))}
  for(const k of Object.keys(CH.unsub))if(!want.has(k)){try{CH.unsub[k]()}catch(e){}delete CH.unsub[k]}}
function chOnMsgs(k,ch){const M=CH.msgs[k]||(CH.msgs[k]=new Map()),first=!CH.init[k];
  ch.forEach(x=>{if(x.type==="removed"){/* fell out of the newest-120 window: keep it */return}const m=Object.assign({id:x.id},x.d);const old=M.get(x.id);M.set(x.id,m);
    if(x.type==="added"&&!old&&!first&&!chMine(m)&&m.t>CH.boot-5000&&!m.del)chArrive(k,m)});
  if(first){CH.init[k]=1;if(CH.more[k]===undefined)CH.more[k]=M.size>=120}
  chUI(k)}
function chViewing(k){return document.visibilityState==="visible"&&((view==="chat"&&CH.cur===k&&!CH.sec&&(innerWidth>900||CH.mob==="conv"))||(CH.mini.open&&CH.mini.k===k))}
function chArrive(k,m){if(chViewing(k)){if(!CH.stick)CH.newBelow++;return}
  const loud=chForMe(m)||chT(k)==="d";if(loud)chBeep();
  if(view!=="chat"||innerWidth<=900)chPeekShow(k,m)}
let chAC=null;function chBeep(){try{chAC=chAC||new (window.AudioContext||window.webkitAudioContext)();const o=chAC.createOscillator(),g=chAC.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,chAC.currentTime);g.gain.exponentialRampToValueAtTime(.08,chAC.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,chAC.currentTime+.25);o.connect(g).connect(chAC.destination);o.start();o.stop(chAC.currentTime+.3)}catch(e){}}

/* ---------- read state ---------- */
let chRT=0;
function chMarkRead(k){if(!k||!CH.rdOk||!chViewing(k)||!CH.stick)return;const L=chList(k);const t=L.length?L[L.length-1].t:0;chSeenSet(k,t);if(t&&t>chRd(k)){CH.rd[k]=t;clearTimeout(chRT);chRT=setTimeout(()=>{const m={};chConvs().forEach(c=>{if(CH.rd[c.k])m[c.k]=CH.rd[c.k]});CHB().setRead({m}).catch(()=>{})},600);chFab();chSideRefresh()}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&CH.on){chMarkRead(view==="chat"?CH.cur:CH.mini.k);chFab()}});

/* ---------- message text ---------- */
function chText(m){let s=esc(m.x||"");
  s=s.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u.length>60?u.slice(0,57)+"…":u}</a>`);
  const names=chTeam().map(t=>({id:t.id,n:t.name||""})).filter(t=>t.n).sort((a,b)=>b.n.length-a.n.length);
  names.forEach(t=>{const e=esc(t.n).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");s=s.replace(new RegExp("@"+e+"(?![\\w])","gi"),`<span class="chmt${t.id===chMe()?" me":""}">@${esc(t.n)}</span>`)});
  return s.replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}
/* "@masterbuck" / "@MASTERBUCK" → "@Master Buck" so mentions work without the space */
function chCanonAt(x){if(!x.includes("@"))return x;chTeam().forEach(t=>{const n=(t.name||"").replace(/[\s.]/g,"");if(n.length>2&&n!==t.name)x=x.replace(new RegExp("@"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\w])","ig"),"@"+t.name)});return x}
function chMentions(x){const L=x.toLowerCase();return chTeam().filter(t=>t.name&&t.id!==chMe()&&new RegExp("@"+t.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\w])").test(L)).map(t=>t.id)}

/* ---------- message HTML ---------- */
function chAttHTML(m,k){const a=m.a||[];if(!a.length)return "";const im=a.filter(f=>/^image\//.test(f.ty)),vd=a.filter(f=>/^video\//.test(f.ty)),ot=a.filter(f=>!/^(image|video)\//.test(f.ty));
  return `<div class="chatt">${im.map((f,i)=>`<button class="chimg${im.length===1?" one":""}" data-a="chView" data-k="${k}" data-id="${m.id}" data-i="${a.indexOf(f)}" aria-label="Open ${esc(f.n)}"><img src="${esc(f.th||f.u)}" alt="${esc(f.n)}" loading="lazy"></button>`).join("")}
  ${vd.map(f=>`<div class="chvid"><video src="${esc(f.u)}" ${f.th?`poster="${esc(f.th)}"`:""} controls preload="metadata" playsinline></video><a href="${esc(f.u)}" target="_blank" rel="noopener" download="${esc(f.n)}">${esc(f.n)} · ${chSize(f.s)} ↓</a></div>`).join("")}
  ${ot.map(f=>{const ext=(f.n.split(".").pop()||"file").slice(0,4).toUpperCase();return `<a class="chfile" href="${esc(f.u)}" target="_blank" rel="noopener" download="${esc(f.n)}"><i class="${ext==="PDF"?"pdf":""}">${esc(ext)}</i><span><b>${esc(f.n)}</b><small>${chSize(f.s)} · Download</small></span></a>`}).join("")}</div>`}
function chTaskChip(m){if(!m.task)return "";const t=STK().find(x=>x.id===m.task);if(!t)return `<div class="chtask gone">✓ Task was removed</div>`;
  const done=t.to==="all"?false:!!t.done?.[t.to];return `<a class="chtask${done?" done":""}" href="#aone">✓ <b>${done?"Done":"Task"}</b><span>${esc(t.t)}</span><small>→ ${t.to==="all"?"Everyone":esc(tcName(t.to))}${t.due?" · due "+esc(t.due===today()?"today":fmtD(t.due,{weekday:"short",month:"short",day:"numeric"})):""}</small></a>`}
function chMsgHTML(m,prev,k,o={}){const me=chMe(),same=(a,b)=>a&&b&&!a.del&&!b.del&&a.u===b.u&&Math.abs(b.t-a.t)<5*6e4&&chDay(a.t)===chDay(b.t);
  const grp=!o.solo&&same(prev,m)&&!m.q,mine=chMine(m)&&!o.solo,last=o.solo||!same(m,o.next)||!!(o.next&&o.next.q);
  const av=mine?"":grp?'<span class="chgut"></span>':chAv(m.u);
  const hd=mine||grp?"":`<div class="chhd"><b>${esc(chNm(m.u))}</b>${o.where?`<span>${esc(o.where)} · ${chShort(m.t)}</span>`:""}</div>`;
  if(m.del)return `<div class="chm del${grp?" grp":""}${mine?" mine":""}" id="m-${m.id}">${av}<div class="chb">${hd}<div class="chbw"><div class="chbub"><p><i>Message deleted</i></p></div>${last&&!o.where?`<div class="chmeta"><time>${chTime(m.t)}</time></div>`:""}</div></div></div>`;
  const r=m.r||{},reac=CHE.map((e,i)=>{const L=r["e"+i]||[];return L.length?`<button class="chre${L.includes(me)?" on":""}" data-a="chReact" data-k="${k}" data-id="${m.id}" data-e="${i}" title="${esc(L.map(chNm).join(", "))}">${e} ${L.length}</button>`:""}).join("");
  const q=m.q?`<button class="chq" data-a="chJump" data-k="${k}" data-id="${m.q.id}"><b>${esc(chNm(m.q.u))}</b><span>${esc(m.q.x||"📎 Attachment")}</span></button>`:"";
  const ment=!chMine(m)&&chForMe(m),wide=o.ann||!!m.poll||(m.x||"").length>220||(m.a||[]).some(f=>!/^image\//.test(f.ty))||!!m.task;
  const un=o.noAct?null:chUnseen(k,m,o.ppl),ko=/[가-힣]/.test(m.x||""),tw=CH.trShow[m.id],tv=tw&&CH.tr[m.id+":"+tw];
  const tr=tw?`<div class="chtr"><small>🌐 ${tw==="en"?"English":"한국어"}<button data-a="chTrX" data-k="${k}" data-id="${m.id}">Hide</button></small>${tv==="…"?'<span class="mut">Translating…</span>':tv==="!"?'<span class="mut">Couldn’t translate right now.</span>':chText({x:tv||""})}</div>`:"";
  const meta=o.where?"":`<div class="chmeta"><button class="chrc" data-a="chSeenWho" data-k="${k}" data-id="${m.id}" title="Haven’t read yet" ${un&&un.length?"":"hidden"}>${un&&un.length?un.length:""}</button>${last?`<time>${chTime(m.t)}</time>`:""}</div>`;
  return `<div class="chm${grp?" grp":""}${mine?" mine":""}${wide?" wide":""}${ment?" ment":""}${m.pin?" pinned":""}" id="m-${m.id}" data-k="${k}" data-id="${m.id}">${av}
    <div class="chb">${m.pin?'<div class="chpinl">📌 Pinned</div>':""}${hd}
      <div class="chbw"><div class="chbub">${q}${m.x?`<p>${chText(m)}${m.e?' <small class="chedt">(edited)</small>':""}</p>`:""}${m.poll?chPollHTML(m,k):""}${chAttHTML(m,k)}${chTaskChip(m)}${m.o?`<div class="chorig"><small>🌐 Original</small>${chText({x:m.o})}</div>`:""}${tr}</div>${meta}</div>
      ${ko&&!tw&&!mine&&!o.noAct?`<button class="chtrl" data-a="chTr" data-k="${k}" data-id="${m.id}">🌐 See in English</button>`:""}
      ${reac?`<div class="chres">${reac}<button class="chre add" data-a="chEmo" data-k="${k}" data-id="${m.id}" aria-label="Add reaction">☺+</button></div>`:""}</div>
    ${o.noAct?"":`<div class="chact" role="toolbar" aria-label="Message actions"><button data-a="chReact" data-k="${k}" data-id="${m.id}" data-e="0" title="Thumbs up">👍</button><button data-a="chEmo" data-k="${k}" data-id="${m.id}" title="React">☺</button><button data-a="chReply" data-k="${k}" data-id="${m.id}" title="Reply">↩ Reply</button>${m.x?`<button data-a="chTr" data-k="${k}" data-id="${m.id}" title="Translate">🌐</button>`:""}<button class="tk" data-a="chTask" data-k="${k}" data-id="${m.id}" title="Make a task">→ Task</button><button data-a="chMore" data-k="${k}" data-id="${m.id}" title="More" aria-label="More">⋯</button></div>`}
  </div>`}
function chFeedHTML(k){const L=chList(k),r=chRd(k);if(!CH.init[k])return '<p class="chempty mut">Loading…</p>';chSeenWatch(k);
  if(!L.length){const c=chConv(k);return `<div class="chempty"><div class="chbig">${c&&c.t==="c"?(c.ann?"📣":"#"):"💬"}</div><b>${c?esc(chLabel(c)):""}</b><p class="mut">${c&&c.t==="d"?"This conversation is private — only the people in it can see it.":c&&c.ann?"Announcements room — only managers post here. Everyone can read and react.":"This is the start of the channel. Say hello!"}</p></div>`}
  const cv=chConv(k),ctx={ann:!!(cv&&cv.ann),ppl:chPeople(k)};
  let h=CH.more[k]?`<div class="chtopload"><button class="btn sm ghost" data-a="chOlder" data-k="${k}">Load earlier messages</button></div>`:`<div class="chstart mut">${chT(k)==="d"?(cv?.self?"📝 Your notes — only you can see these. Jot down to-dos, links or photos for later.":"🔒 Private conversation — only the people in it can see these messages."):ctx.ann?"📣 Announcements — only managers post here":"Beginning of "+esc(chLabel(cv))}</div>`;
  let pd="",nw=false;L.forEach((m,i)=>{const d=chDay(m.t);if(d!==pd){h+=`<div class="chday"><span>${d}</span></div>`;pd=d}
    if(!nw&&CH.rdOk&&m.t>r&&!chMine(m)&&k===CH.openedK&&CH.openedR!==undefined&&m.t>CH.openedR){nw=true;h+=`<div class="chnew"><span>New</span></div>`}
    h+=chMsgHTML(m,i&&chDay(L[i-1].t)===d?L[i-1]:null,k,{next:L[i+1],ann:ctx.ann,ppl:ctx.ppl})});
  return h}

/* ---------- read receipts (KakaoTalk-style "how many haven't read") ---------- */
const CHSEEN0=Date.parse("2026-12-06T06:00:00Z");/* counts start when this shipped, so old messages don't show everyone as unread */
CH.seen={};CH.seenU={};CH.tr={};CH.trShow={};
const chSeenCol=k=>chT(k)==="c"?"chseenc":"chseend";
function chPeople(k){const c=chConv(k);if(!c||c.self)return [];if(c.t==="d")return [chMe(),...c.ids];const x=CHC().find(y=>y.id===c.id),act=chTeam().map(t=>t.id);
  const L=x&&x.mem&&x.mem.length?x.mem.filter(u=>act.includes(u)):act,own=TEAM().find(m=>m.role==="owner"&&m.status==="active");return [...new Set(own?[...L,own.id]:L)]}
function chUnseen(k,m,ppl){if(m.t<CHSEEN0||m.del||m.u==="kickly")return null;const s=CH.seen[k];if(!s)return null;return (ppl||chPeople(k)).filter(u=>u!==m.u&&(s[u]||0)<m.t)}
function chSeenWatch(k){if(!k||CH.seenU[k]||!CH.on)return;const c=chConv(k);if(!c||c.self)return;
  if(CLOUD){const f=FB.fs;CH.seenU[k]=f.onSnapshot(f.doc(FB.db,TEN+chSeenCol(k),chI(k)),s=>{CH.seen[k]=Object.assign(CH.seen[k]||{},s.exists()?s.data():{});chSeenPaint(k)},()=>{})}
  else{const key="amaHub.chseen."+k,rd=()=>{try{CH.seen[k]=JSON.parse(localStorage.getItem(key))||{}}catch(e){CH.seen[k]={}}chSeenPaint(k)};CH.seenU[k]=()=>{};setTimeout(rd,0);addEventListener("storage",e=>{if(e.key===key)rd()})}}
function chSeenSet(k,t){const c=chConv(k);if(!c||c.self||!t)return;const s=CH.seen[k]||(CH.seen[k]={});if((s[chMe()]||0)>=t)return;s[chMe()]=t;chSeenPaint(k);
  if(CLOUD)FB.fs.setDoc(FB.fs.doc(FB.db,TEN+chSeenCol(k),chI(k)),{[chMe()]:t},{merge:true}).catch(()=>{});
  else{const key="amaHub.chseen."+k;let x={};try{x=JSON.parse(localStorage.getItem(key))||{}}catch(e){}x[chMe()]=t;try{localStorage.setItem(key,JSON.stringify(x))}catch(e){}}}
function chSeenPaint(k){const ppl=chPeople(k);document.querySelectorAll(`.chfeed[data-k="${k}"] .chrc`).forEach(el=>{const m=chMsg(k,el.dataset.id),L=m&&chUnseen(k,m,ppl),n=L?L.length:0;el.textContent=n||"";el.hidden=!n})}
P.chSeenWho=d=>{const m=chMsg(d.k,d.id);if(!m)return;const s=CH.seen[d.k]||{},L=chPeople(d.k).filter(u=>u!==m.u),no=L.filter(u=>(s[u]||0)<m.t),yes=L.filter(u=>(s[u]||0)>=m.t);
  const row=u=>`<div class="chswr">${chAv(u)}<b>${esc(chNm(u))}</b></div>`;
  sheet(`<h3 style="font-size:20px">Who’s read it</h3><p class="mut sm" style="margin:2px 0 10px">${esc((m.x||"📎 Attachment").slice(0,80))}</p><h4 class="chswh">Not yet · ${no.length}</h4>${no.map(row).join("")||'<p class="mut sm">Everyone has read it 🎉</p>'}<h4 class="chswh">Read · ${yes.length}</h4>${yes.map(row).join("")||'<p class="mut sm">No one yet.</p>'}`)};

/* ---------- translate (Korean ↔ English) ---------- */
async function chTransCall(text,to){if(!CLOUD)return (to==="ko"?"[한국어] ":"[English] ")+text;const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const fn=await import(base+"firebase-functions.js");const F=fn.getFunctions(FB.app,"us-central1");if(window.AMA_FB_EMU&&!F.__emu){try{fn.connectFunctionsEmulator(F,"127.0.0.1",5001)}catch(e){}F.__emu=1}
  const r=await fn.httpsCallable(F,"chTrans")({text,to});return (r.data&&r.data.text)||""}
P.chTr=async d=>{closeSheet();const m=chMsg(d.k,d.id);if(!m||!m.x)return;const to=/[가-힣]/.test(m.x)?"en":"ko",key=m.id+":"+to;CH.trShow[m.id]=to;
  if(!CH.tr[key]||CH.tr[key]==="!"){CH.tr[key]="…";chUI(d.k);try{CH.tr[key]=(await chTransCall(m.x,to))||"!"}catch(e){CH.tr[key]="!";if(/limit/i.test(e.message||""))toast("This month’s AI limit is reached.")}}
  chUI(d.k)};
P.chTrX=d=>{delete CH.trShow[d.id];chUI(d.k)};

/* ---------- composer ---------- */
function chCompHTML(k){const c=chConv(k);if(!c)return "";if(c.ann&&!chCanPost(c))return `<div class="chcomp chro1">📣 Only managers post here. Tap 👍 on a message to show you’ve seen it.</div>`;const rp=CH.reply[k],pend=CH.pend[k]||[];
  const nS=CH.sched.filter(x=>x.k===k).length;return `<div class="chcomp" data-k="${k}"><button class="chschb" data-a="chSchedList" data-k="${k}" ${nS?"":"hidden"}>🕒 ${nS} scheduled</button>${rp?`<div class="chrbar"><span>↩ Replying to <b>${esc(chNm(rp.u))}</b><small>${esc(rp.x||"📎 Attachment")}</small></span><button data-a="chReplyX" data-k="${k}" aria-label="Cancel reply">✕</button></div>`:""}
    ${pend.length?`<div class="chpend">${pend.map(p=>`<span class="chpf${p.st==="err"?" err":""}" data-id="${p.id}">${/^image\//.test(p.ty)&&p.pv?`<img src="${p.pv}" alt="">`:`<i>${/^video\//.test(p.ty)?"🎬":"📄"}</i>`}<span><b>${esc(p.n)}</b><small>${p.st==="up"?Math.round(p.prog*100)+"%":p.st==="err"?"Didn’t upload":chSize(p.s)}</small></span>${p.st==="up"?`<em style="width:${Math.round(p.prog*100)}%"></em>`:""}<button data-a="chPendX" data-k="${k}" data-id="${p.id}" aria-label="Remove">✕</button></span>`).join("")}</div>`:""}
    <div class="chbox"><div class="chatpop" id="chAt" hidden></div><div class="chemopop" id="chEmoPop" hidden>${CHX.map(e=>`<button data-a="chIns" data-e="${e}">${e}</button>`).join("")}</div>
      <textarea id="chTx" rows="1" data-in="chTx" data-k="${k}" placeholder="Message ${esc(chLabel(c))}" aria-label="Message">${esc(CH.draft[k]||"")}</textarea>
      <div class="chbar"><label class="chib" title="Attach a file">📎<input type="file" multiple data-ch="chPick" data-k="${k}" hidden></label><label class="chib" title="Photo or video">📷<input type="file" accept="image/*,video/*" multiple data-ch="chPick" data-k="${k}" hidden></label><button class="chib" data-a="chAtBtn" title="Mention someone">@</button><button class="chib" data-a="chEmoBtn" title="Emoji">😀</button><button class="chib" data-a="chSchedNew" data-k="${k}" title="Schedule a message">🕒</button><span class="chhint">Enter to send · type <b>/</b> for shortcuts</span><button class="btn pri chsend" data-a="chSend" data-k="${k}" ${pend.some(p=>p.st==="up")?"disabled":""}>Send</button></div></div></div>`}

/* ---------- sidebar ---------- */
/* one KakaoTalk-style list: favorites first, then every chat (rooms and people) by latest message */
const chFavK=()=>"kickly.chfav."+chMe();
function chFavs(){try{return JSON.parse(localStorage.getItem(chFavK())||"[]")}catch(e){return []}}
P.chFav=d=>{const L=chFavs(),i=L.indexOf(d.k);if(i>=0)L.splice(i,1);else L.push(d.k);try{localStorage.setItem(chFavK(),JSON.stringify(L))}catch(e){}upPush();toast(i>=0?"Removed from favorites.":"⭐ Added to favorites — it stays at the top.");chUI();if(view==="chat")render()};
/* one-time: old-style names like "administrative-specialist" → "Administrative Specialist" */
function chNameFix(){if(!(isBoss()||!CLOUD)||D.cfg.chNamesFixed||!CHC().length||(CLOUD&&!CS.ready))return;let n=0;CHC().forEach(c=>{if(/^[a-z0-9]+(-[a-z0-9]+)+$/.test(c.name||"")||/^[a-z]+$/.test(c.name||"")){c.name=c.name.split("-").map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ");n++}});D.cfg.chNamesFixed=1;save();if(n)chUI()}
P.chLTab=d=>{if(d.t==="tasks"){P.chSec({s:"tasks"});return}CH.ltab=d.t;CH.sec=null;chUI();if(view==="chat")render()};
function chRowAv(c){if(c.t==="c")return `<span class="chav room" style="background:${chCol(c.id)}">${esc((c.name||"#").replace(/^[^\p{L}\p{N}]+/u,"").slice(0,1).toUpperCase()||"#")}</span>`;const o=c.ids.filter(u=>u!==chMe());if(!o.length)return '<span class="chav self">📝</span>';return o.length>1?`<span class="chav grp">👥</span>`:chAv(o[0])}
function chSideHTML(){try{chNameFix();schSaveOnce()}catch(e){}const cs=chConvs(),cur=CH.sec?null:CH.cur,tab=CH.ltab||"all",fav=chFavs();
  const ments=c=>chList(c.k).filter(m=>m.t>chRd(c.k)&&!m.del&&chForMe(m)).length,tot=chTotals(),mn=cs.reduce((a,c)=>a+ments(c),0);
  let tkN=0;try{tkN=aoMyTasks(tcMe(),today()).filter(x=>!x.done).length}catch(e){}
  const L=cs.filter(c=>tab==="un"?chUnread(c.k):tab==="ment"?ments(c):true).map(c=>({c,l:chLast(c.k),f:fav.indexOf(c.k)}));
  const tm=x=>x.l?.t||x.c.last||+new Date(x.c.at||0)||0;
  const F=L.filter(x=>x.f>=0).sort((a,b)=>a.f-b.f),R=L.filter(x=>x.f<0).sort((a,b)=>tm(b)-tm(a));
  const row=({c,l})=>{const n=chUnread(c.k),mt=chUnMent(c.k),nm=c.t==="c"?c.name:chLabel(c);return `<button class="chsr chkr${c.k===cur?" on":""}${n?" un":""}" data-a="chOpen" data-k="${c.k}">${chRowAv(c)}<span class="chkb"><span class="chk1"><b>${c.priv?'<i class="chlk">🔒</i>':""}${esc(nm)}</b><span class="chkt">${l?chShort(l.t):""}</span></span><span class="chk2"><small>${l?(l.u===chMe()?"You: ":c.t==="c"||c.ids.length>2?esc(chNm(l.u).split(" ").pop())+": ":"")+esc((l.x||"📎 "+((l.a||[])[0]||{}).n||"").slice(0,90)):'<i>No messages yet</i>'}</small>${n?`<em class="${mt?"m":""}">${n>99?"99+":n}</em>`:""}</span></span></button>`};
  const chip=(t,l,n)=>`<button class="chchip${(t==="tasks"?CH.sec==="tasks":tab===t&&CH.sec!=="tasks")?" on":""}" data-a="chLTab" data-t="${t}">${l}${n?` <b>${n}</b>`:""}</button>`;
  const us=CH.usage,lim=(+D.cfg.chatGB||5)*1073741824,pct=Math.min(100,us.b/lim*100);
  return `<div class="chsh"><b>Team Chat</b><span class="chshb"><button data-a="chSec" data-s="search" aria-label="Search" title="Search">🔍</button><button data-a="chNewDM" aria-label="New chat" title="New chat">✎</button><button data-a="chClose" aria-label="Close chat">✕</button></span></div>
   <div class="chchips">${chip("all","All")}${chip("un","Unread",tot.n)}${chip("ment","@ Me",mn)}${chip("tasks","Tasks · Agenda",tkN)}</div>
   <div class="chklist">${F.length?`<div class="chkh">⭐ Favorites</div>${F.map(row).join("")}<div class="chkh">Chats</div>`:""}${R.map(row).join("")||(F.length?"":`<p class="chempty mut">${tab==="ment"?"No one has @mentioned you yet.":tab==="un"?"You’re all caught up — no unread messages.":"Nothing here."}</p>`)}
   ${tab==="all"?(aiOk()?`<button class="chsr chkr${CH.sec==="ai"?" on":""}" data-a="chSec" data-s="ai"><span class="chav aiav">✦</span><span class="chkb"><span class="chk1"><b>AMA AI</b><span class="chkt">${(aiStart(),aiPctTxt())}%</span></span><span class="chk2"><small>Ask about students, meetings, or write an email</small></span></span></button>`:qlOk()?`<button class="chsr chkr${CH.sec==="quick"?" on":""}" data-a="chSec" data-s="quick"><span class="chav qkav">⚡</span><span class="chkb"><span class="chk1"><b>Quick lists</b></span><span class="chk2"><small>Absent alerts, memberships, belt testing…</small></span></span></button>`:""):""}
   <button class="chsr chkr chkadd" data-a="chNewDM"><span class="chav">＋</span><span class="chkb"><span class="chk1"><b>New chat</b></span><span class="chk2"><small>1:1 or group</small></span></span></button></div>
   <div class="chklinks"><button data-a="chSec" data-s="pins">📌 Pinned messages</button><button data-a="chSec" data-s="files">📎 Files</button></div>
   ${pushBtnHTML()}${tcBoss()?`<button class="chuse${pct>=80?" warn":""}" data-a="chStore"><span>Chat storage</span><b>${chSize(us.b)} of ${+D.cfg.chatGB||5} GB</b><i><em style="width:${pct.toFixed(1)}%"></em></i></button>`:""}`}

/* ---------- full view ---------- */
V.chat=()=>{if(!CH.on)chStart();chMiniClose(true);chPeekHide();const cs=chConvs();if(!CH.sec&&(!CH.cur||!chConv(CH.cur)))CH.cur=(cs[0]||{}).k||null;if(CH.cur&&CH.openedK!==CH.cur){CH.openedK=CH.cur;CH.openedR=chRd(CH.cur)}if(innerWidth<=900&&!CH.cur&&!CH.sec)CH.mob="list";
  const L=innerWidth<=900?(CH.mob==="list"?" mlist":" mconv"):"";
  return ["Team Chat",`<div class="chw${L}" id="chW"><aside class="chside" id="chSide">${chSideHTML()}</aside><section class="chmain" id="chMain">${chMainHTML()}</section></div>`,""]};
function chMainHTML(){if(!CH.sec&&(!CH.cur||!chConv(CH.cur))){CH.cur=(chConvs()[0]||{}).k||null;if(CH.cur){CH.openedK=CH.cur;CH.openedR=chRd(CH.cur)}}const back=`<button class="chback" data-a="chBack" aria-label="Back">‹</button>`;
  if(CH.sec==="ai")return aiOk()?aiMainHTML():(CH.sec="quick",chMainHTML());
  if(CH.sec)return `<div class="chtop">${back}<b>${{ment:"@ Mentions & replies",pins:"📌 Pinned",files:"📎 Files",tasks:"✓ Tasks · Agenda",search:"🔍 Search",quick:"⚡ Quick lists"}[CH.sec]}</b></div><div class="chfeed chlist" id="chFeed">${chSecHTML()}</div>`;
  const c=chConv(CH.cur);if(!c)return `<div class="chempty" style="margin:auto"><div class="chbig">💬</div><b>No conversations yet</b><p class="mut">${isBoss()?"Create a channel to get started.":"Ask the owner to add a channel."}</p></div>`;
  const mem=c.t==="c"?(c.desc||"Everyone on staff"):(c.ids.length?"🔒 Private · "+[chMe(),...c.ids].map(chNm).join(", "):"🔒 Private");
  const pins=chList(c.k).filter(m=>m.pin&&!m.del).length;
  return `<div class="chtop">${back}<div class="chtt"><b>${esc(chLabel(c))}</b><span class="mut">${esc(mem)}</span></div><div class="chtools"><button class="chtl" data-a="chFav" data-k="${c.k}" title="${chFavs().includes(c.k)?"Remove from favorites":"Add to favorites"}" aria-pressed="${chFavs().includes(c.k)}">${chFavs().includes(c.k)?"⭐":"☆"}</button><button class="chtl" data-a="chSec" data-s="search" title="Search">🔍<span> Search</span></button>${pins?`<button class="chtl" data-a="chPins" data-k="${c.k}" title="Pinned">📌 ${pins}</button>`:""}${c.t==="c"&&isBoss()?`<button class="chtl" data-a="chChEdit" data-k="${c.k}" title="Channel settings" aria-label="Channel settings">⋯</button>`:""}</div></div>
   <div class="chfeedw"><div class="chfeed" id="chFeed" data-k="${c.k}">${chFeedHTML(c.k)}</div><button class="chdown" id="chDown" data-a="chDown" hidden>↓<em id="chDownN"></em></button></div>${chCompHTML(c.k)}`}
function chSecHTML(){const me=chMe(),cs=chConvs(),where=k=>chLabel(chConv(k));
  const item=(k,m)=>`<div class="chhit" data-a="chJump" data-k="${k}" data-id="${m.id}">${chMsgHTML(m,null,k,{noAct:1,where:where(k),solo:1})}</div>`;
  const all=[];cs.forEach(c=>chList(c.k).forEach(m=>{if(!m.del)all.push([c.k,m])}));
  const fullBtn=Object.keys(CH.full).length>=cs.length?"":`<div class="chtopload"><button class="btn sm ghost" data-a="chLoadAll">Look through all history</button></div>`;
  if(CH.sec==="ment"){const L=all.filter(([k,m])=>chForMe(m)).sort((a,b)=>b[1].t-a[1].t);return (L.length?L.map(x=>item(...x)).join(""):'<p class="chempty mut">No one has mentioned or replied to you yet.</p>')+fullBtn}
  if(CH.sec==="pins"){const L=all.filter(([k,m])=>m.pin).sort((a,b)=>b[1].t-a[1].t);return (L.length?L.map(x=>item(...x)).join(""):'<p class="chempty mut">Nothing pinned yet. Use ⋯ → Pin on a message to keep it handy.</p>')+fullBtn}
  if(CH.sec==="files"){const F=[];all.forEach(([k,m])=>(m.a||[]).forEach((f,i)=>F.push({k,m,f,i})));F.sort((a,b)=>b.m.t-a.m.t);
    return (F.length?`<div class="chfiles">${F.map(({k,m,f,i})=>`<div class="chfr">${/^image\//.test(f.ty)?`<button class="chft" data-a="chView" data-k="${k}" data-id="${m.id}" data-i="${i}"><img src="${esc(f.th||f.u)}" alt="" loading="lazy"></button>`:`<a class="chft ic" href="${esc(f.u)}" target="_blank" rel="noopener">${/^video\//.test(f.ty)?"🎬":"📄"}</a>`}<span><a href="${esc(f.u)}" target="_blank" rel="noopener" download="${esc(f.n)}"><b>${esc(f.n)}</b></a><small>${esc(chNm(m.u))} · ${esc(where(k))} · ${chShort(m.t)} · ${chSize(f.s)}</small></span><button class="btn sm ghost" data-a="chJump" data-k="${k}" data-id="${m.id}">Show</button></div>`).join("")}</div>`:'<p class="chempty mut">No files shared yet.</p>')+fullBtn}
  if(CH.sec==="tasks"&&CH.tkTab==="a")return magSeg()+`<div class="chtk chtkfull">${magListHTML()}</div>`;
  if(CH.sec==="tasks"){const me=tcMe(),boss=tkSeeAll(),mine=t=>t.to===me||t.to==="all",isDone=t=>t.to==="all"?!!t.done?.[me]:!!t.done?.[t.to];
    /* everyone except Junior Instructors sees all tasks; juniors see theirs, everyone’s, and ones they made */
    const old=addDays(today(),-14),doneAt=t=>String((t.to==="all"?t.done?.[me]:t.done?.[t.to])||"").slice(0,10);const T=STK().filter(t=>tkVis(t)&&(boss||mine(t)||t.by===who())&&!(isDone(t)&&doneAt(t)&&doneAt(t)<old)).sort((a,b)=>(isDone(a)-isDone(b))||(a.due||"9").localeCompare(b.due||"9")||(b.at||"").localeCompare(a.at||""));
    const nd=tkDoneClr().length,add=(canP("assign")?`<button class="btn sm blu" style="margin:10px 12px 4px" data-a="aoTask" data-u="${me}">+ New task</button>`:"")+(nd?`<button class="btn sm ghost" style="margin:10px 4px 4px" data-a="tkClr">🧹 Clear done (${nd})</button>`:"");
    return magSeg()+(T.length?`<div class="chtk chtkfull">${add}${T.map(t=>{const d=isDone(t),late=!d&&t.due&&t.due<today();return `<div class="chtkr${d?" dn":""}">${mine(t)?`<input type="checkbox" class="tchk" data-ch="aoTDone" data-k="t" data-id="${t.id}" ${d?"checked":""} aria-label="Done">`:`<span class="chtks${d?" ok":""}" title="${d?"Done":"Not done yet"}">${d?"✓":"○"}</span>`}<span class="chtkt" data-a="tkEdit" data-id="${t.id}" role="button" tabindex="0" title="Edit task"><b>${t.priv?"🔒 ":""}${esc(t.t)}</b><small style="${late?"color:var(--red)":""}">→ ${t.to==="all"?"Everyone":t.to===me?"Me":esc(tcName(t.to))}${t.due?" · due "+esc(fmtD(t.due)):""}${t.src?" · from "+esc(where(t.src.k)||"chat"):""}</small>${tkOrig(t)}</span>${t.src?`<button class="btn sm ghost" data-a="chJump" data-k="${t.src.k}" data-id="${t.src.m}">Message</button>`:""}</div>`}).join("")}</div>`:`<div class="chtk chtkfull">${add}</div><p class="chempty mut">No tasks yet. Tap + New task, type /t in a message, or hover a message (press and hold on a phone) and tap → Task.</p>`)}
  if(CH.sec==="quick")return qlHTML();
  if(CH.sec==="search")return `<div class="chsrch"><input type="search" id="chQ" data-in="chQ" value="${esc(CH.q)}" placeholder="Search messages, files, people…" aria-label="Search chat"></div><div id="chQR">${chSearchRes()}</div>`;
  return ""}
function chSearchRes(){const cs=chConvs(),where=k=>chLabel(chConv(k)),all=[];cs.forEach(c=>chList(c.k).forEach(m=>{if(!m.del)all.push([c.k,m])}));
  const item=(k,m)=>`<div class="chhit" data-a="chJump" data-k="${k}" data-id="${m.id}">${chMsgHTML(m,null,k,{noAct:1,where:where(k),solo:1})}</div>`;
  const fullBtn=Object.keys(CH.full).length>=cs.length?"":`<div class="chtopload"><button class="btn sm ghost" data-a="chLoadAll">Look through all history</button></div>`;
  {const q=CH.q.trim().toLowerCase(),L=q?all.filter(([k,m])=>(m.x||"").toLowerCase().includes(q)||(m.a||[]).some(f=>f.n.toLowerCase().includes(q))||chNm(m.u).toLowerCase().includes(q)).sort((a,b)=>b[1].t-a[1].t).slice(0,200):[];
    return q?(L.length?L.map(x=>item(...x)).join(""):'<p class="chempty mut">No matches in what’s loaded.</p>')+fullBtn:'<p class="chempty mut">Type to search every channel and DM you’re in.</p>'}}

/* ---------- mounting & live refresh ---------- */
function chMount(){const af=$("#aiFeed");if(af){af.scrollTop=af.scrollHeight;if(innerWidth>900)$("#aiTx")?.focus({preventScroll:true})}const f=$("#chFeed");if(!f)return;f.addEventListener("scroll",chOnScroll,{passive:true});
  if(f.dataset.k){const k=f.dataset.k;if(CH.jump){const id=CH.jump;CH.jump=null;setTimeout(()=>chFlash(k,id),30)}else f.scrollTop=f.scrollHeight;CH.stick=true;CH.newBelow=0;chMarkRead(k)}
  const tx=$("#chTx");if(tx){chGrow(tx);if(innerWidth>900&&!CH.sec&&!document.activeElement?.closest?.("input,textarea"))tx.focus({preventScroll:true})}
  const q=$("#chQ");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}
  chDrop(f)}
function chOnScroll(){const f=$("#chFeed");if(!f||!f.dataset.k)return;const k=f.dataset.k;CH.stick=f.scrollHeight-f.scrollTop-f.clientHeight<60;if(CH.stick){CH.newBelow=0;chMarkRead(k)}
  const d=$("#chDown");if(d){d.hidden=CH.stick;$("#chDownN").textContent=CH.newBelow?CH.newBelow:""}
  if(f.scrollTop<40&&CH.more[k]&&!CH.loading)chOlder(k)}
function chUI(k){chFab();if(!CH.on)return;
  if(view==="chat"&&$("#chW")){chSideRefresh();if(CH.sec){const f=$("#chFeed");if(f){if(CH.sec==="search"){const r=$("#chQR");if(r)r.innerHTML=chSearchRes()}else{const y=f.scrollTop;f.innerHTML=chSecHTML();f.scrollTop=y}}}
    else if(!k||k===CH.cur||!CH.cur){const f=$("#chFeed");if(!f||f.dataset.k!==CH.cur){$("#chMain").innerHTML=chMainHTML();chMount()}else chFeedRefresh(f)}}
  if(CH.mini.open)chMiniRefresh(k)}
function chFeedRefresh(f){const k=f.dataset.k;if([...f.querySelectorAll("video")].some(v=>!v.paused&&!v.ended)){CH.defer=k;return}CH.defer=null;const stick=CH.stick,y=f.scrollTop,h=f.scrollHeight;f.innerHTML=chFeedHTML(k);if(stick)f.scrollTop=f.scrollHeight;else f.scrollTop=y+(CH.prepend?f.scrollHeight-h:0);CH.prepend=0;
  const d=$("#chDown");if(d){d.hidden=CH.stick;$("#chDownN").textContent=CH.newBelow||""}chMarkRead(k);
  const top=f.closest(".chmain")?.querySelector(".chtop");if(top){const t=document.createElement("div");t.innerHTML=chMainHTML();const n=t.querySelector(".chtop");if(n&&n.innerHTML!==top.innerHTML)top.innerHTML=n.innerHTML}}
document.addEventListener("pause",e=>{if(CH.defer&&e.target.tagName==="VIDEO"){const f=$("#chFeed");if(f&&f.dataset.k===CH.defer)setTimeout(()=>chFeedRefresh(f),50)}},true);
function chSideRefresh(){const s=$("#chSide");if(s){const y=s.scrollTop;s.innerHTML=chSideHTML();s.scrollTop=y}}
function chFlash(k,id){const el=document.getElementById("m-"+id);if(!el)return;const f=el.closest(".chfeed");if(f)f.scrollTop=Math.max(0,el.offsetTop-f.clientHeight/2+el.offsetHeight/2);el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1800);if(f)CH.stick=f.scrollHeight-f.scrollTop-f.clientHeight<60;const d=$("#chDown");if(d)d.hidden=CH.stick}
async function chOlder(k){if(CH.loading||!CH.more[k])return;CH.loading=1;try{const L=chList(k),t=L.length?L[0].t:Date.now()+1;const r=await CHB().older(k,t,100);const M=CH.msgs[k];r.forEach(m=>M.set(m.id,m));CH.more[k]=r.length>=100;CH.prepend=1;CH.stick=false;chUI(k)}catch(e){console.warn(e);toast("Couldn’t load earlier messages.")}CH.loading=0}
async function chFull(k){if(CH.full[k])return;const r=await CHB().all(k);const M=CH.msgs[k]||(CH.msgs[k]=new Map());r.forEach(m=>M.set(m.id,m));CH.full[k]=1;CH.more[k]=false}
async function chFind(k,id){if(CH.msgs[k]?.has(id))return true;for(let i=0;i<20&&CH.more[k];i++){await chOlder(k);if(CH.msgs[k]?.has(id))return true}return !!CH.msgs[k]?.has(id)}

/* ---------- floating button, preview, mini window ---------- */
function chFabHidden(){const b=document.body.classList;return !CH.on||b.contains("kmode")||b.contains("pub")||b.contains("gate")||view==="chat"||view==="checkin"||!can("chat")}
function chFab(){let f=$("#chFab");const hide=chFabHidden();const t=CH.on?chTotals():{n:0,at:0};document.title=(t.n?`(${t.n}) `:"")+"Kickly";
  if(hide){if(f)f.hidden=true;chMiniClose(true);chPeekHide();return}
  if(!f){f=document.createElement("button");f.id="chFab";f.className="chfab";f.setAttribute("data-a","chFab");document.body.appendChild(f)}
  f.hidden=false;f.classList.toggle("open",CH.mini.open);f.setAttribute("aria-label",CH.mini.open?"Close Team Chat":`Team Chat${t.n?`, ${t.n} unread`:""}`);
  f.innerHTML=CH.mini.open?'<span class="x">✕</span>':`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>${t.n?`<em class="bd">${t.n>99?"99+":t.n}</em>`:""}${t.at?'<em class="at">@</em>':""}`}
function chPeekShow(k,m){if(chFabHidden())return;chPeekHide();CH.peek={k,id:m.id};const c=chConv(k);const d=document.createElement("div");d.id="chPeek";d.className="chpeek";d.setAttribute("role","status");
  d.innerHTML=`<button class="x" data-a="chPeekX" aria-label="Dismiss">✕</button>${chAv(m.u)}<div><div class="chhd"><b>${esc(chNm(m.u))}</b><span>${esc(c?chLabel(c):"")} · now</span></div><p>${m.x?chText(m):"📎 "+esc((m.a||[]).map(f=>f.n).join(", "))}</p><div class="row"><button class="btn sm pri" data-a="chPeekGo">Open</button><button class="btn sm" data-a="chPeekLike">👍</button><button class="btn sm" data-a="chPeekTask">✓ Task</button></div></div>`;
  document.body.appendChild(d);clearTimeout(CH.peekT);CH.peekT=setTimeout(chPeekHide,8000);d.addEventListener("mouseenter",()=>clearTimeout(CH.peekT));d.addEventListener("mouseleave",()=>{CH.peekT=setTimeout(chPeekHide,3000)})}
function chPeekHide(){const p=$("#chPeek");if(p)p.remove();CH.peek=null}
P.chPeekX=()=>chPeekHide();
P.chPeekGo=()=>{const p=CH.peek;chPeekHide();if(p)chGo(p.k,p.id)};
P.chPeekLike=()=>{const p=CH.peek;chPeekHide();if(p)P.chReact({k:p.k,id:p.id,e:"0"})};
P.chPeekTask=()=>{const p=CH.peek;chPeekHide();if(p)P.chTask({k:p.k,id:p.id})};
function chGo(k,id){if(innerWidth<=900||!CH.on){CH.cur=k;CH.sec=null;CH.mob="conv";if(id)CH.jump=id;location.hash="#chat";if(view==="chat")render();return}chMiniOpen(k,id)}
P.chFab=()=>{if(innerWidth<=900){location.hash="#chat";return}if(CH.mini.open){if(history.state&&history.state.chm){CHMBACK=true;history.back();return}chMiniClose()}else{chMiniOpen(null);try{history.pushState({chm:1},"")}catch(e){}}};
/* Kickly opens with Team Chat first; Back or ✕ goes to the dashboard */
let CHAUTO=false;
function chAutoOpen(){if(CHAUTO)return;CHAUTO=true;try{if(isKiosk()||!can("chat")||!can("home"))return;const h=location.hash.slice(1);if(h&&h!=="home")return;if(localStorage.getItem("kickly.chatFirst")==="0")return}catch(e){return}
  if(innerWidth<=900){CH.mob="list";CH.backHome=true;location.hash="#chat"}else{chMiniOpen(null);try{history.pushState({chm:1},"")}catch(e){}}}
window.addEventListener("popstate",()=>{if(CH.mini.open&&!(history.state&&history.state.chm))chMiniClose()});

function chMiniOpen(k,id){chPeekHide();CH.mini.open=true;CH.mini.k=k||null;let w=$("#chMini");if(!w){w=document.createElement("div");w.id="chMini";w.className="chmini";w.setAttribute("role","dialog");w.setAttribute("aria-label","Team Chat");document.body.appendChild(w)}
  CH.stick=true;CH.newBelow=0;if(k){CH.openedK=k;CH.openedR=chRd(k)}w.innerHTML=chMiniHTML();chMount();if(id)setTimeout(async()=>{if(await chFind(k,id)){chMiniRefresh(k);chFlash(k,id)}},20);chFab()}
function chMiniClose(quiet){const w=$("#chMini");if(w)w.remove();CH.mini.open=false;CH.mini.k=null;if(!quiet)chFab()}
const chMTabs=(tab,tk,un,men)=>{if(un==null){un=chTotals().n;men=chConvs().reduce((a,c)=>a+chList(c.k).filter(m=>m.t>chRd(c.k)&&!m.del&&chForMe(m)).length,0)}return `<div class="chmtabs">${[["all","All"],["un","Unread"+(un?" "+un:"")],["ment","@ Mentions"+(men?" "+men:"")],["dm","DMs"],["tk","✓ Tasks · Agenda"+(tk?" "+tk:"")]].map(([v,l])=>`<button class="${tab===v?"on":""}" data-a="chMiniTab" data-t="${v}">${l}</button>`).join("")}</div>`};
function chMiniHTML(){const k=CH.mini.k,c=k&&chConv(k);
  if(k==="ai"){const top=`<div class="chmh"><button class="chback" data-a="chMiniBack" aria-label="Back">‹</button><b>${aiOk()?"✦ AMA AI":"⚡ Quick lists"}</b><button class="chtl" data-a="chFull" data-k="ai" title="Open full view">⤢ Full view</button><button class="chtl" data-a="chFab" aria-label="Close">✕</button></div>`;
    if(!aiOk())return top+`<div class="chfeedw"><div class="chfeed chlist" id="qlBox">${qlHTML()}</div></div>`;
    aiStart();return top+`<div class="aimini">${aiRing()}</div><div class="chfeedw"><div class="chfeed" id="aiFeed">${aiFeedHTML()}</div></div>
    <div class="qb"><div class="qbr fast">${QLB.map(([q,i,l])=>`<button data-a="aiQuick" data-k="${q}">${i} ${l}</button>`).join("")}</div><div class="qbr ai"><button data-a="aiFill" data-q="Write an email to ">✉️ Email</button><button data-a="aiFill" data-q="Summarize what was said in #general in the last 2 days">🧾 Summarize</button><button data-a="aiFill" data-q="Find the meeting note where we talked about ">📝 Meeting note</button></div></div>
    <div class="chcomp"><div class="chbox"><textarea id="aiTx" rows="1" data-in="aiTx" placeholder="Ask AMA AI…" aria-label="Ask AMA AI"></textarea><div class="chbar"><button class="btn pri chsend" data-a="aiSend" ${AI.busy?"disabled":""}>Ask</button></div></div></div>`}
  if(c)return `<div class="chmh"><button class="chback" data-a="chMiniBack" aria-label="Back">‹</button><b>${esc(chLabel(c))}</b><button class="chtl" data-a="chFull" data-k="${k}" title="Open full Team Chat">⤢ Full view</button><button class="chtl" data-a="chFab" aria-label="Close">✕</button></div>
    <div class="chfeedw"><div class="chfeed" id="chFeed" data-k="${k}">${chFeedHTML(k)}</div><button class="chdown" id="chDown" data-a="chDown" hidden>↓<em id="chDownN"></em></button></div>${chCompHTML(k)}`;
  const tab=CH.mini.tab;let myT=[];try{myT=aoMyTasks(tcMe(),today())}catch(e){}const tkN=myT.filter(x=>!x.done).length;
  if(tab==="tk"&&CH.tkTab==="a")return `<div class="chmh"><b>Team Chat</b><button class="chtl" data-a="chNewDM" title="New message">✎</button><button class="chtl" data-a="chFull" title="Open full Team Chat">⤢ Full view</button><button class="chtl" data-a="chFab" aria-label="Close">✕</button></div>
   ${chMTabs(tab,tkN)}${magSeg()}<div class="chml chtk">${magListHTML()}</div><div class="chmf"><span class="mut">Shared items go on the next meeting automatically</span></div>`;
  if(tab==="tk")return `<div class="chmh"><b>Team Chat</b><button class="chtl" data-a="chNewDM" title="New message">✎</button><button class="chtl" data-a="chFull" title="Open full Team Chat">⤢ Full view</button><button class="chtl" data-a="chFab" aria-label="Close">✕</button></div>
   ${chMTabs(tab,tkN)}${magSeg()}<div class="chml chtk">${tkDoneClr().length?`<button class="btn sm ghost" style="margin:8px 12px 0" data-a="tkClr">🧹 Clear done (${tkDoneClr().length})</button>`:""}${canP("assign")?`<button class="btn sm blu" style="margin:10px 12px 4px" data-a="aoTask" data-u="${tcMe()}">+ New task</button>`:""}${(()=>{const n=STK().filter(t=>t.to===tcMe()&&t.by===who()&&!t.priv&&!t.done?.[t.to]).length;return n?`<div class="tkold">🔓 ${n} task${n>1?"s":""} you gave yourself ${n>1?"are":"is"} still visible to the team. <button class="btn sm" data-a="tkPrivAll">🔒 Make them only me</button></div>`:""})()}${(()=>{const n=tkKo().length;return n&&aiOk()?`<div class="tkold tken">🌐 ${n} team-visible task${n>1?"s are":" is"} in Korean. <button class="btn sm" data-a="tkEnAll">Translate to English</button></div>`:""})()}${myT.length?myT.map(x=>{const late=!x.done&&x.due&&x.due<today();return `<div class="chtkr${x.done?" dn":""}"><input type="checkbox" class="tchk" data-ch="aoTDone" data-k="${x.k}" data-id="${x.id}" data-s="${x.sid||""}" ${x.done?"checked":""} aria-label="Done"><span class="chtkt" data-a="${x.k==="t"?"tkEdit":"openStudent"}" data-id="${x.k==="t"?x.id:x.sid}" role="button" tabindex="0" title="${x.k==="t"?"Edit task":"Open student"}"><b>${x.priv?"🔒 ":""}${esc(x.t)}</b><small style="${late?"color:var(--red)":""}">${x.k==="a"?"Appointment · "+esc(x.note)+(x.time?" · "+t12(x.time):""):(x.by?"From "+esc(x.by):"")+(x.due?" · due "+esc(fmtD(x.due,{weekday:"short",month:"short",day:"numeric"})):"")}${x.k==="t"&&x.note&&x.note!=="From Team Chat"?" · 📝 "+esc(tkShort(x.note)):""}</small>${tkOrig(x)}</span></div>`}).join(""):'<p class="mut sm" style="padding:16px">No tasks right now. 🎉</p>'}${(()=>{if(!tkSeeAll())return "";const me=tcMe(),O=STK().filter(t=>tkVis(t)&&t.to!==me&&t.to!=="all"&&!t.done?.[t.to]).sort((a,b)=>(a.due||"9").localeCompare(b.due||"9"));return O.length?`<div class="chtkh">Team · ${O.length} open</div>${O.map(t=>{const late=t.due&&t.due<today();return `<div class="chtkr"><span class="chtks">○</span><span class="chtkt" data-a="tkEdit" data-id="${t.id}" role="button" tabindex="0" title="Edit task"><b>${esc(t.t)}</b><small style="${late?"color:var(--red)":""}">→ ${esc(tcName(t.to))}${t.due?" · due "+esc(fmtD(t.due,{weekday:"short",month:"short",day:"numeric"})):""}</small>${tkOrig(t)}</span></div>`}).join("")}`:""})()}</div>
   <div class="chmf"><span class="mut">Check off a task when it’s done</span><a href="#aone">${esc(SCHL().hub)} →</a></div>`;
  const cs=chConvs().filter(c=>tab==="un"?chUnread(c.k):tab==="dm"?c.t==="d":tab==="ment"?chList(c.k).some(m=>m.t>chRd(c.k)&&!m.del&&chForMe(m)):true).map(c=>({c,l:chLast(c.k)})).sort((a,b)=>(b.l?.t||b.c.last||0)-(a.l?.t||a.c.last||0));
  const tot=chTotals(),men=chConvs().reduce((a,c)=>a+chList(c.k).filter(m=>m.t>chRd(c.k)&&!m.del&&chForMe(m)).length,0);
  return `<div class="chmh"><b>Team Chat</b><button class="chtl" data-a="chNewDM" title="New message">✎</button><button class="chtl" data-a="chFull" title="Open full Team Chat">⤢ Full view</button><button class="chtl" data-a="chFab" aria-label="Close">✕</button></div>
   ${chMTabs(tab,tkN,tot.n,men)}
   <div class="chml">${aiOk()||qlOk()?`<button class="chmr" data-a="chMiniGo" data-k="ai">${aiOk()?'<span class="chav aiav">✦</span>':'<span class="chav qkav">⚡</span>'}<span class="chmb"><b>${aiOk()?"AMA AI":"Quick lists"}</b><small>${aiOk()?"Ask about students, meetings, or write an email":"Absent alerts, memberships, belt testing…"}</small></span><span class="chmt2">${aiOk()?(aiStart(),aiPctTxt())+"% this month":""}</span></button>`:""}${cs.map(({c,l})=>{const n=chUnread(c.k),mt=chUnMent(c.k);return `<button class="chmr${n?" un":""}" data-a="chMiniGo" data-k="${c.k}">${c.t==="c"?'<span class="chav hash">#</span>':c.ids.length>1?`<span class="chav grp">${c.ids.length}</span>`:chAv(c.ids[0]||chMe())}<span class="chmb"><b>${esc(chLabel(c))}</b><small>${l?(l.u===chMe()?"You: ":c.t==="c"?esc(chNm(l.u).split(" ").pop())+": ":"")+esc((l.x||"📎 "+((l.a||[])[0]||{}).n||"").slice(0,80)):'<i>No messages yet</i>'}</small></span><span class="chmt2">${l?chShort(l.t):""}${n?`<em class="${mt?"m":""}">${n}</em>`:""}</span></button>`}).join("")||'<p class="chempty mut">Nothing here.</p>'}</div>
   <div class="chmf"><span class="mut">Tap a chat to reply here</span><a href="#chat">Open Team Chat →</a></div>`}
function chMiniRefresh(k){const w=$("#chMini");if(!w)return;const f=w.querySelector("#chFeed");if(CH.mini.k&&f){if(!k||k===CH.mini.k)chFeedRefresh(f)}else if(!CH.mini.k){const y=w.querySelector(".chml")?.scrollTop||0;w.innerHTML=chMiniHTML();const l=w.querySelector(".chml");if(l)l.scrollTop=y}}
P.chMiniTab=d=>{CH.mini.tab=d.t;chMiniRefresh()};
P.chMiniGo=d=>chMiniOpen(d.k);
P.chMiniBack=()=>{CH.mini.k=null;$("#chMini").innerHTML=chMiniHTML()};
P.chFull=d=>{if(d.k==="ai"){CH.sec=aiOk()?"ai":"quick";CH.mob="conv"}else if(d.k){CH.cur=d.k;CH.sec=null}chMiniClose(true);location.hash="#chat"};
document.addEventListener("click",e=>{if(!CH.mini.open)return;const t=e.target;if(t.closest("#chMini,#chFab,#sheet,#ov,#chPeek,#toast"))return;if(!document.body.contains(t))return;chMiniClose()},true);

/* ---------- actions ---------- */
P.chOpen=d=>{CH.sec=null;CH.cur=d.k;CH.mob="conv";if(view==="chat")chPush();CH.openedK=d.k;CH.openedR=chRd(d.k);CH.stick=true;CH.newBelow=0;if(view==="chat"&&$("#chW")){$("#chW").className="chw"+(innerWidth<=900?" mconv":"");chSideRefresh();$("#chMain").innerHTML=chMainHTML();chMount()}else{location.hash="#chat"}};
P.moreClose=()=>$("#more").classList.remove("on");
P.chClose=()=>{if(CH.backHome&&location.hash==="#chat"){CH.backHome=false;history.back();return}location.hash="#"+((window.__lastV&&window.__lastV!=="chat")?window.__lastV:"home")};
P.chBack=()=>{if(history.state&&history.state.chc)return history.back();CH.mob="list";CH.sec=null;$("#chW").className="chw mlist"};
P.chSec=d=>{CH.sec=d.s;CH.mob="conv";if(view==="chat")chPush();if(innerWidth<=900)$("#chW").className="chw mconv";chSideRefresh();$("#chMain").innerHTML=chMainHTML();chMount()};
P.chPins=d=>{P.chSec({s:"pins"})};
P.chDown=()=>{const f=$("#chFeed");if(f){f.scrollTop=f.scrollHeight;CH.stick=true;CH.newBelow=0;chOnScroll()}};
P.chOlder=d=>chOlder(d.k);
P.chLoadAll=async(d,b)=>{if(b){b.disabled=true;b.textContent="Loading all history…"}try{for(const c of chConvs())await chFull(c.k);chUI()}catch(e){toast("Couldn’t load everything. Try again.")}};
IN.chQ=t=>{CH.q=t.value;const r=$("#chQR");if(r)r.innerHTML=chSearchRes()};
P.chJump=async(d,el,e)=>{if(e&&e.target.closest("a,video"))return;const k=d.k,id=d.id;
  if(CH.mini.open&&CH.mini.k===k){if(await chFind(k,id)){chMiniRefresh(k);chFlash(k,id)}else toast("That message isn’t available.");return}
  if(view!=="chat")return chGo(k,id);
  if(!(await chFind(k,id)))return toast("That message isn’t available.");
  if(CH.cur!==k||CH.sec){CH.sec=null;CH.cur=k;CH.mob="conv";CH.jump=id;$("#chW").className="chw"+(innerWidth<=900?" mconv":"");chSideRefresh();$("#chMain").innerHTML=chMainHTML();chMount()}else{chUI(k);chFlash(k,id)}};
function chMsg(k,id){return CH.msgs[k]?.get(id)}
P.chReact=async d=>{const m=chMsg(d.k,d.id);if(!m)return;const i=+d.e,L=(m.r||{})["e"+i]||[],me=chMe(),has=L.includes(me);
  m.r=m.r||{};m.r["e"+i]=has?L.filter(x=>x!==me):L.concat(me);chUI(d.k);closeSheet();
  try{await CHB().upd(d.k,d.id,{["r.e"+i]:has?{$rm:me}:{$add:me}})}catch(e){toast("Couldn’t add the reaction.")}};
P.chEmo=d=>sheet(`<h3 style="font-size:20px">React</h3><div class="chemorow">${CHE.map((e,i)=>`<button data-a="chReact" data-k="${d.k}" data-id="${d.id}" data-e="${i}">${e}</button>`).join("")}</div>`);
P.chReply=d=>{const m=chMsg(d.k,d.id);if(!m)return;closeSheet();CH.reply[d.k]={id:m.id,u:m.u,x:(m.x||"").replace(/\s+/g," ").slice(0,140)};chCompRefresh(d.k);$("#chTx")?.focus()};
P.chReplyX=d=>{delete CH.reply[d.k];chCompRefresh(d.k)};
function chCompRefresh(k){const c=document.querySelector(`.chcomp[data-k="${k}"]`);if(!c)return;const tx=$("#chTx"),pos=tx?tx.selectionStart:0,foc=document.activeElement===tx;c.outerHTML=chCompHTML(k);const n=$("#chTx");if(n){chGrow(n);if(foc){n.focus();n.setSelectionRange(pos,pos)}}}
P.chMore=d=>{const m=chMsg(d.k,d.id);if(!m)return;const mine=chMine(m),mod=chT(d.k)==="c"&&isBoss();
  sheet(`<div class="chemorow">${CHE.map((e,i)=>`<button data-a="chReact" data-k="${d.k}" data-id="${d.id}" data-e="${i}">${e}</button>`).join("")}</div>
  <div class="chmenu"><button data-a="chReply" data-k="${d.k}" data-id="${d.id}">↩ Reply</button><button data-a="chTask" data-k="${d.k}" data-id="${d.id}">✓ Make a task</button><button data-a="chAgd" data-k="${d.k}" data-id="${d.id}">📋 Add to agenda</button>${m.x?`<button data-a="chTr" data-k="${d.k}" data-id="${d.id}">🌐 Translate</button>`:""}<button data-a="chPin" data-k="${d.k}" data-id="${d.id}">📌 ${m.pin?"Unpin":"Pin"}</button>${m.x?`<button data-a="chCopy" data-k="${d.k}" data-id="${d.id}">⧉ Copy text</button>`:""}${mine&&m.x?`<button data-a="chEdit" data-k="${d.k}" data-id="${d.id}">✎ Edit</button>`:""}${mine||mod?`<button class="dang" data-a="chDel" data-k="${d.k}" data-id="${d.id}">🗑 Delete</button>`:""}</div>`)};
P.chPin=async d=>{const m=chMsg(d.k,d.id);closeSheet();if(!m)return;const v=m.pin?0:1;m.pin=v;chUI(d.k);try{await CHB().upd(d.k,d.id,{pin:v});toast(v?"Pinned.":"Unpinned.")}catch(e){toast("Couldn’t pin that.")}};
P.chCopy=d=>{const m=chMsg(d.k,d.id);closeSheet();try{navigator.clipboard.writeText(m.x||"");toast("Copied.")}catch(e){}};
P.chEdit=d=>{const m=chMsg(d.k,d.id);if(!m)return;sheet(`<h3 style="font-size:20px">Edit message</h3><form class="form" data-form="chEditGo" data-k="${d.k}" data-id="${d.id}"><textarea name="x" rows="4" required>${esc(m.x)}</textarea><button class="btn pri" style="width:100%">Save</button></form>`)};
P.chEditGo=async f=>{const x=f.x.value.trim();if(!x)return;closeSheet();try{await CHB().upd(f.dataset.k,f.dataset.id,{x,e:Date.now(),mt:chMentions(x)})}catch(e){toast("Couldn’t save the change.")}};
P.chDel=d=>sheet(`<h3 style="font-size:20px">Delete this message?</h3><p class="mut">Everyone will see “Message deleted”.</p><div class="row"><button class="btn" data-sx>Cancel</button><button class="btn dang sp" data-a="chDelGo" data-k="${d.k}" data-id="${d.id}">Delete</button></div>`);
P.chDelGo=async d=>{closeSheet();try{await CHB().upd(d.k,d.id,{del:1,x:"",a:[],pin:0})}catch(e){toast("You can’t delete that one.")}};
P.chView=d=>{const m=chMsg(d.k,d.id),f=m&&(m.a||[])[+d.i];if(!f)return;sheet(`<div class="chlb"><img src="${esc(f.u)}" alt="${esc(f.n)}"><div class="row"><span class="mut sm">${esc(f.n)} · ${chSize(f.s)} · ${esc(chNm(m.u))}</span><a class="btn sm sp" href="${esc(f.u)}" target="_blank" rel="noopener" download="${esc(f.n)}">Download</a><button class="btn sm" data-sx>Close</button></div></div>`)};

/* → meeting agenda (same sheet as Tasks · Agenda → + New) */
P.chAgd=d=>{const m=chMsg(d.k,d.id);if(!m)return;closeSheet();let tx=(m.x||"").replace(/\s+/g," ").trim();
  const t=tx.length>120?tx.slice(0,117).replace(/\s+\S*$/,"")+"…":tx||((m.a||[])[0]?m.a[0].n:"");
  setTimeout(()=>sheet(`<h3 style="font-size:22px">Add agenda item</h3><p class="mut sm" style="margin:2px 0 10px">From ${esc(chNm(m.u))} in ${esc(chLabel(chConv(d.k)))}.</p>${magForm(null,false,{t,n:tx.length>120?tx:""})}`),60)};
/* → Task */
P.chTask=d=>{const m=chMsg(d.k,d.id);if(!m)return;if(m.task&&STK().some(t=>t.id===m.task))return toast("This message is already a task.");closeSheet();
  const ids=aoStaffIds(),pick=(m.mt||[]).find(u=>ids.includes(u))||(ids.includes(m.u)?m.u:"")||(ids.includes(chMe())?chMe():ids[0]||"all");
  let tx=m.x||"";chTeam().forEach(x=>{if(x.name)tx=tx.split("@"+x.name).join("")});const t=tx.replace(/\s+/g," ").replace(/^[\s,:]+/,"").trim().slice(0,140)||((m.a||[])[0]?"Check "+m.a[0].n:"");
  sheet(`<h3 style="font-size:22px">Make a task</h3><p class="mut sm" style="margin:2px 0 10px">From ${esc(chNm(m.u))} in ${esc(chLabel(chConv(d.k)))}. It goes to their ${esc(SCHL().hub)} list.</p><form class="form" data-form="chTaskGo" data-k="${d.k}" data-id="${d.id}"><label>Task<input name="t" value="${esc(t)}" required></label><label>To<select name="to">${toOpts(pick,ids)}</select></label><label>Due<input name="d" type="date" value="${today()}"></label><button class="btn pri" style="width:100%">Make task</button></form>`)};
P.chTaskGo=async f=>{const t=f.t.value.trim();if(!t)return;const k=f.dataset.k,id=f.dataset.id,to=f.to.value,tk={id:uid("tk"),t,to,due:f.d.value,note:"From Team Chat",by:who(),at:nowTs(),done:{},src:{k,m:id}};
  STK().push(tk);save();closeSheet();const m=chMsg(k,id);if(m){m.task=tk.id;chUI(k)}
  try{await CHB().upd(k,id,{task:tk.id})}catch(e){}
  if(to!==chMe())staffMail(to==="all"?aoStaffIds().map(staffMailOf):staffMailOf(to),`New task · ${t}`,`<p>${esc(who())} made a task for you from Team Chat:</p><p><b>${esc(t)}</b>${tk.due?"<br>Due "+esc(fmtD(tk.due,{weekday:"short",month:"short",day:"numeric"})):""}</p>`,"#aone");
  toast(`Task made for ${to==="all"?"everyone":tcName(to)}.`)};

/* ---------- typing, @ and emoji ---------- */
function chGrow(t){t.style.height="auto";t.style.height=Math.min(t.scrollHeight,180)+"px"}
IN.chTx=(t)=>{CH.draft[t.dataset.k]=t.value;chGrow(t);chAtUpdate(t);const h=t.closest(".chbox")&&t.closest(".chbox").querySelector(".chhint");if(h){const on=CHT_RE.test(t.value)||/^\/(t|task|할일|ㅅ)?$/i.test(t.value);h.classList.toggle("tkon",on);const r=CHR_RE.test(t.value),l=CHL_RE.test(t.value);h.classList.toggle("tkon",on||r||l);h.innerHTML=on?"✓ Task: <b>/t</b> what to do <b>@name</b> <b>내일</b> / <b>금요일</b> / <b>12/10</b>":r?"⏰ Reminder: <b>/r</b> <b>3pm</b> / <b>내일 9시</b> / <b>30분 후</b> what · <b>@name</b> for someone else":l?"🌐 Translates, then sends":"Enter to send · type <b>/</b> for shortcuts"}};
function chAtUpdate(t){const pop=$("#chAt");if(!pop)return;const sm=t.value.match(/^\/([^\s]*)$/);
  if(sm){const q=sm[1].toLowerCase(),L=CHCMD.filter(c=>[c[0],...c[3]].some(z=>z.slice(1).toLowerCase().startsWith(q)));CH.at=null;if(L.length){pop.innerHTML=L.map(c=>{const al=q&&!c[0].slice(1).startsWith(q)?c[3].find(z=>z.slice(1).toLowerCase().startsWith(q)):"";return `<button data-a="chCmdPick" data-c="${al||c[0]}"><b class="chcmd">${al||c[0]}</b><span><b>${c[1]}</b><small>${esc(c[2])}</small></span></button>`}).join("");pop.hidden=false}else pop.hidden=true;return}const v=t.value.slice(0,t.selectionStart),m=v.match(/(^|\s)@([^\s@]{0,20}(?: [^\s@]{0,20})?)$/);
  if(!m){pop.hidden=true;CH.at=null;return}const q=m[2].toLowerCase();
  const L=chTeam().filter(x=>x.id!==chMe()&&x.name&&(x.name.toLowerCase().startsWith(q)||(!q.includes(" ")&&x.name.toLowerCase().split(/\s+/).some(w=>w.startsWith(q))))).slice(0,6);
  if(!L.length){pop.hidden=true;CH.at=null;return}CH.at={L,i:Math.min(CH.at?.i||0,L.length-1),s:v.length-m[2].length-1};
  pop.innerHTML=L.map((x,i)=>`<button class="${i===CH.at.i?"on":""}" data-a="chAtPick" data-id="${x.id}">${chAv(x.id)}<b>${esc(x.name)}</b><small>${esc(ROLES[x.role]?.l||"")}</small></button>`).join("");pop.hidden=false}
P.chAtPick=d=>{const t=$("#chTx");if(!t||!CH.at)return;const x=chTeam().find(y=>y.id===d.id);const end=t.selectionStart;t.value=t.value.slice(0,CH.at.s)+"@"+x.name+" "+t.value.slice(end);const p=CH.at.s+x.name.length+2;t.focus();t.setSelectionRange(p,p);CH.draft[t.dataset.k]=t.value;$("#chAt").hidden=true;CH.at=null;chGrow(t)};
P.chAtBtn=()=>{const t=$("#chTx");if(!t)return;const p=t.selectionStart,pre=t.value.slice(0,p);const ins=(pre&&!/\s$/.test(pre)?" ":"")+"@";t.value=pre+ins+t.value.slice(p);t.focus();t.setSelectionRange(p+ins.length,p+ins.length);chAtUpdate(t)};
P.chEmoBtn=()=>{const p=$("#chEmoPop");if(p)p.hidden=!p.hidden};
P.chIns=d=>{const t=$("#chTx");if(!t)return;const p=t.selectionStart;t.value=t.value.slice(0,p)+d.e+t.value.slice(t.selectionEnd);t.focus();t.setSelectionRange(p+d.e.length,p+d.e.length);CH.draft[t.dataset.k]=t.value;$("#chEmoPop").hidden=true};
document.addEventListener("keydown",e=>{const t=e.target;if(!t||t.id!=="chTx")return;
  if(CH.at&&!$("#chAt").hidden){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();CH.at.i=(CH.at.i+(e.key==="ArrowDown"?1:-1)+CH.at.L.length)%CH.at.L.length;chAtUpdate(t);return}if(e.key==="Enter"||e.key==="Tab"){e.preventDefault();P.chAtPick({id:CH.at.L[CH.at.i].id});return}if(e.key==="Escape"){e.stopPropagation();$("#chAt").hidden=true;CH.at=null;return}}
  if(e.key==="Escape"&&CH.reply[t.dataset.k]){e.stopPropagation();P.chReplyX({k:t.dataset.k});return}
  const touch=matchMedia("(pointer:coarse)").matches;if(e.key==="Enter"&&!e.shiftKey&&!touch){if(e.isComposing){IMEQ.id="chTx";IMEQ.k=t.dataset.k;return}e.preventDefault();P.chSend({k:t.dataset.k})}},true);
/* Korean/Japanese/Chinese typing: Enter first finishes the word, so send right after it does — one Enter is enough */
const IMEQ={id:"",k:""};
document.addEventListener("compositionend",e=>{const t=e.target;if(!t||!IMEQ.id||t.id!==IMEQ.id)return;const id=IMEQ.id,k=IMEQ.k;IMEQ.id="";setTimeout(()=>{const x=$("#"+id);if(!x)return;x.value=x.value.replace(/\n$/,"");if(id==="chTx")P.chSend({k});else if(id==="aiTx")P.aiSend()},0)},true);
document.addEventListener("paste",e=>{const t=e.target;if(!t||t.id!=="chTx")return;const fs=[...(e.clipboardData?.files||[])];if(fs.length){e.preventDefault();chPick(t.dataset.k,fs)}});
function chDrop(f){const w=f&&f.closest(".chmain,.chmini");if(!w||w.__drop)return;w.__drop=1;w.addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files")){e.preventDefault();w.classList.add("drop")}});w.addEventListener("dragleave",e=>{if(!w.contains(e.relatedTarget))w.classList.remove("drop")});w.addEventListener("drop",e=>{e.preventDefault();w.classList.remove("drop");const k=w.querySelector(".chcomp")?.dataset.k;if(k&&e.dataTransfer.files.length)chPick(k,[...e.dataTransfer.files])})}

/* ---------- files ---------- */
IN.chPick=t=>{const fs=[...t.files];t.value="";chPick(t.dataset.k,fs)};
function chThumb(file){return new Promise(ok=>{if(/^image\/(jpeg|png|webp|heic|heif|bmp)/.test(file.type)){const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const s=Math.min(1,720/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>ok({b,w:i.width,h:i.height,pv:c.toDataURL("image/jpeg",.6)}),"image/jpeg",.8)};i.onerror=()=>{URL.revokeObjectURL(u);ok(null)};i.src=u}
  else if(/^video\//.test(file.type)){const u=URL.createObjectURL(file),v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="metadata";let done=0;const fin=r=>{if(done)return;done=1;URL.revokeObjectURL(u);ok(r)};
    v.onloadeddata=()=>{try{v.currentTime=Math.min(1,(v.duration||2)/3)}catch(e){fin(null)}};v.onseeked=()=>{try{const s=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement("canvas");c.width=Math.round(v.videoWidth*s);c.height=Math.round(v.videoHeight*s);c.getContext("2d").drawImage(v,0,0,c.width,c.height);c.toBlob(b=>fin(b?{b,w:v.videoWidth,h:v.videoHeight}:null),"image/jpeg",.75)}catch(e){fin(null)}};v.onerror=()=>fin(null);setTimeout(()=>fin(null),6000);v.src=u}
  else ok(null)})}
async function chPick(k,files){const P_=CH.pend[k]||(CH.pend[k]=[]);
  for(const file of files){if(file.size>CHMAX){toast(`${file.name} is bigger than 1 GB.`);continue}
    const p={id:uid("f"),n:file.name||"file",s:file.size,ty:file.type||"application/octet-stream",prog:0,st:"up"};P_.push(p);chCompRefresh(k);
    (async()=>{try{const th=await chThumb(file);if(th&&th.pv){p.pv=th.pv;chCompRefresh(k)}const safe=p.n.replace(/[^\w.\- ]+/g,"_").slice(-80),dir=`chat/${chT(k)}/${chI(k)}/`;
      const u=await CHB().upload(dir+p.id+"_"+safe,file,p.ty,x=>{p.prog=x*(th?.9:1);const el=document.querySelector(`.chpf[data-id="${p.id}"]`);if(el){const em=el.querySelector("em");if(em)em.style.width=Math.round(p.prog*100)+"%";el.querySelector("small").textContent=Math.round(p.prog*100)+"%"}});
      let tu="",tb=0;if(th&&th.b){try{tu=await CHB().upload(dir+p.id+"_t.jpg",th.b,"image/jpeg");tb=th.b.size}catch(e){}}
      Object.assign(p,{u,th:tu,w:th?.w||0,h:th?.h||0,st:"ok",prog:1});chUse(file.size+tb,1)}catch(e){console.warn(e);p.st="err"}chCompRefresh(k)})()}}
P.chPendX=d=>{CH.pend[d.k]=(CH.pend[d.k]||[]).filter(p=>p.id!==d.id);chCompRefresh(d.k)};
async function chUse(b,n){try{await CHB().addUse(b,n)}catch(e){}const lim=(+D.cfg.chatGB||5)*1073741824,nb=(CH.usage.b||0)+b,lvl=nb>=lim?2:nb>=lim*.8?1:0;
  if(lvl>(CH.usage.al||0)){try{await CHB().setAlert(lvl)}catch(e){}CH.usage.al=lvl;staffMail(ownerMails(),lvl===2?"Team Chat storage is full":"Team Chat storage is 80% used",`<p>Team Chat files now use <b>${chSize(nb)}</b> of your ${+D.cfg.chatGB||5} GB alert limit.</p><p>Nothing stops working — Google just bills the extra space. If that’s fine, raise the limit in Team Chat → Chat storage.</p>`,"#chat")}}
P.chStore=()=>{const u=CH.usage,lim=+D.cfg.chatGB||5,pct=Math.min(100,u.b/(lim*1073741824)*100);
  sheet(`<h3 style="font-size:22px">Chat storage</h3><div class="chuse big${pct>=80?" warn":""}"><span>${u.n||0} files</span><b>${chSize(u.b)} of ${lim} GB</b><i><em style="width:${pct.toFixed(1)}%"></em></i></div>
  <p class="mut sm">Photos, videos and files from Team Chat are kept forever in your Firebase storage. You’ll get an email when it reaches 80% and 100% of the limit below. Nothing stops working when it’s full — Google bills the extra space — so raise the limit whenever you’re okay with it.</p>
  <form class="form" data-form="chStoreGo"><label>Alert me at (GB)<input name="g" type="number" min="1" max="10000" step="1" value="${lim}"></label><button class="btn pri" style="width:100%">Save</button></form>`)};
P.chStoreGo=async f=>{const g=Math.max(1,Math.round(+f.g.value||5));D.cfg.chatGB=g;save();closeSheet();const lim=g*1073741824,b=CH.usage.b||0,lvl=b>=lim?2:b>=lim*.8?1:0;if(lvl!==(CH.usage.al||0)){CH.usage.al=lvl;try{await CHB().setAlert(lvl)}catch(e){}}chUI();toast(`Alert limit set to ${g} GB.`)};

/* ---------- send ---------- */
/* "/t ..." in a chat message also makes a task: /t Make payroll @Jordan tomorrow */
const CHT_RE=/^\/(t|task|할일|ㅅ)\s+/i;
function chTaskParse(x,c,mt){const body=x.replace(CHT_RE,"");let due="",txt=body;const t0=today(),dw=["일","월","화","수","목","금","토"],ew=["sun","mon","tue","wed","thu","fri","sat"];
  const take=(re,fn)=>{const m=txt.match(re);if(m&&!due){due=fn(m);txt=txt.replace(re," ")}};
  take(/(^|\s)(오늘|today)(?=\s|$)/i,()=>t0);take(/(^|\s)(내일|tomorrow|tmr)(?=\s|$)/i,()=>addDays(t0,1));take(/(^|\s)(모레)(?=\s|$)/,()=>addDays(t0,2));
  take(/(^|\s)(\d{1,2})\/(\d{1,2})(?=\s|$)/,m=>{const y=+t0.slice(0,4),d=`${y}-${pad(+m[2])}-${pad(+m[3])}`;return d<t0?`${y+1}-${pad(+m[2])}-${pad(+m[3])}`:d});
  take(/(^|\s)(일|월|화|수|목|금|토)요일(?=\s|$)|(^|\s)(sun|mon|tue|wed|thu|fri|sat)[a-z]*(?=\s|$)/i,m=>{const i=m[2]?dw.indexOf(m[2]):ew.indexOf(m[4].toLowerCase());let n=(i-parseD(t0).getDay()+7)%7;if(!n)n=7;return addDays(t0,n)});
  let to=mt[0]||"";if(/@(all|everyone|전체)(?=\s|$)/i.test(txt)){to="all";txt=txt.replace(/@(all|everyone|전체)/ig," ")}
  if(!to)to=chMe();
  chTeam().forEach(m=>{if(m.name)txt=txt.replace(new RegExp("@"+m.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"ig")," ")});
  return {t:txt.replace(/\s+/g," ").trim(),to,due,msg:body}}
/* ---------- slash commands: /r reminder, /poll vote, /en /ko translate-then-send · scheduled messages ---------- */
const CHCMD=[["/t","Make a task · /할일","/할일 매트 정리 내일 @Yul",["/할일","/task"]],["/a","Add to meeting agenda · /안건","/안건 1월 이벤트 홍보 (#나만 = only me · #오늘 = Today’s Round)",["/안건","/agenda"]],["/r","Remind me (or someone) later · /알림","/알림 내일 3시 Beast 매트 깔기",["/알림","/리마인드","/remind"]],["/poll","Quick vote · /투표","/투표 송년회 날짜? 12/19, 12/20",["/투표"]],["/en","Translate to English, then send · /영어","/영어 내일 수업 커버 가능하신 분?",["/영어","/english"]],["/ko","Translate to Korean, then send · /한국어","/한국어 Can you open tomorrow?",["/한국어","/한글","/korean"]],["/later","Schedule a message · /예약","Pick a time, it posts as you",["/예약","/schedule"]]];
const CHR_RE=/^\/(r|remind|리마인드|알림)\s+/i,CHP_RE=/^\/(poll|투표)(\s+|$)/i,CHL_RE=/^\/(en|ko|영어|english|한국어|한글|korean)\s+/i,CHS_RE=/^\/(later|예약|schedule)(\s+|$)/i;
const chLangOf=w=>/^(en|영어|english)$/i.test(w)?"en":"ko";
CH.sched=[];
function chWhen(s0){let txt=" "+s0+" ",day="",h=null,mi=0,ap="",rel=0;const t0=today(),dw=["일","월","화","수","목","금","토"],ew=["sun","mon","tue","wed","thu","fri","sat"];
  const take=(re,fn)=>{const m=txt.match(re);if(!m)return false;fn(m);txt=txt.replace(re," ");return true};
  take(/\s(?:in\s+)?(\d+)\s*(?:m|min|mins|minutes?)(?=\s)/i,m=>rel=+m[1]*6e4)||take(/\s(\d+)\s*분\s*(?:후|뒤)(?:에)?(?=\s)/,m=>rel=+m[1]*6e4)||
  take(/\s(?:in\s+)?(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)(?=\s)/i,m=>rel=+m[1]*36e5)||take(/\s(\d+(?:\.\d+)?)\s*시간\s*(?:후|뒤)(?:에)?(?=\s)/,m=>rel=+m[1]*36e5);
  if(rel)return {at:Date.now()+rel,txt:txt.replace(/\s+/g," ").trim()};
  take(/\s(오늘|today|tonight)(?:은|에)?(?=\s)/i,m=>{day=t0;if(/tonight/i.test(m[1]))ap="pm"})||take(/\s(내일|tomorrow|tmr)(?:은|에)?(?=\s)/i,()=>day=addDays(t0,1))||take(/\s(모레)(?:에)?(?=\s)/,()=>day=addDays(t0,2))||
  take(/\s(\d{1,2})\/(\d{1,2})(?=\s)/,m=>{const y=+t0.slice(0,4),d=`${y}-${pad(+m[1])}-${pad(+m[2])}`;day=d<t0?`${y+1}-${pad(+m[1])}-${pad(+m[2])}`:d})||
  take(/\s(?:(일|월|화|수|목|금|토)요일(?:에)?|(sun|mon|tue|wed|thu|fri|sat)[a-z]*)(?=\s)/i,m=>{const i=m[1]?dw.indexOf(m[1]):ew.indexOf(m[2].toLowerCase());let n=(i-parseD(t0).getDay()+7)%7;if(!n)n=7;day=addDays(t0,n)});
  take(/\s(?:(오전|오후|아침|저녁|밤)\s*)?(\d{1,2})시\s*(?:(\d{1,2})분|(반))?(?:에|까지)?(?=\s)/,m=>{h=+m[2];mi=m[4]?30:+(m[3]||0);if(m[1])ap=/오전|아침/.test(m[1])?"am":"pm"})||
  take(/\s(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)(?=\s)/i,m=>{h=+m[1];mi=+(m[2]||0);ap=m[3][0].toLowerCase()==="a"?"am":"pm"})||
  take(/\s(?:at\s+)?(\d{1,2}):(\d{2})(?=\s)/,m=>{h=+m[1];mi=+m[2]});
  if(h===null&&!day)return {at:0,txt:s0};
  if(h!==null){if(ap==="pm"&&h<12)h+=12;else if(ap==="am"&&h===12)h=0;else if(!ap&&h>=1&&h<=7)h+=12}else{h=9;mi=0}
  const at=d=>{const x=parseD(d);x.setHours(h,mi,0,0);return x.getTime()};let t=at(day||t0);if(!day&&t<=Date.now())t=at(addDays(t0,1));
  return {at:t,txt:txt.replace(/\s+/g," ").trim()}}
const chWhenFmt=t=>{const d=new Date(t),td=today(),dd=d.toLocaleDateString("en-CA");return (dd===td?"Today":dd===addDays(td,1)?"Tomorrow":d.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}))+" "+d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})};
function chSchedWatch(){if(!CLOUD)return;const f=FB.fs;CH.base.push(f.onSnapshot(f.query(f.collection(FB.db,TEN+"chsched"),f.where("by","==",chMe())),s=>{const M=new Map(CH.sched.map(x=>[x.id,x]));s.docChanges().forEach(c=>{if(c.type==="removed")M.delete(c.doc.id);else M.set(c.doc.id,Object.assign({id:c.doc.id},c.doc.data()))});CH.sched=[...M.values()].sort((a,b)=>a.at-b.at);chCompRefreshAll()},()=>{}))}
function chCompRefreshAll(){document.querySelectorAll(".chschb[data-k]").forEach(b=>{const n=CH.sched.filter(x=>x.k===b.dataset.k).length;b.hidden=!n;b.textContent=`🕒 ${n} scheduled`})}
async function chSchedSave(id,d){if(!CLOUD){toast("Scheduling works in the cloud version of Kickly.");return false}
  const f=FB.fs;try{await f.setDoc(f.doc(FB.db,TEN+"chsched",id),d);return true}catch(e){console.warn(e);toast("Couldn’t schedule it. Check the internet and try again.");return false}}
function chClearComp(k){const t=$("#chTx");CH.draft[k]="";if(t){t.value="";chGrow(t)}}
async function chRemind(k,x){let body=x.replace(CHR_RE,""),to=chMentions(x);if(/@(all|everyone|전체)(?=\s|$)/i.test(body)){to=chTeam().map(m=>m.id);body=body.replace(/@(all|everyone|전체)/ig," ")}
  chTeam().forEach(m=>{if(m.name)body=body.replace(new RegExp("@"+m.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"ig")," ")});if(!to.length)to=[chMe()];
  const w=chWhen(body.trim());if(!w.at)return toast("Add a time — e.g. /r 3pm Beast mats · /r 내일 9시 오픈 · /r 30분 후 전화");
  if(!w.txt)return toast("What should I remind about? e.g. /r 3pm Beast mats");if(w.at<Date.now()+3e4)return toast("Pick a time a little later.");
  const id=uid("sc");if(!await chSchedSave(id,{k,kind:"rem",by:chMe(),to,x:w.txt,at:w.at,mt:[],made:Date.now()}))return;
  chClearComp(k);toast(`⏰ ${SCHL().hub} will remind ${to.length===1&&to[0]===chMe()?"you":to.map(u=>tcName(u)).join(", ")} · ${chWhenFmt(w.at)}`)}
P.chSchedNew=d=>{const k=d.k,e=d.id&&CH.sched.find(x=>x.id===d.id),x=e?e.x:(CH.draft[k]||$("#chTx")?.value||""),v=t=>{const z=new Date(t);z.setMinutes(z.getMinutes()-z.getTimezoneOffset());return z.toISOString().slice(0,16)};
  const q=[["In 1 hour",Date.now()+36e5],["Tonight 8 PM",chWhen("오늘 오후 8시").at],["Tomorrow 9 AM",chWhen("내일 9am").at],["Monday 9 AM",chWhen("mon 9am").at]].filter(z=>z[1]>Date.now());
  sheet(`<h3 style="font-size:20px">${e?"Edit scheduled message":"Schedule message"}</h3><p class="mut sm" style="margin:2px 0 10px">Posts as you in <b>${esc(chLabel(chConv(k)))}</b> at the time you pick.</p>
  <form data-form="chSchedGo" data-k="${k}" data-id="${e?e.id:""}"><label>Message<textarea name="x" rows="4" required>${esc(x)}</textarea></label>
  <div class="chqp">${q.map(([l,t])=>`<button type="button" data-a="chSchedQ" data-v="${v(t)}">${l}</button>`).join("")}</div>
  <label>Send at<input type="datetime-local" name="at" required value="${v(e?e.at:chWhen("내일 9am").at)}"></label><button class="btn pri" style="width:100%;margin-top:10px">🕒 ${e?"Save":"Schedule"}</button></form>`)};
P.chSchedQ=(d,el)=>{const f=el.closest("form");if(f)f.at.value=d.v;el.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===el))};
P.chSchedGo=async f=>{const k=f.dataset.k,x=f.x.value.trim(),at=new Date(f.at.value).getTime();if(!x)return;if(!(at>Date.now()+3e4))return toast("Pick a time in the future.");
  const c=chConv(k);if(!c||!chCanPost(c))return toast("Only managers post in this room.");const id=f.dataset.id||uid("sc");
  if(!await chSchedSave(id,{k,kind:"msg",by:chMe(),to:[],x,at,mt:chMentions(x),made:Date.now()}))return;closeSheet();if(!f.dataset.id)chClearComp(k);toast("🕒 Scheduled · "+chWhenFmt(at))};
P.chSchedList=d=>{const L=CH.sched.filter(x=>x.k===d.k);if(!L.length)return closeSheet();
  sheet(`<h3 style="font-size:20px">Scheduled</h3><p class="mut sm" style="margin:2px 0 10px">Only you see these until they go out.</p>${L.map(x=>`<div class="chscr"><span><small>${x.kind==="rem"?"⏰ Reminder for "+esc(x.to.map(u=>u===chMe()?"you":tcName(u)).join(", ")):"🕒 Message"} · <b>${chWhenFmt(x.at)}</b></small>${esc(x.x)}</span><span class="chscb">${x.kind==="msg"?`<button class="btn sm ghost" data-a="chSchedNew" data-k="${d.k}" data-id="${x.id}">Edit</button><button class="btn sm ghost" data-a="chSchedNow" data-k="${d.k}" data-id="${x.id}">Send now</button>`:""}<button class="btn sm ghost" data-a="chSchedDel" data-k="${d.k}" data-id="${x.id}">Cancel</button></span></div>`).join("")}`)};
P.chSchedDel=async d=>{try{await FB.fs.deleteDoc(FB.fs.doc(FB.db,TEN+"chsched",d.id));CH.sched=CH.sched.filter(x=>x.id!==d.id);chCompRefreshAll();toast("Canceled.");P.chSchedList(d)}catch(e){toast("Couldn’t cancel.")}};
P.chSchedNow=async d=>{const e=CH.sched.find(x=>x.id===d.id);if(!e)return;await P.chSchedDel(d);closeSheet();const t=$("#chTx"),keep=CH.draft[d.k]||"";CH.draft[d.k]=e.x;if(t)t.value=e.x;await P.chSend({k:d.k});CH.draft[d.k]=keep;if(t){t.value=keep;chGrow(t)}};
/* poll */
function chPollParse(x){const b=x.replace(CHP_RE,"").trim();if(!b)return null;let q,o;
  if(b.includes("|")){[q,...o]=b.split("|")}else if(/[?？]/.test(b)){const i=b.search(/[?？]/);q=b.slice(0,i+1);o=b.slice(i+1).split(/[,，、\n]/)}else return null;
  o=o.map(z=>z.trim()).filter(Boolean).slice(0,10);return o.length>=2?{q:q.trim(),o}:null}
P.chPollNew=d=>{const k=d.k;sheet(`<h3 style="font-size:20px">📊 Quick vote</h3><form data-form="chPollGo" data-k="${k}"><label>Question<input name="q" required maxlength="200" placeholder="송년회 날짜 언제가 좋아요?"></label>
  ${[1,2,3,4].map(i=>`<label>Choice ${i}${i>2?" (optional)":""}<input name="o${i}" maxlength="80" ${i<3?"required":""}></label>`).join("")}<button class="btn pri" style="width:100%;margin-top:10px">Post vote</button></form>`)};
P.chPollGo=f=>{const o=[1,2,3,4].map(i=>f["o"+i].value.trim()).filter(Boolean);if(o.length<2)return toast("Add at least 2 choices.");closeSheet();chSendRaw(f.dataset.k,{x:f.q.value.trim(),poll:{o},pv:{}})};
P.chVote=async d=>{const m=chMsg(d.k,d.id);if(!m||!m.poll)return;const me=chMe(),i=+d.i,cur=(m.pv||{})[me],v=cur===i?-1:i;m.pv=Object.assign({},m.pv,{[me]:v});chUI(d.k);
  try{await CHB().upd(d.k,d.id,{["pv."+me]:v})}catch(e){console.warn(e);toast("Couldn’t save your vote.")}};
P.chVoters=d=>{const m=chMsg(d.k,d.id);if(!m||!m.poll)return;const pv=m.pv||{};sheet(`<h3 style="font-size:20px">📊 ${esc(m.x)}</h3>${m.poll.o.map((o,i)=>{const L=Object.keys(pv).filter(u=>pv[u]===i);return `<h4 class="chswh">${esc(o)} · ${L.length}</h4>${L.map(u=>`<div class="chswr">${chAv(u)}<b>${esc(chNm(u))}</b></div>`).join("")||'<p class="mut sm">No votes</p>'}`}).join("")}`)};
function chPollHTML(m,k){const pv=m.pv||{},n=Object.values(pv).filter(v=>v>=0).length,me=pv[chMe()],c=m.poll.o.map((_,i)=>Object.values(pv).filter(v=>v===i).length),mx=Math.max(1,...c);
  return `<div class="chpoll">${m.poll.o.map((o,i)=>`<button class="chpo${me===i?" on":""}" data-a="chVote" data-k="${k}" data-id="${m.id}" data-i="${i}"><em style="width:${n?Math.round(c[i]/mx*100):0}%"></em><span>${me===i?"✓ ":""}${esc(o)}</span><b>${c[i]||""}</b></button>`).join("")}<button class="chpvw" data-a="chVoters" data-k="${k}" data-id="${m.id}">${n} vote${n===1?"":"s"} · see who</button></div>`}
/* send a prepared message (poll / translated) through the normal path */
async function chSendRaw(k,extra){const t=$("#chTx"),keep=t?t.value:CH.draft[k];CH.xtra=extra;CH.draft[k]=extra.x;if(t)t.value=extra.x;try{await P.chSend({k})}finally{CH.xtra=null;if(extra.keep){CH.draft[k]=keep;if(t){t.value=keep;chGrow(t)}}}}
async function chTransSend(k,x){const m=x.match(CHL_RE),to=chLangOf(m[1]),src=x.replace(CHL_RE,"").trim();if(!src)return toast("Type the message after "+m[0].trim());
  const t=$("#chTx");if(t)t.disabled=true;toast(to==="en"?"Translating to English…":"한국어로 번역 중…");let out="";try{out=await chTransCall(src,to)}catch(e){}if(t)t.disabled=false;
  if(!out)return toast("Couldn’t translate right now — your text is still in the box.");chSendRaw(k,{x:out,o:src})}
P.chCmdPick=d=>{const t=$("#chTx");if(!t)return;$("#chAt").hidden=true;CH.at=null;const k=t.dataset.k;if(/^\/(poll|투표)$/i.test(d.c)&&!/\S/.test(t.value.replace(/^\/\S*/,""))){chClearComp(k);return P.chPollNew({k})}if(CHS_RE.test(d.c)){chClearComp(k);return P.chSchedNew({k})}t.value=d.c+" ";CH.draft[k]=t.value;t.focus();t.setSelectionRange(t.value.length,t.value.length);IN.chTx(t)};
P.chSend=async d=>{const k=d.k,t=$("#chTx"),x=chCanonAt((t?t.value:CH.draft[k]||"").trim()),pend=CH.pend[k]||[];if(pend.some(p=>p.st==="up"))return toast("Wait for the upload to finish.");
  const a=pend.filter(p=>p.st==="ok").map(p=>({n:p.n,s:p.s,ty:p.ty,u:p.u,th:p.th||"",w:p.w||0,h:p.h||0}));if(!x&&!a.length)return;
  const c=chConv(k);if(!c)return;const X=CH.xtra;
  if(!X&&/^\/[^\s]*$/.test(x)&&!a.length){const q=x.toLowerCase(),al=CHCMD.flatMap(z=>[z[0],...z[3]]),cm=al.find(z=>z.toLowerCase()===q)||al.find(z=>z.toLowerCase().startsWith(q));if(cm)return P.chCmdPick({c:cm})}
  if(!X&&CHS_RE.test(x)){const rest=x.replace(CHS_RE,"").trim();chClearComp(k);if(rest)CH.draft[k]=rest;return P.chSchedNew({k})}
  if(!X&&CHR_RE.test(x))return chRemind(k,x);
  if(!X&&CHA_RE.test(x)&&!a.length)return chAgenda(k,x);
  if(!chCanPost(c))return toast("Only managers post in this room.");
  if(!X&&CHP_RE.test(x)){const pq=chPollParse(x);if(!pq){chClearComp(k);return P.chPollNew({k})}return chSendRaw(k,{x:pq.q,poll:{o:pq.o},pv:{}})}
  if(!X&&CHL_RE.test(x))return chTransSend(k,x);
  const id=uid("m"),rp=CH.reply[k];let mt=chMentions(x),tq=null,xs=x;
  if(CHT_RE.test(x)){tq=chTaskParse(x,c,mt);if(!tq.t)return toast("Type the task after /t — e.g. /t Make payroll tomorrow");xs=tq.msg}
  const m={u:chMe(),t:Date.now(),x:xs,a,mt,r:{},pin:0,task:"",e:0,del:0,q:rp?{id:rp.id,u:rp.u,x:rp.x}:null};if(X){if(X.poll){m.poll=X.poll;m.pv={}}if(X.o)m.o=X.o}
  let tk=null;if(tq){tk={id:uid("tk"),t:tq.t,to:tq.to,due:tq.due,note:"From Team Chat",by:who(),at:nowTs(),done:{},src:{k,m:id},priv:tq.to===chMe()};m.task=tk.id}
  CH.draft[k]="";CH.pend[k]=[];delete CH.reply[k];if(t){t.value="";chGrow(t)}CH.stick=true;
  const M=CH.msgs[k]||(CH.msgs[k]=new Map());M.set(id,Object.assign({id},m));CH.rd[k]=m.t;chCompRefresh(k);chUI(k);
  try{await CHB().add(k,id,m)}catch(e){console.warn(e);M.delete(id);CH.draft[k]=x;CH.pend[k]=pend;chCompRefresh(k);chUI(k);return toast("Couldn’t send. Check the internet and try again.")}
  if(tk){STK().push(tk);save();chUI(k);if(tk.to!==chMe())staffMail(tk.to==="all"?aoStaffIds().map(staffMailOf):staffMailOf(tk.to),`New task · ${tk.t}`,`<p>${esc(who())} made a task for you in Team Chat:</p><p><b>${esc(tk.t)}</b>${tk.due?"<br>Due "+esc(fmtD(tk.due,{weekday:"short",month:"short",day:"numeric"})):""}</p>`,"#aone");toast(`✓ Task for ${tk.to==="all"?"everyone":tk.to===chMe()?"you":tcName(tk.to)}${tk.due?" · due "+fmtD(tk.due,{weekday:"short",month:"short",day:"numeric"}):""}`)}
  const prev=chList(k).filter(z=>z.id!==id&&!z.del).pop();
  if(c.t==="d"){CHB().updDM(c.id,{last:m.t}).catch(()=>{});if(!prev||m.t-prev.t>15*6e4){const to=c.ids.filter(u=>!mt.includes(u));if(to.length)staffMail(to.map(staffMailOf),`New message from ${chNm(chMe())}`,`<p><b>${esc(chNm(chMe()))}</b> sent you a message in Team Chat:</p><blockquote style="border-left:3px solid #ddd;margin:0;padding:4px 12px;color:#333">${esc(x||"📎 "+a.map(f=>f.n).join(", ")).slice(0,600)}</blockquote>`,"#chat-"+k)}}
  const notify=[...new Set(mt.concat(rp&&rp.u!==chMe()?[rp.u]:[]))];
  if(notify.length)staffMail(notify.map(staffMailOf),`${chNm(chMe())} ${mt.length?"mentioned you":"replied to you"} in ${chLabel(c)}`,`<p><b>${esc(chNm(chMe()))}</b> ${mt.length?"mentioned you":"replied to you"} in <b>${esc(chLabel(c))}</b>:</p><blockquote style="border-left:3px solid #ddd;margin:0;padding:4px 12px;color:#333">${esc(x).slice(0,600)}</blockquote>`,"#chat-"+k)};

/* ---------- channels & DMs ---------- */
P.chNewDM=()=>{const L=chTeam().filter(m=>m.id!==chMe());chMiniClose(true);
  sheet(`<h3 style="font-size:22px">New chat</h3><p class="mut sm" style="margin:2px 0 10px">Pick one person for a 1:1 chat, or a few for a group chat. 🔒 Only the people you pick can see it.</p>${isBoss()?`<button class="btn" style="width:100%;margin-bottom:10px" data-a="chNewCh">👥 Team room — for everyone or a set group you manage</button>`:""}<form class="form" data-form="chNewDMGo"><label>Group name <span class="mut sm">(optional, for 3+ people)</span><input name="rn" maxlength="60" placeholder="e.g. Belt Testing Crew"></label><div class="chpick"><label class="chpk chself"><input type="checkbox" name="u" value="${chMe()}">${chAv(chMe())}<b>📝 Just me</b><small>Notes to yourself</small></label>${L.map(m=>`<label class="chpk"><input type="checkbox" name="u" value="${m.id}">${chAv(m.id)}<b>${esc(m.name||m.email)}</b><small>${esc(ROLES[m.role]?.l||"")}</small></label>`).join("")}</div><button class="btn pri" style="width:100%">Start chat</button></form>`)};
P.chSelf=()=>{const me=chMe(),ex=Object.entries(CH.dms).find(([id,x])=>{const L=x.ids||Object.keys(x.mm||{});return L.length===1&&L[0]===me});if(ex)return chGo2(chKey("d",ex[0]));const d={mm:{[me]:true},ids:[me],by:me,at:Date.now(),last:0,name:""},id="self_"+me;
  CHB().newDM(id,d).then(()=>{CH.dms[id]=d;chSync();chGo2(chKey("d",id))}).catch(e=>{console.warn(e);toast("Couldn’t start your notes.")})};
P.chNewDMGo=async f=>{const me=chMe(),ids=[...f.querySelectorAll("[name=u]:checked")].map(x=>x.value).filter(u=>u!==me);if(!ids.length){if(f.querySelector(".chself input:checked")){closeSheet();return P.chSelf()}return toast("Pick someone.")}const all=[me,...ids].sort();
  const ex=Object.entries(CH.dms).find(([id,x])=>{const L=(x.ids||Object.keys(x.mm||{})).slice().sort();return L.length===all.length&&L.every((u,i)=>u===all[i])});
  closeSheet();if(ex){chGo2(chKey("d",ex[0]));return}
  const mm={};all.forEach(u=>mm[u]=true);const d={mm,ids:all,by:me,at:Date.now(),last:0,name:all.length>2&&f.rn?f.rn.value.trim().slice(0,60):""};let id=all.length===2?"dm_"+all.join("_"):uid("g");
  try{await CHB().newDM(id,d)}catch(e){id=uid("g");try{await CHB().newDM(id,d)}catch(z){return toast("Couldn’t start the conversation.")}}
  CH.dms[id]=d;chSync();chGo2(chKey("d",id))};
function chGo2(k){if(view==="chat")P.chOpen({k});else if(innerWidth>900)chMiniOpen(k);else{CH.cur=k;CH.sec=null;CH.mob="conv";location.hash="#chat"}}
P.chNewCh=()=>sheet(`<h3 style="font-size:22px">New channel</h3><form class="form" data-form="chNewChGo"><label>Name<input name="n" placeholder="e.g. summer-camp" required maxlength="30"></label><label>What it’s for (optional)<input name="d" maxlength="80"></label>${chAnnPick(null)}${chMemPick(null)}<button class="btn pri" style="width:100%">Create</button></form>`);
P.chNewChGo=f=>{const n=f.n.value.trim().replace(/^#\s*/,"").replace(/\s+/g," ").slice(0,60);if(!n)return;if(CHC().some(c=>c.name.toLowerCase()===n.toLowerCase()&&!c.arch))return toast("That channel already exists.");
  const id=uid("c"),c={id,name:n,desc:f.d.value.trim(),o:CHC().length,by:chMe(),at:nowTs()};chMemRead(f,c);if(f.ann)c.ann=f.ann.checked;CHC().push(c);save();closeSheet();chSync();P.chOpen({k:chKey("c",id)})};
P.chChEdit=d=>{const c=CHC().find(x=>x.id===chI(d.k));if(!c)return;sheet(`<h3 style="font-size:22px">#${esc(c.name)}</h3><form class="form" data-form="chChEditGo" data-id="${c.id}"><label>Name<input name="n" value="${esc(c.name)}" required maxlength="30"></label><label>What it’s for<input name="d" value="${esc(c.desc||"")}" maxlength="80"></label>${chAnnPick(c)}${chMemPick(c)}<button class="btn pri" style="width:100%">Save</button></form><button class="btn ghost" style="width:100%;margin-top:8px" data-a="chChArch" data-id="${c.id}">Archive channel</button><p class="mut sm">Archiving hides it from the list. Messages are kept.</p>`)};
P.chChEditGo=f=>{const c=CHC().find(x=>x.id===f.dataset.id);c.name=f.n.value.trim().replace(/^#\s*/,"").replace(/\s+/g," ").slice(0,60)||c.name;c.desc=f.d.value.trim();if(isBoss()||!CLOUD){chMemRead(f,c);if(f.ann)c.ann=f.ann.checked}save();closeSheet();chSync();chUI();if(view==="chat")render()};
P.chChArch=d=>{const c=CHC().find(x=>x.id===d.id);c.arch=1;save();closeSheet();chSync();CH.cur=null;render();toast(`#${c.name} archived.`,()=>{c.arch=0;chSync()})};

/* ---------- ⚡ Quick lists: instant lists computed by Kickly (no AI, free) ---------- */
const QL={res:[]};
const QLB=[["mia","🚨","Absent alerts"],["ends","📅","Memberships ending"],["test","🥋","Next belt testing"],["bday","🎂","Birthdays"],["today","📋","Today"],["unpaid","💵","Unpaid"],["red","🚩","Red flags"]];
function qlRun(k,ret){if(!QLB.some(x=>x[0]===k))return null;const t=today(),ph=can("people"),stu=s=>`<a href="#" data-a="openStudent" data-id="${s.id}">${esc(name(s))}</a>`,tel=s=>ph&&s.phone?`<a href="tel:${esc(s.phone.replace(/\D/g,""))}">${esc(s.phone)}</a>`:"",act=ACT();let h="",rows=[],title="",copy=[],call=null;
  const tbl=(head,rs)=>rs.length?`<table><tr>${head.map(x=>`<th>${x}</th>`).join("")}</tr>${rs.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>`:'<p class="mut" style="padding:10px 14px;margin:0">Nobody right now 🎉</p>';
  if(k==="mia"){title=`🚨 Absent alerts · ${D.cfg.mia}+ days`;const L=act.filter(isMIA).map(s=>({s,lv:lastVisit(s)||s.joined||s.since})).sort((a,b)=>(a.lv||"").localeCompare(b.lv||""));
    h=tbl(["Student","Program","Last class"].concat(ph?["Phone"]:[]),L.map(({s,lv})=>[stu(s),esc(s.prog||""),lv?`${fmtD(lv.slice(0,10))} · ${daysAgo(lv.slice(0,10))} days`:"—"].concat(ph?[tel(s)]:[])));copy=L.map(({s,lv})=>`${name(s)} — ${s.prog||""}${lv?` — last class ${fmtD(lv.slice(0,10))}`:""}${ph&&s.phone?` — ${s.phone}`:""}`);if(L.length)call=`Call ${L.length} absent-alert ${L.length===1?"family":"families"} (${L.slice(0,4).map(x=>x.s.first).join(", ")}${L.length>4?"…":""})`}
  if(k==="ends"){title="📅 Memberships ending · next 30 days";const L=act.map(s=>({s,e:memEnd(s)})).filter(x=>x.e&&x.e>=t&&x.e<=addDays(t,30)).sort((a,b)=>a.e.localeCompare(b.e));
    h=tbl(["Student","Plan","Ends"].concat(ph?["Phone"]:[]),L.map(({s,e})=>[stu(s),esc(s.mem||""),`${fmtD(e)} · ${daysAgo(e)===0?"today":`in ${-daysAgo(e)} days`}`].concat(ph?[tel(s)]:[])));copy=L.map(({s,e})=>`${name(s)} — ${s.mem||""} — ends ${fmtD(e)}`);if(L.length)call=`Talk to ${L.length} ${L.length===1?"family":"families"} about renewing (${L.slice(0,4).map(x=>x.s.first).join(", ")}${L.length>4?"…":""})`}
  if(k==="test"){title="🥋 Next belt testing";const L=act.filter(s=>canTest(s)).map(s=>({s,n:sinceCount(s),r:reqOf(s)})).filter(x=>x.n>=x.r-3).sort((a,b)=>(b.n-b.r)-(a.n-a.r));const bn=s=>{try{return esc(bOf(s.belt).name||s.belt||"")}catch(e){return esc(s.belt||"")}};
    h=tbl(["Student","Belt","Classes","Status"],L.map(({s,n,r})=>[stu(s),bn(s),`${n} / ${r}`,n>=r?'<span class="tag g">Ready</span>':`<span class="tag n">${r-n} more</span>`]));copy=L.map(({s,n,r})=>`${name(s)} — ${n}/${r} classes — ${n>=r?"ready":(r-n)+" more"}`)}
  if(k==="bday"){title="🎂 Birthdays · next 7 days";const L=act.map(s=>[s,bday(s)]).filter(([,b])=>b&&b.inDays<=7).sort((a,b)=>a[1].inDays-b[1].inDays);
    h=tbl(["Student","Program","Birthday"],L.map(([s,b])=>[stu(s),esc(s.prog||""),`${b.inDays?fmtD(b.date):"Today 🎉"} · turns ${b.age}`]));copy=L.map(([s,b])=>`${name(s)} — turns ${b.age} on ${fmtD(b.date)}`)}
  if(k==="red"){title="🚩 Red flag students";const L=D.S.filter(rfOn);h=tbl(["Student","Why","Flagged","Follow up"],L.map(s=>[stu(s),esc((s.rf.why||[]).join(", ")),daysAgo(s.rf.at)+" days",s.rf.fu?fmtD(s.rf.fu):""]));copy=L.map(s=>`${name(s)} — ${(s.rf.why||[]).join(", ")}${s.rf.note?" — "+s.rf.note:""}`)}
  if(k==="unpaid"){title="💵 Unpaid invoices & dues";if(!canP("billing")){h='<p class="mut" style="padding:10px 14px;margin:0">Only the owner and managers can see billing.</p>'}else{const L=[];INV().filter(i=>!i.void&&invLeft(i)>0).forEach(i=>{const s=byId(i.sid);if(s)L.push({s,what:`#${i.no} ${invTitle(i)}`,amt:invLeft(i),due:i.due||i.date})});ACT().forEach(s=>billDues(s).forEach(x=>L.push({s,what:"Tuition · "+fmtD(x.k+"-01",{month:"short"}),amt:x.left,due:x.k+"-01"})));L.sort((a,b)=>a.due.localeCompare(b.due));
    h=tbl(["Student","For","Due","Amount"],L.map(x=>[stu(x.s),esc(x.what),fmtD(x.due),money2(x.amt)]));copy=L.map(x=>`${name(x.s)} — ${x.what} — ${money2(x.amt)} — due ${fmtD(x.due)}`)}}
  if(k==="today"){title="📋 Today · "+fmtD(t,{weekday:"long",month:"short",day:"numeric"});const cls=classesOn(t),tr=D.L.filter(l=>l.status==="Trial Booked"&&l.trial===t);
    let my=[];try{my=aoStaff(tcMe())?aoMyTasks(tcMe(),t).filter(x=>!x.done):STK().filter(x=>x.to===tcMe()&&!x.done?.[tcMe()])}catch(e){}
    h=tbl(["Class","Time","Here"],cls.map(c=>[esc(cName(c)),`${t12(c.start)} – ${t12(c.end)}`,String(D.A.filter(a=>a.cid===c.id&&a.ts.slice(0,10)===t).length)]))+(tr.length?`<div class="qlsub">Trials today</div>`+tbl(["Name","Source"],tr.map(l=>[esc(name(l)),esc(l.source||"")])):"")+(my.length?`<div class="qlsub">My tasks</div>`+tbl(["Task","Due"],my.map(x=>[esc(x.t),x.due?fmtD(x.due):""])):"");
    copy=cls.map(c=>`${cName(c)} ${t12(c.start)}`).concat(tr.map(l=>`Trial: ${name(l)}`))}
  const res={k,title,h,copy,call,at:Date.now()};if(ret)return res;QL.res.unshift(res);QL.res=QL.res.slice(0,6);return res}
function qlHTML(){return `<div class="qlb">${QLB.map(([k,i,l])=>`<button data-a="qlGo" data-k="${k}">${i} ${l}</button>`).join("")}</div><p class="mut sm" style="margin:2px 2px 10px">⚡ Instant lists from Kickly — always up to date, no AI used.</p>`+
  (QL.res.length?QL.res.map((r,i)=>`<div class="qlcard"><div class="h">${r.title}<small>${chTime(r.at)}</small></div>${r.h}<div class="nx">${r.call&&aoStaffIds().length?`<button data-a="qlTask" data-i="${i}">✓ Make a task</button>`:""}${r.copy.length?`<button data-a="qlCopy" data-i="${i}">📋 Copy list</button>`:""}</div></div>`).join(""):'<p class="chempty mut">Tap a button to see the list.</p>')}
P.qlGo=d=>{if(!qlOk())return;qlRun(d.k);const b=$("#qlBox");if(b){b.innerHTML=qlHTML();b.scrollTop=0;return}const f=$("#chFeed");if(f){f.innerHTML=chSecHTML();f.scrollTop=0}};
P.qlCopy=d=>{const r=QL.res[+d.i];try{navigator.clipboard.writeText(r.title.replace(/^\S+\s/,"")+"\n"+r.copy.join("\n"));toast("List copied.")}catch(e){toast("Couldn’t copy.")}};
P.qlTask=d=>{const r=QL.res[+d.i],ids=aoStaffIds();sheet(`<h3 style="font-size:22px">Make a task</h3><form class="form" data-form="qlTaskGo" data-i="${d.i}"><label>Task<input name="t" value="${esc(r.call||"")}" required></label><label>To<select name="to">${toOpts(ids[0]||"all",ids)}</select></label><label>Due<input name="d" type="date" value="${today()}"></label><button class="btn pri" style="width:100%">Make task</button></form>`)};
P.qlTaskGo=f=>{const r=QL.res[+f.dataset.i],t=f.t.value.trim();if(!t)return;const to=f.to.value,tk={id:uid("tk"),t,to,due:f.d.value,note:r.copy.join("\n").slice(0,1500),by:who(),at:nowTs(),done:{}};STK().push(tk);save();closeSheet();
  if(to!==chMe())staffMail(to==="all"?aoStaffIds().map(staffMailOf):staffMailOf(to),`New task · ${t}`,`<p>${esc(who())} assigned you a task:</p><p><b>${esc(t)}</b></p><p style="white-space:pre-line">${esc(tk.note)}</p>`,"#aone");toast(`Task made for ${to==="all"?"everyone":tcName(to)}.`)};

/* ================= AMA AI (18+ staff, owner turns it on) ================= */
/* The browser runs the tools on data the person can already see; the server (Cloud Function aiAsk) holds the
   Claude key, the fixed instructions, the model, and the daily limit. */
const AI={msgs:[],items:[],busy:false,day:{c:0,n:0},mon:{c:0,n:0},tot:0,unsub:[],on:false,err:""};
const qlOk=()=>can("people");
const aiOk=()=>{if(!CLOUD)return true;const m=me();return !!m&&(m.role==="owner"||m.ai===true)};
const aiDayKey=()=>new Date().toLocaleDateString("en-CA",{timeZone:"America/Los_Angeles"});
const aiPerDay=()=>+D.cfg.aiDay||1,aiPerMonth=()=>+D.cfg.aiMonth||20,aiLimit=aiPerMonth;
const aiCap=()=>Math.min(+aiDayKey().slice(8,10)*aiPerDay(),aiPerMonth());
const aiLeft=()=>Math.max(0,aiCap()-Math.max(AI.mon.c||0,AI.monSum||0));
const aiPctRaw=()=>Math.min(100,Math.max(AI.mon.c||0,AI.monSum||0)/aiPerMonth()*100),aiPct=()=>Math.round(aiPctRaw());
/* answers saved before Dec 6 stored % of a $1 day (whole numbers) — show them as % of the month */
const aiAnsPct=m=>m.t<Date.parse("2026-12-06T08:00:00Z")&&Number.isInteger(m.pct)?Math.max(.1,Math.round(m.pct*aiPerDay()/aiPerMonth()*10)/10):m.pct;
const aiPctTxt=()=>{const r=aiPctRaw();return r>0&&r<10?(Math.round(r*10)/10)+"":Math.round(r)+""};
const aiLeftPct=()=>Math.round(aiLeft()/aiPerMonth()*100);
function aiStart(){if(AI.on||!CLOUD||!CS.staff||!aiOk())return;AI.on=true;const f=FB.fs,uidv=chMe();
  AI.unsub.push(f.onSnapshot(f.query(f.collection(FB.db,TEN+"aichat",uidv,"msgs"),f.orderBy("t","desc"),f.limit(80)),s=>{s.docChanges().forEach(x=>{const i=AI.msgs.findIndex(m=>m.id===x.doc.id);if(x.type==="removed"){if(i>=0)AI.msgs.splice(i,1);return}const m=Object.assign({id:x.doc.id},x.doc.data());if(i>=0)AI.msgs[i]=m;else AI.msgs.push(m)});AI.msgs.sort((a,b)=>a.t-b.t);aiRefresh()},()=>{}));
  AI.unsub.push(f.onSnapshot(f.doc(FB.db,TEN+"aiuse",aiDayKey()),d=>{AI.day=d.exists()?d.data():{c:0,n:0};aiRefresh(true)},()=>{}));
  AI.unsub.push(f.onSnapshot(f.doc(FB.db,TEN+"aiuse","m-"+aiDayKey().slice(0,7)),d=>{AI.mon=d.exists()?d.data():{c:0,n:0};aiRefresh(true)},()=>{}));
  {const y=aiDayKey().slice(0,8),n=+aiDayKey().slice(8,10);Promise.all(Array.from({length:n},(_,i)=>f.getDoc(f.doc(FB.db,TEN+"aiuse",y+String(i+1).padStart(2,"0"))))).then(L=>{AI.monSum=L.reduce((a,d)=>a+((d.exists()&&d.data().c)||0),0);aiRefresh(true)}).catch(()=>{})}
  AI.unsub.push(f.onSnapshot(f.doc(FB.db,TEN+"aiuse","total"),d=>{AI.tot=d.exists()?(d.data().c||0):0;aiLowCheck();aiRefresh(true)},()=>{}))}
function aiStop(){AI.unsub.forEach(u=>{try{u()}catch(e){}});AI.unsub=[];AI.on=false;AI.msgs=[];AI.items=[]}
function aiLowCheck(){const cr=D.cfg.aiCredit;if(!cr||!tcBoss())return;const left=cr.amt-(AI.tot-cr.base);if(left<5&&!cr.warned){cr.warned=1;save();staffMail(ownerMails(),"AMA AI credits are running low",`<p>About <b>$${Math.max(0,left).toFixed(2)}</b> of Claude credits are left.</p><p>Add credits at platform.claude.com → Billing, then update the amount in Team Chat → AMA AI → ⚙️.</p>`,"#chat")}}

/* ---------- simple markdown for answers ---------- */
function aiMd(t){const L=String(t||"").split("\n"),out=[];let i=0;const inl=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
  while(i<L.length){const l=L[i];
    if(/^\s*\|/.test(l)){const rows=[];while(i<L.length&&/^\s*\|/.test(L[i])){if(!/^\s*\|[\s:|-]+\|\s*$/.test(L[i]))rows.push(L[i].trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim()));i++}out.push(`<table>${rows.map((r,j)=>`<tr>${r.map(c=>j?`<td>${inl(c)}</td>`:`<th>${inl(c)}</th>`).join("")}</tr>`).join("")}</table>`);continue}
    if(/^\s*[-•*]\s+/.test(l)){const it=[];while(i<L.length&&/^\s*[-•*]\s+/.test(L[i])){it.push(`<li>${inl(L[i].replace(/^\s*[-•*]\s+/,""))}</li>`);i++}out.push(`<ul>${it.join("")}</ul>`);continue}
    if(/^#{1,4}\s/.test(l)){out.push(`<p><b>${inl(l.replace(/^#+\s/,""))}</b></p>`);i++;continue}
    out.push(l.trim()?`<p>${inl(l)}</p>`:"");i++}
  return out.join("")}

/* ---------- tools (run here, on data this person can already see) ---------- */
function aiTool(n,a){a=a||{};const t=today();
  if(n==="quick_list"){const r=qlRun(a.kind,true);if(!r)return "Unknown list.";return `${r.title.replace(/^\S+\s/,"")}\n${r.copy.length?r.copy.join("\n"):"(nobody)"}`}
  if(n==="find_students"){const q=(a.query||"").toLowerCase().trim(),ph=can("people");const L=D.S.filter(s=>!q||name(s).toLowerCase().includes(q)||(s.parent||"").toLowerCase().includes(q)||(s.prog||"").toLowerCase().includes(q)).slice(0,25);
    return L.length?L.map(s=>{const lv=lastVisit(s);let b="";try{b=bOf(s.belt).name}catch(e){}return `${name(s)} | ${stat(s)} | ${s.prog||""} | belt ${b} | classes since last test ${sinceCount(s)}/${reqOf(s)} | last class ${lv?lv.slice(0,10):"none"} | membership ${s.mem||""} ends ${memEnd(s)||"-"}${ph?` | parent ${s.parent||""} ${s.phone||""} ${s.email||""}`:""}${s.dob?` | birthday ${s.dob}`:""}`}).join("\n"):"No students found."}
  if(n==="search_meetings"){const q=(a.query||"").toLowerCase().trim();const strip=x=>String(x).replace(/<[^>]+>/g," ").replace(/\s+/g," ");
    const L=MTG().map(m=>({m,s:strip(JSON.stringify(m))})).filter(x=>!q||x.s.toLowerCase().includes(q)).sort((a,b)=>String(b.m.date||b.m.id).localeCompare(String(a.m.date||a.m.id))).slice(0,5);
    return L.length?L.map(({m,s})=>`[${m.date||""} ${m.form||"note"} ${m.title||""}] ${s.slice(0,1800)}`).join("\n\n"):"No meeting notes found."}
  if(n==="channel_messages"){const nm=String(a.channel||"general").replace(/^#/,"").toLowerCase(),c=chConvs().find(x=>x.t==="c"&&x.name===nm);if(!c)return "No channel named #"+nm+". Channels: "+chConvs().filter(x=>x.t==="c").map(x=>"#"+x.name).join(", ");
    const since=Date.now()-Math.min(31,+a.days||2)*864e5;const L=chList(c.k).filter(m=>m.t>=since&&!m.del);return L.length?L.map(m=>`${chNm(m.u)} (${new Date(m.t).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}): ${m.x||""}${(m.a||[]).length?" [files: "+m.a.map(f=>f.n).join(", ")+"]":""}`).join("\n").slice(-12000):"No messages in that time."}
  if(n==="make_task"){const ids=aoStaffIds();const to=String(a.to||"").toLowerCase().trim();let u=to==="everyone"||to==="all"?"all":ids.find(id=>tcName(id).toLowerCase()===to)||ids.find(id=>tcName(id).toLowerCase().includes(to))||"";
    if(!u)return "Couldn't find that staff member. Staff: "+ids.map(tcName).join(", ");const due=/^\d{4}-\d\d-\d\d$/.test(a.due||"")?a.due:t;const tk={id:uid("tk"),t:String(a.title||"").slice(0,160),to:u,due,note:"From AMA AI",by:who(),at:nowTs(),done:{}};if(!tk.t)return "Missing title.";
    STK().push(tk);save();AI.lastTask=tk.id;if(u!==chMe())staffMail(u==="all"?ids.map(staffMailOf):staffMailOf(u),`New task · ${tk.t}`,`<p>${esc(who())} assigned you a task:</p><p><b>${esc(tk.t)}</b><br>Due ${esc(fmtD(due,{weekday:"short",month:"short",day:"numeric"}))}</p>`,"#aone");return `Task created for ${u==="all"?"everyone":tcName(u)}, due ${due}.`}
  return "Unknown tool."}

/* ---------- ask ---------- */
async function aiCall(messages){const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const fn=await import(base+"firebase-functions.js");const F=fn.getFunctions(FB.app,"us-central1");if(window.AMA_FB_EMU&&!F.__emu){try{fn.connectFunctionsEmulator(F,"127.0.0.1",5001)}catch(e){}F.__emu=1}
  return (await fn.httpsCallable(F,"aiAsk",{timeout:120000})({messages})).data}
async function aiSave(m){if(!CLOUD){AI.msgs.push(Object.assign({id:uid("a")},m));return}try{await FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"aichat",chMe(),"msgs",uid("a")),m)}catch(e){AI.msgs.push(Object.assign({id:uid("a")},m))}}
P.aiSend=async()=>{const tx=$("#aiTx");const q=(tx?tx.value:"").trim();if(!q||AI.busy)return;if(tx){tx.value="";chGrow(tx)}
  if(!CLOUD){await aiSave({r:"u",x:q,t:Date.now()});await aiSave({r:"a",x:"AMA AI works on the live Kickly after the server is set up.",t:Date.now()});return aiRefresh()}
  if(aiPct()>=100||(aiLeft()<=0&&!tcBoss())){toast(aiPct()>=100?"This month’s AI budget is used up.":"Today’s AI budget is used up. More is added at midnight.");if(tx)tx.value=q;return}
  AI.busy=true;AI.err="";const t0=Date.now();await aiSave({r:"u",x:q,t:t0});aiRefresh();
  const hist=AI.msgs.filter(m=>m.x&&m.t<t0).slice(-10).map(m=>({role:m.r==="u"?"user":"assistant",content:m.x}));const msgs=[];hist.forEach(h=>{if(msgs.length&&msgs[msgs.length-1].role===h.role)msgs[msgs.length-1].content+="\n"+h.content;else msgs.push(h)});if(msgs.length&&msgs[0].role!=="user")msgs.shift();
  if(msgs.length&&msgs[msgs.length-1].role==="user")msgs[msgs.length-1].content+="\n"+q;else msgs.push({role:"user",content:q});
  let cost=0,text="";AI.lastTask=null;
  try{for(let round=0;round<5;round++){const r=await aiCall(msgs);cost+=r.cost||0;if(r.day)AI.day=r.day;if(r.month)AI.mon=r.month;
      const tu=(r.content||[]).filter(c=>c.type==="tool_use");text=(r.content||[]).filter(c=>c.type==="text").map(c=>c.text).join("\n").trim()||text;
      if(r.stop_reason!=="tool_use"||!tu.length)break;msgs.push({role:"assistant",content:r.content});
      msgs.push({role:"user",content:tu.map(c=>{let out;try{out=aiTool(c.name,c.input)}catch(e){out="Tool error: "+e.message}return {type:"tool_result",tool_use_id:c.id,content:String(out).slice(0,20000)}})})}}
  catch(e){const m=String(e&&e.message||e);AI.err=/monthly/i.test(m)?"This month’s AI budget is used up.":/resource-exhausted|limit|budget/i.test(m)?"Today’s AI budget is used up. More is added at midnight.":/permission|unauthenticated/i.test(m)?"AI isn’t turned on for your account.":/not-found|internal/i.test(m)?"AMA AI isn’t set up on the server yet.":"Couldn’t reach AMA AI. Try again.";}
  AI.busy=false;if(text)await aiSave({r:"a",x:text,t:Date.now(),pct:Math.max(.1,Math.round(cost/aiPerMonth()*1000)/10),task:AI.lastTask||""});aiRefresh()};
P.aiFill=d=>{const t=$("#aiTx");if(!t)return;t.value=d.q;t.focus();t.setSelectionRange(t.value.length,t.value.length);chGrow(t)};
P.aiQuick=d=>{const r=qlRun(d.k,true);if(r){AI.items.push({t:Date.now(),r});aiRefresh()}};

/* ---------- view ---------- */
function aiRing(){const p=aiPct(),lp=aiLeftPct(),col=lp<=3?"#dc2626":lp<=10?"#f59e0b":"#16a34a",c=2*Math.PI*16;return `<div class="airing" title="Team AI use this month. Unused days roll over."><svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" style="stroke:${col}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c*(1-p/100)).toFixed(1)}"/></svg><span><b>${aiPctTxt()}% <i class="aiw">used </i>this month</b><small>${lp}% available today · team total</small></span></div>`}
function aiFeedHTML(){const all=AI.msgs.map(m=>({t:m.t,m})).concat(AI.items.map(i=>({t:i.t,q:i.r}))).sort((a,b)=>a.t-b.t);let pd="",h="";
  if(!all.length)h=`<div class="chempty"><div class="chbig aibig">✦</div><b>Hi ${esc((me()?.name||"").split(" ").pop()||"there")}!</b><p class="mut">Ask about students, classes and meeting notes, or have me write an email.<br>Green ⚡ buttons are instant and free.</p></div>`;
  all.forEach(x=>{const d=chDay(x.t);if(d!==pd){h+=`<div class="chday"><span>${d}</span></div>`;pd=d}
    if(x.q){const r=x.q;h+=`<div class="chm"><span class="chav qkav">⚡</span><div class="chb"><div class="chhd"><b>Kickly</b><span>${chTime(x.t)} · instant</span></div><div class="qlcard">${`<div class="h">${r.title}<small>⚡ Free · no AI</small></div>`}${r.h}</div></div></div>`;return}
    const m=x.m;if(m.r==="u")h+=`<div class="chm"><span class="chav" style="background:${chCol(chMe())}">${esc((chNm(chMe()).replace(/^(Master|Mr\.?|Ms\.?|Mrs\.?)\s+/i,"")[0]||"?").toUpperCase())}</span><div class="chb"><div class="chhd"><b>${esc(chNm(chMe()))}</b><span>${chTime(m.t)}</span></div><p>${esc(m.x).replace(/\n/g,"<br>")}</p></div></div>`;
    else h+=`<div class="chm"><span class="chav aiav">✦</span><div class="chb"><div class="chhd"><b>AMA AI</b><span>${chTime(m.t)}</span></div><div class="aimsg">${aiMd(m.x)}</div>${m.task?chTaskChip({task:m.task}):""}${m.pct?`<div class="aibar">This answer <i><em style="width:${Math.min(100,aiAnsPct(m)*4)}%"></em></i> ${aiAnsPct(m)}% of ${new Date(m.t).toLocaleDateString("en-CA").slice(0,7)===aiDayKey().slice(0,7)?"the month":new Date(m.t).toLocaleDateString("en-US",{month:"short"})+"’s budget"}</div>`:""}</div></div>`});
  if(AI.busy)h+=`<div class="chm"><span class="chav aiav">✦</span><div class="chb"><div class="chhd"><b>AMA AI</b></div><div class="aimsg aityping"><i></i><i></i><i></i></div></div></div>`;
  if(AI.err)h+=`<p class="aierr">${esc(AI.err)}</p>`;return h}
function aiMainHTML(){aiStart();const back=`<button class="chback" data-a="chBack" aria-label="Back">‹</button>`;
  return `<div class="chtop">${back}<span class="chav aiav">✦</span><div class="chtt"><b>AMA AI</b><span class="mut">🔒 Only you see this chat</span></div><div class="chtools">${aiRing()}${tcBoss()?`<button class="chtl" data-a="aiSet" title="AI settings" aria-label="AI settings">⚙️</button>`:""}</div></div>
  <div class="chfeedw"><div class="chfeed" id="aiFeed">${aiFeedHTML()}</div></div>
  <div class="qb"><div class="qbr fast"><small>⚡ Instant · free</small>${QLB.map(([k,i,l])=>`<button data-a="aiQuick" data-k="${k}">${i} ${l}</button>`).join("")}</div>
  <div class="qbr ai"><small>✦ Ask AI</small><button data-a="aiFill" data-q="Write an email to ">✉️ Write an email</button><button data-a="aiFill" data-q="Summarize what was said in #general in the last 2 days">🧾 Summarize a channel</button><button data-a="aiFill" data-q="Find the meeting note where we talked about ">📝 Find a meeting note</button></div></div>
  <div class="chcomp"><div class="chbox"><textarea id="aiTx" rows="1" data-in="aiTx" placeholder="Ask AMA AI…" aria-label="Ask AMA AI"></textarea><div class="chbar"><span class="chhint">✦ Uses AI · about 0.1–0.3% of the month per question</span><button class="btn pri chsend" data-a="aiSend" ${AI.busy?"disabled":""}>Ask</button></div></div></div>`}
IN.aiTx=t=>chGrow(t);
document.addEventListener("keydown",e=>{if(e.target&&e.target.id==="aiTx"&&e.key==="Enter"&&!e.shiftKey&&!matchMedia("(pointer:coarse)").matches){if(e.isComposing){IMEQ.id="aiTx";return}e.preventDefault();P.aiSend()}},true);
function aiRefresh(ringOnly){document.querySelectorAll('[data-s="ai"] .chkt').forEach(e=>e.textContent=aiPctTxt()+"%");document.querySelectorAll('[data-k="ai"] .chmt2').forEach(e=>e.textContent=aiPctTxt()+"% this month");const inMini=CH.mini.open&&CH.mini.k==="ai";if(!(view==="chat"&&CH.sec==="ai")&&!inMini)return;const r=$(".airing");if(r)r.outerHTML=aiRing();if(ringOnly)return;const f=$("#aiFeed");if(f){f.innerHTML=aiFeedHTML();f.scrollTop=f.scrollHeight}const b=$('[data-a="aiSend"]');if(b)b.disabled=AI.busy}

/* ---------- owner settings ---------- */
P.aiSet=()=>{const st=TEAM().filter(m=>m.status==="active"&&m.role!=="owner"),cr=D.cfg.aiCredit,left=cr?cr.amt-(AI.tot-cr.base):null;
  sheet(`<h3 style="font-size:22px">AMA AI settings</h3>
  <p class="mut sm" style="margin:2px 0 8px">Turn AI on only for staff who are <b>18 or older</b>. Staff with it off don’t see AI at all — they get ⚡ Quick lists instead.</p>
  <div class="chpick">${st.length?st.map(m=>`<label class="chpk"><input type="checkbox" data-ch="aiStaff" data-id="${m.id}" ${m.ai?"checked":""}>${chAv(m.id)}<b>${esc(m.name||m.email)}</b><small>18+ · AI on</small></label>`).join(""):'<p class="mut sm" style="padding:10px">No staff yet.</p>'}</div>
  <form class="form" data-form="aiSetGo" style="margin-top:12px"><div class="two"><label>Added each day ($)<input name="d" type="number" min="0.1" step="0.1" value="${aiPerDay()}"></label><label>Most per month ($)<input name="mo" type="number" min="1" step="1" value="${aiPerMonth()}"></label></div>
  <p class="mut sm" style="margin:0">Unused days roll over. Example: $1/day → on the 10th the team can have used up to $10 this month, never more than the monthly max.</p>
  <label>Credits I added at platform.claude.com ($)<input name="c" type="number" min="0" step="1" placeholder="e.g. 20"></label>
  <p class="mut sm" style="margin:0">${cr?`About <b>$${Math.max(0,left).toFixed(2)}</b> left of $${cr.amt} (we email you under $5). `:""}This month: $${(AI.mon.c||0).toFixed(2)} used · $${aiLeft().toFixed(2)} available today. You (owner) can go past the daily amount, but not the monthly max.</p>
  <button class="btn pri" style="width:100%">Save</button></form>`)};
IN.aiStaff=async t=>{try{await FB.fs.updateDoc(fdoc("staff",t.dataset.id),{ai:t.checked});toast(t.checked?"AI turned on.":"AI turned off.")}catch(e){t.checked=!t.checked;toast("Only the owner can change this.")}};
P.aiSetGo=f=>{D.cfg.aiDay=Math.max(.1,+f.d.value||1);D.cfg.aiMonth=Math.max(1,+f.mo.value||20);const c=+f.c.value;if(c>0)D.cfg.aiCredit={amt:c,base:AI.tot,at:today()};save();closeSheet();aiRefresh(true);toast("Saved.")};

/* ---------- phone notifications ---------- */
const PUSH={state:""};
function pushCan(){return CLOUD&&"Notification" in window&&"serviceWorker" in navigator&&!!window.AMA_VAPID}
const isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isStandalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function pushBtnHTML(){if(!pushCan())return "";const on=Notification.permission==="granted"&&pref("push")==="1";return `<button class="chpush${on?" on":""}" data-a="pushOn">${on?"🔔 Phone alerts on":"🔔 Turn on phone alerts"}</button>${on?`<button class="chpush" data-a="pushTest">Send me a test alert</button>`:""}`}
P.pushTest=async()=>{toast("Sending… lock your phone or switch apps to see it.");try{const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const fn=await import(base+"firebase-functions.js");const r=(await fn.httpsCallable(fn.getFunctions(FB.app,"us-central1"),"pushTest")({})).data;if(!r.ok)toast("This account has no phone with alerts turned on yet.");else toast(`Test alert sent to ${r.devices} device${r.devices>1?"s":""}.`)}catch(e){console.warn(e);toast("Couldn’t send the test. Is the update deployed?")}};
async function pushReg(){const reg=await navigator.serviceWorker.register("firebase-messaging-sw.js");await navigator.serviceWorker.ready;const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const ms=await import(base+"firebase-messaging.js");const M=ms.getMessaging(FB.app);
  const tk=await ms.getToken(M,{vapidKey:window.AMA_VAPID,serviceWorkerRegistration:reg});if(!tk)throw new Error("no token");
  let old="";try{old=localStorage.getItem("amaHub.pushTok")||""}catch(e){}if(old!==tk){await FB.fs.setDoc(FB.fs.doc(FB.db,TEN+"pushtok",chMe()),{tokens:FB.fs.arrayUnion(tk),at:Date.now()},{merge:true});try{localStorage.setItem("amaHub.pushTok",tk)}catch(e){}}
  if(!window.__pushFg){window.__pushFg=1;ms.onMessage(M,p=>{const d=p.data||{};reg.showNotification(d.title||"Kickly",{body:d.body||"",icon:"logo-192.png",badge:"badge-96.png",tag:d.k||"ama",data:{k:d.k||""}}).catch(()=>toast((d.title||"")+" — "+(d.body||"")))})}return tk}
function pushInit(){try{if(pushCan()&&Notification.permission==="granted"&&pref("push")==="1")pushReg().catch(e=>console.warn("push",e))}catch(e){}}
P.pushOn=async()=>{if(isIOS()&&!isStandalone())return sheet(`<h3 style="font-size:22px">Add Kickly to your Home Screen first</h3><p>On iPhone, alerts work only from the Home Screen app.</p><ol><li>Tap the <b>Share</b> button (square with ↑) in Safari</li><li>Tap <b>Add to Home Screen</b></li><li>Open Kickly from the new icon and tap 🔔 again</li></ol><button class="btn pri" style="width:100%" data-sx>OK</button>`);
  try{const p=await Notification.requestPermission();if(p!=="granted")return toast("Alerts are blocked. Allow notifications for this site in your browser settings.");
    try{localStorage.removeItem("amaHub.pushTok")}catch(e){}await pushReg();pref("push","1");chSideRefresh();toast("Phone alerts are on for this device.")}catch(e){console.warn(e);toast("Couldn’t turn on alerts on this device.")}};

/* long-press on phones opens the message menu */
(()=>{let tm=0,sx=0,sy=0;document.addEventListener("touchstart",e=>{const m=e.target.closest(".chm[data-id]");if(!m||e.target.closest("a,button,video,textarea,input"))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;tm=setTimeout(()=>{tm=0;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}P.chMore({k:m.dataset.k,id:m.dataset.id})},450)},{passive:true});
  document.addEventListener("touchmove",e=>{if(tm&&(Math.abs(e.touches[0].clientX-sx)>8||Math.abs(e.touches[0].clientY-sy)>8)){clearTimeout(tm);tm=0}},{passive:true});
  document.addEventListener("touchend",()=>{if(tm){clearTimeout(tm);tm=0}})})();
addEventListener("resize",()=>{if(view==="chat"&&$("#chW")){const w=$("#chW");w.classList.toggle("mlist",innerWidth<=900&&CH.mob==="list");w.classList.toggle("mconv",innerWidth<=900&&CH.mob!=="list")}chFab()});

P.stConnect=async(d,el)=>{el.disabled=true;el.textContent="Opening Stripe…";try{const r=await fnCall("stripeConnect");location.href=r.url}catch(e){el.disabled=false;el.textContent="Connect Stripe";toast((e&&e.message)||"Couldn’t open Stripe. Try again.")}};
function payCard(){const p=Object.assign({on:false,day:1,start:"",due:""},D.cfg.pay||{}),st=PC.st,withPm=ACT().filter(s=>pmOf(s)).length,need=ACT().filter(s=>s.email&&!pmOf(s)&&mDue(memOf(s))).length,auto=ACT().filter(s=>s.auto&&pmOf(s)).length;
  if(CLOUD&&!st){PC.st="…";fnCall("payStatus").then(r=>{PC.st=r;render()}).catch(()=>{PC.st={ok:false,why:"Payment functions aren’t deployed yet."};render()})}
  const S=st&&st!=="…"?st:null;
  return `<div class="card dpc"><div class="ch"><h2>🏦 Online payments</h2>${S?S.ok?`<span class="tag ${S.live?"g":"y"}">${S.live?"Live":"Test mode"}${S.name?" · "+esc(S.name):""}</span>`:'<span class="tag r">Not connected</span>':""}</div>
  <p class="mut sm" style="margin:-4px 0 10px">Families set up a card or bank account on Stripe’s secure page. Kickly never sees card or bank numbers.</p>
  ${S&&S.mode==="connect"&&!S.ok?`<div class="stcon"><b>${S.connected?"Finish your Stripe setup":"Connect your Stripe account"}</b><small>${S.connected?"Stripe still needs a few details before you can take payments.":"Payments go straight to your school’s own Stripe account (a new one or one you already have). Stripe’s fees apply; Kickly never holds your money."}</small>${CS.staff?.role==="owner"?`<button class="btn pri" data-a="stConnect">${S.connected?"Continue on Stripe":"Connect Stripe"}</button>`:`<small class="mut">Only the owner can connect Stripe.</small>`}</div>`:""}
  <div class="dpex"><span>Families</span><b>${withPm} set up</b><b>${need} still need a link</b><b>${auto} on autopay</b></div>
  <div class="row" style="flex-wrap:wrap;margin:10px 0"><button class="btn pri" data-a="payLinkAll" ${CLOUD?"":"disabled"}>📨 Email setup links to ${need} famil${need===1?"y":"ies"}</button></div>
  <div class="two"><label class="sm">Charge tuition on day<input type="number" min="1" max="28" value="${p.day}" data-ch="payCfg" data-k="day"></label><label class="sm">First month to charge<input type="month" value="${esc(p.start)}" data-ch="payCfg" data-k="start"></label></div>
  <label class="sm" style="display:block;margin-top:8px">“Set up by” date shown in emails<input type="text" value="${esc(p.due)}" placeholder="e.g. December 20" data-ch="payCfg" data-k="due"></label>
  <div class="li" style="border:0;padding:12px 0 0"><div class="t"><b>Charge tuition automatically</b><small>Only students with <b>Autopay</b> on (student → Membership & billing). Skips anyone already paid that month.</small></div><label class="sw"><input type="checkbox" data-ch="payOn" ${p.on?"checked":""}><span></span></label></div>
  <div class="li" style="border:0;padding:12px 0 0"><div class="t"><b>Run recurring billing</b><small>Each student’s own recurring items (student → Membership & billing → Recurring billing). ${D.S.filter(x=>stat(x)==="active"&&recActive(x)).length} students have one.</small></div><label class="sw"><input type="checkbox" data-ch="recOn" ${(D.cfg.rec||{}).on?"checked":""}><span></span></label></div></div>`}
IN.payCfg=t=>{D.cfg.pay=Object.assign({on:false,day:1,start:"",due:""},D.cfg.pay||{});const k=t.dataset.k;D.cfg.pay[k]=k==="day"?Math.max(1,Math.min(28,+t.value||1)):t.value;save();toast("Saved.")};
IN.payOn=t=>{if(t.checked&&!(D.cfg.pay||{}).start){t.checked=false;return toast("Pick the first month to charge first, so nobody is charged twice (by Kickly and your old system).")}D.cfg.pay=Object.assign({},D.cfg.pay||{},{on:t.checked});save();render();toast(t.checked?"Autopay is on.":"Autopay is off.")};
function dpCard(){const d=DP(),ex=+(D.cfg.mems.find(m=>+m.price)?.price||169);
  return `<div class="card dpc"><div class="ch"><h2>💳 Bank vs. card pricing</h2><label class="sw"><input type="checkbox" data-ch="dpOn" ${d.on?"checked":""} aria-label="Turn on bank vs. card pricing"><span></span></label></div>
  <p class="mut sm" style="margin:-4px 0 10px">Prices you enter are the <b>bank (ACH) / cash</b> price. Families who pay by card see and pay the <b>card price</b>, shown side by side everywhere — no surprise fee at checkout.</p>
  ${d.on?`<div class="two"><label class="sm">Card price is higher by<span style="display:flex;align-items:center;gap:6px"><input type="number" min="0" max="10" step="0.1" value="${d.pct}" data-ch="dpPct" style="width:90px"> %</span></label><label class="sm">Round card price<select data-ch="dpRound">${[["dollar","Up to the next dollar"],["half","Up to the next 50¢"],["cent","To the cent"]].map(([k,l])=>`<option value="${k}" ${d.round===k?"selected":""}>${l}</option>`).join("")}</select></label></div>
  <div class="dpex"><span>Example</span><b>${money(ex)}/mo bank (ACH)</b><b>${money(cardP(ex))}/mo card</b></div>
  <p class="mut sm" style="margin:10px 0 0">Tip: put both prices in your agreements and website (“${money(ex)}/mo with bank autopay · ${money(cardP(ex))}/mo by card”). Have your accountant or attorney check the wording before you switch.</p>`:""}</div>`}
IN.dpOn=t=>{D.cfg.dual=Object.assign(DP(),{on:t.checked});save();render();toast(t.checked?"Bank vs. card pricing is on.":"Bank vs. card pricing is off.")};
IN.dpPct=t=>{const v=Math.max(0,Math.min(10,+t.value||0));D.cfg.dual=Object.assign(DP(),{pct:v});save();render()};
IN.dpRound=t=>{D.cfg.dual=Object.assign(DP(),{round:t.value});save();render()};
P.payLink=async(d,b)=>{const s=byId(d.id);if(!s||!s.email)return toast("Add the family’s email first (Edit).");const send=!!d.send;
  try{const r=await fnCall("payLinkMake",{email:s.email,send});if(send)toast(`Setup link emailed to ${s.email}.`);else{try{await navigator.clipboard.writeText(r.url);toast("Link copied — works for 14 days.")}catch(e){sheet(`<h3>Payment setup link</h3><p class="mut sm">Works for 14 days.</p><input class="inp" readonly value="${esc(r.url)}" onclick="this.select()">`)}}}
  catch(e){console.warn(e);toast(/not-found|internal/i.test(e.code||"")?"Online payments aren’t set up yet — deploy the payment functions first.":(e.message||"Couldn’t make the link."))}};
P.payRm=d=>{const s=byId(d.id),pm=pmOf(s);if(!pm)return;const fam=ACT().filter(x=>x.email&&x.email.trim().toLowerCase()===s.email.trim().toLowerCase());
  sheet(`<h3 style="font-size:22px">Remove ${pmTxt(pm)}?</h3><p style="margin:0">It’s deleted from Stripe too, so it can’t be charged again. ${fam.length>1?`It’s shared by ${fam.map(x=>esc(x.first)).join(" & ")} (same email) — all of them lose it. `:""}Autopay turns off. To add one again, send a new setup link.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="payRmGo" data-id="${s.id}" data-go>Remove</button></div>`)};
P.payRmGo=async d=>{const s=byId(d.id);closeSheet();try{await fnCall("payRemove",{email:s.email});D.S.forEach(x=>{if(x.auto&&x.email&&x.email.trim().toLowerCase()===s.email.trim().toLowerCase())x.auto=false});save();render();toast("Payment method removed.")}catch(e){toast(/not-found|internal/i.test(e.code||"")?"Deploy the payRemove function first.":(e.message||"Couldn’t remove it."))}};
P.payDesk=d=>{const s=byId(d.id);if(!s||!s.email)return toast("Add the family’s email first (Edit).");
  sheet(`<h3 style="font-size:22px">Enter ${esc(s.first)}’s card or bank at the desk</h3>
  <p style="margin:0">Stripe’s secure page opens in a new tab. Type the details there — Kickly never sees or keeps card or bank numbers.</p>
  <ul class="sm" style="margin:0;padding-left:18px;line-height:1.6"><li><b>Card:</b> have the parent hand you the card, or read it to you, and say it’s OK to save it for tuition.</li><li><b>Bank (ACH):</b> the parent should be with you and tap <b>Agree</b> themselves — it’s their permission for automatic bank payments.</li><li>When it says <b>You’re all set</b>, close that tab. It shows here in a few seconds.</li></ul>
  <div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="payDeskGo" data-id="${s.id}" data-go>Open secure page</button></div>`)};
/* "Check again": ask Stripe directly for the family's saved card / bank */
P.payRefresh=async(d,b)=>{const s=byId(d.id);if(!s||!s.email)return;if(b){b.disabled=true;b.textContent="Checking…"}
  try{const r=await fnCall("payRefresh",{email:s.email});toast(r.found?`Saved: ${r.type==="card"?"card":"bank"} ending ${r.last4} ✓`:"Stripe has no saved card or bank for this email yet.")}
  catch(e){toast(e.message||"Couldn’t check right now.")}finally{if(b){b.disabled=false;b.textContent="↻ Check again"}}};
/* after the secure page is used, check Stripe once when you come back to Kickly (in case its message didn't arrive) */
function payWatchBack(s){const go=()=>{setTimeout(()=>{if(!pmOf(s))fnCall("payRefresh",{email:s.email}).then(r=>{if(r.found)toast(`Saved: ${r.type==="card"?"card":"bank"} ending ${r.last4} ✓`)}).catch(()=>{})},4000)};
  const on=()=>{if(document.visibilityState==="visible"){document.removeEventListener("visibilitychange",on);removeEventListener("focus",on);go()}};
  setTimeout(()=>{document.addEventListener("visibilitychange",on);addEventListener("focus",on)},1500)}
P.payDeskGo=async d=>{const s=byId(d.id);const w=window.open("about:blank","_blank");closeSheet();payWatchBack(s);
  try{const r=await fnCall("payLinkMake",{email:s.email,send:false});if(w)w.location.href=r.url;else location.href=r.url}
  catch(e){if(w)w.close();toast(/not-found|internal/i.test(e.code||"")?"Online payments aren’t set up yet.":(e.message||"Couldn’t open the secure page."))}};
IN.autoPay=t=>{const s=byId(t.dataset.id);s.auto=t.checked;save();toast(t.checked?`Autopay on — ${s.first}’s tuition will be charged automatically${(D.cfg.pay||{}).on?"":" once autopay is turned on in Memberships"}.`:"Autopay off.")};
P.payLinkAll=async()=>{const fams=new Map();ACT().filter(s=>s.email&&!pmOf(s)&&mDue(memOf(s))).forEach(s=>fams.set(s.email.trim().toLowerCase(),s));if(!fams.size)return toast("Every family already has a payment method. 🎉");
  if(!confirm(`Email a payment setup link to ${fams.size} famil${fams.size>1?"ies":"y"}?`))return;let n=0;for(const [e] of fams){try{await fnCall("payLinkMake",{email:e,send:true,due:(D.cfg.pay||{}).due||""});n++}catch(x){console.warn(x)}}toast(`Setup links emailed to ${n} famil${n>1?"ies":"y"}.`)};
P.invCharge=async d=>{const i=INV().find(x=>x.id===d.id),s=byId(i.sid),pm=pmOf(s);if(!pm)return;const amt=invLeft(i);if(!confirm(`Charge ${money2(amt)} to ${pm.type==="us_bank_account"?"bank":"card"} ••${pm.last4}?`))return;
  try{const r=await fnCall("payCharge",{email:s.email,sid:s.id,inv:i.id,amount:amt,note:`Invoice #${i.no}`,name:name(s),key:i.id+"_"+Math.round(amt*100)+"_"+(D.pays.filter(p=>p.inv===i.id).length)});closeSheet();toast(r.status==="succeeded"?"Paid! It shows on the invoice in a few seconds.":r.status==="processing"?"Bank payment started — it clears in 3–5 business days.":"Payment status: "+r.status)}
  catch(e){toast(e.message||"The payment didn’t go through.")}};
P.payBy=d=>{const s=byId(d.id);if(!s)return;s.payBy=d.k;save();render();toast(`${s.first} pays by ${d.k==="ach"?"bank (ACH)":"card"} — ${money(sDue(s))}/mo.`)};
/* ================= GROWTH (Alpha only) =================
   Built from "Alpha_2027_Monthly_Goal_Planner.xlsx". Every formula, list and wording follows the workbook.
   Who: every staff member except Junior Instructors (they never see it). Other schools never get this screen.
   Data: D.gro (collection "growth") = one settings doc {kind:"cfg"} + one doc per event slot {kind:"ev"}.
   21-Day Clock steps become real tasks in D.stk (each with gev = event id), so they show on each person's own task list with Done. */
const GRO=()=>D.gro||(D.gro=[]);
function grOk(){if(!HOMEL())return false;if(!hasAccounts())return true;const m=me();return !!m&&!accOf(m).jr}
const GMON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const GROLES=[["cap","Captain"],["bcap","Backup captain"],["greet","Greeter"],["demo","Demo"],["lc","Lead capture"],["closer","Closer"],["fu","Follow-up caller (24h)"]];
const GOFFER=[["big","Big value"],["dl","Deadline"],["lim","Limited spots"],["perk","Event-only perk"],["risk","Low risk"]];
/* sheet "4 21-Day Clock": day, who (role), task */
const GSTEPS=[[-21,"cap","LOCK: title, date, message, offer 5/5, all names, lead goal. Put it on the calendar + newsletter."],
  [-18,"cap","Order signs and flyers. Book the booth space / room. Write the email, text and in-class script."],
  [-14,"cap","1st email + 1st social post. Flyers out. Lobby sign up."],
  [-10,"demo","In-class announcements start: every class, tell a story (not a schedule). 2nd social post."],
  [-7,"cap","2nd email + 1st text + 3rd social post. Hand out friend flyers in class."],
  [-5,"cap","Pace check: sign-ups vs. lead goal. Under 50%? Start Plan B T1 today."],
  [-3,"cap","Last-call email + 2nd text + 4th social post."],
  [-1,"cap","Reminder text to everyone signed up. Pack and set up. 5-min role walk-through with the team."],
  [0,"lc","EVENT: greet every family, capture every name + phone, closer books intros on the spot."],
  [1,"fu","Call EVERY lead within 24 hours. Enter all leads in Kickly (Alpha One → Event Report → Leads)."],
  [3,"closer","Offer deadline reminder. Fill in the event result (Alpha One → Event Report → Events). What broke? What worked?"],
  [7,"fu","Last-chance message. Unbooked leads → long follow-up list + invite to next event."]];
const gDay=n=>n===0?"D-day":n<0?"D"+n:"D+"+n;
/* sheet "1 Goals" + "8 Plan B Playbook" */
const GCFG0=()=>({id:"g_cfg",kind:"cfg",y:2027,from:today(),now:240,goal:350,drops:2,rb:.48,rs:.5,rc:.5,buf:.25,minEv:3,every:15,
  types:[["Main",4,3,6,"Every class, last 2 weeks","200+",60],["Booth",2,1,3,"Last week","At the booth",35],["Birthday",2,2,3,"Last 2 weeks","Bring to class",15],["PNO",2,2,3,"Last 2 weeks","Bring to class",15],["Buddy Week",2,2,3,"Every class, 1 week","Buddy passes",25],["Seminar",3,2,4,"Last 2 weeks","100+",20],["Other",2,2,3,"Last week","As needed",10]],
  pb:[["T1","Leads behind: Day-15 leads under 50% of the goal, a week SHORT, or \"Leads\" is the weakest step.","LEAD BLITZ, same day: (1) Buddy pass in every class this week: each student brings one friend free. (2) Every instructor collects 3 friend names + phone numbers from their classes. (3) Call/text every unbooked lead from the last 90 days. (4) Open slot D: add a pop-up booth or a Buddy Week this weekend. (5) Extra social post + story every day for 5 days.","","Start same day"],
    ["T2","Booking rate under target (fewer than ~4 of 10 leads book).","Call within 1 hour, not 24. Two-touch rule: call + text the same day, call again the next day. At events, the closer books the intro before the family leaves. Practice the booking call (role-play) at the Monday meeting.","","This week"],
    ["T3","Show-up rate under target (fewer than half of booked intros come).","Confirmation text 24h before + 2h before. Personal call the day before (\"Coach ___ is excited to meet Leo\"). Rebook every no-show within 24h. Offer 2 time choices, never \"when works for you?\".","","Next intro"],
    ["T4","Close rate under target (fewer than half of intros enroll).","Role-play the intro + offer at the Monday meeting. A leader watches the next 3 intros and coaches after (does not take over). Re-check the offer: all 5? Add an enroll-today perk with a real deadline.","","Within 7 days"],
    ["T5","An event missed its lead goal.","Scorecard review within 48h: which step broke (message, offer, touches, lead capture, follow-up)? Write the fix into the next event's D-21 lock. Run its follow-up calls anyway: every lead, 24h.","Captain","Within 48h"],
    ["T6","A 21-Day Clock task is OVERDUE.","The named person finishes it within 24h. 2+ overdue on one event → the leader meets the captain that day and coaches (does not take over). If the event cannot catch up, cut scope, not touches.","Leader","Within 24h"],
    ["T7","Event is LATE: lock date passed and still missing names, message, offer or date.","Do not announce until it is locked. Assign the missing names at the next Monday meeting at the latest. If it can't be locked within 3 days, move it and use slot D.","Leader","Within 3 days"],
    ["T8","More than the expected drops in a month.","Call every student absent 2 weeks. Parent check-in on goals + belt progress. Review: which class, which instructor, which reason? (Retention protects the 350.)","","This week"],
    ["T9","A month ends below the enroll goal.","Automatic: the shortfall is added to next month's goal (Monthly Scorecard). Open slot D next month. Raise next month's event lead goals to cover the new lead target.","Owner","First Monday"],
    ["T10","Two months in a row below goal.","Owner-level review: bigger offer, a new lead channel (school, partner business, seminar), more booths. Re-check the rates in Settings and reset if reality is different.","Owner","Within 7 days"],
    ["T11","A lead was not called within 24h (\"CALL NOW\").","Call today before anything else. Look at why at the Monday meeting (who was the follow-up caller? was the lead entered the same day?).","Follow-up caller","Today"]]});
/* sheet "3 Event Plan": Jan–Jun main events are the workbook ideas; Jul–Dec are suggestions */
const GMAIN=["New Year, New Goals Kickoff","Bring-a-Friend Month","Spring Break Camp","Bully-Proof Kids Night","Mom and Me Class","Summer Camp Launch","Summer Ninja Games Day","Back-to-School Confidence Night","Buddy Week: Back-to-School Friends","Halloween Monster Kick-a-thon","Gratitude Week + Black Friday","Holiday Party + Winter Camp"];
const GSLOT={A:"Main",B:"Event 2",C:"Event 3",D:"Safety slot"};
function grSeed(){if(!grOk()||GRO().some(x=>x.kind==="cfg"))return;const c=GCFG0();GRO().push(c);
  for(let m=1;m<=12;m++)[["A",GMAIN[m-1],"Main"],["B","","Booth"],["C","Parents' Night Out","PNO"],["D","",""]].forEach(([s,t,ty])=>GRO().push({id:`g${c.y}_${pad(m)}-${s}`,kind:"ev",y:c.y,mo:m,slot:s,title:t,type:ty,date:"",r:{},msg:"",offer:"",oc:{},goal:"",ann:false}));
  save()}
const gCfg=()=>GRO().find(x=>x.kind==="cfg")||GCFG0();
const gEvs=()=>GRO().filter(x=>x.kind==="ev"&&x.y===gCfg().y).sort((a,b)=>a.mo-b.mo||a.slot.localeCompare(b.slot));
const gEv=id=>GRO().find(x=>x.kind==="ev"&&x.id===id);
const gCode=e=>pad(e.mo)+"-"+e.slot;
const gSlotL=e=>GSLOT[e.slot]||"Extra event";
const gIsN=v=>typeof v==="string"&&v.startsWith("n:");
const gPName=v=>!v?"":gIsN(v)?v.slice(2):tcName(v);
const gStaffOf=v=>v&&!gIsN(v)&&TEAM().some(m=>m.id===v&&m.status==="active")?v:"";
const gEvName=e=>e.title||(gSlotL(e)+" · "+GMON[e.mo-1]);
const gType=t=>gCfg().types.find(x=>x[0]===t);
/* "1 Goals" calculated block */
function gMath(c=gCfg()){const need=c.goal-c.now,lose=c.drops*12,newY=need+lose,enr=Math.ceil(newY/12),shw=Math.ceil(enr/c.rc),bk=Math.ceil(shw/c.rs),lm=Math.ceil(bk/c.rb),lt=Math.ceil(lm*(1+c.buf));
  return {need,lose,newY,enr,shw,bk,lm,lt,wk:Math.ceil(lt*12/52),d15:Math.ceil(lt/2),ye:c.now+enr*12-lose}}
/* lead target for any enroll goal: ROUNDUP(goal ÷ (booking × show × close) × (1 + buffer)) */
const gLT=(g,c=gCfg())=>Math.ceil(g/(c.rb*c.rs*c.rc)*(1+c.buf)-1e-9);
const gGoal=e=>e.goal!==""&&e.goal!=null?+e.goal:(e.type&&gType(e.type)?+gType(e.type)[6]:0);
const gLock=e=>e.date?addDays(e.date,-21):"";
/* event status (column AD/AE) */
function gMissing(e){const m=[];if(!e.title)m.push("title");if(!e.date)m.push("date");GROLES.forEach(([k,l])=>{if(!(e.r||{})[k])m.push({cap:"captain",bcap:"backup",greet:"greeter",demo:"demo",lc:"lead capture",closer:"closer",fu:"follow-up caller"}[k])});
  if(!e.msg)m.push("message");const n=GOFFER.filter(([k])=>(e.oc||{})[k]).length;if(n<5)m.push(`offer ${n}/5`);if(!gGoal(e))m.push("lead goal");return m}
function gEvStat(e){const t=today(),m=gMissing(e),cap=(e.r||{}).cap;
  if(!e.date&&!cap)return e.slot==="D"?{k:"opt",l:"— optional (use if month runs short)"}:{k:"np",l:"NOT PLANNED: needs "+m.join(" · ")};
  if(!m.length)return e.date<t?{k:"done",l:"Done: check result"}:{k:"ready",l:"READY ✓"};
  if(e.date&&t>=gLock(e))return {k:"late",l:"LATE (lock date passed): needs "+m.join(" · ")};
  return {k:"miss",l:"Missing: "+m.join(" · ")}}
const gReady=e=>{const s=gEvStat(e).k;return s==="ready"||s==="done"};
/* ---- leads: the "5 Lead Log" columns, kept on the normal Kickly lead ---- */
const gIn=l=>String(l.created||"").slice(0,10);
const gBk=l=>l.bk||(l.stAt&&l.stAt["Trial Booked"])||(l.trial?gIn(l):"");
const gShw=l=>l.shw||((tVisits(l).length||(l.stAt&&l.stAt["Trial Done"]))?"Y":"");
const gEnr=l=>l.status==="Enrolled";
const gEnrD=l=>gEnr(l)?((l.stAt&&l.stAt.Enrolled)||l.enrD||""):"";
const gIntro=l=>String(l.trial||"").slice(0,10);
/* Growth counts leads from the day it was turned on (older leads stay in Students → Leads, no red flags) */
const gFrom=()=>gCfg().from||"2026-12-08";
const gLeads=()=>D.L.filter(l=>gIn(l)&&gIn(l)>=gFrom());
const gC1=l=>l.call1||(l.status&&!["New Lead","Lost"].includes(l.status)?((l.stAt&&Object.values(l.stAt).sort()[0])||gIn(l)):"");
/* column I */
function gCall24(l){const a=gIn(l),c1=gC1(l);if(!a)return "";if(!c1)return daysAgo(a)>1?"MISSED: call now":"Call today";return (parseD(c1)-parseD(a))/864e5<=1?"on time":"Late call"}
/* column Q */
function gStat(l){const a=gIn(l),t=today();if(!a)return "";if(gEnr(l))return "ENROLLED";if(l.status==="Lost")return "Closed (lost)";
  if(!gC1(l))return daysAgo(a)>1?"CALL NOW (24h missed)":"CALL TODAY";
  const fu=l.fu&&l.fu<=t;
  if(!gBk(l))return fu?"FOLLOW-UP DUE":"Called, not booked yet";
  const s=gShw(l);if(s==="N")return "NO-SHOW: rebook in 24h";
  if(s==="Y")return fu?"FOLLOW-UP DUE":"Showed: close + set follow-up";
  const k=gIntro(l);return k&&k<t?"Mark showed Y/N":"Intro booked"}
const gStCls=s=>/^CALL NOW|^NO-SHOW|^LATE|OVERDUE|MISSED/.test(s)?"r":/^CALL TODAY|FOLLOW-UP DUE|^Mark showed|DUE SOON|^Missing|NOT PLANNED/.test(s)?"a":/ENROLLED|READY|^Done|ON TARGET|HIT/.test(s)?"g":"";
const GACT=["CALL NOW (24h missed)","NO-SHOW: rebook in 24h","CALL TODAY","FOLLOW-UP DUE","Mark showed Y/N","Showed: close + set follow-up","Called, not booked yet","Intro booked"];
/* ---- 21-Day Clock → tasks ---- */
const gOwner=()=>(TEAM().find(m=>m.role==="owner"&&m.status==="active")||{}).id||"local";
const gTasks=id=>STK().filter(t=>t.gev===id);
const gTkDone=t=>!!(t.done&&t.done[t.to]);
function gTkStat(t){if(gTkDone(t))return "Done";const d=t.due,n=today();if(n>d)return "OVERDUE";return daysAgo(d)>=-3?"DUE SOON":"Upcoming"}
function gClockSync(e){if(!e)return 0;const L=gTasks(e.id);let n=0;
  if(!e.date){L.filter(t=>!gTkDone(t)).forEach(t=>{const i=STK().indexOf(t);if(i>=0){STK().splice(i,1);n++}});e.made=[];return n}
  const made=new Set(e.made||[]),nm=gEvName(e);
  GSTEPS.forEach(([off,role,txt],i)=>{const pp=(e.r||{})[role]||"",out=gIsN(pp),to=(out?gStaffOf((e.r||{}).cap):gStaffOf(pp)||(pp&&!out?pp:""))||gOwner(),due=addDays(e.date,off),t=`${pp?"":"(no name!) "}${out?`[for ${pp.slice(2)}] `:""}${nm} · ${gDay(off)}: ${txt}`,note=`21-Day Clock · ${nm} (${fmtD(e.date,{month:"short",day:"numeric"})}) · ${GROLES.find(r=>r[0]===role)[1]}${pp?"":" — nobody is assigned yet. Pick a name in Alpha One → Event Report → Events."}${out?` — ${pp.slice(2)} is not on the Kickly team, so this reminder comes to you to pass on.`:""}`;
    let x=L.find(y=>y.gs===i);
    if(x){if(gTkDone(x))return;if(x.due!==due||x.to!==to||x.t!==t){x.due=due;x.to=to;x.t=t;x.note=note;x.nn=!pp;n++}return}
    if(made.has(i))return; /* cleared after it was done: leave it gone */
    STK().push({id:`g_${e.id}_${i}`,t,to,due,note,by:who(),at:nowTs(),done:{},gev:e.id,gs:i,nn:!pp,quiet:true});made.add(i);n++});
  e.made=[...made];return n}
/* ---- screen ---- */
const GR={tab:"cmd",mo:0,cf:"open",cw:"me",lf:"todo",q:""};
const gMoNow=()=>{const y=gCfg().y,t=today(),ty=+t.slice(0,4);return ty<y?1:ty>y?12:+t.slice(5,7)};
V.growth=()=>{AO.tab="growth";setTimeout(()=>{if(location.hash!=="#aone")location.hash="#aone"},0);return V.aone()};
P.grOpen=()=>{AO.tab="growth";if(view==="aone"){render();scrollTo(0,0)}else location.hash="#aone"};
const grActs=()=>`<button class="btn" data-a="grPr">🖨 Print</button><button class="btn pri" data-a="grDay">📋 Event-day leads</button>`;
function grBody(){if(!grOk())return '<p class="empty">The Event Report isn’t available for your account.</p>';grSeed();if(!GR.mo)GR.mo=gMoNow();
  grPlanB();const T=[["cmd","🎯 Command Center"],["events","📅 Events"],["clock","⏱ 21-Day Clock"],["leads","📞 Leads"],["score","📊 Scorecard"],["weekly","📆 Weekly Pulse"],["annual","🗓 Annual Plan"],["planb","🛟 Plan B"],["settings","⚙️ Settings"]];
  const VW={cmd:grCmd,events:grEvents,clock:grClock,leads:grLeads,score:grScore,weekly:grWeekly,annual:grAnnual,planb:grPlanBView,settings:grSettings},body=(VW[GR.tab]||grCmd)();
  return `<div class="grhd"><h2>Event Report ${gCfg().y}</h2><div class="row grhda">${grActs()}</div></div><div class="grsub" role="tablist">${T.map(([k,l])=>`<button role="tab" data-a="grTab" data-t="${k}" aria-selected="${k===GR.tab}">${l}</button>`).join("")}</div>${body}`}
P.grTab=d=>{GR.tab=d.t;render();scrollTo(0,0)};
/* ---- Print (black and white): tasks for the week, event-day lead sheet, monthly wall board ---- */
P.grPr=()=>{const T=TEAM().filter(m=>m.status==="active"),E=gEvs().filter(e=>e.date&&e.date>=addDays(today(),-7)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,30),mo=GR.mo||gMoNow();
  sheet(`<h3 style="font-size:22px">🖨 Print</h3><div class="form">
  <div class="card" style="padding:12px 14px"><b>Tasks for the week</b><div class="row" style="gap:8px;margin-top:8px;flex-wrap:nowrap"><select id="grPrP" class="inp sp"><option value="">Everyone (one page each)</option>${T.map(m=>`<option value="${m.id}">${esc(m.name||m.email)}</option>`).join("")}</select><button class="btn" data-a="grPrTasks">Print</button></div></div>
  <div class="card" style="padding:12px 14px"><b>Event-day lead sheet</b> <small class="mut">25 lines</small><div class="row" style="gap:8px;margin-top:8px;flex-wrap:nowrap"><select id="grPrE" class="inp sp"><option value="">(blank, no event)</option>${E.map(e=>`<option value="${e.id}">${esc(gEvName(e))} · ${fmtD(e.date)}</option>`).join("")}</select><button class="btn" data-a="grPrLeads">Print</button></div></div>
  <div class="card" style="padding:12px 14px"><b>Monthly wall board</b><div class="row" style="gap:8px;margin-top:8px;flex-wrap:nowrap"><select id="grPrM" class="inp sp">${GMON.map((m,i)=>`<option value="${i+1}" ${i+1===mo?"selected":""}>${m} ${gCfg().y}</option>`).join("")}</select><button class="btn" data-a="grPrBoard">Print</button></div></div></div>
  <button class="btn" style="width:100%;margin-top:10px" data-sx>Close</button>`)};
function grPrint(html){closeSheet();let o=$("#grpr");if(!o){o=document.createElement("div");o.id="grpr";document.body.appendChild(o)}
  o.innerHTML=`<div class="grprbar noprint"><button class="btn pri" data-a="grPrGo">🖨 Print</button><button class="btn" data-a="grPrX">Close</button></div>${html}`;document.body.classList.add("grprint");o.scrollTop=0}
P.grPrGo=()=>window.print();
P.grPrX=()=>{const o=$("#grpr");if(o)o.remove();document.body.classList.remove("grprint")};
P.grPrTasks=()=>{const u=$("#grPrP").value,t=today(),mon=addDays(t,-((parseD(t).getDay()+6)%7)),sun=addDays(mon,6),ids=u?[u]:[...new Set(STK().filter(x=>(x.gev||x.pb)&&!gTkDone(x)&&x.due&&x.due<=sun).map(x=>x.to))];
  const pg=id=>{const L=STK().filter(x=>(x.gev||x.pb)&&x.to===id&&!gTkDone(x)&&x.due&&x.due<=sun).sort((a,b)=>a.due.localeCompare(b.due));
    return `<section class="grpp"><h1>${esc(tcName(id))}</h1><p>Event Report tasks · week of ${fmtD(mon,{weekday:"short",month:"short",day:"numeric"})} – ${fmtD(sun,{month:"short",day:"numeric",year:"numeric"})}</p>
    ${L.length?`<table><thead><tr><th style="width:34px">Done</th><th style="width:110px">Due</th><th>Task</th><th style="width:28%">Event</th></tr></thead><tbody>${L.map(x=>`<tr><td class="grbox">☐</td><td>${fmtD(x.due,{weekday:"short",month:"short",day:"numeric"})}${x.due<t?"<br><b>OVERDUE</b>":""}</td><td>${esc(x.gev&&GSTEPS[x.gs]?GSTEPS[x.gs][2]:x.t)}${x.pb?`<div class="grpnote">${esc(x.note||"").replace(/\n/g,"<br>")}</div>`:""}</td><td>${x.gev&&gEv(x.gev)?esc(gEvName(gEv(x.gev)))+" · "+gDay(GSTEPS[x.gs][0]):"Plan B"}</td></tr>`).join("")}</tbody></table>`:"<p><b>No Event Report tasks this week.</b></p>"}
    <p class="grpf">One name per job. Finish each task by its due date and tap Done in Kickly.</p></section>`};
  grPrint(ids.length?ids.map(pg).join(""):pg(tcMe()))};
P.grPrLeads=()=>{const e=gEv($("#grPrE").value),lc=e&&(e.r||{}).lc;
  grPrint(`<section class="grpp"><h1>${e?esc(gEvName(e)):"Event"} — lead sheet</h1><p>${e?fmtD(e.date,{weekday:"long",month:"long",day:"numeric",year:"numeric"}):"Date: ____________"} · Lead capture: ${lc?esc(gPName(lc)):"____________"} · Page ___</p>
  <table class="grpl"><thead><tr><th style="width:30px">#</th><th>Parent name</th><th style="width:22%">Phone</th><th style="width:24%">Child</th><th style="width:60px">Age</th></tr></thead><tbody>${Array.from({length:25},(_,i)=>`<tr><td>${i+1}</td><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>
  <p class="grpf">A lead = a name + a phone number. Enter every lead in Kickly the same day. Call within 24 hours.</p></section>`)};
P.grPrBoard=()=>{const m=+$("#grPrM").value,c=gCfg(),S=gScore(c)[m-1],t=today(),dl=t>=S.B&&t<=S.C?(parseD(S.C)-parseD(t))/864e5:null;
  grPrint(`<section class="grpp grwall"><h1>${GMON[m-1]} ${c.y}</h1><div class="grwn"><div><span>NEW STUDENTS</span><b>${S.K} / ${S.F}</b></div><div><span>LEADS</span><b>${S.H} / ${S.G}</b></div></div>
  <div class="grws"><div><span>Intros booked</span><b>${S.I}</b></div><div><span>Showed up</span><b>${S.J}</b></div>${dl!=null?`<div><span>Days left</span><b>${dl}</b></div><div><span>Leads needed per day</span><b>${dl?Math.ceil(Math.max(0,S.G-S.H)/dl*10)/10:"—"}</b></div>`:""}</div>
  <p class="grpf">${esc(S.S)}${S.E?` · goal includes ${S.E} carried from last month`:""} · printed ${fmtD(t,{month:"short",day:"numeric"})}</p></section>`)};
/* Events: one month at a time, 4 slots */
function grEvents(){const c=gCfg(),mo=GR.mo,E=gEvs().filter(e=>e.mo===mo),gm=gMath(c),lt=gLT(gm.enr,c);
  const dated=E.filter(e=>e.date).length,goals=E.reduce((a,e)=>a+(gGoal(e)||0),0),tot=(+c.every||0)+goals,gap=tot-lt,cb=E.filter(e=>e.date&&(e.r||{}).cap&&(e.r||{}).bcap).length,late=E.some(e=>gEvStat(e).k==="late");
  const st=dated<c.minEv?`NEEDS WORK: only ${dated} event(s) with a date (need ${c.minEv})`:gap<0?`NEEDS WORK: lead goals short by ${-gap} (raise goals or use slot D)`:cb<dated?`NEEDS WORK: ${dated-cb} event(s) without captain + backup`:late?"NEEDS WORK: an event is LATE":"READY ✓";
  const card=e=>{const s=gEvStat(e),L=D.L.filter(l=>l.gev===e.id),g=gGoal(e),past=e.date&&e.date<today(),T=gTasks(e.id),od=T.filter(t=>gTkStat(t)==="OVERDUE").length;
    return `<div class="card grev" data-a="grEv" data-id="${e.id}" role="button" tabindex="0"><div class="grevh"><span class="grslot">${e.slot} · ${gSlotL(e)}</span>${e.type?`<span class="tag">${esc(e.type)}</span>`:""}${e.ann?'<span class="tag g">📣 Announced</span>':""}</div>
      <b class="grevt">${esc(e.title||"(no title yet)")}</b>
      <small class="mut">${e.date?`${fmtD(e.date,{weekday:"short",month:"short",day:"numeric"})} · lock by ${fmtD(gLock(e))}`:"No date yet"}${g?` · lead goal ${g}`:""}${e.r&&e.r.cap?` · Captain ${esc(gPName(e.r.cap))}`:""}</small>
      <div class="grst ${s.k}">${esc(s.l)}</div>
      ${e.date?`<small class="mut">Leads ${L.length} · booked ${L.filter(gBk).length} · showed ${L.filter(l=>gShw(l)==="Y").length} · enrolled ${L.filter(gEnr).length}${od?` · <b class="redc">${od} clock task${od>1?"s":""} overdue</b>`:""}</small>`:""}
      ${past&&g?`<div class="grres ${L.length>=g?"hit":"miss"}">${L.length>=g?`HIT lead goal (${L.length} vs ${g})`:`MISSED by ${g-L.length} leads → scorecard review in 48h`}</div>`:""}</div>`};
  return `<div class="grmo">${GMON.map((m,i)=>`<button data-a="grMo" data-m="${i+1}" aria-pressed="${i+1===mo}">${m.slice(0,3)}</button>`).join("")}</div>
  <div class="card grsum"><div><b>${GMON[mo-1]}</b><small class="mut">${dated} of ${c.minEv}+ events dated · planned leads ${tot} (everyday ${+c.every||0} + events ${goals}) vs target ${lt}</small></div><span class="grst ${st.startsWith("READY")?"ready":"miss"}">${esc(st)}</span></div>
  <div class="grevs">${E.map(card).join("")}<button class="card grev gradd" data-a="grEvAdd">＋ Add an event to ${GMON[mo-1]}</button></div>
  <p class="mut sm">Give an event a date and Kickly makes its 12 checkpoint tasks (D-21 → D+7) for the right people. Change the date or a name and the tasks move with it.</p>`}
P.grMo=d=>{GR.mo=+d.m;render()};
function grEv(id){const e=gEv(id);if(!e)return;const r=e.r||{},T=TEAM().filter(m=>m.status==="active"),ty=gType(e.type),s=gEvStat(e),ok=gReady(e);
  const ppl=k=>`<input name="r_${k}" list="grStaffL" value="${esc(gPName(r[k]))}" placeholder="Pick or type a name" autocomplete="off">`;
  panel(`<div class="ch"><h2>${e.slot} · ${GMON[e.mo-1]}</h2><button class="btn sm" data-close>Close</button></div>
  <div class="grst ${s.k}" style="margin-bottom:10px">${esc(s.l)}</div>
  <form class="form" data-form="grEvSave" data-id="${e.id}">
    <label>Event title<input name="title" value="${esc(e.title)}" placeholder="${esc(gSlotL(e))}"></label>
    <div class="two"><label>Type<select name="type"><option value="">—</option>${gCfg().types.map(t=>`<option ${t[0]===e.type?"selected":""}>${esc(t[0])}</option>`).join("")}</select></label><label>Event date<input name="date" type="date" value="${esc(e.date)}"></label></div>
    ${e.date?`<p class="mut sm" style="margin:-4px 0 0">Lock by (D-21): <b>${fmtD(gLock(e),{weekday:"short",month:"short",day:"numeric"})}</b></p>`:""}
    ${ty?`<p class="mut sm" style="margin:0">Minimum touches: ${ty[1]} emails · ${ty[2]} texts · ${ty[3]} posts · in-class: ${esc(ty[4])} · flyers: ${esc(ty[5])}</p>`:""}
    <h3 class="grh">One name per job</h3><datalist id="grStaffL">${T.map(m=>`<option value="${esc(m.name||m.email)}">`).join("")}</datalist><p class="mut sm" style="margin:-2px 0 0">Pick someone on the team, or type any name (a parent, a leader from another school…). Kickly reminders go to team members; for anyone else they go to the captain to pass on.</p><div class="two">${GROLES.map(([k,l])=>`<label>${l}${ppl(k)}</label>`).join("")}</div>
    <label>Message <span class="mut sm">"[Event] helps kids build ___ so they can ___"</span><textarea name="msg" rows="2">${esc(e.msg)}</textarea></label>
    <label>Offer details<textarea name="offer" rows="2" placeholder="e.g. Friends come free + 1-month Beginner Package; 10 spots; ends at the event">${esc(e.offer)}</textarea></label>
    <div><span style="font-size:14px;font-weight:600">Offer check</span><div class="grchk">${GOFFER.map(([k,l])=>`<label class="chk"><input type="checkbox" name="o_${k}" ${(e.oc||{})[k]?"checked":""}> ${l}</label>`).join("")}</div></div>
    <label>Lead goal<input name="goal" type="number" min="0" inputmode="numeric" value="${e.goal===""||e.goal==null?"":esc(e.goal)}" placeholder="${ty?ty[6]+" (default for "+esc(e.type)+")":"0"}"></label>
    <label class="chk"><input type="checkbox" name="ann" ${e.ann?"checked":""} ${ok||e.ann?"":"disabled"}> 📣 Announced ${ok?"":'<small class="mut">— only once it is READY</small>'}</label>
    <button class="btn pri" style="width:100%">Save</button></form>
  <button class="btn ghost" style="width:100%;margin-top:8px;color:var(--red)" data-a="grEvDel" data-id="${e.id}">🗑 Delete this event</button>
  ${e.date?`<h3 class="grh">21-Day Clock</h3><div class="list">${gTasks(e.id).sort((a,b)=>a.gs-b.gs).map(grTkRow).join("")}</div>`:""}`)}
P.grEv=d=>grEv(d.id);
const gNextSlot=mo=>{const U=new Set(gEvs().filter(x=>x.mo===mo).map(x=>x.slot));for(const L of "ABCDEFGHIJKLMNOPQRSTUVWXYZ")if(!U.has(L))return L;return "Z"};
P.grEvAdd=()=>{const c=gCfg(),mo=GR.mo||gMoNow(),e={id:`g${c.y}_${uid("e")}`,kind:"ev",y:c.y,mo,slot:gNextSlot(mo),title:"",type:"Other",date:"",r:{},msg:"",offer:"",oc:{},goal:"",ann:false};GRO().push(e);save();render();grEv(e.id)};
P.grEvDel=d=>{const e=gEv(d.id);if(!e)return;const T=gTasks(e.id),L=D.L.filter(l=>l.gev===e.id).length;
  sheet(`<h3 style="font-size:22px">Delete ${esc(gEvName(e))}?</h3><p class="mut" style="margin:0">${T.filter(t=>!gTkDone(t)).length?`Its ${T.filter(t=>!gTkDone(t)).length} open 21-Day Clock tasks are removed too. `:""}${L?`${L} lead${L>1?"s stay":" stays"} in Leads (no longer tied to this event). `:""}You can undo right after.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="grEvDelGo" data-id="${e.id}" data-go>Delete</button></div>`)};
P.grEvDelGo=d=>{const e=gEv(d.id);if(!e)return;const i=GRO().indexOf(e),T=gTasks(e.id).filter(t=>!gTkDone(t)),Ls=D.L.filter(l=>l.gev===e.id);
  GRO().splice(i,1);D.stk=STK().filter(t=>!T.includes(t));Ls.forEach(l=>delete l.gev);save();closeSheet();closePanel();render();
  toast(`${gEvName(e)} deleted.`,()=>{GRO().splice(i,0,e);D.stk=[...STK(),...T];Ls.forEach(l=>l.gev=e.id);save();render()})};
P.grEvSave=f=>{const e=gEv(f.dataset.id);if(!e)return;const old=JSON.stringify(e),v=k=>f[k].value.trim();
  e.title=v("title");e.type=f.type.value;e.date=f.date.value;e.msg=v("msg");e.offer=v("offer");e.goal=f.goal.value===""?"":Math.max(0,+f.goal.value||0);
  const T0=TEAM().filter(m=>m.status==="active");e.r={};GROLES.forEach(([k])=>{const v=f["r_"+k].value.trim().slice(0,60);if(!v)return;const m=T0.find(x=>(x.name||x.email||"").toLowerCase()===v.toLowerCase());e.r[k]=m?m.id:"n:"+v});e.oc={};GOFFER.forEach(([k])=>{if(f["o_"+k].checked)e.oc[k]=true});
  if(e.date&&+e.date.slice(0,4)===e.y&&+e.date.slice(5,7)!==e.mo){const nm=+e.date.slice(5,7);if(gEvs().some(x=>x!==e&&x.mo===nm&&x.slot===e.slot))e.slot=gNextSlot(nm);e.mo=nm;GR.mo=nm}
  const want=!!f.ann.checked;if(want&&!gReady(e)){e.ann=false;save();grEv(e.id);return toast("It can be announced once it is READY. Fill in what’s missing first.")}e.ann=want&&gReady(e);
  const n=gClockSync(e);save();render();grEv(e.id);toast(e.date?`Saved. ${n?n+" clock task"+(n>1?"s":"")+" updated.":"Clock tasks are up to date."}`:"Saved.",()=>{Object.assign(e,JSON.parse(old));gClockSync(e);save();render();grEv(e.id)})};
/* 21-Day Clock list */
function grTkRow(t){const e=gEv(t.gev),s=gTkStat(t),off=GSTEPS[t.gs]?GSTEPS[t.gs][0]:0,dn=gTkDone(t),mine=t.to===tcMe();
  return `<div class="li grtk"><div class="t"><b>${t.nn?'<span class="redc">(no name!)</span> ':""}${esc(GSTEPS[t.gs]?GSTEPS[t.gs][2]:t.t)}</b><small>${gDay(off)} · due ${fmtD(t.due,{weekday:"short",month:"short",day:"numeric"})} · ${esc(e?gEvName(e):"")} · ${t.nn?"owner (until someone is picked)":(()=>{const pp=e&&GSTEPS[t.gs]?(e.r||{})[GSTEPS[t.gs][1]]:"";return gIsN(pp)?`${esc(pp.slice(2))} (reminders go to ${esc(tcName(t.to))})`:esc(tcName(t.to))})()}</small></div><span class="tag ${gStCls(s)}">${s}</span>${dn?"":`<button class="btn sm${mine?" blu":""}" data-a="grTkDone" data-id="${t.id}">Done</button>`}</div>`}
function grClock(){const me0=tcMe(),L=STK().filter(t=>t.gev&&gEv(t.gev)&&(GR.cw==="all"||t.to===me0)).filter(t=>{const s=gTkStat(t);return GR.cf==="all"?true:GR.cf==="od"?s==="OVERDUE":GR.cf==="soon"?s==="DUE SOON":GR.cf==="nn"?!!t.nn&&s!=="Done":s!=="Done"}).sort((a,b)=>a.due.localeCompare(b.due)||a.gs-b.gs);
  const all=STK().filter(t=>t.gev&&gEv(t.gev)),od=all.filter(t=>gTkStat(t)==="OVERDUE").length,nn=all.filter(t=>t.nn&&!gTkDone(t)).length;
  const seg=(k,o)=>`<div class="seg">${o.map(([v,l])=>`<button data-a="grCf" data-k="${k}" data-v="${v}" aria-pressed="${GR[k]===v}">${l}</button>`).join("")}</div>`;
  return `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">${seg("cw",[["me","Mine"],["all","Everyone"]])}${seg("cf",[["open","Open"],["od","OVERDUE"],["soon","DUE SOON"],["nn","No name"],["all","All"]])}</div>
  ${od||nn?`<div class="card" style="border-color:#f3c0c0;padding:10px 14px;margin-bottom:10px">${od?`<b class="redc">${od} task${od>1?"s":""} OVERDUE</b> — finish within 24h (Plan B T6). `:""}${nn?`<b class="redc">${nn} task${nn>1?"s have":" has"} no name</b> — pick the person in the event.`:""}</div>`:""}
  ${L.length?`<div class="card" style="padding:4px 12px"><div class="list">${L.map(grTkRow).join("")}</div></div>`:`<p class="empty">${GR.cw==="me"?"No checkpoint tasks for you here.":"Nothing here."} Tasks appear when an event gets a date.</p>`}`}
P.grCf=d=>{GR[d.k]=d.v;render()};
P.grTkDone=d=>{const t=STK().find(x=>x.id===d.id);if(!t)return;(t.done||(t.done={}))[t.to]=nowTs();save();render();const pe=$("#ov").classList.contains("on")&&$("#pan").querySelector("form[data-form=grEvSave]");if(pe)grEv(pe.dataset.id);toast("Done ✓",()=>{delete t.done[t.to];save();render()})};
/* Leads */
function grSrcOpts(sel){const t=today(),E=gEvs().filter(e=>e.date&&Math.abs(daysAgo(e.date))<=45).sort((a,b)=>a.date.localeCompare(b.date));
  return `${E.length?`<optgroup label="Events">${E.map(e=>`<option value="ev:${e.id}" ${sel==="ev:"+e.id?"selected":""}>${esc(gEvName(e))} (${fmtD(e.date)})</option>`).join("")}</optgroup>`:""}<optgroup label="Everyday">${SRC().filter(s=>s!=="Event").map(s=>`<option value="${esc(s)}" ${sel===s?"selected":""}>${esc(s)}</option>`).join("")}</optgroup>`}
const gLName=l=>l.nochild?(l.parent||"Lead"):[l.first,l.last].filter(Boolean).join(" ")||l.parent||"Lead";
function grLeads(){const t=today(),pr=s=>{const i=GACT.indexOf(s);return i<0?99:i},q=GR.q.toLowerCase();
  let L=(GR.lf==="all"?D.L.filter(l=>gIn(l)):gLeads()).map(l=>({l,s:gStat(l)}));
  if(GR.lf==="todo")L=L.filter(x=>["CALL NOW (24h missed)","NO-SHOW: rebook in 24h","CALL TODAY","FOLLOW-UP DUE","Mark showed Y/N"].includes(x.s));
  else if(GR.lf==="open")L=L.filter(x=>x.s!=="ENROLLED"&&x.s!=="Closed (lost)");
  else if(GR.lf.startsWith("s:"))L=L.filter(x=>x.s.startsWith(GR.lf.slice(2)));
  if(q)L=L.filter(x=>[gLName(x.l),x.l.parent,x.l.phone,x.l.first,x.l.last].join(" ").toLowerCase().includes(q));
  L.sort((a,b)=>pr(a.s)-pr(b.s)||gIn(b.l).localeCompare(gIn(a.l)));
  const cnt=k=>gLeads().filter(l=>gStat(l).startsWith(k)).length;
  const flags=[["CALL NOW","Not called in 24h"],["NO-SHOW","No-shows to rebook"],["FOLLOW-UP DUE","Follow-ups due"],["Mark showed","Intros to mark showed"],["CALL TODAY","Call today"]].map(([k,l])=>[l,cnt(k),k]).filter(x=>x[1]);
  return `<form class="card grq" data-form="grQuick"><b>➕ Quick add</b><div class="grqf"><input name="n" placeholder="Parent name" autocomplete="off" required><input name="p" type="tel" inputmode="tel" placeholder="Phone" required><select name="s">${grSrcOpts("")}</select><button class="btn pri">Add</button></div><p class="err" id="grqErr"></p></form>
  ${flags.length?`<div class="grflags">${flags.map(([l,n,k])=>`<span class="tag ${gStCls(k)}">${n} · ${l}</span>`).join("")}</div>`:""}
  <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0"><div class="seg">${[["todo","To do"],["open","Open"],["all","All"]].map(([v,l])=>`<button data-a="grLf" data-v="${v}" aria-pressed="${GR.lf===v}">${l}</button>`).join("")}</div>${GR.lf.startsWith("s:")?`<span class="tag a">${esc(GR.lf.slice(2))} <button class="lnk" data-a="grLf" data-v="todo" aria-label="Clear filter">✕</button></span>`:""}<small class="mut">${GR.lf==="all"?"Every lead in Kickly":`Leads since ${fmtD(gFrom())} (when the Event Report started)`}</small><input class="inp sp" data-in="grQ" value="${esc(GR.q)}" placeholder="Search name or phone" style="max-width:240px"></div>
  ${L.length?`<div class="card" style="padding:4px 12px"><div class="list" id="grLL">${L.slice(0,300).map(({l,s})=>{const e=l.gev&&gEv(l.gev);return `<div class="li rowb" data-a="grLead" data-id="${l.id}" tabindex="0"><div class="t"><b>${esc(gLName(l))}</b><small>${esc(l.phone||"")} · in ${fmtD(gIn(l))} · ${esc(e?gEvName(e):l.source||"")}${l.age?" · age "+esc(l.age):""}</small></div><span class="tag ${gStCls(s)}">${esc(s)}</span></div>`}).join("")}</div></div>`:`<p class="empty">${GR.lf==="todo"?"Nothing to do right now. 🎉":"No leads here."}</p>`}`}
P.grLf=d=>{GR.lf=d.v;render()};
IN.grQ=t=>{GR.q=t.value;const p=t.selectionStart;render();const x=document.querySelector('[data-in="grQ"]');if(x){x.focus();try{x.setSelectionRange(p,p)}catch(e){}}};
function grNewLead(n,p,s){const phone=normPhone(p);if(!n)return "Please type the parent’s name.";if(!phone)return "Please enter a 10-digit phone number.";
  const ev=s.startsWith("ev:")?gEv(s.slice(3)):null,l={id:uid("l"),first:n,last:"",parent:n,nochild:true,phone,email:"",source:ev?"Event":s,status:"New Lead",created:today(),catMs:Date.now(),tb:tcMe()};if(ev)l.gev=ev.id;D.L.unshift(l);save();return l}
P.grQuick=f=>{const r=grNewLead(f.n.value.trim(),f.p.value.trim(),f.s.value);if(typeof r==="string"){$("#grqErr").textContent=r;return}render();toast(`${r.parent} added. Call within 24h.`,()=>{D.L.splice(D.L.indexOf(r),1);save();render()})};
/* event-day mode: 3 fields, one tap, stays open for the next family */
P.grDay=()=>{grSeed();const t=today(),E=gEvs().filter(e=>e.date&&Math.abs(daysAgo(e.date))<=2),sel=E.length?"ev:"+E[0].id:"Walk-in";
  sheet(`<h3 style="font-size:22px">📋 Event-day leads</h3><p class="mut sm" style="margin:2px 0 10px">Name + phone, tap Add, hand the tablet to the next family.</p>
  <form class="form" data-form="grDayGo"><label>Parent name<input name="n" autocomplete="off" required style="font-size:20px"></label><label>Phone<input name="p" type="tel" inputmode="tel" required style="font-size:20px"></label><label>Event<select name="s">${grSrcOpts(sel)}</select></label><p class="err" id="grdErr"></p><button class="btn pri" style="width:100%;font-size:19px;padding:14px">Add lead</button></form><p class="mut sm" id="grdN" style="text-align:center;margin:8px 0 0"></p>`);setTimeout(()=>{const x=document.querySelector('[data-form="grDayGo"] [name=n]');if(x)x.focus()},80)};
P.grDayGo=f=>{const r=grNewLead(f.n.value.trim(),f.p.value.trim(),f.s.value);if(typeof r==="string"){$("#grdErr").textContent=r;return}$("#grdErr").textContent="";f.n.value="";f.p.value="";f.n.focus();
  const ev=r.gev&&gEv(r.gev),n=ev?D.L.filter(l=>l.gev===ev.id).length:0;$("#grdN").textContent=`✓ ${r.parent} added${ev?` · ${n} lead${n>1?"s":""} for ${gEvName(ev)}`:""}`;if(view==="aone")render()};
/* one lead: the Lead Log row */
function grLead(id){const l=lead(id);if(!l)return;const s=gStat(l),c24=gCall24(l),T=TEAM().filter(m=>m.status==="active"),ev=l.gev?"ev:"+l.gev:(l.source||"Walk-in"),t=today();
  panel(`<div class="ch"><h2>${esc(gLName(l))}</h2><button class="btn sm" data-close>Close</button></div>
  <div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><span class="tag ${gStCls(s)}" style="font-size:14px">${esc(s)}</span>${c24?`<span class="tag ${/MISSED|Late/.test(c24)?"r":/on time/.test(c24)?"g":"a"}">24-hour call: ${esc(c24)}</span>`:""}</div>
  <div class="grbtns">${gC1(l)?"":`<button class="btn pri" data-a="grCall" data-id="${l.id}">📞 Called today</button>`}${gIntro(l)&&gIntro(l)<=t&&!gEnr(l)?`<button class="btn" data-a="grShw" data-id="${l.id}" data-v="Y">✓ Showed</button><button class="btn" data-a="grShw" data-id="${l.id}" data-v="N">✗ No-show</button>`:""}${gEnr(l)?"":`<button class="btn" data-a="enroll" data-id="${l.id}">🎉 Enroll</button>`}<a class="btn" href="tel:${esc((l.phone||"").replace(/\D/g,""))}">☎ Call</a></div>
  <form class="form" data-form="grLeadSave" data-id="${l.id}">
    <div class="two"><label>Parent name<input name="parent" value="${esc(l.parent||"")}"></label><label>Phone<input name="phone" type="tel" value="${esc(l.phone||"")}"></label></div>
    <div class="two"><label>Child name<input name="child" value="${esc(l.nochild?"":[l.first,l.last].filter(Boolean).join(" "))}"></label><label>Child age<input name="age" inputmode="numeric" value="${esc(l.age||"")}"></label></div>
    <div class="two"><label>Event / source<select name="s">${grSrcOpts(ev)}${l.gev&&!gEvs().some(e=>e.id===l.gev&&e.date&&Math.abs(daysAgo(e.date))<=45)&&gEv(l.gev)?`<option value="ev:${l.gev}" selected>${esc(gEvName(gEv(l.gev)))}</option>`:""}</select></label><label>Taken by<select name="tb"><option value="">—</option>${T.map(m=>`<option value="${m.id}" ${l.tb===m.id?"selected":""}>${esc(m.name||m.email)}</option>`).join("")}</select></label></div>
    <div class="two"><label>Date in<input name="created" type="date" value="${esc(gIn(l))}"></label><label>1st call date<input name="call1" type="date" value="${esc(l.call1||"")}"></label></div>
    <div class="two"><label>Intro booked on<input name="bk" type="date" value="${esc(l.bk||(l.stAt&&l.stAt["Trial Booked"])||"")}"></label><label>Intro date<input name="trial" type="date" value="${esc(gIntro(l))}"></label></div>
    <div class="two"><label>Showed?<select name="shw"><option value="">—</option><option ${gShw(l)==="Y"?"selected":""}>Y</option><option ${gShw(l)==="N"?"selected":""}>N</option></select></label><label>Next follow-up<input name="fu" type="date" value="${esc(l.fu||"")}"></label></div>
    <p class="mut sm" style="margin:0">Enrolled: <b>${gEnr(l)?"Y · "+fmtD(gEnrD(l)||t):"N"}</b> (tap 🎉 Enroll to make them a student)</p>
    <label>Notes<textarea name="notes" rows="3">${esc(l.notes||"")}</textarea></label>
    <p class="err" id="grlErr"></p><button class="btn pri" style="width:100%">Save</button></form>
  <p style="margin:10px 0 0"><button class="lnk" data-a="grFull" data-id="${l.id}">Open the full lead (waiver, trial check-in, booking link) →</button></p>`)}
P.grLead=d=>grLead(d.id);
P.grFull=d=>{closePanel();leadPanel(d.id)};
P.grCall=d=>{const l=lead(d.id);if(!l)return;l.call1=today();save();render();grLead(l.id);toast("📞 Call logged.",()=>{delete l.call1;save();render();grLead(l.id)})};
P.grShw=d=>{const l=lead(d.id);if(!l)return;const o=l.shw,os=l.status;l.shw=d.v;if(d.v==="Y"&&["New Lead","Trial Booked"].includes(l.status)){l.status="Trial Done";(l.stAt||(l.stAt={}))["Trial Done"]=today()}save();render();grLead(l.id);toast(d.v==="Y"?"Marked as showed.":"No-show: rebook within 24h with 2 time choices.",()=>{l.shw=o;l.status=os;save();render();grLead(l.id)})};
P.grLeadSave=f=>{const l=lead(f.dataset.id);if(!l)return;const v=k=>f[k].value.trim(),err=m=>$("#grlErr").textContent=m;const phone=normPhone(v("phone"));if(!phone)return err("Please enter a 10-digit phone number.");
  const old=JSON.stringify(l);l.parent=v("parent");l.phone=phone;const ch=v("child");if(ch){const [a,...b]=ch.split(/\s+/);l.first=a;l.last=b.join(" ");delete l.nochild}else if(l.nochild){l.first=l.parent}
  l.age=v("age");const s=f.s.value;if(s.startsWith("ev:")){l.gev=s.slice(3);l.source="Event"}else{delete l.gev;l.source=s}
  l.tb=f.tb.value;if(f.created.value)l.created=f.created.value;l.call1=f.call1.value;l.bk=f.bk.value;l.shw=f.shw.value;l.fu=f.fu.value;l.notes=v("notes");
  const tr=f.trial.value;if(tr!==gIntro(l)){l.trial=tr;if(tr&&l.status==="New Lead"){l.status="Trial Booked";(l.stAt||(l.stAt={}))["Trial Booked"]=l.bk||today();if(!l.bk)l.bk=today()}if(tr&&!l.pin)l.pin=newPin()}
  if(l.shw==="Y"&&["New Lead","Trial Booked"].includes(l.status)){l.status="Trial Done";(l.stAt||(l.stAt={}))["Trial Done"]=today()}
  ["call1","bk","shw","fu","age","tb"].forEach(k=>{if(!l[k])delete l[k]});save();render();grLead(l.id);toast("Saved.",()=>{Object.keys(l).forEach(k=>delete l[k]);Object.assign(l,JSON.parse(old));save();render();grLead(l.id)})};
/* Settings: the yellow cells of "1 Goals" */
function grSettings(){const c=gCfg(),m=gMath(c),pc=x=>Math.round(x*100);
  const inp=(k,l,o={})=>`<label>${l}<input type="number" data-ch="grCfg" data-k="${k}" ${o.p?'data-p="1"':""} value="${o.p?pc(c[k]):c[k]}" min="0" ${o.p?'max="100"':""} inputmode="decimal"></label>`;
  return `<div class="grid2"><div class="col"><div class="card form"><div class="ch" style="margin:0"><h2>Goals and assumptions</h2></div>
    <div class="two"><label>Plan year<input value="${c.y}" readonly></label>${inp("now","Active students today")}</div>
    <div class="two">${inp("goal","Year-end goal: active students")}${inp("drops","Expected drops per month")}</div>
    <div class="two">${inp("rb","Lead → intro booked (%)",{p:1})}${inp("rs","Booked → showed up (%)",{p:1})}</div>
    <div class="two">${inp("rc","Showed → enrolled (%)",{p:1})}${inp("buf","Safety buffer on leads (%)",{p:1})}</div>
    <div class="two">${inp("minEv","Minimum events per month")}${inp("every","Everyday leads / month (walk-in, web, referral)")}</div></div></div>
  <div class="col"><div class="card"><div class="ch" style="margin:0"><h2>Calculated</h2></div><dl class="dl grcalc">
    <dt>Net growth needed this year</dt><dd>${m.need}</dd><dt>Students we expect to lose</dt><dd>${m.lose}</dd><dt>New enrollments needed</dt><dd>${m.newY}</dd>
    <dt><b>MONTHLY ENROLLMENT GOAL</b></dt><dd><b>${m.enr}</b></dd><dt>Intros that must show up / month</dt><dd>${m.shw}</dd><dt>Intros to book / month</dt><dd>${m.bk}</dd><dt>Leads needed / month (math)</dt><dd>${m.lm}</dd>
    <dt><b>LEAD TARGET / month (with buffer)</b></dt><dd><b>${m.lt}</b></dd><dt>Weekly lead target</dt><dd>${m.wk}</dd><dt>Day-15 checkpoint: leads by the 15th</dt><dd>${m.d15}</dd><dt>Year-end students if every month hits goal</dt><dd>${m.ye}</dd></dl></div></div></div>
  <div class="card" style="margin-top:12px;overflow:auto"><div class="ch" style="margin:0"><h2>Event types: minimum touches and default lead goal</h2></div>
    <table class="tbl grtbl"><thead><tr><th>Type</th><th>Emails</th><th>Texts</th><th>Social posts</th><th>In-class announcements</th><th>Flyers / handouts</th><th>Default lead goal</th></tr></thead><tbody>
    ${c.types.map((t,i)=>`<tr><td><b>${esc(t[0])}</b></td>${[1,2,3,4,5,6].map(j=>`<td><input class="inp" data-ch="grTy" data-i="${i}" data-j="${j}" value="${esc(t[j])}" ${[1,2,3,6].includes(j)?'type="number" min="0" style="width:70px"':""}></td>`).join("")}</tr>`).join("")}</tbody></table>
    <p class="mut sm">Main, Booth and Birthday touches come from the LEAD workbook. PNO, Buddy Week, Seminar, Other and all default lead goals are starting guesses: adjust them after a few events.</p></div>`}
IN.grCfg=t=>{const c=GRO().find(x=>x.kind==="cfg");if(!c)return;let v=+t.value;if(!isFinite(v)||v<0)return;if(t.dataset.p)v=Math.min(100,v)/100;if(t.dataset.k==="y"&&(v<2020||v>2100))return toast("Pick a year like 2027.");c[t.dataset.k]=v;save();render()};
IN.grTy=t=>{const c=GRO().find(x=>x.kind==="cfg");if(!c)return;const i=+t.dataset.i,j=+t.dataset.j;c.types[i][j]=[1,2,3,6].includes(j)?Math.max(0,+t.value||0):t.value;save();render()};

/* ---- Growth part 2: Monthly Scorecard, Weekly Pulse, Annual Plan, Command Center, Plan B (sheets 2, 6, 7, 8 + Command Center) ---- */
const gInR=(x,a,b)=>!!x&&x>=a&&x<=b;
const gEom=(y,m)=>ymd(new Date(y,m,0));
const gCnt=(a,b)=>{const L=D.L;return {h:L.filter(l=>gInR(gIn(l),a,b)).length,i:L.filter(l=>gInR(gBk(l),a,b)).length,j:L.filter(l=>gInR(gIntro(l),a,b)&&gShw(l)==="Y").length,k:L.filter(l=>gEnr(l)&&gInR(gEnrD(l),a,b)).length}};
/* students Kickly saw leave in a month (a hint next to the drops box) */
const gDropHint=(a,b)=>D.S.filter(s=>!isStaffProg(s.prog)&&stat(s)==="inactive"&&gInR(offDate(s),a,b)).length;
/* sheet "6 Monthly Scorecard" */
function gScore(c=gCfg()){const t=today(),y=c.y,m0=gMath(c),R=[];let sumD=0,sumK=0,cumM=0;
  for(let m=1;m<=12;m++){const B=`${y}-${pad(m)}-01`,C=gEom(y,m),prevC=m>1?gEom(y,m-1):null,D0=m0.enr;
    const E=m>1&&t>prevC?Math.max(0,sumD-sumK):0,F=D0+E,G=gLT(F,c),n=gCnt(B,C),L=c.dr&&c.dr[m]!=null&&c.dr[m]!==""?+c.dr[m]:null;
    const started=t>=B,M=started?n.k-(L||0):null;if(started)cumM+=M;const N=started?c.now+cumM:null,O=Math.round(c.now+(c.goal-c.now)*m/12);
    const P=n.h?n.i/n.h:null,Q=n.i?n.j/n.i:null,Rr=n.j?n.k/n.j:null,days=(parseD(C)-parseD(B))/864e5+1,el=started?Math.min(days,(parseD(t)-parseD(B))/864e5+1):0;
    let S;if(!started)S="Upcoming";else if(t>C)S=n.k>=F?`HIT ✓ (${n.k} of ${F})`:`MISSED by ${F-n.k} → added to next month`;else{const need=G*el/days;S=n.h>=need?`ON PACE (${n.h} leads)`:`BEHIND PACE: ${n.h} leads, need ${Math.ceil(need-1e-9)} by today`}
    let T="";if(started){T=n.h<G*Math.min(1,el/days)*.9?"Leads → T1 Lead Blitz":P!=null&&P<c.rb*.85?"Booking → T2":Q!=null&&Q<c.rs*.85?"Show-up → T3":Rr!=null&&Rr<c.rc*.85?"Closing → T4":"None: every step is on target"}
    R.push({m,B,C,D:D0,E,F,G,H:n.h,I:n.i,J:n.j,K:n.k,L,M,N,O,P,Q,R:Rr,S,T,el,days,hint:gDropHint(B,C)});sumD+=D0;sumK+=n.k}
  return R}
/* sheet "7 Weekly Pulse": Monday–Sunday weeks */
function gWeeks(c=gCfg()){const t=today(),y=c.y,j1=parseD(`${y}-01-01`),dow=(j1.getDay()+6)%7,SC=gScore(c),W=[];let B=addDays(`${y}-01-01`,-dow);
  for(let n=1;n<=53;n++){const C=addDays(B,6),mid=parseD(addDays(B,3)),mi=mid.getFullYear()<y?0:mid.getFullYear()>y?11:mid.getMonth(),dim=new Date(mid.getFullYear(),mid.getMonth()+1,0).getDate();
    const Dt=Math.ceil(SC[mi].G*7/dim-1e-9),k=gCnt(B,C),I=D.L.filter(l=>gInR(gIn(l),B,C)&&/^MISSED|^Late/.test(gCall24(l))).length;
    const J=t<B?"":t<=C?(k.h>=Dt?"ON TARGET":`This week: ${k.h} of ${Dt}`):(k.h>=Dt?"ON TARGET ✓":`SHORT ${Dt-k.h} leads → T1`);
    W.push({n,B,C,Dt,E:k.h,F:k.i,G:k.j,H:k.k,I,J,x:(c.wk||{})[n]||{}});B=addDays(B,7)}
  return W}
/* sheet "2 Annual Plan" */
function gAnnual(c=gCfg()){const m0=gMath(c),lt=gLT(m0.enr,c);return GMON.map((mn,i)=>{const m=i+1,E=gEvs().filter(e=>e.mo===m),F=E.filter(e=>e.date).length,J=E.reduce((a,e)=>a+(gGoal(e)||0),0),K=(+c.every||0)+J,L=K-lt,M=E.filter(e=>e.date&&(e.r||{}).cap&&(e.r||{}).bcap).length,late=E.filter(e=>gEvStat(e).k==="late"),miss=E.filter(e=>e.date&&e.date<today()&&gGoal(e)&&D.L.filter(l=>l.gev===e.id).length<gGoal(e));
  const N=F<c.minEv?`NEEDS WORK: only ${F} event(s) with a date (need ${c.minEv})`:L<0?`NEEDS WORK: lead goals short by ${-L} (raise goals or use slot D)`:M<F?`NEEDS WORK: ${F-M} event(s) without captain + backup`:late.length?"NEEDS WORK: an event is LATE":"READY ✓";
  return {m,mn,E,F,G:m0.enr,H:lt,I:+c.every||0,J,K,L,M,N,late,miss}})}
/* ---- Command Center ---- */
function gFlags(){const L=gLeads(),cnt=k=>L.filter(l=>gStat(l).startsWith(k)).length,T=STK().filter(t=>t.gev&&gEv(t.gev)),A=gAnnual();
  return {callNow:cnt("CALL NOW"),noShow:cnt("NO-SHOW"),fu:cnt("FOLLOW-UP DUE"),mark:cnt("Mark showed"),od:T.filter(t=>gTkStat(t)==="OVERDUE").length,nn:T.filter(t=>t.nn&&!gTkDone(t)).length,
    late:gEvs().filter(e=>gEvStat(e).k==="late").length,notReady:A.filter(a=>a.N.startsWith("NEEDS")).length,missed:A.reduce((x,a)=>x+a.miss.length,0),soon:T.filter(t=>gTkStat(t)==="DUE SOON").length,callToday:cnt("CALL TODAY")}}
function grCmd(){const c=gCfg(),mo=gMoNow(),S=gScore(c)[mo-1],t=today(),f=gFlags(),inY=+t.slice(0,4)===c.y,pre=+t.slice(0,4)<c.y;
  const dl=inY?Math.max(0,(parseD(S.C)-parseD(t))/864e5):null,per=dl?Math.ceil(Math.max(0,S.G-S.H)/dl*10)/10:null;
  const row=(l,g,a,n)=>`<tr><td>${l}</td><td><b>${g}</b></td><td><b>${a}</b></td><td class="mut sm">${n||""}</td></tr>`;
  const fl=(n,l,a,act)=>`<button class="grfl${n?" on":""}" data-a="grGo" ${a}><b>${n}</b><span>${l}</span><small>${act}</small></button>`;
  const SC=gScore(c),ytdG=SC.slice(0,mo).reduce((a,x)=>a+x.D,0),ytdK=SC.reduce((a,x)=>a+x.K,0),ytdLG=SC.slice(0,mo).reduce((a,x)=>a+x.G,0),ytdH=SC.reduce((a,x)=>a+x.H,0);
  return `${pre?`<div class="card grnote">The plan starts in January. Get every month READY in the Annual Plan now.</div>`:""}
  <div class="grid2"><div class="col"><div class="card"><div class="ch" style="margin:0"><h2>${GMON[mo-1]} ${c.y}</h2><span class="grst ${/^HIT|^ON PACE/.test(S.S)?"ready":/^MISSED|^BEHIND/.test(S.S)?"late":"opt"}">${esc(S.S)}</span></div>
    <table class="tbl grct"><thead><tr><th>This month</th><th>Goal</th><th>Actual</th><th></th></tr></thead><tbody>
    ${row("New students (enrolled)",S.F,S.K,S.E?`Includes ${S.E} carried from last month.`:"Goal includes any shortfall carried from last month.")}
    ${row("Leads",S.G,S.H,`Lead goal includes the ${Math.round(c.buf*100)}% safety buffer.`)}
    ${row("Intros booked",Math.ceil(S.F/(c.rs*c.rc)-1e-9),S.I)}${row("Intros that showed up",Math.ceil(S.F/c.rc-1e-9),S.J)}</tbody></table>
    <div class="grbig"><div><b>${dl==null?"—":dl}</b><small>days left this month</small></div><div><b>${per==null?"—":per}</b><small>leads needed per day from now</small></div></div>
    <p class="mut sm" style="margin:6px 0 0">Weakest step → Plan B: <b>${esc(S.T||"—")}</b></p></div>
    <div class="card"><div class="ch" style="margin:0"><h2>The year</h2></div><table class="tbl grct"><thead><tr><th></th><th>Goal</th><th>Actual / now</th></tr></thead><tbody>
    ${row("Active students",c.goal,pre?c.now:(S.N??c.now),`Kickly shows ${ACT().length} active right now.`)}${row("New students so far",ytdG,ytdK)}${row("Leads so far",ytdLG,ytdH)}</tbody></table></div></div>
  <div class="col"><div class="card"><div class="ch" style="margin:0"><h2>Red flags</h2><span class="mut sm">should all be 0</span></div><div class="grfls">
    ${fl(f.callNow,"Leads not called in 24h",'data-g="leads" data-f="s:CALL NOW"',"Call them now. (T11)")}
    ${fl(f.noShow,"No-shows to rebook",'data-g="leads" data-f="s:NO-SHOW"',"Rebook within 24h with 2 time choices. (T3)")}
    ${fl(f.fu,"Follow-ups due",'data-g="leads" data-f="s:FOLLOW-UP DUE"',"Call / text and set the next follow-up date.")}
    ${fl(f.mark,"Intros to mark showed Y/N",'data-g="leads" data-f="s:Mark showed"',"Update the lead so the numbers stay true.")}
    ${fl(f.od,"21-Day Clock tasks OVERDUE",'data-g="clock" data-f="od"',"Finish within 24h. (T6)")}
    ${fl(f.nn,"Clock tasks with no name",'data-g="clock" data-f="nn"',"Pick the person in the event.")}
    ${fl(f.late,"Events LATE",'data-g="annual"',"Don’t announce until locked. (T7)")}
    ${fl(f.notReady,"Months not READY",'data-g="annual"',"Fix dates, names, lead goals.")}
    ${fl(f.missed,"Events that missed their lead goal",'data-g="annual"',"Scorecard review within 48h. (T5)")}</div></div>
    <div class="card"><div class="ch" style="margin:0"><h2>Coming up</h2></div><div class="grfls">
    ${fl(f.soon,"Clock tasks due in the next 3 days",'data-g="clock" data-f="soon"',"Remind each name.")}
    ${fl(f.callToday,"Leads to call today (under 24h)",'data-g="leads" data-f="s:CALL TODAY"',"Call before the end of the day.")}</div></div>
    ${grMyWeek()}</div></div>`}
P.grGo=d=>{GR.tab=d.g;if(d.g==="leads"&&d.f)GR.lf=d.f;if(d.g==="clock"&&d.f){GR.cf=d.f;GR.cw="all"}render();scrollTo(0,0)};
/* my Growth tasks this week (also on the Dashboard card): no lead names or phone numbers */
function grMyWeek(){const me0=tcMe(),end=addDays(today(),7),L=STK().filter(t=>(t.gev||t.pb)&&t.to===me0&&!gTkDone(t)&&t.due&&t.due<=end).sort((a,b)=>a.due.localeCompare(b.due));
  return `<div class="card"><div class="ch" style="margin:0"><h2>My tasks this week</h2><span class="mut sm">${L.length}</span></div>${L.length?`<div class="list">${L.map(t=>{const s=gTkStat(t);return `<div class="li grtk"><div class="t"><b>${esc(t.gev&&GSTEPS[t.gs]?GSTEPS[t.gs][2]:t.t)}</b><small>${t.gev?esc(gEvName(gEv(t.gev)||{})+" · "+gDay(GSTEPS[t.gs][0])):"Plan B"} · due ${fmtD(t.due,{weekday:"short",month:"short",day:"numeric"})}</small></div><span class="tag ${gStCls(s)}">${s}</span><button class="btn sm blu" data-a="grTkDone" data-id="${t.id}">Done</button></div>`}).join("")}</div>`:'<p class="mut sm" style="margin:6px 0 0">Nothing due this week. 👍</p>'}</div>`}
function grHomeCard(){if(!grOk())return "";const c=gCfg(),S=gScore(c)[gMoNow()-1],bar=(l,a,g)=>{const p=g?Math.min(100,Math.round(a/g*100)):0;return `<div class="grbar"><div class="grbl"><span>${l}</span><b>${a} / ${g}</b></div><i><s style="width:${p}%"></s></i></div>`};
  grPlanB();return `<div class="card"><div class="ch"><h2>📈 Event Report · ${GMON[gMoNow()-1]}</h2><button class="btn sm" data-a="grOpen">Open</button></div>${bar("New students enrolled",S.K,S.F)}${bar("Leads",S.H,S.G)}</div>${grMyWeek()}`}
/* ---- Scorecard ---- */
function grScore(){const c=gCfg(),S=gScore(c),pc=x=>x==null?"—":Math.round(x*100)+"%",tot=k=>S.reduce((a,x)=>a+(x[k]||0),0),drT=S.reduce((a,x)=>a+(x.L||0),0);
  return `<p class="mut sm" style="margin:0 0 8px">Targets: Booking ${pc(c.rb)} · Show ${pc(c.rs)} · Close ${pc(c.rc)} · a rate more than 15% under target is flagged as the weakest step. Enter drops (students who quit) at month end. Shortfalls roll forward automatically.</p>
  <div class="card" style="overflow:auto;padding:6px 8px"><table class="tbl grsc"><thead><tr><th>Month</th><th>Enroll goal</th><th>+ Carried</th><th>Goal (adj.)</th><th>Lead goal</th><th>Leads</th><th>Booked</th><th>Showed</th><th>Enrolled</th><th>Drops</th><th>Net</th><th>Active</th><th>Target path</th><th>Booking</th><th>Show</th><th>Close</th><th>Status</th><th>Weakest step → Plan B</th></tr></thead><tbody>
  ${S.map(x=>`<tr class="${x.m===gMoNow()?"grcur":""}"><td><b>${GMON[x.m-1].slice(0,3)}</b></td><td>${x.D}</td><td>${x.E||""}</td><td><b>${x.F}</b></td><td><b>${x.G}</b></td><td>${x.H}</td><td>${x.I}</td><td>${x.J}</td><td>${x.K}</td>
    <td><input class="inp" type="number" min="0" data-ch="grDr" data-m="${x.m}" value="${x.L??""}" style="width:64px" placeholder="${x.B<=today()&&x.hint?x.hint:""}" title="${x.hint?"Kickly saw "+x.hint+" student(s) leave this month":""}"></td>
    <td>${x.M??""}</td><td>${x.N??""}</td><td>${x.O}</td><td>${pc(x.P)}</td><td>${pc(x.Q)}</td><td>${pc(x.R)}</td><td><span class="tag ${gStCls(x.S.replace(/^BEHIND.*/,"OVERDUE").replace(/^ON PACE.*/,"ON TARGET"))}">${esc(x.S)}</span></td><td>${esc(x.T)}</td></tr>`).join("")}
  <tr class="grtot"><td><b>YEAR</b></td><td>${tot("D")}</td><td></td><td></td><td></td><td>${tot("H")}</td><td>${tot("I")}</td><td>${tot("J")}</td><td>${tot("K")}</td><td>${drT}</td><td>${tot("K")-drT}</td><td>${c.now+tot("K")-drT}</td><td>${c.goal}</td><td>${pc(tot("H")?tot("I")/tot("H"):null)}</td><td>${pc(tot("I")?tot("J")/tot("I"):null)}</td><td>${pc(tot("J")?tot("K")/tot("J"):null)}</td><td></td><td></td></tr></tbody></table></div>
  <p class="mut sm">Counts come from Leads: leads by the day they came in, booked by the day the intro was booked, showed by the intro date, enrolled by the enroll date. The grey number in Drops is how many students Kickly saw leave that month.</p>`}
IN.grDr=t=>{const c=GRO().find(x=>x.kind==="cfg");if(!c)return;c.dr=c.dr||{};if(t.value==="")delete c.dr[t.dataset.m];else c.dr[t.dataset.m]=Math.max(0,+t.value||0);save();render()};
/* ---- Weekly Pulse ---- */
function grWeekly(){const W=gWeeks(),t=today(),cur=W.findIndex(w=>t>=w.B&&t<=w.C);
  return `<p class="mut sm" style="margin:0 0 8px">For the Monday meeting. Weeks start Monday. Weekly lead target = that month’s lead goal spread over its days.</p>
  <div class="card" style="overflow:auto;padding:6px 8px"><table class="tbl grsc"><thead><tr><th>Week</th><th>Mon – Sun</th><th>Lead target</th><th>Leads</th><th>Booked</th><th>Showed</th><th>Enrolled</th><th>Not called in 24h</th><th>Status</th><th>Plan B we ran</th><th>Owner / notes</th></tr></thead><tbody>
  ${W.map((w,i)=>`<tr class="${i===cur?"grcur":""}" ${i===cur?'id="grWk"':""}><td><b>${w.n}</b></td><td style="white-space:nowrap">${fmtD(w.B)} – ${fmtD(w.C)}</td><td>${w.Dt}</td><td>${w.E}</td><td>${w.F}</td><td>${w.G}</td><td>${w.H}</td><td>${w.I?`<b class="redc">${w.I}</b>`:0}</td><td>${w.J?`<span class="tag ${gStCls(w.J.replace(/^SHORT.*/,"OVERDUE"))}">${esc(w.J)}</span>`:""}</td>
    <td><input class="inp" data-ch="grWk" data-n="${w.n}" data-k="pb" value="${esc(w.x.pb||"")}" placeholder="e.g. T1" style="width:80px"></td><td><input class="inp" data-ch="grWk" data-n="${w.n}" data-k="no" value="${esc(w.x.no||"")}" style="min-width:160px"></td></tr>`).join("")}</tbody></table></div>`}
IN.grWk=t=>{const c=GRO().find(x=>x.kind==="cfg");if(!c)return;c.wk=c.wk||{};const o=c.wk[t.dataset.n]||(c.wk[t.dataset.n]={});o[t.dataset.k]=t.value.trim().slice(0,300);if(!o.pb&&!o.no)delete c.wk[t.dataset.n];save()};
/* ---- Annual Plan ---- */
function grAnnual(){const A=gAnnual(),c=gCfg();
  return `<p class="mut sm" style="margin:0 0 8px">12 months, ${c.minEv}+ events each. Every month must say READY. Tap a month to open its events.</p>
  <div class="card" style="overflow:auto;padding:6px 8px"><table class="tbl grsc"><thead><tr><th>Month</th><th>Main (A)</th><th>Event 2 (B)</th><th>Event 3 (C)</th><th>Safety slot (D)</th><th>More</th><th>Dated</th><th>Enroll goal</th><th>Lead target</th><th>Everyday</th><th>Event goals</th><th>Total</th><th>Gap</th><th>Captain + backup</th><th>Status</th></tr></thead><tbody>
  ${A.map(a=>{const ev=s=>{const e=a.E.find(x=>x.slot===s);return e&&e.title?esc(e.title)+(e.date?` <small class="mut">(${fmtD(e.date,{month:"numeric",day:"numeric"})})</small>`:""):""};
    return `<tr class="${a.m===gMoNow()?"grcur":""}"><td><button class="lnk" data-a="grMoGo" data-m="${a.m}"><b>${a.mn}</b></button></td><td>${ev("A")}</td><td>${ev("B")}</td><td>${ev("C")}</td><td>${ev("D")}</td><td>${a.E.filter(x=>!"ABCD".includes(x.slot)).map(x=>esc(x.title||"Extra")+(x.date?` <small class="mut">(${fmtD(x.date,{month:"numeric",day:"numeric"})})</small>`:"")).join("<br>")}</td><td>${a.F}</td><td>${a.G}</td><td>${a.H}</td><td>${a.I}</td><td>${a.J}</td><td>${a.K}</td><td class="${a.L<0?"redc":""}">${a.L}</td><td>${a.M}</td><td><span class="tag ${a.N.startsWith("READY")?"g":"a"}">${esc(a.N)}</span>${a.late.length?`<br><small class="redc">LATE: ${a.late.map(e=>esc(gEvName(e))).join(", ")}</small>`:""}${a.miss.length?`<br><small class="redc">Missed lead goal: ${a.miss.map(e=>esc(gEvName(e))).join(", ")}</small>`:""}</td></tr>`}).join("")}</tbody></table></div>`}
P.grMoGo=d=>{GR.mo=+d.m;GR.tab="events";render();scrollTo(0,0)};
/* ---- Plan B: store T1–T11; when a trigger fires, the trigger's owner gets a task with the actions as a checklist ---- */
const GPBROLE=["Captain","Leader","Owner","Follow-up caller"];
function gPbWho(own,ctx){const T=TEAM();if(own&&T.some(m=>m.id===own&&m.status==="active"))return own;const e=ctx&&ctx.ev;if(own==="Captain"&&e&&gStaffOf((e.r||{}).cap))return e.r.cap;if(own==="Follow-up caller"&&e&&gStaffOf((e.r||{}).fu))return e.r.fu;return gOwner()}
function gPbDue(dl){const t=today(),s=String(dl||"").toLowerCase();if(/same day|today/.test(s))return t;if(/24h/.test(s))return addDays(t,1);if(/48h/.test(s))return addDays(t,2);if(/3 days/.test(s))return addDays(t,3);if(/7 days/.test(s))return addDays(t,7);if(/next intro/.test(s))return addDays(t,2);
  const dow=(parseD(t).getDay()+6)%7;if(/this week/.test(s))return addDays(t,6-dow);if(/first monday/.test(s))return addDays(t,7-dow);return addDays(t,3)}
const gPbList=a=>{const p=String(a).split(/\s*\(\d+\)\s*/).filter(Boolean);return (p.length>1?p:String(a).split(/(?<=\.)\s+(?=[A-Z0-9])/)).map(x=>"☐ "+x.trim()).join("\n")};
function gPbFire(code,key,ctx,why){const c=GRO().find(x=>x.kind==="cfg");if(!c)return 0;const id=`pb_${code}_${key}`.replace(/[^\w-]/g,"_");c.pbm=c.pbm||[];if(c.pbm.includes(id)||STK().some(t=>t.id===id))return 0;
  const ck=ctx&&ctx.ev?ctx.ev.id:(ctx&&ctx.k)||"";if(STK().some(t=>t.pb===code&&(t.pbk||"")===ck&&!gTkDone(t)))return 0; /* one open Plan B per trigger at a time */
  const pb=(c.pb||GCFG0().pb).find(x=>x[0]===code);if(!pb)return 0;const to=gPbWho(pb[3],ctx);
  STK().push({id,t:`Plan B ${code}: ${why}`,to,due:gPbDue(pb[4]),note:`Trigger: ${pb[1]}\n\nWhat we do (all of it):\n${gPbList(pb[2])}\n\nDeadline: ${pb[4]}`,by:"Kickly (Plan B)",at:nowTs(),done:{},pb:code,pbk:ck});
  c.pbm.push(id);if(c.pbm.length>500)c.pbm=c.pbm.slice(-500);return 1}
let gPbAt=0;
function grPlanB(force){if(!grOk()||!GRO().some(x=>x.kind==="cfg"))return 0;if(!force&&Date.now()-gPbAt<60000)return 0;gPbAt=Date.now();const c=gCfg(),t=today(),from=gFrom(),y=+t.slice(0,4),n0=STK().length;let n=0;
  const wkKey=addDays(t,-((parseD(t).getDay()+6)%7));
  /* month triggers only inside the plan year, from the month Growth started */
  if(y===c.y){const S=gScore(c),mo=+t.slice(5,7),cur=S[mo-1],day=+t.slice(8,10);
    if(cur.C>=from){if(day>=15&&cur.H<Math.ceil(cur.G/2-1e-9))n+=gPbFire("T1",`${c.y}-${mo}-d15`,{k:"leads"},`Day-15 checkpoint: ${cur.H} leads, need ${Math.ceil(cur.G/2-1e-9)}`);
      if(day>=8){const w=cur.T;if(/^Leads/.test(w))n+=gPbFire("T1",`${wkKey}-ws`,{k:"leads"},`Leads are the weakest step (${cur.H} of ${cur.G})`);
        [["Booking","T2","Booking rate under target"],["Show-up","T3","Show-up rate under target"],["Closing","T4","Close rate under target"]].forEach(([k,code,l])=>{if(w.startsWith(k))n+=gPbFire(code,`${c.y}-${mo}`,{k:code},l+` (${GMON[mo-1]})`)})}}
    const W=gWeeks(c),lw=W.find(x=>x.C===addDays(wkKey,-1));if(lw&&lw.B>=from&&/^SHORT/.test(lw.J))n+=gPbFire("T1",`w${lw.B}`,{k:"leads"},`Last week was ${lw.J.replace(" → T1","")}`);
    S.forEach((x,i)=>{if(x.C<from||t<=x.C)return;if(x.K<x.F){n+=gPbFire("T9",`${c.y}-${x.m}`,{k:"m"+x.m},`${GMON[i]} missed the enroll goal by ${x.F-x.K}`);if(i&&S[i-1].C>=from&&S[i-1].K<S[i-1].F)n+=gPbFire("T10",`${c.y}-${x.m}`,{k:"m"+x.m},`Two months in a row below goal (${GMON[i-1]} + ${GMON[i]})`)}});
    S.forEach((x,i)=>{if(x.C>=from&&x.L!=null&&x.L>c.drops)n+=gPbFire("T8",`${c.y}-${x.m}`,{k:"d"+x.m},`${x.L} drops in ${GMON[i]} (expected ${c.drops})`)})}
  gEvs().forEach(e=>{const s=gEvStat(e);if(s.k==="late"&&e.date>=t)n+=gPbFire("T7",`${e.id}-${wkKey}`,{ev:e},`${gEvName(e)} is LATE (needs ${gMissing(e).join(", ")})`);
    const g=gGoal(e),nl=D.L.filter(l=>l.gev===e.id).length;if(e.date&&e.date>=from&&e.date<t&&g&&nl<g)n+=gPbFire("T5",e.id,{ev:e},`${gEvName(e)} missed its lead goal (${nl} of ${g})`);
    const od=gTasks(e.id).filter(x=>gTkStat(x)==="OVERDUE").length;if(od)n+=gPbFire("T6",`${e.id}-${wkKey}`,{ev:e},`${od} 21-Day Clock task${od>1?"s":""} overdue for ${gEvName(e)}`)});
  const cn=gLeads().filter(l=>gStat(l).startsWith("CALL NOW"));if(cn.length)n+=gPbFire("T11",t,{k:"calls"},`${cn.length} lead${cn.length>1?"s":""} not called within 24h`);
  if(n)save();return n}
function grPlanBView(){const c=gCfg(),PB=c.pb||GCFG0().pb,T=TEAM().filter(m=>m.status==="active"),open=STK().filter(t=>t.pb&&!gTkDone(t)).sort((a,b)=>a.due.localeCompare(b.due));
  const own=(v,i)=>`<select class="inp" data-ch="grPbO" data-i="${i}"><option value="">Owner (default)</option><optgroup label="Role">${GPBROLE.map(r=>`<option ${v===r?"selected":""}>${r}</option>`).join("")}</optgroup><optgroup label="Person">${T.map(m=>`<option value="${m.id}" ${v===m.id?"selected":""}>${esc(m.name||m.email)}</option>`).join("")}</optgroup></select>`;
  return `<div class="card"><div class="ch" style="margin:0"><h2>Running now</h2><button class="btn sm" data-a="grPbCheck">↻ Check triggers</button></div>
    ${open.length?`<div class="list">${open.map(t=>`<div class="li grtk"><div class="t"><b>${esc(t.t)}</b><small>${esc(tcName(t.to))} · due ${fmtD(t.due,{weekday:"short",month:"short",day:"numeric"})}</small></div><span class="tag ${gStCls(gTkStat(t))}">${gTkStat(t)}</span><button class="btn sm" data-a="tkEdit" data-id="${t.id}">Open</button></div>`).join("")}</div>`:'<p class="mut sm" style="margin:6px 0 0">No Plan B running. Kickly checks the triggers on its own and gives the owner a task with the full checklist when one turns red.</p>'}</div>
  <div class="card" style="margin-top:12px"><div class="ch" style="margin:0"><h2>Plan B Playbook</h2><span class="mut sm">what we do the moment a flag turns red</span></div>
    <div class="grpb">${PB.map((p,i)=>`<div class="grpbr"><div class="grpbh"><span class="tag b">${p[0]}</span><b>${esc(p[1])}</b></div><p>${esc(p[2])}</p><div class="row" style="gap:8px;flex-wrap:wrap">${own(p[3],i)}<input class="inp" data-ch="grPbD" data-i="${i}" value="${esc(p[4])}" style="max-width:160px" aria-label="Deadline"></div></div>`).join("")}</div></div>`}
IN.grPbO=t=>{const c=GRO().find(x=>x.kind==="cfg");if(!c)return;c.pb=c.pb||GCFG0().pb;c.pb[+t.dataset.i][3]=t.value;save()};
IN.grPbD=t=>{const c=GRO().find(x=>x.kind==="cfg");if(!c)return;c.pb=c.pb||GCFG0().pb;c.pb[+t.dataset.i][4]=t.value.trim()||c.pb[+t.dataset.i][4];save()};
P.grPbCheck=()=>{const n=grPlanB(true);render();toast(n?`🛟 ${n} Plan B task${n>1?"s":""} started.`:"All clear: no new Plan B needed.")};

V.memberships=()=>["Memberships",`<p class="mut sm" style="margin:0 0 12px">What families can sign up for. Changes here also show in Settings, student profiles and the Billing page.</p><div style="max-width:760px">${payCard()}${dpCard()}${listCard("mems")}<div class="card"><div class="ch"><h2>Membership terms</h2></div><textarea data-ch="cfgText" data-k="memNote" placeholder="e.g. All memberships are non-refundable…" aria-label="Membership terms">${esc(D.cfg.memNote||"")}</textarea><small class="mut">Shown under your plans. Saves when you tap outside the box.</small></div></div>`,`<button class="btn pri" data-a="memNew">+ Membership</button>`];
V.programs=()=>["Programs",`<p class="mut sm" style="margin:0 0 12px">Your class programs. Renaming one updates the schedule, students and attendance everywhere.</p><div style="max-width:760px">${listCard("programs")}<div class="card"><div class="ch"><h2>Staff programs</h2></div><p class="mut sm" style="margin:-4px 0 6px">Turn on for staff-only programs. Their check-ins are recorded but never counted in a class.</p><div class="list">${D.cfg.programs.map((p,i)=>`<label class="li" style="cursor:pointer"><span class="dot" style="background:${p.color}"></span><div class="t"><b>${esc(p.name)}</b></div><input type="checkbox" class="pstf" data-ch="progStaff" data-i="${i}" ${p.staff?"checked":""} aria-label="${esc(p.name)} is a staff program"></label>`).join("")}</div></div></div>`];
IN.progStaff=t=>{const p=D.cfg.programs[+t.dataset.i];p.staff=t.checked;save();render();toast(p.name+(p.staff?" is now a staff program.":" counts in classes again."))};
/* ---- editable lists: programs, memberships, groups, lead sources ---- */
const LK={programs:{t:"Programs",ph:"Add a program…",help:"Classes, students and attendance use these.",noun:"students"},mems:{t:"Memberships",ph:"Add a membership…",help:"Price, length, classes per week and more — tap Edit. Monthly price is used on the Billing page.",noun:"students"},groups:{t:"Groups",ph:"Add a group…",help:"Teams and lists you can email at once.",noun:"students"},agreements:{t:"Agreements & waivers",ph:"Add an agreement…",help:"Forms you send families to sign.",noun:"students"},sources:{t:"Lead sources",ph:"Add a source…",help:"Where new families heard about Alpha.",noun:"leads"}};
const lnm=x=>typeof x==="string"?x:x.name;
const lUse=(k,v)=>k==="agreements"?D.S.filter(s=>(s.agr||[]).some(x=>x.title===v)).length:k==="programs"?D.S.filter(s=>s.prog===v).length+D.cfg.classes.filter(c=>cProgs(c).includes(v)).length:k==="groups"?D.S.filter(s=>(s.groups||[]).includes(v)).length:k==="mems"?D.S.filter(s=>s.mem===v).length:D.L.filter(l=>l.source===v).length;
const lCnt=(k,v)=>k==="mems"?`${memSum(D.cfg.mems.find(m=>m.name===v))} · ${lUse(k,v)} students`:k==="programs"?`${D.S.filter(s=>s.prog===v).length} students · ${D.cfg.classes.filter(c=>cProgs(c).includes(v)&&cRuns(c,today())).length} classes/wk`:k==="sources"?`${D.L.filter(l=>l.source===v).length} leads`:`${lUse(k,v)} students`;
function listCard(k){const arr=D.cfg[k],L=LK[k];return `<div class="card"><div class="ch"><h2>${L.t}</h2></div><p class="mut sm" style="margin:-4px 0 6px">${L.help} Tap a name to rename it.</p><div class="list">${arr.map((x,i)=>`<div class="li led">
  <span class="bedm"><button class="btn sm ghost" data-a="lMv" data-k="${k}" data-i="${i}" data-n="-1" ${i?"":"disabled"} aria-label="Move up">↑</button><button class="btn sm ghost" data-a="lMv" data-k="${k}" data-i="${i}" data-n="1" ${i<arr.length-1?"":"disabled"} aria-label="Move down">↓</button></span>
  ${k==="programs"?`<input type="color" class="lcol" value="${/^#[0-9a-f]{6}$/i.test(x.color)?x.color:"#888888"}" data-ch="pColor" data-i="${i}" aria-label="Color for ${esc(x.name)}">`:""}
  <div class="t"><input class="lname" value="${esc(lnm(x))}" data-ch="lRen" data-k="${k}" data-i="${i}" aria-label="Name"><small>${lCnt(k,lnm(x))}</small></div>
  ${k==="mems"?`<button class="btn sm" data-a="memEd" data-i="${i}">Edit</button>`:""}
  <button class="btn sm ghost" data-a="lDel" data-k="${k}" data-i="${i}" aria-label="Remove ${esc(lnm(x))}">✕</button></div>`).join("")}</div>
  ${k==="mems"?`<button class="btn blu" data-a="memNew" style="margin-top:8px;width:100%">+ Add membership</button>`:`<form class="row" data-form="lAdd" data-k="${k}" style="margin-top:8px"><input name="v" placeholder="${L.ph}" style="flex:1"><button class="btn blu">Add</button></form>`}</div>`}
function lRename(k,o,n){const key={programs:"pg:",groups:"gr:",mems:"mb:"}[k];
  if(k==="programs"){D.S.forEach(s=>{if(s.prog===o)s.prog=n});D.cfg.classes.forEach(c=>{if(c.prog===o)c.prog=n;if(c.progs)c.progs=c.progs.map(x=>x===o?n:x)});D.A.forEach(a=>{if(a.prog===o)a.prog=n});CS.jc=null;(D.cfg.belts||[]).forEach(b=>{if(b.prog===o)b.prog=n})}
  if(k==="mems")D.S.forEach(s=>{if(s.mem===o)s.mem=n});
  if(k==="groups")D.S.forEach(s=>{s.groups=(s.groups||[]).map(g=>g===o?n:g)});
  if(k==="sources")D.L.forEach(l=>{if(l.source===o)l.source=n});if(k==="agreements")D.S.forEach(s=>(s.agr||[]).forEach(x=>{if(x.title===o)x.title=n}));
  if(key){const f=x=>x===key+o?key+n:x;(D.mail||[]).forEach(m=>m.sel=(m.sel||[]).map(f));if(typeof M!=="undefined"&&M.sel)M.sel=M.sel.map(f)}}
IN.lRen=t=>{const k=t.dataset.k,arr=D.cfg[k],i=+t.dataset.i,o=lnm(arr[i]),n=t.value.trim();if(!n||n===o){t.value=o;return}
  if(arr.some((x,j)=>j!==i&&lnm(x).toLowerCase()===n.toLowerCase())){t.value=o;return toast("That name is already on the list.")}
  if(typeof arr[i]==="string")arr[i]=n;else arr[i].name=n;lRename(k,o,n);save();render();toast(`Renamed to “${n}” everywhere.`,()=>{if(typeof arr[i]==="string")arr[i]=o;else arr[i].name=o;lRename(k,n,o)})};
P.lMv=d=>{const arr=D.cfg[d.k],i=+d.i,j=i+(+d.n);if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];save();render()};

V.settings=()=>{const cnt=(k,v)=>k==="programs"?D.S.filter(s=>s.prog===v).length:k==="groups"?D.S.filter(s=>(s.groups||[]).includes(v)).length:D.S.filter(s=>s.mem===v).length;
  const media=D.media;
  return ["Settings",`${kbCard()}<div class="grid2"><div class="col">
  <div class="card"><div class="ch"><h2>Email</h2>${mailLive()?'<span class="tag g">Connected</span>':'<span class="tag n">Not connected</span>'}</div><div class="form">
    <label class="chk"><input type="checkbox" data-ch="cfgBool" data-k="mailOn" ${D.cfg.mailOn?"checked":""} ${CLOUD?"":"disabled"}> Email sending is set up (Brevo + Firebase “Trigger Email”)</label>
    <div class="two"><label>Sends from<input value="${esc(D.cfg.mailFrom||((SCHL().email)))}" data-ch="cfgText" data-k="mailFrom"></label><label>Replies go to<input value="${esc(D.cfg.replyTo||((SCHL().email)))}" data-ch="cfgText" data-k="replyTo"></label></div>
    <p class="mut sm" style="margin:0">“Sends from” is just a reminder here — the real sender is set in the Firebase extension.</p>
    ${mailLive()?'<button class="btn" data-a="mailTest">Send me a test email</button>':""}</div></div>
  <div class="card"><div class="ch"><h2>Import from Kicksite</h2></div><p class="mut sm" style="margin:-4px 0 10px">In Kicksite, export People as CSV, then choose the file here. You’ll see a preview before anything changes.</p><label class="btn" style="cursor:pointer">Choose Kicksite CSV…<input type="file" accept=".csv,text/csv" data-ch="ksFile" hidden></label></div>
  <div class="card"><div class="ch"><h2>Import attendance history</h2></div><p class="mut sm" style="margin:-4px 0 10px">Brings past classes from Kicksite and Master K into each student, with the belt they had that day, and rebuilds belt test dates. Students who aren’t here are skipped. You’ll see a preview first.</p><label class="btn" style="cursor:pointer">Choose history file…<input type="file" accept=".json,application/json" data-ch="attFile" hidden></label></div>
  ${listCard("programs")}${listCard("mems")}${listCard("groups")}${listCard("sources")}<div class="card"><div class="ch"><h2>Agreements</h2></div><p class="mut sm" style="margin:0">Agreement templates now live on the <a href="#agreements">Agreements</a> page.</p></div>
  </div><div class="col">
  <div class="card"><div class="ch"><h2>Belts</h2><button class="btn sm" data-a="beltEd">Edit</button></div><div class="bstrip">${BL().map(b=>`<span title="${esc(b.name)}" style="background:${bBg(b.id)}"></span>`).join("")}</div><p class="mut sm" style="margin:8px 0 0">${BL().length} belts · ${esc(BL()[0]?.name||"")} → ${esc(BL()[BL().length-1]?.name||"")}. Change the order, colors and classes needed for each belt.</p></div>
  <div class="card"><div class="ch"><h2>Check-in rules</h2></div><p class="mut sm" style="margin:0 0 10px">What the kiosk does when a student checks in with one of these. Check-ins added by staff are never blocked.</p>
    <div class="form">${RULES.map(([k,l])=>`<label>${l}<select data-ch="cfgRule" data-k="${k}">${[["allow","Allow check-in"],["msg","Allow check-in and show message"],["block","Block check-in and show message"]].map(([v,t])=>`<option value="${v}" ${ruleOf(k)===v?"selected":""}>${t}</option>`).join("")}</select></label>`).join("")}
    <label>Alert message<input maxlength="160" value="${esc(D.cfg.ruleMsg||"Please see the front desk to clear an alert on your account.")}" data-ch="cfgText" data-k="ruleMsg"></label>
    <div class="two"><label>Check-ins per day (per student)<input type="number" min="1" max="5" value="${D.cfg.perDay||1}" data-ch="cfgNum" data-k="perDay"></label><label>Check-ins per week (per student)<input type="number" min="0" max="14" value="${+D.cfg.perWeek||""}" placeholder="No limit" data-ch="cfgNum0" data-k="perWeek"></label></div><p class="mut sm" style="margin:-4px 0 0">The weekly limit applies to everyone without a membership limit. A membership’s own limit (Memberships → Edit) always wins. Weeks run Monday–Sunday.</p>
    <div class="two"><label>Free trial length (days)<input type="number" min="0" max="90" value="${trialDays()||""}" placeholder="No end" data-ch="trialDaysSet"></label><label>Trial classes allowed<input type="number" min="0" max="20" value="${+D.cfg.trialMax||""}" placeholder="No limit" data-ch="cfgNum0" data-k="trialMax"></label></div><p class="mut sm" style="margin:-4px 0 0">Trial students check in at the kiosk by name or last 4 of their phone. After the trial ends they see “please see the front desk.” You can change one lead’s end date in Edit lead.</p>
    <label>PIN length for new students<select data-ch="cfgSel" data-k="pinLen">${[4,5,6,7,8].map(n=>`<option value="${n}" ${(+D.cfg.pinLen||4)===n?"selected":""}>${n} digits</option>`).join("")}</select></label>
    <label class="chk"><input type="checkbox" data-ch="cfgBool" data-k="showClassesAtRank" ${D.cfg.showClassesAtRank!==false?"checked":""}> Show “classes until belt testing” on the kiosk</label>
    <label class="chk"><input type="checkbox" data-ch="cfgBool" data-k="showDaysAtRank" ${D.cfg.showDaysAtRank?"checked":""}> Show “days at current belt” on the kiosk</label></div>
    <p class="mut sm" style="margin:10px 0 0">Set each membership’s check-in limit in Memberships → Edit. Balance due uses payments recorded in Billing.</p></div>
  <div class="card"><div class="ch"><h2>Kiosk mode</h2><button class="btn sm" data-a="kCode">${D.cfg.kioskCode?"Change passcode":"Set passcode"}</button></div><p class="mut sm" style="margin:0">Lock a front-desk tablet to the check-in screen. Start it from <b>Check-in → Start kiosk mode</b>. ${D.cfg.kioskCode?"Staff passcode is set.":"No staff passcode yet."}</p></div>
  <div class="card"><div class="ch"><h2>Face check-in</h2></div><p class="mut sm" style="margin:0 0 10px"><b>${ACT().filter(hasFace).length}</b> of ${ACT().length} active students set up. Kids confirm with one tap, so a wrong match never checks in by itself.</p>
    <div class="form"><label>How sure before asking “Is this you?”<select data-ch="faceLvl">${[["strict","Strict — fewer wrong guesses"],["normal","Normal (recommended)"],["relaxed","Relaxed — recognizes more, more wrong guesses"]].map(([v,l])=>`<option value="${v}" ${(D.cfg.faceLvl||"normal")===v?"selected":""}>${l}</option>`).join("")}</select></label></div>
    <button class="btn sm ghost" data-a="faceWipe" style="color:var(--red);margin-top:8px">Delete all face data</button></div>
  <div class="card"><div class="ch"><h2>Rules</h2></div><div class="form"><label>Mark as MIA after this many days away<input type="number" min="1" value="${D.cfg.mia}" data-ch="cfgNum" data-k="mia"></label></div></div>
  <div class="card"><div class="ch"><h2>Library</h2><label class="btn sm" for="upl">Upload</label><input type="file" id="upl" data-ch="upload" multiple hidden accept="image/*,.pdf,.docx,.doc"></div>
    <p class="mut sm" style="margin:0 0 10px">Logos, flyers and forms to reuse in emails. Prototype keeps files on this device (up to 1 MB each).</p>
    <div class="media">${media.map(m=>`<div class="mi"><div class="th">${m.type.startsWith("image/")?`<img src="${m.data}" alt="${esc(m.name)}">`:"📄"}</div><div class="c"><span title="${esc(m.name)}">${esc(m.name)}</span><button data-a="fDel" data-id="${m.id}" aria-label="Delete ${esc(m.name)}">✕</button></div></div>`).join("")||'<p class="mut sm">No files yet.</p>'}</div></div>
  ${CLOUD?(D.S.length?"":`<div class="card"><div class="ch"><h2>Try it with sample data</h2></div><p class="mut sm" style="margin:0 0 10px">No students yet. Load made-up students, leads and attendance to try Kickly. Delete them before adding real families.</p><button class="btn" data-a="cloudSample">Load sample data</button></div>`):`<div class="card"><div class="ch"><h2>Sample data</h2></div><p class="mut sm" style="margin:0 0 10px">Everything here is made up and saved only on this device.</p><button class="btn" data-a="resetAll">Reset sample data</button></div>`}
  </div></div>`]};
P.lAdd=f=>{const k=f.dataset.k,v=f.v.value.trim();if(!v)return;const arr=D.cfg[k],nm=x=>typeof x==="string"?x:x.name;if(arr.some(x=>nm(x).toLowerCase()===v.toLowerCase()))return toast("That’s already on the list.");arr.push(k==="programs"?{name:v,color:"#888888"}:k==="mems"?{name:v,price:150}:v);save();render();toast("Added.")};
P.lDel=d=>{const k=d.k,arr=D.cfg[k],i=+d.i,x=arr[i],n=lUse(k,lnm(x));if(k==="programs"&&arr.length<2)return toast("Keep at least one program.");
  if(n)return sheet(`<h3 style="font-size:22px">Remove “${esc(lnm(x))}”?</h3><p class="mut" style="margin:0">It’s still used: ${lCnt(k,lnm(x))}. They keep the old name until you change them${k==="programs"?" (and its classes stay on the schedule)":""}.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="lDelGo" data-k="${k}" data-i="${i}" data-go>Remove</button></div>`);
  P.lDelGo(d)};
P.lDelGo=d=>{const arr=D.cfg[d.k],i=+d.i,[x]=arr.splice(i,1);closeSheet();save();render();toast(`Removed “${lnm(x)}”.`,()=>arr.splice(i,0,x))};
IN.pColor=t=>{D.cfg.programs[+t.dataset.i].color=t.value;save()};
IN.dpHint=t=>{const h=$("#dpH");if(h)h.innerHTML=`Card price: <b>${money(cardP(t.value))}</b>`};
IN.mPrice=t=>{D.cfg.mems[+t.dataset.i].price=Math.max(0,+t.value||0);save();toast("Price saved.")};
IN.cfgRule=t=>{(D.cfg.rules||(D.cfg.rules={}))[t.dataset.k]=t.value;save();toast("Saved.")};
IN.cfgText=t=>{D.cfg[t.dataset.k]=t.value.trim();save();toast("Saved.")};
IN.cfgBool=t=>{D.cfg[t.dataset.k]=t.checked;save();if(t.dataset.k==="mailOn")render();toast("Saved.")};
IN.trialDaysSet=t=>{D.cfg.trialDays=Math.max(0,parseInt(t.value)||0);save();toast("Saved.")};
IN.cfgNum0=t=>{D.cfg[t.dataset.k]=Math.max(0,parseInt(t.value)||0);save();toast("Saved.")};
IN.cfgSel=t=>{D.cfg[t.dataset.k]=t.value;save();toast("Saved.")};
IN.cfgNum=t=>{const n=Math.max(1,parseInt(t.value)||1);D.cfg[t.dataset.k]=n;save();toast("Saved.")};
IN.upload=t=>{[...t.files].forEach(f=>{if(f.size>(CLOUD?6.5e5:1e6))return toast(f.name+" is over 1 MB.");const r=new FileReader();r.onload=()=>{D.media.unshift({id:uid("f"),name:f.name,type:f.type||"",size:f.size,data:r.result,added:today()});save();render()};r.readAsDataURL(f)})};
P.fDel=d=>{const i=D.media.findIndex(m=>m.id===d.id),[m]=D.media.splice(i,1);save();render();toast("File deleted.",()=>D.media.splice(i,0,m))};
P.resetAll=()=>sheet(`<h3 style="font-size:22px">Reset sample data?</h3><p class="mut" style="margin:0">All changes on this device go back to the starting sample.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="resetGo" data-go>Reset</button></div>`);
P.cloudSample=()=>{if(D.S.length)return toast("You already have students.");const x=seed();["S","A","L","E","pays","subs"].forEach(k=>D[k]=x[k]||[]);migrate();save();render();toast("Sample data loaded.")};
P.resetGo=()=>{const keep={team:D.team,code:D.cfg.kioskCode};D=seed();migrate();D.team=keep.team||[];if(keep.code)D.cfg.kioskCode=keep.code;save();closeSheet();render();toast("Sample data reset.")};

/* ================= MESSAGES (email) ================= */
const M={smsAuto:true,sel:["st:active"],pick:false,file:"",sms:true,later:false,hist:"all",editing:null,sub:"",body:"",smsTx:"",when:""};
V.messages=()=>["Communication",`<div class="mail">
  <p class="mut sm" style="margin:0">${mailLive()?"Emails send from "+esc(D.cfg.mailFrom||((SCHL().email)))+". Replies go to "+esc(D.cfg.replyTo||((SCHL().email)))+".":"Email sending isn’t connected yet — messages are saved to History only. Owner: Settings → Email."}</p>
  <div class="mcard">
    <div class="mrow"><span class="lab">To</span><div class="to" id="mTo"></div></div><p class="cnt" id="mCnt"></p><div class="pick" id="mPick"></div>
    <div class="mtplbar"><button class="btn sm" data-a="mTpl">📄 Templates${(MTPL().length)?` <span class="mut">${MTPL().length}</span>`:""}</button><button class="btn sm ghost" data-a="mTplSave">Save as template</button><span class="mut sm">Use {first_name} and {parent_name} — each family sees their own.</span></div>
    <div class="mrow"><label for="mSub">Subject</label><input type="text" id="mSub" maxlength="255" placeholder="What’s this email about?" data-in="mSub"></div>
    <div class="tb"><button data-a="mCmd" data-c="bold" title="Bold"><b>B</b></button><button data-a="mCmd" data-c="italic" title="Italic"><i>I</i></button><button data-a="mCmd" data-c="underline" title="Underline"><u>U</u></button><span class="sep"></span><button data-a="mCmd" data-c="insertUnorderedList" title="Bullet list">•≡</button><button data-a="mCmd" data-c="insertOrderedList" title="Numbered list">1.</button><button data-a="mCmd" data-c="link" title="Add link">🔗</button><button data-a="mCmd" data-c="image" title="Add picture">🖼</button><button data-a="mCmd" data-c="removeFormat" title="Clear formatting">⌫</button><span class="sep"></span><button class="tag2" data-a="mTag" data-t="{first_name}">+ First name</button><button class="tag2" data-a="mTag" data-t="{parent_name}">+ Parent name</button></div>
    <div class="linkbar" id="mLink"><input id="mLinkIn" type="url" placeholder="https://…" aria-label="Link address"><button class="btn blu" data-a="mLinkOk">Add link</button></div>
    <div class="ed" id="mEd" contenteditable="true" data-ph="Write your message…" role="textbox" aria-multiline="true" aria-label="Message" data-in="mBody"></div>
    <div class="opts"><label class="opt" for="mFile">📎 <span id="mFileN">Attach a file</span></label><input type="file" id="mFile" hidden data-ch="mFile"><button class="opt" data-a="mSmsT" id="mSmsT" aria-pressed="false">🔔 Also send a phone notice</button><button class="opt" data-a="mLaterT" id="mLaterT" aria-pressed="false">⏰ Send later</button><input type="datetime-local" id="mWhen" hidden data-in="mWhen" style="min-height:36px;border:1px solid var(--line);border-radius:99px;padding:0 10px;background:var(--bg);width:auto"></div>
    <div class="sms" id="mSms"><textarea id="mSmsTx" maxlength="160" placeholder="Short notice, e.g. “Tonight’s 6:30 class is canceled. Details in your email.”" data-in="mSmsTx"></textarea><div class="mut sm" style="display:flex;justify-content:space-between;gap:10px"><span>Pops up on the phones of families who turned on Alpha Family app notifications — free. Filled in from your email; edit if you like. <button type="button" class="lnk2" data-a="mNoticeRe">↻ Refill</button></span><span><span id="mSmsN">0</span> / 160</span></div></div>
  </div>
  <div class="acts"><button class="btn" data-a="mClear">Clear</button><button class="btn" data-a="mDraft">Save draft</button><button class="btn" data-a="mPrev">Preview</button><button class="btn pri" data-a="mSend" id="mSend">Send</button></div>
  <div class="mcard hist2"><div class="ch" style="padding:14px 16px 0;margin:0"><h2>History</h2><div class="seg">${[["all","All"],["sent","Sent"],["sched","Scheduled"],["draft","Drafts"]].map(([k,l])=>`<button data-a="mH" data-h="${k}" aria-pressed="${M.hist===k}">${l}</button>`).join("")}</div></div><div style="padding:10px 16px 0"><input type="search" class="search" style="width:100%" data-in="mHq" value="${esc(M.hq||"")}" placeholder="Search subject, text or who it went to…" aria-label="Search email history"></div><div id="mHist" style="padding-top:6px"></div></div>
</div>`];
const SECT=()=>[["Students",S_STAT.map(([v,l])=>["st:"+v,l])],["Programs",D.cfg.programs.map(p=>["pg:"+p.name,p.name])],["Groups",D.cfg.groups.map(g=>["gr:"+g,g])],["Memberships",D.cfg.mems.map(m=>["mb:"+m.name,m.name])],["Leads",L_STAT.map(p=>["ld:"+p,p])],["Events",D.E.filter(e=>e.date>=today()).map(e=>["ev:"+e.id,e.title])]];
const selLabel=k=>{const t=k.slice(0,2),v=k.slice(3);return t==="sd"?"👤 "+name(byId(v)):t==="lx"?"👤 "+name(lead(v))+" (lead)":t==="st"?(S_STAT.find(x=>x[0]===v)||[,v])[1]+" students":t==="ld"?"Leads: "+v:t==="ev"?"Event: "+(D.E.find(e=>e.id===v)?.title||"?"):v};
function recips(){const out=[];const add=p=>{if(!out.includes(p))out.push(p)};
  for(const k of M.sel){const t=k.slice(0,2),v=k.slice(3);
    if(t==="sd"&&byId(v))add(byId(v));if(t==="lx"&&lead(v))add(lead(v));if(t==="st")D.S.filter(s=>stat(s)===v).forEach(add);if(t==="pg")ACT().filter(s=>s.prog===v).forEach(add);if(t==="gr")ACT().filter(s=>(s.groups||[]).includes(v)).forEach(add);if(t==="mb")ACT().filter(s=>s.mem===v).forEach(add);if(t==="ld")D.L.filter(l=>l.status===v).forEach(add);if(t==="ev")(D.E.find(e=>e.id===v)?.rsvp||[]).map(r=>byId(r.sid)).filter(Boolean).forEach(add)}
  const fam={};out.forEach(p=>{const key=(p.email||"").toLowerCase()||"no:"+p.phone;(fam[key]=fam[key]||{email:p.email,parent:p.parent,kids:[]}).kids.push(p)});return {people:out,fams:Object.values(fam)}}
function mTo(){if(!$("#mTo"))return;
  $("#mTo").innerHTML=M.sel.map(k=>`<span class="pill">${esc(selLabel(k))}<button data-a="mUnsel" data-k="${esc(k)}" aria-label="Remove">✕</button></span>`).join("")+`<button class="addto" data-a="mPickT" aria-expanded="${M.pick}">${M.pick?"Done":"+ Add"}</button>`;
  const r=recips(),noE=r.fams.filter(f=>!f.email).length,ok=r.fams.length-noE;
  $("#mCnt").innerHTML=M.sel.length?`<b>${ok}</b> famil${ok===1?"y":"ies"} will get this (${r.people.length} people)${noE?` · <span style="color:var(--red)">${noE} without email</span>`:""} · <button data-a="mWho">See who</button>`:"Pick who should get this email.";
  $("#mPick").classList.toggle("on",M.pick);$("#mPick").innerHTML=M.pick?`<div><h4>One student or lead</h4><input type="search" id="mFind" class="mfind" data-in="mFind" placeholder="Type a name…" autocomplete="off" aria-label="Find a student or lead by name" value="${esc(M.fq||"")}"><div id="mFindR" class="chips" style="margin-top:8px"></div></div>`+SECT().filter(x=>x[1].length).map(([h,items])=>`<div><h4>${h}</h4><div class="chips">${items.map(([k,l])=>`<button data-a="mSel" data-k="${esc(k)}" aria-pressed="${M.sel.includes(k)}">${esc(l)}</button>`).join("")}</div></div>`).join(""):"";if(M.pick)mFindR()}
function mFindR(){const box=$("#mFindR");if(!box)return;const q=(M.fq||"").trim().toLowerCase();if(q.length<2){box.innerHTML="";return}
  const S=D.S.filter(s=>name(s).toLowerCase().includes(q)||(s.parent||"").toLowerCase().includes(q)).slice(0,8).map(s=>["sd:"+s.id,name(s)+(stat(s)!=="active"?" · "+stat(s):"")]),L=D.L.filter(l=>l.status!=="Enrolled"&&(name(l).toLowerCase().includes(q)||(l.parent||"").toLowerCase().includes(q))).slice(0,4).map(l=>["lx:"+l.id,name(l)+" · lead"]);
  box.innerHTML=[...S,...L].map(([k,l])=>`<button data-a="mSel" data-k="${esc(k)}" aria-pressed="${M.sel.includes(k)}">${esc(l)}</button>`).join("")||'<span class="mut sm">No one by that name.</span>'}
IN.mFind=t=>{M.fq=t.value;mFindR()};
P.msgOne=d=>{M.tab="send";M.sel=["sd:"+d.id];M.pick=false;closePanel();if(view==="messages")render();else location.hash="messages"};
function mInit(){if(M.sms&&M.smsAuto)setTimeout(()=>mNoticeFill(),0);$("#mSub").value=M.sub;$("#mEd").innerHTML=M.body;$("#mSmsTx").value=M.smsTx;$("#mSmsN").textContent=M.smsTx.length;$("#mSms").classList.toggle("on",M.sms);$("#mSmsT").setAttribute("aria-pressed",M.sms);$("#mLaterT").setAttribute("aria-pressed",M.later);$("#mWhen").hidden=!M.later;$("#mWhen").value=M.when;$("#mSend").textContent=M.later?"Schedule":"Send";$("#mFileN").textContent=M.file||"Attach a file";mTo();mHist()}
IN.mSub=t=>{M.sub=t.value;if(M.sms&&M.smsAuto)mNoticeFill()};IN.mBody=t=>{M.body=t.innerHTML;if(M.sms&&M.smsAuto){clearTimeout(M.nt);M.nt=setTimeout(()=>mNoticeFill(),400)}};IN.mSmsTx=t=>{M.smsTx=t.value;M.smsAuto=false;$("#mSmsN").textContent=t.value.length};IN.mWhen=t=>M.when=t.value;
IN.mFile=t=>{const f=t.files[0];if(f&&f.size>10*1024*1024){t.value="";return toast("Files must be under 10 MB.")}M.fileObj=f||null;M.file=f?f.name:"";$("#mFileN").textContent=M.file||"Attach a file"};
P.mPickT=()=>{M.pick=!M.pick;mTo()};P.mUnsel=d=>{M.sel=M.sel.filter(k=>k!==d.k);mTo()};P.mSel=d=>{const i=M.sel.indexOf(d.k);i<0?M.sel.push(d.k):M.sel.splice(i,1);mTo()};
P.mWho=()=>{const r=recips();sheet(`<div class="ch"><h2>Who gets this</h2><button class="btn sm" data-sx>Close</button></div><div class="list">${r.fams.map(f=>`<div class="li"><div class="t"><b>${esc(f.kids.map(k=>k.first).join(" & "))} ${esc(f.kids[0].last)}</b><small>${f.email?esc(f.email):'<span style="color:var(--red)">No email on file</span>'}</small></div></div>`).join("")}</div>`)};
let savedRange=null;
P.mCmd=d=>{const ed=$("#mEd"),c=d.c;
  if(c==="link"){const sel=getSelection();savedRange=sel.rangeCount&&ed.contains(sel.anchorNode)?sel.getRangeAt(0).cloneRange():null;$("#mLink").classList.toggle("on");if($("#mLink").classList.contains("on"))$("#mLinkIn").focus();return}
  if(c==="image"){if(D.media.some(m=>m.type.startsWith("image/"))){sheet(`<div class="ch"><h2>Add a picture</h2><button class="btn sm" data-sx>Close</button></div><div class="media">${D.media.filter(m=>m.type.startsWith("image/")).map(m=>`<button class="mi" data-a="mImg" data-id="${m.id}" style="padding:0;cursor:pointer"><div class="th"><img src="${m.data}" alt=""></div><div class="c"><span>${esc(m.name)}</span></div></button>`).join("")}</div><button class="btn" data-a="mImgUp">Upload a new picture</button>`);return}return P.mImgUp()}
  ed.focus();document.execCommand(c,false,null);M.body=ed.innerHTML};
P.mImgUp=()=>{closeSheet();const f=document.createElement("input");f.type="file";f.accept="image/*";f.onchange=()=>{const x=f.files[0];if(!x)return;if(x.size>1.5e6)return toast("Please pick a picture under 1.5 MB.");const r=new FileReader();r.onload=()=>{$("#mEd").focus();document.execCommand("insertImage",false,r.result);M.body=$("#mEd").innerHTML};r.readAsDataURL(x)};f.click()};
P.mImg=d=>{const m=D.media.find(x=>x.id===d.id);closeSheet();$("#mEd").focus();document.execCommand("insertImage",false,m.data);M.body=$("#mEd").innerHTML};
P.mLinkOk=()=>{let u=$("#mLinkIn").value.trim();if(!u)return;if(!/^https?:\/\//i.test(u))u="https://"+u;const ed=$("#mEd");ed.focus();if(savedRange){const sel=getSelection();sel.removeAllRanges();sel.addRange(savedRange)}
  if(getSelection().isCollapsed)document.execCommand("insertHTML",false,`<a href="${esc(u)}">${esc(u)}</a>`);else document.execCommand("createLink",false,u);$("#mLinkIn").value="";$("#mLink").classList.remove("on");M.body=ed.innerHTML};
document.addEventListener("keydown",e=>{if(e.target.id==="mLinkIn"&&e.key==="Enter"){e.preventDefault();P.mLinkOk()}});
P.mTag=d=>{$("#mEd").focus();document.execCommand("insertText",false,d.t);M.body=$("#mEd").innerHTML};
/* phone notice: auto-fill from the email (subject + first sentence) — free, no AI */
function mNoticeAuto(){const sub=($("#mSub")||{}).value||M.sub||"",ed=$("#mEd"),raw=((ed?ed.innerText:"")||"").replace(/\{first_name\}|\{parent_name\}/g,"").replace(/\s+/g," ").trim();
  const greet=/^(hi|hello|dear|hey|good (morning|afternoon|evening))\b[^.!?]*[,!.]\s*/i,b=raw.replace(greet,"").replace(/^(alpha (families|family|parents)|families|parents)[,!:]\s*/i,"");
  const first=(b.match(/^.*?[.!?](\s|$)/)||[b])[0].trim(),t=sub.trim()?(first&&!first.toLowerCase().startsWith(sub.trim().toLowerCase())?sub.trim()+" — "+first:sub.trim()):first;
  return t.length>160?t.slice(0,157).replace(/\s+\S*$/,"")+"…":t}
function mNoticeFill(force){const t=$("#mSmsTx");if(!t||(!force&&(M.smsTx.trim()&&!M.smsAuto)))return;const v=mNoticeAuto();if(!v)return;t.value=v;M.smsTx=v;M.smsAuto=true;$("#mSmsN").textContent=v.length}
P.mSmsT=()=>{M.sms=!M.sms;$("#mSmsT").setAttribute("aria-pressed",M.sms);$("#mSms").classList.toggle("on",M.sms);if(M.sms)mNoticeFill()};
P.mNoticeRe=()=>{mNoticeFill(true);toast("Filled in from your email — change anything you like.")};
P.mLaterT=()=>{M.later=!M.later;$("#mLaterT").setAttribute("aria-pressed",M.later);$("#mWhen").hidden=!M.later;$("#mSend").textContent=M.later?"Schedule":"Send"};
function cleanHTML(h){const t=document.createElement("div");t.innerHTML=h;t.querySelectorAll("script,style,iframe,object,embed,form").forEach(x=>x.remove());t.querySelectorAll("*").forEach(x=>[...x.attributes].forEach(a=>{if(/^on/i.test(a.name)||((a.name==="href"||a.name==="src")&&/^\s*javascript:/i.test(a.value)))x.removeAttribute(a.name)}));return t.innerHTML}
const merge=(h,f)=>schFill(h,true).replaceAll("{first_name}",esc(f.kids.map(x=>x.first).join(" & "))).replaceAll("{parent_name}",esc(f.parent||"Parent"));
function mShow(send){const r=recips(),body=cleanHTML(M.body),probs=[];
  if(!r.fams.length)probs.push("Pick who should get it.");if(!M.sub.trim())probs.push("Add a subject.");if(!$("#mEd").textContent.trim()&&!$("#mEd").querySelector("img"))probs.push("Write a message.");if(M.later&&!M.when)probs.push("Pick when to send it.");
  if(send&&probs.length)return toast(probs.join(" "));
  const f=r.fams.find(x=>x.email)||{kids:[{first:"Mia",last:"Park"}],parent:"Jenny Park"};const when=M.later&&M.when?new Date(M.when).toLocaleString("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}):"";
  sheet(`<div class="ch"><h2>${send?(M.later?"Schedule this email?":"Send this email?"):"Preview"}</h2><button class="btn sm" data-sx>Close</button></div>
  <p class="sm mut" style="margin:0">As ${esc(f.kids.map(x=>x.first).join(" & "))}’s family will see it · goes to <b>${r.fams.filter(x=>x.email).length}</b> families${when?` · <b>${esc(when)}</b>`:""}</p>
  <div class="mailprev"><div class="h"><img src="${esc(LOGO())}" alt=""><b>${esc(SCHL().name)}</b></div><p style="margin:0 0 10px;font-weight:700">${esc(M.sub||"(no subject)")}</p><div>${merge(body,f)||'<span style="color:#888">(empty message)</span>'}</div>${M.file?`<p style="margin:12px 0 0;font-size:14px">📎 ${esc(M.file)}</p>`:""}<p style="margin:16px 0 0;font-size:12px;color:#888">${esc(SCHL().name)} · ${esc(SCHL().city)} · Unsubscribe</p></div>
  ${M.sms&&M.smsTx.trim()?`<div class="mut sm">🔔 Phone notice: “${esc(M.smsTx.trim())}” <span>(families with app notifications on)</span></div>`:""}
  ${send?`<div class="row"><button class="btn sp" data-sx>Back</button><button class="btn pri" data-a="mGo" data-go>${M.later?"Schedule":"Send now"}</button></div><p class="mut sm" style="margin:0">Prototype: saves to History only.</p>`:""}`)}
P.mPrev=()=>mShow(false);P.mSend=()=>mShow(true);
/* ---- real email (Firebase "Trigger Email" extension + Brevo SMTP) ---- */
const mailLive=()=>CLOUD&&!!D.cfg.mailOn;
const mailKey=e=>e.toLowerCase().replace(/[^a-z0-9]/g,"_").slice(0,80);
const mailFill=(t,fam)=>{t=schFill(t,true);if(!fam)return t;const kids=(fam.kids||[]).map(k=>k.first).filter(Boolean),fn=kids.length>1?kids.slice(0,-1).join(", ")+" & "+kids[kids.length-1]:kids[0]||"",pn=(fam.parent||"").trim()||"Parent";return String(t).replace(/\{first_name\}/g,esc(fn)).replace(/\{parent_name\}/g,esc(pn))};
function mailHTML(m,fam){const site=location.origin+location.pathname.replace(/[^/]*$/,"");
  return `<div style="background:#f4f5f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden"><div style="background:#0d0d0f;padding:16px 24px;text-align:center"><img src="${/^https?:/.test(LOGO())?LOGO():site+"logo.png"}" alt="${esc(SCHL().name)}" width="56" height="56" style="border-radius:50%;background:#fff"></div><div style="padding:24px;color:#121318;font-size:15px;line-height:1.6">${mailFill(m.body,fam)}</div><div style="padding:16px 24px;border-top:1px solid #e4e6eb;color:#646a78;font-size:12px;text-align:center">${esc(SCHL().name)} · ${esc(schAddr())} · ${esc(SCHL().phone)} · ${esc(SCHL().email)}</div></div></div>`}
async function mailSend(m){const r=recips_for(m),fams=r.fams.filter(f=>f.email);let ok=0,fail=0;
  for(const f of fams){try{await FB.fs.setDoc(fdoc("outbox",m.id+"_"+mailKey(f.email)),{...OBX(),to:f.email,replyTo:D.cfg.replyTo||((SCHL().email)),message:{...(m.fileUrl?{attachments:[{filename:m.file,path:m.fileUrl}]}:{}),subject:mailFill(m.sub||"(no subject)",f).replace(/&amp;/g,"&").replace(/&#39;/g,"'"),html:mailHTML(m,f)},by:CS.user?CS.user.uid:"",at:nowTs()});ok++}catch(e){fail++}}
  return {ok,fail}}
function recips_for(m){const keep=M.sel;M.sel=m.sel;try{return recips()}finally{M.sel=keep}}
async function mailDue(){if(!mailLive()||!CS.ready)return;const now=new Date();for(const m of D.mail.filter(x=>x.status==="sched"&&x.when&&new Date(x.when)<=now)){m.status="sent";m.at=nowTs();save();const r=await mailSend(m);m.n=r.ok;const pn=await famNotice(m);if(pn)m.pn=pn.fams;save();if(view==="messages")mHist()}}
setInterval(()=>{try{mailDue()}catch(e){}},60000);
async function staffMail(to,subject,body,link){if(!mailLive()||!FB)return;const L=[...new Set((Array.isArray(to)?to:[to]).filter(Boolean))];const url=location.href.split("#")[0]+(link||"");
  for(const t of L){try{await FB.fs.setDoc(fdoc("outbox","st_"+Date.now()+"_"+mailKey(t)),{...OBX(),to:t,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject,html:mailHTML({body:body+`<p><a href="${url}" style="display:inline-block;background:#d6262d;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700">Open Kickly</a></p>`})},by:CS.user?.uid||"",at:nowTs()})}catch(e){console.warn("notify",e)}}}
const ownerMails=()=>TEAM().filter(m=>m.role==="owner"&&m.status==="active").map(m=>m.email);
const staffMailOf=u=>(TEAM().find(m=>m.id===u)||{}).email;
P.mailTest=async()=>{const to=(CS.user&&CS.user.email)||"";if(!to)return toast("Sign in first.");try{await FB.fs.setDoc(fdoc("outbox","test_"+Date.now()),{...OBX(),to,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:"Kickly test email",html:mailHTML({body:"<p>It works! 🎉 Kickly can send email now.</p>"})},by:CS.user.uid,at:nowTs()});toast("Test email sent to "+to+". Check your inbox (and spam) in a minute.")}catch(e){toast("Couldn’t send — check the Firebase rules for “outbox”.")}};
async function mailUpload(f,id){const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const st=await import(base+"firebase-storage.js");const r=st.ref(st.getStorage(FB.app),TEN+`mail/${id}/${f.name.replace(/[^\w.\- ]+/g,"_")}`);await st.uploadBytes(r,f,{contentType:f.type||"application/octet-stream"});return st.getDownloadURL(r)}
async function famNotice(m){if(!CLOUD||!m||!m.sms)return null;const fids=[...new Set(recips_for(m).people.map(p=>p.pfam).filter(Boolean))];if(!fids.length)return {fams:0,devices:0};
  try{return await fnCall("famNotify",{fids,title:((SCHL().name)),body:m.sms})}catch(e){console.warn("famNotify",e);return null}}
P.mGo=async()=>{const st=M.later?"sched":"sent",fo=M.fileObj;mSave(st);const m=D.mail[0];closeSheet();mClear();
  if(fo&&mailLive()){toast("Uploading attachment…");try{m.fileUrl=await mailUpload(fo,m.id);m.file=fo.name;save()}catch(e){console.error("Attachment upload failed",e);toast("Couldn’t upload the attachment ("+(e&&(e.code||e.message)||"error")+"). The email was not sent — it’s saved as a draft.");m.status="draft";save();return mHist()}}
  if(!mailLive())return toast(st==="sent"?"Saved to History (email sending isn’t connected yet).":"Scheduled — it will send once email is connected.");
  if(st==="sched")return toast("Scheduled. It sends when any staff device has Kickly open at that time.");
  toast("Sending…");const r=await mailSend(m);m.n=r.ok;const pn=await famNotice(m);if(pn)m.pn=pn.fams;save();mHist();toast((r.fail?`Sent to ${r.ok} families · ${r.fail} failed. Try again for the rest.`:`Sent to ${r.ok} famil${r.ok===1?"y":"ies"}.`)+(pn?` 🔔 Phone notice reached ${pn.fams} famil${pn.fams===1?"y":"ies"} with the app.`:m.sms?" (Phone notice couldn’t be sent.)":""))};
P.mDraft=()=>{mSave("draft");toast("Draft saved.")};
/* ---------- announcement templates ---------- */
const MTPL_SEED=[
 ["🥋 Belt testing","Upcoming Belt Testing","<p>Hi {parent_name},</p><p>Belt testing is coming up for <b>{first_name}</b>!</p><ul><li><b>Date:</b> </li><li><b>Time:</b> </li><li><b>Testing fee:</b> </li></ul><p>Please arrive 15 minutes early in a clean uniform. Family and friends are welcome to watch!</p><p>{school_name}</p>"],
 ["🏖️ Closed / holiday","Holiday closure","<p>Hi {parent_name},</p><p>{school_name} will be <b>closed on </b> for . Classes start again on <b></b>.</p><p>Enjoy the break — see {first_name} soon!</p><p>{school_name}</p>"],
 ["⚠️ Class change","Schedule change this week","<p>Hi {parent_name},</p><p>Heads up — this week’s schedule is changing:</p><ul><li></li></ul><p>Thank you for your understanding!</p><p>{school_name}</p>"],
 ["🎉 Event","You’re invited: ","<p>Hi {parent_name},</p><p>We’d love for {first_name} to join us for <b></b>!</p><ul><li><b>When:</b> </li><li><b>Where:</b> </li><li><b>Cost:</b> </li></ul><p>Reply to this email or sign up at the front desk. Spots are limited!</p><p>{school_name}</p>"],
 ["💳 Tuition reminder","Tuition reminder","<p>Hi {parent_name},</p><p>Friendly reminder that {first_name}’s tuition for <b></b> is due on <b></b>.</p><p>If you’ve already paid, thank you — please ignore this email. Questions? Reply here or call {school_phone}.</p><p>{school_name}</p>"],
 ["📰 Weekly newsletter","This Week at {school_short}","<p>Hi {parent_name},</p><p>Here’s what’s happening this week:</p><ul><li><b>Training focus:</b> </li><li><b>Upcoming:</b> </li><li><b>Reminder:</b> </li></ul><p>See {first_name} on the mat!</p><p>{school_name}</p>"]];
const MTPL=()=>{const L=D.mtpl||(D.mtpl=[]);if(!L.length&&!D.cfg.mtplSeeded&&(!CLOUD||(CS.loaded.has("mtemplates")&&isBossRole()))){MTPL_SEED.forEach(([n,sub,body],i)=>L.push({id:"mt"+i,n,sub,body,sms:""}));D.cfg.mtplSeeded=1;setTimeout(save,0)}return L};
const mDirty=()=>{const ed=$("#mEd");return !!(($("#mSub")||{}).value||"").trim()||!!(ed&&ed.textContent.trim())};
P.mTpl=()=>{const L=MTPL();sheet(`<div class="ch"><h2>Announcement templates</h2><button class="btn sm" data-sx>Close</button></div>
  <p class="mut sm" style="margin:-4px 0 6px">Tap one to start an email from it. Change anything before sending — the template stays the same.</p>
  ${L.length?`<div class="list">${L.map(t=>`<div class="li rowb" data-a="mTplUse" data-id="${t.id}" tabindex="0"><div class="t"><b>${esc(t.n)}</b><small>${esc(t.sub||"(no subject)")}</small></div><button class="btn sm ghost" data-a="mTplRen" data-id="${t.id}" aria-label="Rename">Rename</button><button class="btn sm ghost" data-a="mTplDel" data-id="${t.id}" aria-label="Delete" style="color:var(--red)">✕</button></div>`).join("")}</div>`:'<p class="empty">No templates yet. Write an email, then tap “Save as template”.</p>'}
  <p class="mut sm" style="margin:0">To change a template: open it, edit the email, then <b>Save as template</b> with the same name.</p>`)};
P.mTplUse=(d,el,e)=>{if(e&&e.target.closest("button"))return;const t=MTPL().find(x=>x.id===d.id);if(!t)return;
  if(mDirty()&&!d.ok){return sheet(`<h3 style="font-size:22px">Replace what you’ve written?</h3><p class="mut" style="margin:0">The subject and message will switch to “${esc(t.n)}”. Who it goes to stays the same.</p><div class="row"><button class="btn sp" data-a="mTpl">Back</button><button class="btn pri" data-a="mTplUse" data-id="${t.id}" data-ok="1">Replace</button></div>`)}
  Object.assign(M,{sub:t.sub||"",body:t.body||"",editing:null});if(t.sms){M.sms=true;M.smsTx=t.sms}closeSheet();if(view==="messages"&&$("#mSub"))mInit();toast(`“${t.n}” loaded — fill in the blanks, then send.`);setTimeout(()=>$("#mEd")&&$("#mEd").focus(),50)};
P.mTplSave=()=>{const sub=($("#mSub")||{}).value||"",body=($("#mEd")||{}).innerHTML||"";if(!sub.trim()&&!($("#mEd")||{}).textContent.trim())return toast("Write a subject or message first.");
  sheet(`<h3 style="font-size:22px">Save as template</h3><form class="form" data-form="mTplSaveGo"><label>Template name<input name="n" required placeholder="e.g. Belt testing" value="${esc(M.tplName||"")}" list="mtplN"></label><datalist id="mtplN">${MTPL().map(t=>`<option value="${esc(t.n)}">`).join("")}</datalist>
  <p class="mut sm" style="margin:0">Saves the subject and message${M.sms&&M.smsTx?" and text message":""}. Same name as an existing template replaces it.</p><div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Save</button></div></form>`)};
P.mTplSaveGo=f=>{const n=(f.n.value||"").trim();if(!n)return;const L=MTPL(),x=L.find(t=>t.n.toLowerCase()===n.toLowerCase()),data={n,sub:($("#mSub")||{}).value||"",body:($("#mEd")||{}).innerHTML||"",sms:M.sms?M.smsTx||"":""};
  if(x)Object.assign(x,data);else L.push(Object.assign({id:uid("mt")},data));M.tplName=n;save();closeSheet();render();toast(x?`“${n}” updated.`:`Saved “${n}”.`)};
P.mTplRen=d=>{const t=MTPL().find(x=>x.id===d.id);if(!t)return;sheet(`<h3 style="font-size:22px">Rename template</h3><form class="form" data-form="mTplRenGo" data-id="${t.id}"><label>Name<input name="n" value="${esc(t.n)}" required></label><div class="row"><button type="button" class="btn sp" data-a="mTpl">Back</button><button class="btn pri">Save</button></div></form>`)};
P.mTplRenGo=f=>{const t=MTPL().find(x=>x.id===f.dataset.id);const n=(f.n.value||"").trim();if(!t||!n)return;t.n=n;save();P.mTpl()};
P.mTplDel=d=>{const L=MTPL(),i=L.findIndex(x=>x.id===d.id);if(i<0)return;const [t]=L.splice(i,1);save();P.mTpl();toast(`Deleted “${t.n}”.`,()=>{L.splice(i,0,t);save();P.mTpl()})};
P.mClear=()=>{mClear();toast("Cleared.")};
function mSave(st){const r=recips();const m={id:M.editing||uid("m"),status:st,sel:M.sel.slice(),sub:M.sub.trim(),body:cleanHTML(M.body),file:M.file,sms:M.sms?M.smsTx.trim():"",when:M.later?M.when:"",at:nowTs(),n:r.fams.filter(f=>f.email).length};
  const i=D.mail.findIndex(x=>x.id===m.id);i>=0?D.mail[i]=m:D.mail.unshift(m);M.editing=st==="draft"?m.id:null;save();mHist()}
function mClear(){Object.assign(M,{smsAuto:true,sel:["st:active"],pick:false,file:"",fileObj:null,sms:true,later:false,editing:null,sub:"",body:"",smsTx:"",when:""});if(view==="messages")mInit()}
function mHist(){const el=$("#mHist");if(!el)return;const q=(M.hq||"").trim().toLowerCase(),txt=m=>((m.sub||"")+" "+String(m.body||"").replace(/<[^>]*>/g," ")+" "+(m.sel||[]).map(selLabel).join(" ")).toLowerCase();const L=D.mail.filter(m=>(M.hist==="all"||m.status===M.hist)&&(!q||txt(m).includes(q))),lab={sent:"Sent",sched:"Scheduled",draft:"Draft"};
  el.innerHTML=L.length?L.map(m=>`<div class="row"><button class="lnk mhs" data-a="mView" data-id="${m.id}">${esc(m.sub||"(no subject)")}</button><span class="st ${m.status}">${lab[m.status]}</span><small>${m.status==="sched"&&m.when?"Sends "+esc(new Date(m.when).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})):fmtD(m.at)+" · "+tsTime(m.at)} · ${m.n} families · ${m.sel.map(selLabel).map(esc).join(", ")}</small><span style="display:flex;gap:4px"><button class="btn sm" data-a="mOpen" data-id="${m.id}">${m.status==="draft"?"Open":"Reuse"}</button><button class="btn sm" data-a="mDel" data-id="${m.id}" aria-label="Delete">✕</button></span></div>`).join(""):(q?'<p class="empty">No emails match your search.</p>':'<p class="empty">Nothing here yet.</p>')}
IN.mHq=t=>{M.hq=t.value;mHist()};
P.mView=d=>{const m=D.mail.find(x=>x.id===d.id);if(!m)return;const lab={sent:"Sent",sched:"Scheduled",draft:"Draft"};
  sheet(`<div class="row" style="justify-content:space-between;align-items:flex-start"><h3 style="font-size:22px;margin:0">${esc(m.sub||"(no subject)")}</h3><span class="st ${m.status}">${lab[m.status]}</span></div>
  <p class="mut sm" style="margin:0">${m.status==="sched"&&m.when?"Sends "+esc(new Date(m.when).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})):fmtD(m.at,{weekday:"short",month:"short",day:"numeric",year:"numeric"})+" · "+tsTime(m.at)} · ${m.n} famil${m.n===1?"y":"ies"}<br>To: ${m.sel.map(selLabel).map(esc).join(", ")}${m.file?"<br>Attachment: "+(m.fileUrl?`<a href="${esc(m.fileUrl)}" target="_blank" rel="noopener">📎 ${esc(m.file)}</a>`:esc(m.file)):""}</p>
  <div class="mview">${cleanHTML(m.body)||'<p class="mut">(no text)</p>'}</div>${m.sms?`<p class="sm" style="margin:0"><b>Text message:</b> ${esc(m.sms)}</p>`:""}
  <div class="row"><button class="btn sp" data-sx>Close</button><button class="btn pri" data-a="mOpen" data-id="${m.id}" data-sx>${m.status==="draft"?"Open draft":"Reuse"}</button></div>`)};
P.mH=d=>{M.hist=d.h;document.querySelectorAll("[data-a=mH]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.h===d.h));mHist()};
P.mOpen=d=>{const m=D.mail.find(x=>x.id===d.id);if(!m)return;Object.assign(M,{sel:m.sel.slice(),sub:m.sub,body:cleanHTML(m.body),file:m.file?m.file+" (attach again)":"",sms:true,smsTx:m.sms||"",smsAuto:!m.sms,later:false,when:"",editing:m.status==="draft"?m.id:null,pick:false});mInit();scrollTo(0,0);toast(m.status==="draft"?"Draft opened.":"Copied into a new email.")};
P.mDel=d=>{const i=D.mail.findIndex(x=>x.id===d.id);if(i<0)return;const [g]=D.mail.splice(i,1);save();mHist();toast("Deleted.",()=>{D.mail.splice(i,0,g);mHist()})};

/* ================= FORMS & LANDING PAGES ================= */
const FT=[["text","Short answer"],["long","Paragraph"],["email","Email"],["phone","Phone"],["select","Dropdown"],["yesno","Yes / No"],["date","Date"],["number","Number"],["check","Checkbox"],["sig","Signature"],["file","File upload"]];
const ftName=t=>t==="name"?"Name":(FT.find(x=>x[0]===t)||[,t])[1];
function seedForms(t){
  const fid=()=>uid("q");
  const inq={id:"f1",title:"Inquiry",status:"active",created:addDays(t,-60),toLead:true,fields:[{id:"n",type:"name",label:"Student’s name",req:true},{id:fid(),type:"email",label:"Email",req:true},{id:fid(),type:"phone",label:"Phone number",req:true,sms:true},{id:"age",type:"text",label:"Student’s age",req:true},{id:fid(),type:"select",label:"How did you hear about us?",req:false,opts:["Google","Instagram","Friend or family","Walked by","Event"]},{id:fid(),type:"long",label:"Anything we should know?",req:false}]};
  const bd={id:"f2",title:"Birthday Party RSVP",status:"active",created:addDays(t,-16),toLead:true,fields:[{id:"n",type:"name",label:"Child’s name & age",req:true},{id:fid(),type:"email",label:"Email",req:true},{id:fid(),type:"phone",label:"Phone number",req:true,sms:false},{id:"par",type:"text",label:"Parent’s name",req:true},{id:fid(),type:"text",label:"2nd sibling name & age (only if coming)",req:false},{id:fid(),type:"yesno",label:"Will your child attend?",req:true}]};
  const pages=[
    {id:"p1",title:"Free Trial Class",status:"active",created:addDays(t,-45),formId:"f1",headline:"Try a free class at "+SCHL().short+"!",desc:("<p>Confidence, focus and respect — taught one kick at a time. Book a <b>free 30-minute trial class</b> for ages 4 and up.</p><ul><li>Small classes with certified instructors</li><li>Family-run dojang in downtown "+(SCHL().city)+"</li><li>No uniform needed for the trial</li></ul>"),img:"",fee:0,agree:{on:false,text:""},thanks:"Thank you! We’ll call you within one day to pick a trial time.",redirect:"",notify:true},
    {id:"p2",title:"Birthday Party",status:"active",created:addDays(t,-16),formId:"f2",headline:"You’re invited to a Taekwondo birthday party! 🎉",desc:("<p>Games, board breaking and cake at "+(SCHL().name)+". Please RSVP by the date on your invitation.</p>"),img:"",fee:0,agree:{on:true,text:"I give permission for my child to take part in martial arts activities and understand the risks of physical activity."},thanks:"Thanks for your RSVP! See you at the party.",redirect:"",notify:true},
    {id:"p3",title:"Winter Day Camp",status:"active",created:addDays(t,-5),formId:"f1",headline:"Winter Day Camp",desc:"<p>A full day of Taekwondo, games and crafts while school is out.</p>",img:"",fee:65,agree:{on:true,text:"I agree to the camp rules and the activity waiver."},thanks:"You’re signed up! We’ll email the camp details.",redirect:"",notify:true}];
  const subs=[];const nm=[["Liam Carter","8","carter.fam@example.com","925-555-3101","Google"],["Zara Ahmed","6","ahmed.home@example.com","925-555-3102","Instagram"],["Owen Price","11","price.o@example.com","925-555-3103","Friend or family"]];
  nm.forEach((x,i)=>{const f=inq.fields;subs.push({id:uid("u"),formId:"f1",pageId:"p1",at:addDays(t,-i*4)+"T1"+i+":2"+i,vals:{n:x[0],[f[1].id]:x[2],[f[2].id]:x[3],age:x[1],[f[4].id]:x[4],[f[5].id]:""},amount:0})});
  [["Jules Martin, 7","martin.j@example.com","925-555-3201","Ana Martin","Yes"],["Poppy Wells, 6","wells@example.com","925-555-3202","Dan Wells","Yes"]].forEach((x,i)=>{const f=bd.fields;subs.push({id:uid("u"),formId:"f2",pageId:"p2",at:addDays(t,-2-i)+"T15:1"+i,vals:{n:x[0],[f[1].id]:x[1],[f[2].id]:x[2],par:x[3],[f[4].id]:"",[f[5].id]:x[4]},amount:0,agreed:true})});
  return {forms:[inq,bd],pages,subs};
}
function ensureForms(){if(!D.forms){const x=seedForms(today());Object.assign(D,x)}}
const formOf=id=>D.forms.find(f=>f.id===id);
const pageOf=id=>D.pages.find(p=>p.id===id);
const subsOf=(k,id)=>D.subs.filter(s=>s[k]===id).sort((a,b)=>b.at.localeCompare(a.at));
const fVal=(f,s,type)=>{const q=f.fields.find(x=>x.type===type);return q?(s.vals[q.id]||""):""};

/* ---- list ---- */
const FO={tab:"pages",st:"active",open:null,openType:null,edit:null};
V.forms=()=>{ensureForms();
  if(FO.edit)return FO.edit.kind==="form"?formEditor():pageEditor();
  if(FO.open)return FO.openType==="form"?formDetail(FO.open):pageDetail(FO.open);
  const segT=`<div class="seg"><button data-a="foTab" data-t="pages" aria-pressed="${FO.tab==="pages"}">Landing pages</button><button data-a="foTab" data-t="forms" aria-pressed="${FO.tab==="forms"}">Forms</button></div>`;
  if(FO.tab!=="pages"&&FO.tab!=="forms")FO.tab="pages";
  const list=(FO.tab==="pages"?D.pages:D.forms).filter(x=>FO.tab==="pages"?!isFamP(x):!isFamF(x));const L=list.filter(x=>x.status===FO.st);
  const card=x=>{const n=FO.tab==="pages"?subsOf("pageId",x.id).length:subsOf("formId",x.id).length;const sub=FO.tab==="pages"?`Form: ${esc(formOf(x.formId)?.title||"—")}${x.fee?" · "+money(x.fee):""}`:`${x.fields.length} questions${x.toLead?" · adds to Leads":""}`;
    return `<div class="li lib foli" data-a="foOpen" data-id="${x.id}" style="padding:14px 8px"><div class="t"><b style="font-size:17px">${esc(x.title)}</b><small>${sub} · created ${fmtD(x.created,{month:"short",day:"numeric",year:"numeric"})}</small></div><span class="tag ${n?"b":"n"}">${n} ${FO.tab==="pages"?"sign-ups":"answers"}</span>
    <span class="row fobtn"><button class="btn sm" data-a="foShare" data-id="${x.id}" data-k="${FO.tab==="pages"?"p":"f"}">Share</button>${FO.tab==="pages"?`<button class="btn sm" data-a="foGo" data-h="k-${x.id}" title="Open in kiosk mode">Kiosk</button>`:""}<button class="btn sm" data-a="foGo" data-h="${FO.tab==="pages"?"p":"f"}-${x.id}">Open</button></span></div>`};
  return ["Lead Capture",`<div class="row" style="margin-bottom:14px">${segT}
    <div class="seg sp"><button data-a="foSt" data-s="active" aria-pressed="${FO.st==="active"}">Active ${list.filter(x=>x.status==="active").length}</button><button data-a="foSt" data-s="off" aria-pressed="${FO.st==="off"}">Off ${list.filter(x=>x.status!=="active").length}</button></div></div>
  <p class="mut sm" style="margin:0 0 12px">${FO.tab==="pages"?"A landing page is a web page with a picture, a short story and a form — share the link or open it on a tablet in kiosk mode.":"A form is the set of questions. Put it on a landing page, or on your website."}</p>
  <div class="card" style="padding:4px 14px"><div class="list">${L.map(card).join("")||'<p class="empty">Nothing here yet.</p>'}</div></div>`,
  `<button class="btn" data-a="foTrial">🥋 Free trial sign-up</button><button class="btn pri" data-a="${FO.tab==="pages"?"newPage":"newForm"}">+ ${FO.tab==="pages"?"Landing page":"Form"}</button>`]};
const FTPL={
 inact:{t:"Membership Inactivation Request",ask:"When should the membership end?",ret:false,why:"Reason for inactivating your membership",doc:"Doctor’s note or proof of new address (medical or relocation only)",
  desc:`<p>Please fill out this form to end your membership. Your request date is the day you submit this form.</p><h3>Month-to-month</h3><ul><li>30 days’ notice is required. Your membership ends 30 days after you submit this form.</li><li>Any payment scheduled in those 30 days is your last payment, and you can keep coming to class until then.</li></ul><h3>1-year and 6-month agreements</h3><ul><li>Ending early has a fee of 30% of the remaining contract balance.</li><li>The fee can be waived for a medical reason (with a doctor’s note saying the student can’t keep training) or a move more than 15 miles from our Livermore studio (with proof of your new address).</li><li>Proof of address can be a new lease or closing document, a utility bill from the last 30 days, a government ID or USPS change-of-address confirmation, or a job transfer letter or school enrollment.</li></ul><h3>Please note</h3><ul><li>Memberships can only be ended with this form. Telling us in person or not coming to class doesn’t end it, and it can’t be backdated.</li><li>Any balance must be paid first.</li><li>If money is tight, please talk with one of our Masters about scholarships or a payment plan.</li><li>If you come back later, current rates and fees apply.</li></ul>`,
  agree:"I have read and agree to the terms for my membership type, and I accept any final billing.",thanks:"Thank you. We received your request and will confirm by email."},
 freeze:{t:"Membership Freeze Request",ask:"When should the freeze start?",ret:true,why:"Reason for freezing your membership",doc:"Doctor’s note (medical freeze only)",
  desc:`<p>Please fill out this form to put your membership on hold.</p><ul><li>You can request a freeze if you can’t come to class for 3 weeks or more in a row. Planned studio closures don’t count toward the 3 weeks.</li><li>A freeze can last up to <b>3 months</b>.</li><li>While frozen, regular classes, the studio and special events aren’t included.</li><li>For a medical freeze, please attach a doctor’s note to waive fees.</li><li>The request date is the day you submit this form. Dates can’t be backdated, and not coming to class doesn’t freeze your membership — tuition continues until we process this form.</li><li><b>1-year and 6-month agreements:</b> billing continues as scheduled, and the frozen days are added to the end of your agreement.</li><li><b>Month-to-month:</b> regular tuition is paused and a $50 monthly holding fee is charged instead.</li><li>If a freeze goes past 3 months, the membership becomes inactive. To come back, you’ll re-enroll at current rates and fees.</li></ul>`,
  agree:"I have read and agree to the Membership Freeze terms above.",thanks:"Thank you. We received your freeze request and will confirm by email."}};
P.foTpl=()=>sheet(`<h3 style="font-size:22px">Start from a template</h3><p class="mut sm" style="margin:2px 0 10px">Makes the form and a landing page with your policy, an “I agree” box and a signature. You can edit everything after.</p><div class="col" style="gap:8px"><button class="btn" data-a="foTplGo" data-k="inact" style="justify-content:flex-start">📝 Membership Inactivation Request</button><button class="btn" data-a="foTplGo" data-k="freeze" style="justify-content:flex-start">⏸️ Membership Freeze Request</button><button class="btn" data-a="foTrial" style="justify-content:flex-start">🥋 Free Trial Registration (with waiver)</button></div>`);
/* trial sign-up: contact info, goals, health notes, and the liability waiver signed right on the form → becomes a Lead with a signed waiver */
/* on the public page the waiver reads naturally before anyone has typed a name; the signed copy gets the real names */
const trialWaiverPublic=b=>String(b||"").replace(/\{\{(\w+)\}\}/g,(m,k)=>({parent:"the parent or guardian signing below",student:"my child",school:esc(SCHL().name),date:"the date signed below"})[k]||"________");
function mkTrial(){ensureForms();const q=()=>uid("q"),fid=uid("f"),w=AGT().find(x=>/waiver|liab|release/i.test(x.title));
  const fields=[{id:"n",type:"name",label:"Student’s name",req:true},{id:q(),type:"date",label:"Birthdate",req:true},{id:q(),type:"text",label:"Parent’s name",req:true},{id:q(),type:"email",label:"Email",req:true},{id:q(),type:"text",label:"Address",req:true},{id:q(),type:"text",label:"Apartment / suite number (optional)",req:false},{id:q(),type:"phone",label:"Phone number",req:true,sms:true},
    {id:q(),type:"text",label:"What are the top 3 things you hope your child will gain from our Taekwondo program (e.g. confidence, focus, respect)?",req:true},{id:q(),type:"long",label:"Any concerns we must know about your child? (asthma, heart disease, mental illness, etc.)",req:false},{id:q(),type:"sig",label:"Parent / guardian signature",req:true}];
  D.forms.push({id:fid,title:"Free Trial Registration",status:"active",created:today(),toLead:true,alert:true,kind:"trial",fields});
  const pid=uid("p");D.pages.push({id:pid,kind:"trial",title:"Free Trial Registration",status:"active",created:today(),formId:fid,headline:"Sign up for a free trial class",
    desc:`<p>Tell us about your child and we’ll contact you to set up the first class.</p>${w?trialWaiverPublic(w.body):"<h3>Liability waiver</h3><p>I understand that martial arts is a physical activity with a risk of injury. I allow my child to take part in classes and release the school and its instructors from claims for injuries that happen during normal training, except in cases of gross negligence. I confirm my child is healthy enough to take part, and I will tell the instructors about any medical condition.</p>"}`,
    img:"",fee:0,wbody:w?w.body:"",agree:{on:true,text:"I am the parent or guardian, and I have read and agree to the liability waiver above."},thanks:"Thank you! We’ll contact you shortly to schedule your free trial class.",redirect:"",notify:true,waiver:w?w.title:"Liability waiver"});save();return pid}
P.foTrial=()=>{const old=D.pages&&D.pages.find(p=>p.kind==="trial"&&p.status==="active");if(old&&!confirm("You already have a Free Trial Registration page. Make another one?"))return;mkTrial();closeSheet();FO.tab="pages";render();toast("“Free Trial Registration” is ready. Tap Share to copy its link.")};
function mkTpl(k){ensureForms();const T=FTPL[k],fid=uid("f"),q=()=>uid("q");
  const fields=[{id:"n",type:"name",label:"Student’s name",req:true},{id:q(),type:"text",label:"2nd child’s name (if any)",req:false},{id:q(),type:"text",label:"3rd child’s name (if any)",req:false},{id:q(),type:"text",label:"4th child’s name (if any)",req:false},{id:q(),type:"text",label:"Parent / guardian name",req:true},{id:q(),type:"email",label:"Email",req:true},{id:q(),type:"phone",label:"Phone number",req:true,sms:false},{id:q(),type:"date",label:T.ask,req:true,role:T.ret?"from":"end",minDays:T.ret?0:30},...(T.ret?[{id:q(),type:"date",label:"Expected return date",req:true,role:"to"}]:[]),{id:q(),type:"long",label:T.why,req:false},{id:q(),type:"file",label:T.doc,req:false},{id:q(),type:"sig",label:"Member’s signature",req:true}];
  D.forms.push({id:fid,title:T.t,status:"active",created:today(),toLead:false,alert:true,kind:"fam",tpl:k,fields});
  const pid=uid("p");D.pages.push({id:pid,kind:"fam",title:T.t,status:"active",created:today(),formId:fid,headline:"AMA "+T.t,desc:T.desc,img:"",fee:0,agree:{on:true,text:T.agree},thanks:T.thanks,redirect:"",notify:true});save();return pid}
P.foTplGo=d=>{mkTpl(d.k);closeSheet();FO.tab="pages";render();toast(`“${FTPL[d.k].t}” is ready. Tap Share to copy its link.`)};
/* ---- send a request form to a family ---- */
const tplPage=k=>{ensureForms();const t=FTPL[k].t;return D.pages.filter(p=>p.title===t&&p.status==="active").sort((a,b)=>(b.created||"").localeCompare(a.created||""))[0]};
const sfLink=(k,s,pid)=>{if(String(k).startsWith("bk:"))return BK_SITE+SQ()+"#bk-"+k.slice(3)+"?"+new URLSearchParams({s:s.id,n:name(s),pn:s.parent||"",e:s.email||"",ph:s.phone||""});const q=new URLSearchParams({s:s.id,n:name(s),pn:s.parent||"",e:s.email||"",ph:s.phone||""});return BK_SITE+SQ()+"#p-"+pid+"?"+q.toString()};
const SFK={inact:{ic:"📝",l:"Inactivation request",v:"end"},freeze:{ic:"⏸️",l:"Freeze request",v:"freeze"}};
const sfItems=s=>{const tt=famT(),out=(stat(s)==="active"?["freeze","inact"]:["inact"]).map(k=>{const p=tplPage(k);return {key:k,k,pid:p?p.id:"",ic:SFK[k].ic,l:SFK[k].l}});
  famPages().filter(p=>p.status==="active"&&!tt.has(p.title)).forEach(p=>out.push({key:p.id,pid:p.id,ic:"🗒️",l:p.title}));
  bcfg().types.filter(t=>t.on).forEach(t=>out.push({key:"bk:"+t.id,ic:"📅",l:"Book: "+t.name}));return out};
P.sfOpen=d=>{const s=byId(d.id),it=sfItems(s);
  sheet(`<h3 style="font-size:22px">Send a form or booking link</h3><p class="mut sm" style="margin:2px 0 12px">They get an email with a link. Their names and contact info are filled in — they just add the rest and sign.</p>
  ${s.email?`<div class="sfto"><span class="mut sm">To</span> <b>${esc(s.email)}</b>${s.parent?` <span class="mut sm">· ${esc(s.parent)}</span>`:""}</div>`:`<p class="err" style="margin:0 0 10px">No email on file. Add one with Edit, or copy the link and text it.</p>`}
  <div class="col" style="gap:8px">${it.map(x=>{const sent=(s.sentForms||[]).filter(y=>y.k===x.key).slice(-1)[0];return `<div class="sfrow"><div><b>${x.ic} ${esc(x.l)}</b>${sent?`<div class="mut sm">Last sent ${fmtD(sent.at.slice(0,10),{month:"short",day:"numeric"})}</div>`:""}</div><span class="row" style="gap:6px"><button class="btn sm" data-a="sfCopy" data-k="${x.key}" data-id="${s.id}">Copy link</button><button class="btn sm pri" data-a="sfSend" data-k="${x.key}" data-id="${s.id}" ${s.email?"":"disabled"}>${sent?"Send again":"Send"}</button></span></div>`}).join("")}</div>
  <p class="mut sm" style="margin:12px 0 0">Make more forms in <a href="#fams" data-sx>Forms</a>.</p>`)};
const sfPid=k=>{if(String(k).startsWith("bk:"))return "";if(FTPL[k]){const p=tplPage(k);return p?p.id:mkTpl(k)}return k};
P.sfCopy=d=>{const s=byId(d.id),u=sfLink(d.k,s,sfPid(d.k));(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Link copied — paste it in a text.")).catch(()=>prompt("Copy this link:",u))};
P.sfSend=async d=>{const s=byId(d.id),k=d.k,bt=String(k).startsWith("bk:")&&bkType(k.slice(3)),pid=sfPid(k),p=pageOf(pid),u=sfLink(k,s,pid),pf=(s.parent||"").trim().split(" ")[0]||"there",tt=bt?"Book "+bt.name:FTPL[k]?FTPL[k].t:p.title,lb=bt?bt.name+" booking":SFK[k]?SFK[k].l:p.title;
  const line=bt?`Pick a time for ${esc(s.first)}’s ${esc(bt.name.toLowerCase())} here. It takes less than a minute.`:SFK[k]?`Here is the form to ${SFK[k].v} ${esc(s.first)}’s membership. It takes about 2 minutes, and you can sign right on your phone.`:`Please fill out “${esc(p.title)}” for ${esc(s.first)}. It only takes a few minutes on your phone.`;
  const body=`<p>Hi ${esc(pf)},</p><p>${line}</p><p style="text-align:center;margin:24px 0"><a href="${esc(u)}" style="background:#121318;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">${bt?"Pick a time":"Open the form"}</a></p><p style="color:#646a78;font-size:13px">If you have any questions, just reply to this email.</p><p>Thank you!<br>${esc(SCHL().name)}</p>`;
  const b=document.querySelector(`[data-a="sfSend"][data-k="${k}"]`);if(b){b.disabled=true;b.textContent="Sending…"}
  try{if(CLOUD)await FB.fs.setDoc(fdoc("outbox","form_"+(pid||k.replace(":","_"))+"_"+s.id+"_"+Date.now()),{...OBX(),to:s.email,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:`${SCHL().name} · ${tt} for ${s.first}`,html:mailHTML({body},null)},by:CS.user?.uid||"",at:nowTs()})}catch(e){console.warn(e);if(b){b.disabled=false;b.textContent="Send"}return toast("Couldn’t send the email.")}
  (s.sentForms||(s.sentForms=[])).push({k,at:nowTs(),to:s.email});logH(s,`Sent “${lb}” form to ${s.email}`);save();closeSheet();render();toast(`Sent to ${s.email}.`)};
P.foTab=d=>{FO.tab=d.t;render()};P.foSt=d=>{FO.st=d.s;render()};
P.foOpen=(d,b,e)=>{if(e.target.closest("button"))return;FO.open=d.id;FO.openType=FO.tab==="pages"?"page":"form";render();scrollTo(0,0)};
P.foBack=()=>{FO.open=null;FO.edit=null;render();scrollTo(0,0)};
P.foGo=d=>{location.hash=d.h};

/* ---- share ---- */
P.foShare=d=>{const base=BK_SITE+SQ(),h=(d.k==="p"?"p-":"f-")+d.id,x=d.k==="p"?pageOf(d.id):formOf(d.id);
  const link=base+"#"+h,emb=`<iframe src="${base}#f-${d.k==="p"?x.formId:d.id}" style="width:100%;min-height:640px;border:0" title="${esc(x.title)}"></iframe>`;
  sheet(`<div class="ch"><h2>Share “${esc(x.title)}”</h2><button class="btn sm" data-sx>Close</button></div>
  <label class="sm" style="font-weight:600">Link — for texts, emails and Instagram<div class="row" style="margin-top:4px"><input class="inp" readonly value="${esc(link)}" style="flex:1" id="shL"><button class="btn" data-a="copy" data-t="shL">Copy</button></div></label>
  <label class="sm" style="font-weight:600">Embed code — paste into your website<div class="row" style="margin-top:4px;align-items:start"><textarea class="inp" readonly id="shE" style="flex:1;min-height:86px;padding:10px;font:13px/1.4 ui-monospace,monospace">${esc(emb)}</textarea><button class="btn" data-a="copy" data-t="shE">Copy</button></div></label>
  <div class="row"><button class="btn blu" data-a="foGo" data-h="${h}" data-sx>Open it here</button></div>
  <p class="mut sm" style="margin:0">Prototype: the link and code start working once we publish Kickly to the web and connect it to Google Sheets. “Open it here” works now.</p>`)};
P.copy=d=>{const el=$("#"+d.t);el.select();(navigator.clipboard?navigator.clipboard.writeText(el.value):Promise.reject()).then(()=>toast("Copied."),()=>{try{document.execCommand("copy");toast("Copied.")}catch(e){toast("Select the text and copy it.")}})};

/* ---- submissions ---- */
function subCard(s,f,showPage,fam){const p=s.pageId&&pageOf(s.pageId),nm=s.vals.n||"(no name)",l=s.leadId&&lead(s.leadId);
  return `<details class="sub"><summary><span class="av">${esc(nm.trim()[0]||"?").toUpperCase()}</span><span class="t"><b>${esc(nm)}</b><small>${fmtD(s.at,{month:"short",day:"numeric",year:"numeric"})} · ${tsTime(s.at)}${showPage&&p?" · "+esc(p.title):""}</small></span>${l?`<span class="tag b">Lead</span>`:""}${p&&p.fee?`<span class="tag ${s.paid?"g":"r"}">${money(s.amount||p.fee)} ${s.paid?"paid":"due"}</span>`:""}</summary>
  <dl class="dl" style="margin:8px 0 4px 46px">${f.fields.filter(q=>q.id!=="n").map(q=>`<dt>${esc(q.label)}</dt><dd>${subVal(q,s.vals[q.id])}</dd>`).join("")}${s.agreed?`<dt>Agreement</dt><dd>✓ Agreed</dd>`:""}${tplOf(f)?reqSubLine(s,f):s.stu&&byId(s.stu)?`<dt>Student</dt><dd><a href="#" data-a="openStu" data-id="${s.stu}">${esc(name(byId(s.stu)))} ›</a></dd>`:""}</dl>
  <div class="row" style="margin:6px 0 4px 46px">${fam?"":l?`<button class="btn sm" data-a="openLead" data-id="${l.id}">Open lead</button>`:`<button class="btn sm" data-a="subLead" data-id="${s.id}">Add to Leads</button>`}${p&&p.fee&&!s.paid?`<button class="btn sm" data-a="subPaid" data-id="${s.id}">Mark paid</button>`:""}<button class="btn sm ghost" data-a="subDel" data-id="${s.id}" style="color:var(--red)">Delete</button></div></details>`}
function csvOf(f,subs){const q=f.fields,row=a=>a.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",");return [row(["Submitted",...q.map(x=>x.label)]),...subs.map(s=>row([s.at.replace("T"," "),...q.map(x=>s.vals[x.id]||"")]))].join("\n")}
P.subCsv=d=>{const f=formOf(d.f),subs=d.p?subsOf("pageId",d.p):subsOf("formId",d.f);sheet(`<div class="ch"><h2>Export</h2><button class="btn sm" data-sx>Close</button></div><p class="mut sm" style="margin:0">Copy this and paste it into Google Sheets or Excel.</p><textarea class="inp" id="csvT" readonly style="min-height:200px;padding:10px;font:12px/1.4 ui-monospace,monospace">${esc(csvOf(f,subs))}</textarea><div class="row"><button class="btn pri sp" data-a="copy" data-t="csvT">Copy</button></div>`)};
function toLead(s){const f=formOf(s.formId),p=s.pageId&&pageOf(s.pageId);const nm=(s.vals.n||"").replace(/[,(].*$/,"").trim().split(/\s+/);const par=f.fields.find(q=>/parent|guardian/i.test(q.label));
  const src=f.fields.find(q=>/hear|find/i.test(q.label));const sv=src?s.vals[src.id]||"":"";const source=/insta/i.test(sv)?"Instagram":/google/i.test(sv)?"Google":/friend|famil|refer/i.test(sv)?"Referral":/walk/i.test(sv)?"Walk-in":/event/i.test(sv)?"Event":"Website";
  const l={id:uid("l"),first:nm[0]||"New",last:nm.slice(1).join(" "),parent:par?s.vals[par.id]||"":"",phone:fVal(f,s,"phone"),email:fVal(f,s,"email"),source,status:"New Lead",trial:"",created:s.at.slice(0,10),notes:(p?p.title+" · ":"")+f.fields.filter(q=>!["name","email","phone"].includes(q.type)&&s.vals[q.id]).map(q=>q.label+": "+s.vals[q.id]).join(" · ")};
  const fq=re=>f.fields.find(q=>re.test(q.label)),dob=fq(/birth/i),ad=fq(/^address/i),apt=fq(/apartment|suite/i),ph=f.fields.find(q=>q.type==="phone"),sg=f.fields.find(q=>q.type==="sig");
  if(dob&&s.vals[dob.id])l.dob=s.vals[dob.id];if(ad&&s.vals[ad.id])l.addr=[s.vals[ad.id],apt&&s.vals[apt.id]].filter(Boolean).join(", ");if(ph&&s.vals[ph.id+"_sms"]==="Yes")l.smsOk=true;
  const PT=pageAgr(p);if(PT&&s.vals._agsig){const at=s.at||nowTs();(l.agr||(l.agr=[])).push({id:uid("g"),title:PT.title,tplId:PT.id,sig:"box",body:agFill(PT.body,l),sent:at.slice(0,10),signed:at.slice(0,10),signedAt:at,signer:l.parent||"",sigImg:s.vals._agsig,via:"form"})}
  else if(f.kind==="trial"&&sg&&s.vals[sg.id]){const at=s.at||nowTs();l.agr=[{id:uid("g"),title:(p&&p.waiver)||"Liability waiver",sig:"box",body:p&&p.wbody?agFill(p.wbody,Object.assign({},l,{dob:l.dob})):(p&&p.desc)||"",sent:at.slice(0,10),signed:at.slice(0,10),signedAt:at,signer:l.parent||"",sigImg:s.vals[sg.id],via:"form"}]}
  D.L.unshift(l);s.leadId=l.id;return l}
P.subLead=d=>{const s=D.subs.find(x=>x.id===d.id);const l=toLead(s);save();render();toast(name(l)+" added to Leads.")};
P.subPaid=d=>{const s=D.subs.find(x=>x.id===d.id);s.paid=true;save();render();toast("Marked paid.",()=>{s.paid=false})};
P.subDel=d=>{const i=D.subs.findIndex(x=>x.id===d.id),[s]=D.subs.splice(i,1);save();render();toast("Deleted.",()=>D.subs.splice(i,0,s))};

/* ---- details ---- */
function formDetail(id){const f=formOf(id);if(!f){FO.open=null;return V.forms()}const subs=subsOf("formId",id);
  return [f.title,`<div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="foBack">‹ Back</button><span class="tag ${f.status==="active"?"g":"n"}">${f.status==="active"?"Active":"Off"}</span></div>
  <div class="grid2"><div class="card"><div class="ch"><h2>${subs.length} answers</h2>${subs.length?`<button class="btn sm" data-a="subCsv" data-f="${f.id}">Export</button>`:""}</div>${subs.map(s=>subCard(s,f,true)).join("")||'<p class="empty">No answers yet.</p>'}</div>
  <div class="card"><div class="ch"><h2>Questions</h2></div><div class="list">${f.fields.map(q=>`<div class="li"><div class="t"><b>${esc(q.label)}${q.req?' <span class="req">*</span>':""}</b><small>${ftName(q.type)}</small></div></div>`).join("")}</div>
    <p class="mut sm">${f.toLead?"New answers are added to Leads automatically.":"Answers are not added to Leads."}</p>
    <p class="mut sm" style="margin:0">Used on: ${D.pages.filter(p=>p.formId===f.id).map(p=>esc(p.title)).join(", ")||"no landing page yet"}</p></div></div>`,
  `<button class="btn" data-a="foShare" data-id="${f.id}" data-k="f">Share</button><button class="btn" data-a="foGo" data-h="f-${f.id}">Open</button><button class="btn pri" data-a="editForm" data-id="${f.id}">Edit</button>`]}
function pageDetail(id){const p=pageOf(id);if(!p){FO.open=null;return V.forms()}const f=formOf(p.formId),subs=subsOf("pageId",id);const paid=subs.filter(s=>s.paid).length;
  return [p.title,`<div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="foBack">‹ Back</button><span class="tag ${p.status==="active"?"g":"n"}">${p.status==="active"?"Active":"Off"}</span><span class="mut sm">Form: ${esc(f?.title||"—")}${p.fee?" · "+money(p.fee)+" fee":""}${p.agree.on?" · agreement":""}</span></div>
  ${p.fee?`<div class="kpis"><div class="kpi"><b>${subs.length}</b><span>Sign-ups</span></div><div class="kpi g"><b>${money(paid*p.fee)}</b><span>Paid</span></div><div class="kpi r"><b>${money((subs.length-paid)*p.fee)}</b><span>Still due</span></div></div>`:""}
  <div class="card"><div class="ch"><h2>${subs.length} sign-ups</h2>${subs.length&&f?`<button class="btn sm" data-a="subCsv" data-f="${f.id}" data-p="${p.id}">Export</button>`:""}</div>${f?subs.map(s=>subCard(s,f)).join(""):""}${subs.length?"":'<p class="empty">No sign-ups yet. Share the link to get started.</p>'}</div>`,
  `<button class="btn" data-a="foShare" data-id="${p.id}" data-k="p">Share</button><button class="btn" data-a="foGo" data-h="k-${p.id}">Kiosk</button><button class="btn" data-a="foGo" data-h="p-${p.id}">Open</button><button class="btn pri" data-a="editPage" data-id="${p.id}">Edit</button>`]}

/* ---- form editor ---- */
P.newForm=()=>{FO.edit={kind:"form",x:{id:"",title:"",status:"active",toLead:true,fields:[{id:"n",type:"name",label:"Name",req:true},{id:uid("q"),type:"email",label:"Email",req:true},{id:uid("q"),type:"phone",label:"Phone number",req:true,sms:true}]}};render();scrollTo(0,0)};
P.editForm=d=>{FO.edit={kind:"form",x:JSON.parse(JSON.stringify(formOf(d.id)))};render();scrollTo(0,0)};
function formEditor(){const x=FO.edit.x;
  return [x.id?"Edit form":"New form",`<div class="grid2"><div class="col">
  <div class="card"><label class="sm" style="font-weight:600;display:grid;gap:4px">Form name <span class="req" style="display:none"></span><input data-in="feTitle" value="${esc(x.title)}" placeholder="e.g. Free Trial Inquiry"></label>
    <div class="row" style="margin-top:12px"><label class="chk"><input type="checkbox" data-ch="feLead" ${x.toLead?"checked":""}> Add people who answer to Leads</label><label class="chk sp"><input type="checkbox" data-ch="feOn" ${x.status==="active"?"checked":""}> Active</label></div></div>
  <div class="card"><div class="ch"><h2>Questions</h2></div><div id="feQs">${feQs()}</div>
    <div class="row" style="margin-top:10px"><select id="feNewT" aria-label="Question type" style="width:auto;flex:1">${FT.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}<option value="bday">🎂 Birthday</option><option value="addr">🏠 Address</option></select><button class="btn blu" data-a="feAdd">+ Add question</button></div></div>
  </div><div class="col" style="position:sticky;top:84px"><div class="card"><div class="ch"><h2>Live preview</h2></div><div class="pubwrap" id="fePrev">${pubFormHTML(x,{preview:true})}</div></div></div></div>
  <div class="row" style="margin-top:16px"><button class="btn" data-a="foBack">Cancel</button>${x.id?`<button class="btn ghost" style="color:var(--red)" data-a="delForm">Delete</button>`:""}<button class="btn pri sp" data-a="feSave">${x.id?"Save":"Create form"}</button></div>`]}
function feQs(){const x=FO.edit.x;return x.fields.map((q,i)=>`<div class="qrow">
  <div class="qm"><button class="btn sm ghost" data-a="feMv" data-i="${i}" data-n="-1" ${i<1?"disabled":""} aria-label="Move up">↑</button><button class="btn sm ghost" data-a="feMv" data-i="${i}" data-n="1" ${i>=x.fields.length-1?"disabled":""} aria-label="Move down">↓</button></div>
  <div class="qb"><div class="row"><input data-in="feLab" data-i="${i}" value="${esc(q.label)}" aria-label="Question" style="flex:1"><span class="tag n">${ftName(q.type)}</span></div>
   ${q.type==="select"?`<input data-in="feOpts" data-i="${i}" value="${esc((q.opts||[]).join(", "))}" placeholder="Choices, separated by commas" aria-label="Choices" style="margin-top:6px">`:""}
   <div class="row" style="margin-top:6px">${q.type==="name"?'<span class="mut sm">Always required</span>':`<label class="chk sm"><input type="checkbox" data-ch="feReq" data-i="${i}" ${q.req?"checked":""}> Required</label>`}${q.type==="phone"?`<label class="chk sm"><input type="checkbox" data-ch="feSms" data-i="${i}" ${q.sms?"checked":""}> Ask “Text me updates”</label>`:""}${q.type==="name"?"":`<button class="btn sm ghost sp" style="color:var(--red)" data-a="feRm" data-i="${i}" aria-label="Remove question">Remove</button>`}</div></div></div>`).join("")}
const feRe=()=>{$("#fePrev").innerHTML=pubFormHTML(FO.edit.x,{preview:true})};
IN.feTitle=t=>{FO.edit.x.title=t.value;feRe()};IN.feLab=t=>{FO.edit.x.fields[+t.dataset.i].label=t.value;feRe()};IN.feOpts=t=>{FO.edit.x.fields[+t.dataset.i].opts=t.value.split(",").map(s=>s.trim()).filter(Boolean);feRe()};
IN.feReq=t=>{FO.edit.x.fields[+t.dataset.i].req=t.checked;feRe()};IN.feSms=t=>{FO.edit.x.fields[+t.dataset.i].sms=t.checked;feRe()};IN.feLead=t=>FO.edit.x.toLead=t.checked;IN.feOn=t=>FO.edit.x.status=t.checked?"active":"off";
P.feAdd=()=>{const t=$("#feNewT").value;
  /* ready-made questions: they fill the lead's birthday and address */
  if(t==="bday"||t==="addr"){const F=FO.edit.x.fields;if(t==="bday")F.push({id:uid("q"),type:"date",label:"Birthday",req:true});else F.push({id:uid("q"),type:"text",label:"Address",req:true},{id:uid("q"),type:"text",label:"Apartment / suite number (optional)",req:false});$("#feQs").innerHTML=feQs();feRe();return}FO.edit.x.fields.push({id:uid("q"),type:t,label:t==="yesno"?"Yes or no?":t==="check"?"I agree":ftName(t),req:false,opts:t==="select"?["Option 1","Option 2"]:undefined});$("#feQs").innerHTML=feQs();feRe();const ins=document.querySelectorAll("[data-in=feLab]");ins[ins.length-1].select()};
P.feRm=d=>{FO.edit.x.fields.splice(+d.i,1);$("#feQs").innerHTML=feQs();feRe()};
P.feMv=d=>{const a=FO.edit.x.fields,i=+d.i,j=i+ +d.n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];$("#feQs").innerHTML=feQs();feRe()};
P.feSave=()=>{const x=FO.edit.x;if(!x.title.trim())return toast("Please give the form a name.");if(x.fields.some(q=>!q.label.trim()))return toast("Every question needs words.");
  if(x.id){const i=D.forms.findIndex(f=>f.id===x.id);D.forms[i]=x}else{x.id=uid("f");x.created=today();D.forms.unshift(x)}save();FO.edit=null;FO.open=x.id;FO.openType="form";FO.tab="forms";render();toast("Form saved.")};
P.delForm=()=>{const x=FO.edit.x;if(D.pages.some(p=>p.formId===x.id))return toast("This form is used on a landing page. Change that page first.");sheet(`<h3 style="font-size:22px">Delete “${esc(x.title)}”?</h3><p class="mut" style="margin:0">Its ${subsOf("formId",x.id).length} answers will be deleted too.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="delFormGo" data-go>Delete</button></div>`)};
P.delFormGo=()=>{const id=FO.edit.x.id;D.forms=D.forms.filter(f=>f.id!==id);D.subs=D.subs.filter(s=>s.formId!==id);save();closeSheet();FO.edit=null;FO.open=null;render();toast("Form deleted.")};

/* ==== Forms (family request forms, separate from Lead Capture) ==== */
const famT=()=>new Set(Object.values(FTPL).map(t=>t.t));
const isFamF=f=>!!f&&(f.kind==="fam"||(!f.toLead&&famT().has(f.title)));
const isFamP=p=>!!p&&(p.kind==="fam"||isFamF(formOf(p.formId)));
const famPages=()=>{ensureForms();return D.pages.filter(isFamP)};
const FF={open:null,ed:null};
const FFT=[["text","Short answer","✏️"],["long","Paragraph","📄"],["date","Date","📅"],["select","Dropdown","🔽"],["yesno","Yes / No","☑️"],["check","Checkbox","✔️"],["email","Email","✉️"],["phone","Phone","📞"],["number","Number","#"],["file","File upload","📎"],["sig","Signature","✍️"]];
V.fams=()=>{ensureForms();if(FF.ed)return ffEditor();if(FF.open&&pageOf(FF.open))return ffDetail(FF.open);FF.open=null;
  const L=famPages().sort((a,b)=>(a.status==="active"?0:1)-(b.status==="active"?0:1)||(b.created||"").localeCompare(a.created||""));
  const card=p=>{const f=formOf(p.formId),n=subsOf("pageId",p.id).length,last=subsOf("pageId",p.id)[0];
    return `<div class="li lib foli" data-a="ffOpen" data-id="${p.id}" style="padding:14px 8px"><div class="t"><b style="font-size:17px">${esc(p.title)}</b><small>${f?f.fields.length+" questions":""}${last?" · last answer "+fmtD(last.at.slice(0,10),{month:"short",day:"numeric"}):""}${p.status!=="active"?" · Off":""}</small></div><span class="tag ${n?"b":"n"}">${n} answers</span>
    <span class="row fobtn"><button class="btn sm" data-a="foShare" data-id="${p.id}" data-k="p">Share</button><button class="btn sm" data-a="ffEdit" data-id="${p.id}">Edit</button></span></div>`};
  return ["Forms",`<p class="mut" style="margin:-4px 0 14px">Forms for current families — freeze and inactivation requests, permission slips, surveys. Answers stay here and never go to Leads. To send one to a family, open the student and tap <b>📨 Send form</b>.</p>
  <div class="card">${L.length?`<div class="list">${L.map(card).join("")}</div>`:`<div class="empty" style="padding:28px 10px"><p style="margin:0 0 12px">No forms yet.</p><div class="row" style="justify-content:center"><button class="btn" data-a="ffTpl">Start from a template</button><button class="btn pri" data-a="ffNew">+ New form</button></div></div>`}</div>`,
  `<button class="btn" data-a="ffTpl">+ From template</button><button class="btn pri" data-a="ffNew">+ New form</button>`]};
function ffDetail(id){const p=pageOf(id),f=formOf(p.formId),subs=subsOf("pageId",id);
  return [p.title,`<div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="ffBack">‹ Back</button><span class="tag ${p.status==="active"?"g":"n"}">${p.status==="active"?"Active":"Off"}</span><span class="mut sm">${f?f.fields.length+" questions":""}${p.agree.on?" · agreement":""}${p.notify?" · emails you new answers":""}</span></div>
  <div class="card"><div class="ch"><h2>${subs.length} answers</h2>${subs.length&&f?`<button class="btn sm" data-a="subCsv" data-f="${f.id}" data-p="${p.id}">Export</button>`:""}</div>${f?subs.map(s=>subCard(s,f,false,true)).join(""):""}${subs.length?"":'<p class="empty">No answers yet. Tap Share to copy the link, or send it from a student’s profile.</p>'}</div>`,
  `<button class="btn" data-a="foShare" data-id="${p.id}" data-k="p">Share</button><button class="btn" data-a="foGo" data-h="p-${p.id}">Open</button><button class="btn pri" data-a="ffEdit" data-id="${p.id}">Edit</button>`]}
P.ffOpen=d=>{FF.open=d.id;render();scrollTo(0,0)};P.ffBack=()=>{FF.open=null;FF.ed=null;render();scrollTo(0,0)};
P.ffTpl=()=>sheet(`<h3 style="font-size:22px">Start from a template</h3><p class="mut sm" style="margin:2px 0 10px">Comes with the policy, an “I agree” box and a signature. You can change anything after.</p><div class="col" style="gap:8px">${Object.entries(FTPL).map(([k,T])=>`<button class="btn" data-a="ffTplGo" data-k="${k}" style="justify-content:flex-start">${k==="freeze"?"⏸️":"📝"} ${esc(T.t)}</button>`).join("")}</div>`);
P.ffTplGo=d=>{const pid=mkTpl(d.k);closeSheet();FF.open=null;FF.ed={f:JSON.parse(JSON.stringify(formOf(pageOf(pid).formId))),p:JSON.parse(JSON.stringify(pageOf(pid)))};render();scrollTo(0,0);toast("Template added. Change anything, then Save.")};
P.ffNew=()=>{FF.ed={f:{id:"",title:"",status:"active",toLead:false,alert:true,kind:"fam",fields:[{id:"n",type:"name",label:"Student’s name",req:true},{id:uid("q"),type:"text",label:"Parent / guardian name",req:true},{id:uid("q"),type:"email",label:"Email",req:true},{id:uid("q"),type:"phone",label:"Phone number",req:false}]},
  p:{id:"",title:"",status:"active",formId:"",headline:"",desc:"",img:"",fee:0,agree:{on:false,text:"I have read and agree to the above."},thanks:"Thank you! We received your answers.",redirect:"",notify:true,kind:"fam"}};render();scrollTo(0,0);setTimeout(()=>{const t=$("[data-in=ffT]");t&&t.focus()},50)};
P.ffEdit=d=>{const p=pageOf(d.id);FF.ed={f:JSON.parse(JSON.stringify(formOf(p.formId))),p:JSON.parse(JSON.stringify(p))};render();scrollTo(0,0)};
const ffPrevHTML=()=>{const {f,p}=FF.ed;return `<div class="ppage ffprev"><div class="pin"><h1>${esc(p.headline||f.title||"Form name")}</h1>${p.desc?`<div class="pdesc">${cleanHTML(p.desc)}</div>`:""}${pubFormHTML(f,{page:p,preview:true})}</div></div>`};
const ffRe=()=>{const e=$("#ffPrev");if(e)e.innerHTML=ffPrevHTML()};
function ffQs(){const a=FF.ed.f.fields;return a.map((q,i)=>`<div class="ffq"><div class="ffqh"><span class="tag n">${(FFT.find(t=>t[0]===q.type)||[,"Name"])[1]}</span><span class="sp"></span><button class="btn sm ghost" data-a="ffMv" data-i="${i}" data-n="-1" ${i<1?"disabled":""} aria-label="Move up">↑</button><button class="btn sm ghost" data-a="ffMv" data-i="${i}" data-n="1" ${i>=a.length-1?"disabled":""} aria-label="Move down">↓</button>${q.type==="name"?"":`<button class="btn sm ghost" data-a="ffRm" data-i="${i}" aria-label="Remove question" style="color:var(--red)">✕</button>`}</div>
  <input data-in="ffLab" data-i="${i}" value="${esc(q.label)}" placeholder="Type your question" aria-label="Question">
  ${q.type==="select"?`<input data-in="ffOpt" data-i="${i}" value="${esc((q.opts||[]).join(", "))}" placeholder="Choices, separated by commas" aria-label="Choices" style="margin-top:6px">`:""}
  ${q.type==="date"?(()=>{const f=FF.ed.f,r=qRole(f,q),md=qMinDays(f,q);return `<div class="row sm" style="margin-top:6px;gap:6px;align-items:center;flex-wrap:nowrap"><span class="mut">Earliest date</span><input type="number" min="0" data-in="ffMin" data-i="${i}" value="${md??""}" placeholder="any" style="width:72px;padding:4px 8px"><span class="mut">days from today</span></div>${r?`<p class="sm" style="margin:6px 0 0;color:var(--blue,#1d4ed8)">${{end:"📝 The student becomes inactive on this date automatically.",from:"⏸️ The freeze starts on this date automatically.",to:"▶️ The freeze ends on this date automatically (up to 3 months)."}[r]}</p>`:""}`})():""}
  ${q.type==="name"?'<p class="mut sm" style="margin:6px 0 0">Always required — answers are listed by this name.</p>':`<label class="chk sm" style="margin-top:6px"><input type="checkbox" data-ch="ffReq" data-i="${i}" ${q.req?"checked":""}> Required</label>`}</div>`).join("")}
function ffEditor(){const {f,p}=FF.ed;
  return [p.id?"Edit form":"New form",`<div class="grid2 ffgrid"><div class="col">
  <div class="card form"><label><span>Form name <span class="req">*</span></span><input data-in="ffT" value="${esc(f.title)}" placeholder="e.g. Field Trip Permission"></label><label class="chk"><input type="checkbox" data-ch="ffOn" ${p.status==="active"?"checked":""}> Active — families can open the link</label></div>
  <div class="card form"><div class="ch" style="margin:0"><h2>Intro or policy <span class="mut sm" style="font-weight:400">(optional)</span></h2></div>
    <div class="mcard"><div class="tb"><button data-a="ffCmd" data-c="bold"><b>B</b></button><button data-a="ffCmd" data-c="italic"><i>I</i></button><button data-a="ffCmd" data-c="underline"><u>U</u></button><span class="sep"></span><button data-a="ffCmd" data-c="insertUnorderedList">•≡</button></div><div class="ed" id="ffD" contenteditable="true" data-in="ffD" data-ph="What should families know before they fill this in?" style="min-height:90px">${cleanHTML(p.desc)}</div></div></div>
  <div class="card"><div class="ch"><h2>Questions</h2></div><div id="ffQs" class="col" style="gap:10px">${ffQs()}</div>
    <p class="sm" style="font-weight:600;margin:16px 0 8px">Add a question</p><div class="ffadd">${FFT.map(([t,l,e])=>`<button class="btn sm" data-a="ffAdd" data-t="${t}"><span>${e}</span> ${l}</button>`).join("")}<button class="btn sm" data-a="ffAdd" data-t="bday"><span>🎂</span> Birthday</button><button class="btn sm" data-a="ffAdd" data-t="addr"><span>🏠</span> Address</button></div></div>
  <div class="card form"><div class="ch" style="margin:0"><h2>Finish</h2></div>
    <label class="chk"><input type="checkbox" data-ch="ffAg" ${p.agree.on?"checked":""}> Ask them to check “I agree”</label>
    ${p.agree.on?`<label>Agreement text<textarea data-in="ffAgT">${esc(p.agree.text)}</textarea></label>`:""}
    <label>Thank-you message<textarea data-in="ffTy">${esc(p.thanks)}</textarea></label>
    <label class="chk"><input type="checkbox" data-ch="ffNo" ${p.notify?"checked":""}> Email me when someone answers</label></div>
  </div><div class="col ffpv"><div class="card"><div class="ch"><h2>Live preview</h2></div><div class="pubwrap" id="ffPrev">${ffPrevHTML()}</div></div></div></div>
  <div class="row" style="margin-top:16px"><button class="btn" data-a="ffBack">Cancel</button>${p.id?`<button class="btn ghost" style="color:var(--red)" data-a="ffDel">Delete</button>`:""}<button class="btn pri sp" data-a="ffSave">${p.id?"Save":"Create form"}</button></div>`]}
IN.ffT=t=>{FF.ed.f.title=t.value;ffRe()};IN.ffD=t=>{FF.ed.p.desc=t.innerHTML;ffRe()};IN.ffLab=t=>{FF.ed.f.fields[+t.dataset.i].label=t.value;ffRe()};IN.ffOpt=t=>{FF.ed.f.fields[+t.dataset.i].opts=t.value.split(",").map(s=>s.trim()).filter(Boolean);ffRe()};
IN.ffMin=t=>{FF.ed.f.fields[+t.dataset.i].minDays=t.value===""?"":+t.value};IN.ffReq=t=>{FF.ed.f.fields[+t.dataset.i].req=t.checked;ffRe()};IN.ffOn=t=>{FF.ed.p.status=t.checked?"active":"off"};IN.ffAgT=t=>{FF.ed.p.agree.text=t.value;ffRe()};IN.ffTy=t=>{FF.ed.p.thanks=t.value};IN.ffNo=t=>{FF.ed.p.notify=t.checked};
IN.ffAg=t=>{FF.ed.p.agree.on=t.checked;render()};
P.ffCmd=d=>{$("#ffD").focus();document.execCommand(d.c,false,null);FF.ed.p.desc=$("#ffD").innerHTML;ffRe()};
const ffQsRe=()=>{$("#ffQs").innerHTML=ffQs();ffRe()};
P.ffAdd=d=>{const t=d.t,a=FF.ed.f.fields;if(t==="bday"||t==="addr"){if(t==="bday")a.push({id:uid("q"),type:"date",label:"Birthday",req:true});else a.push({id:uid("q"),type:"text",label:"Address",req:true},{id:uid("q"),type:"text",label:"Apartment / suite number (optional)",req:false});ffQsRe();return}a.push({id:uid("q"),type:t,label:t==="sig"?"Parent / guardian signature":t==="yesno"?"":t==="check"?"I agree":t==="file"?"Attach a file":"",req:t==="sig",opts:t==="select"?["Option 1","Option 2"]:undefined});ffQsRe();const ins=document.querySelectorAll("[data-in=ffLab]"),el=ins[ins.length-1];el.scrollIntoView({block:"center",behavior:"smooth"});el.focus();el.select()};
P.ffRm=d=>{FF.ed.f.fields.splice(+d.i,1);ffQsRe()};
P.ffMv=d=>{const a=FF.ed.f.fields,i=+d.i,j=i+ +d.n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];ffQsRe()};
P.ffSave=()=>{const {f,p}=FF.ed;if(!f.title.trim())return toast("Please give the form a name.");if(f.fields.some(q=>!q.label.trim()))return toast("Every question needs words.");
  f.kind="fam";f.toLead=false;f.alert=!!p.notify;f.status=p.status;p.kind="fam";p.title=f.title.trim();p.headline=p.headline&&p.id?p.headline:p.title;p.desc=cleanHTML(p.desc);
  if(!f.id){f.id=uid("f");f.created=today();D.forms.unshift(f)}else D.forms[D.forms.findIndex(x=>x.id===f.id)]=f;
  p.formId=f.id;if(!p.id){p.id=uid("p");p.created=today();D.pages.unshift(p)}else D.pages[D.pages.findIndex(x=>x.id===p.id)]=p;
  save();FF.ed=null;FF.open=p.id;render();scrollTo(0,0);toast("Form saved. Tap Share to copy its link.")};
P.ffDel=()=>{const {p}=FF.ed;sheet(`<h3 style="font-size:22px">Delete “${esc(p.title)}”?</h3><p class="mut" style="margin:0">Its ${subsOf("pageId",p.id).length} answers will be deleted too. Links already sent will stop working.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="ffDelGo">Delete</button></div>`)};
P.ffDelGo=()=>{const {f,p}=FF.ed;D.pages=D.pages.filter(x=>x.id!==p.id);if(!D.pages.some(x=>x.formId===f.id)){D.forms=D.forms.filter(x=>x.id!==f.id);D.subs=D.subs.filter(s=>s.formId!==f.id)}else D.subs=D.subs.filter(s=>s.pageId!==p.id);save();closeSheet();FF.ed=null;FF.open=null;render();toast("Form deleted.")};

/* ---- request forms → automatic freeze / inactivation ---- */
const tplOf=f=>!f?"":(f.tpl||Object.keys(FTPL).find(k=>FTPL[k].t===f.title&&isFamF(f))||"");
const qRole=(f,q)=>{if(q.role)return q.role;if(q.type!=="date")return "";const k=tplOf(f);if(k==="inact"&&q.label===FTPL.inact.ask)return "end";if(k==="freeze")return q.label===FTPL.freeze.ask?"from":/return/i.test(q.label)?"to":"";return ""};
const qMinDays=(f,q)=>q.minDays!=null&&q.minDays!==""?+q.minDays:({end:30,from:0}[qRole(f,q)]??null);
const DROP_GUESS=[[/mov|relocat|address/i,"Moved away"],[/cost|money|afford|tuition|price|financ/i,"Cost"],[/schedul|time|busy|conflict/i,"Schedule conflict"],[/injur|medic|health|doctor|sick/i,"Injury / health"],[/interest|bored|motivat/i,"Lost interest"],[/sport|soccer|basket|swim|activit|other class/i,"Switched activity"]];
const guessDrop=t=>(DROP_GUESS.find(([r])=>r.test(t||""))||[,"Other"])[1];
const nrm=x=>String(x||"").toLowerCase().replace(/[,(].*$/,"").replace(/[^a-z]/g,"");
function matchStu(nm,em,ph,sid){const n=nrm(nm);if(!n)return null;const L=D.S.filter(s=>!isStaffProg(s.prog));let c=L.filter(s=>nrm(s.first+" "+s.last)===n);
  const fam=s=>(em&&s.email&&s.email.toLowerCase()===em.toLowerCase())||(ph&&s.phone&&normPhone(s.phone)===normPhone(ph));
  if(c.length>1)c=c.filter(fam);if(c.length===1)return c[0];
  const base=sid&&byId(sid);let F=(base?[base,...sibsOf(base)]:L.filter(fam)).filter(s=>nrm(s.first)===n);return F.length===1?F[0]:null}
function applyReq(sub,f,k,st){const get=r=>{const q=f.fields.find(q=>qRole(f,q)===r);return q?sub.vals[q.id]||"":""},lq=f.fields.find(q=>q.type==="long"),why=lq?sub.vals[lq.id]||"":"";
  if(k==="inact"){const d=get("end")||addDays(today(),30);st.offPlan={date:d,why,sub:sub.id,at:today()};logH(st,`Inactivation form received — becomes inactive on ${fmtD(d)}`)}
  else{const from=get("from")||today(),to=get("to"),days=to?Math.round((parseD(to)-parseD(from))/864e5):0,m=memOf(st),ext=days&&m&&+m.len>0&&memEnd(st)>=from?days:0;
    st.freeze={from,to,why:"Freeze request form",note:why,ext,sub:sub.id};if(ext)st.mEnd=addDays(memEnd(st),ext);(st.freezes||(st.freezes=[])).push(st.freeze);
    logH(st,`Freeze request form received — frozen ${fmtD(from)}${to?" to "+fmtD(to):""}${ext?` · agreement extended ${ext} days`:""}`)}}
function autoReq(){if(CLOUD&&(!CS.staff||!CS.loaded.has("students")||!CS.loaded.has("submissions")))return;let ch=false;
  (D.subs||[]).forEach(sub=>{if(sub.apl)return;const f=formOf(sub.formId),k=tplOf(f);if(!k)return;
    const names=f.fields.filter(q=>q.type==="name"||/child.?s name/i.test(q.label)).map(q=>sub.vals[q.id]).filter(Boolean),em=fVal(f,sub,"email"),ph=fVal(f,sub,"phone"),ids=[],miss=[];
    names.forEach((nm,i)=>{const st=i===0&&sub.stu&&byId(sub.stu)?byId(sub.stu):matchStu(nm,em,ph,sub.stu);if(st){if(!ids.includes(st.id))ids.push(st.id)}else miss.push(nm)});
    ids.forEach(id=>applyReq(sub,f,k,byId(id)));sub.apl={at:nowTs(),ids,miss};ch=true});
  if(autoThaw())ch=true;if(ch){save();if(!isPubH(location.hash.slice(1)))try{render()}catch(e){}}}
setInterval(()=>{try{if(autoThaw()){save();if(!isPubH(location.hash.slice(1)))render()}}catch(e){}},36e5);
function reqBan(s){const t=today(),o=s.offPlan,z=s.freeze,out=[];
  if(o&&!o.done&&stat(s)!=="inactive")out.push(`<div class="rqban"><b>📝 Leaving ${fmtD(o.date,{month:"short",day:"numeric",year:"numeric"})}</b><span>${o.sub?"Inactivation form":"Scheduled"}${o.why?" · “"+esc(o.why.slice(0,80))+"”":""}. Becomes inactive automatically.</span><span class="row" style="gap:6px;margin-left:auto"><button class="btn sm" data-a="rqOffEdit" data-id="${s.id}">Change date</button><button class="btn sm" data-a="rqOffCancel" data-id="${s.id}">Cancel</button></span></div>`);
  if(z&&!z.ended&&(z.started||z.from>t))out.push(`<div class="rqban b"><b>${z.started?"❄ Frozen":"⏸️ Freeze scheduled"}</b><span>${fmtD(z.from,{month:"short",day:"numeric"})} → ${z.to?fmtD(z.to,{month:"short",day:"numeric",year:"numeric"}):"no return date"}${z.sub?" · from the freeze form":""}${z.ext?` · agreement +${z.ext} days`:""}. ${z.to?"Unfreezes automatically.":""}</span><span class="row" style="gap:6px;margin-left:auto">${isBoss()?`<button class="btn sm" data-a="prOpen" data-id="${s.id}" data-mode="leave">Credit unused days</button>${z.to?`<button class="btn sm" data-a="prOpen" data-id="${s.id}" data-mode="back">Prorate return</button>`:""}`:""}<button class="btn sm" data-a="rqFzEdit" data-id="${s.id}">Change dates</button>${z.started?"":`<button class="btn sm" data-a="rqFzCancel" data-id="${s.id}">Cancel</button>`}</span></div>`);
  return out.join("")}
P.rqOffEdit=d=>{const s=byId(d.id);sheet(`<h3 style="font-size:22px">Change ${esc(s.first)}’s last day</h3><form class="form" data-form="rqOffGo" data-id="${s.id}"><label>Becomes inactive on<input type="date" name="d" value="${s.offPlan.date}" required></label><div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Save</button></div></form>`)};
P.rqOffGo=f=>{const s=byId(f.dataset.id);if(!f.d.value)return;s.offPlan.date=f.d.value;logH(s,`Inactivation date changed to ${fmtD(f.d.value)}`);autoThaw();save();closeSheet();render();toast("Saved.")};
P.rqOffCancel=d=>{const s=byId(d.id),old=s.offPlan;s.offPlan=null;logH(s,"Scheduled inactivation cancelled");save();render();toast(`${s.first} will stay active.`,()=>{s.offPlan=old;save();render()})};
P.rqFzEdit=d=>{const s=byId(d.id),z=s.freeze;sheet(`<h3 style="font-size:22px">Change ${esc(s.first)}’s freeze</h3><form class="form" data-form="rqFzGo" data-id="${s.id}"><div class="two"><label>Freeze from<input type="date" name="from" value="${z.from}" ${z.started?"disabled":""}></label><label>Back on<input type="date" name="to" value="${z.to||""}"></label></div>${z.ext?`<p class="mut sm" style="margin:0">The agreement end date moves with the number of frozen days.</p>`:""}<p class="err" id="rqErr"></p><div class="row"><button type="button" class="btn sp" data-sx>Cancel</button><button class="btn pri">Save</button></div></form>`)};
P.rqFzGo=f=>{const s=byId(f.dataset.id),z=s.freeze,from=z.started?z.from:(f.from.value||z.from),to=f.to.value;if(to&&to<=from)return $("#rqErr").textContent="“Back on” must be after the freeze date.";
  if(z.ext){const nd=to?Math.round((parseD(to)-parseD(from))/864e5):0;s.mEnd=addDays(s.mEnd||memEnd(s),nd-z.ext);z.ext=nd}z.from=from;z.to=to;logH(s,`Freeze changed: ${fmtD(from)}${to?" to "+fmtD(to):""}`);autoThaw();save();closeSheet();render();toast("Saved.")};
P.rqFzCancel=d=>{const s=byId(d.id),z=s.freeze;if(z.ext&&s.mEnd)s.mEnd=addDays(s.mEnd,-z.ext);z.ext=0;z.ended=today();z.cancel=1;logH(s,"Scheduled freeze cancelled");save();render();toast("Freeze cancelled.")};
const reqSubLine=(sub,f)=>{if(!tplOf(f))return "";const a=sub.apl;if(!a)return `<dt>Student</dt><dd class="mut">Will be matched shortly…</dd>`;
  return `<dt>Applied to</dt><dd>${a.ids.map(id=>byId(id)?`<a href="#" data-a="openStu" data-id="${id}">${esc(name(byId(id)))} ›</a>`:"").join(", ")||"—"}${a.miss.map(nm=>`<div style="margin-top:4px"><span style="color:var(--red)">Couldn’t find “${esc(nm)}”.</span> <select data-ch="rqPick" data-id="${sub.id}" data-n="${esc(nm)}" style="width:auto;padding:4px 8px"><option value="">Apply to…</option>${D.S.filter(s=>stat(s)!=="inactive"&&!isStaffProg(s.prog)).sort((x,y)=>name(x).localeCompare(name(y))).map(s=>`<option value="${s.id}">${esc(name(s))}</option>`).join("")}</select></div>`).join("")}</dd>`};
IN.rqPick=t=>{const sub=D.subs.find(x=>x.id===t.dataset.id),st=byId(t.value);if(!sub||!st)return;applyReq(sub,formOf(sub.formId),tplOf(formOf(sub.formId)),st);sub.apl.ids.push(st.id);sub.apl.miss=sub.apl.miss.filter(n=>n!==t.dataset.n);autoThaw();save();render();toast(`Applied to ${name(st)}.`)};

/* ---- prorate + account credit ---- */
const crOf=s=>Math.round((+s.credit||0)*100)/100;
function crAdd(s,amt,note){s.credit=Math.round(((+s.credit||0)+amt)*100)/100;(s.crLog||(s.crLog=[])).push({at:nowTs(),amt,note,by:who()});logH(s,`${amt>=0?"Credit added":"Credit used"} ${money2(Math.abs(amt))}${note?" · "+note:""}`)}
const dimOf=d=>{const x=parseD(d);return new Date(x.getFullYear(),x.getMonth()+1,0).getDate()};
const eomOf=d=>d.slice(0,8)+String(dimOf(d)).padStart(2,"0");
const PR={};
function prCalc(){const mode=PR.mode,d=PR.d,rate=+PR.rate||0;if(!d)return null;const dim=dimOf(d),day=+d.slice(8,10);let end=eomOf(d),days=dim-day+1;
  if(mode==="leave"&&PR.back&&PR.back>d&&PR.back.slice(0,7)===d.slice(0,7)){days=Math.round((parseD(PR.back)-parseD(d))/864e5);end=addDays(PR.back,-1)}
  return {dim,days,end,amt:Math.round(rate/dim*days*100)/100}}
function prBody(){const r=prCalc(),s=byId(PR.sid),back=PR.mode==="back";
  return r?`<div class="prres"><small>${back?"Charge for":"Credit for unused days"} · ${fmtD(PR.d,{month:"short",day:"numeric"})} – ${fmtD(r.end,{month:"short",day:"numeric"})}</small><b>${money2(r.amt)}</b><span>${money2(+PR.rate||0)} ÷ ${r.dim} days × ${r.days} day${r.days===1?"":"s"}</span></div>
  <div class="row"><button class="btn sp" data-sx>Close</button>${back?`<button class="btn pri" data-a="prCharge">Add to charge</button>`:`<button class="btn pri" data-a="prCredit">Add ${money2(r.amt)} credit</button>`}</div>`:'<p class="mut">Pick a date.</p>'}
P.prOpen=d=>{const s=byId(d.id),m=memOf(s),z=s.freeze;PR.sid=s.id;PR.mode=d.mode||"back";const lp=D.pays.filter(p=>p.sid===s.id&&p.month&&+p.amount>0).sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];PR.rate=lp?+lp.amount:(sDue(s)||(m?sPrice(s,+m.price||0):0));PR.src=lp?"last tuition payment":"membership price";
  PR.d=d.d||(PR.mode==="back"?(z&&z.to&&!z.ended?z.to:today()):(z&&!z.ended&&z.from?z.from:today()));PR.back=PR.mode==="leave"&&z&&!z.ended?z.to||"":"";prSheet()};
function prSheet(){const back=PR.mode==="back",s=byId(PR.sid);sheet(`<h3 style="font-size:22px">Prorate ${esc(s.first)}’s tuition</h3>
  <div class="seg" style="margin:4px 0 12px"><button data-a="prMode" data-m="back" aria-pressed="${back}">Starting or coming back</button><button data-a="prMode" data-m="leave" aria-pressed="${!back}">Freezing or leaving</button></div>
  <div class="form"><div class="two"><label>${back?"First class day":"Freeze or last day"}<input type="date" data-in="prD" value="${PR.d}"></label><label>Monthly tuition ($) <span class="mut sm" style="font-weight:400">from ${PR.src}</span><input type="number" min="0" step="0.01" data-in="prRate" value="${PR.rate}"></label></div>
  ${back?"":`<label>Back on <span class="mut sm">(only if they return this same month)</span><input type="date" data-in="prBack" value="${PR.back||""}"></label>`}</div>
  <p class="mut sm" style="margin:4px 0 10px">${back?"They pay only for the days left in the month.":"Use this when they already paid this month — the unused days become credit for later."}</p>
  <div id="prOut">${prBody()}</div>`)}
P.prMode=d=>{const s=byId(PR.sid),z=s.freeze;PR.mode=d.m;PR.d=PR.mode==="back"?(z&&z.to&&!z.ended?z.to:today()):(z&&!z.ended&&z.from?z.from:today());PR.back=PR.mode==="leave"&&z&&!z.ended?z.to||"":"";prSheet()};
const prRe=()=>{const o=$("#prOut");if(o)o.innerHTML=prBody()};
IN.prD=t=>{PR.d=t.value;prRe()};IN.prRate=t=>{PR.rate=t.value;prRe()};IN.prBack=t=>{PR.back=t.value;prRe()};
P.prCharge=()=>{const r=prCalc(),s=byId(PR.sid);if(!r)return;const L=BIL.ln[s.id]||(BIL.ln[s.id]=[]);L.push({n:`Prorated tuition · ${fmtD(PR.d,{month:"short",day:"numeric"})}–${fmtD(r.end,{month:"short",day:"numeric"})} (${r.days} of ${r.dim} days)`,q:1,p:r.amt,mo:PR.d.slice(0,7)});
  closeSheet();if(view!=="people"||PE.open!==s.id||PE.ptab!=="billing"){PE.ptab="billing";studentPanel(s.id);PE.ptab="billing";render()}else blRe();toast("Added to the charge. Check it, then create the invoice.")};
P.prCredit=()=>{const r=prCalc(),s=byId(PR.sid);if(!r||!r.amt)return;crAdd(s,r.amt,`Unused days ${fmtD(PR.d,{month:"short",day:"numeric"})}–${fmtD(r.end,{month:"short",day:"numeric"})}`);save();closeSheet();render();toast(`${money2(r.amt)} credit added. It can be used on ${s.first}’s next charge.`)};
P.crOpen=d=>{const s=byId(d.id),L=(s.crLog||[]).slice(-6).reverse();sheet(`<h3 style="font-size:22px">${esc(s.first)}’s credit · ${money2(crOf(s))}</h3><p class="mut sm" style="margin:2px 0 10px">Credit comes off the next charge when you tick “Use credit”.</p>
  <form class="form" data-form="crGo" data-id="${s.id}"><div class="two"><label>Amount ($)<input type="number" name="a" min="0.01" step="0.01" required></label><label>Add or remove<select name="k"><option value="1">+ Add credit</option><option value="-1">− Remove credit</option></select></label></div><label>Why<input name="n" maxlength="120" placeholder="e.g. Missed classes in December"></label>
  <div class="row"><button type="button" class="btn sp" data-sx>Close</button><button class="btn pri">Save</button></div></form>
  ${L.length?`<div class="list" style="margin-top:10px">${L.map(x=>`<div class="li"><div class="t"><b>${x.amt>=0?"+":"−"}${money2(Math.abs(x.amt))}</b><small>${esc(x.note||"")} · ${fmtD(x.at.slice(0,10),{month:"short",day:"numeric"})}</small></div></div>`).join("")}</div>`:""}`)};
P.crGo=f=>{const s=byId(f.dataset.id),a=Math.round(+f.a.value*100)/100*(+f.k.value);if(!a)return;if(a<0&&-a>crOf(s))return toast(`Only ${money2(crOf(s))} credit available.`);crAdd(s,a,f.n.value.trim());save();closeSheet();render();toast("Credit updated.")};

/* ==== Booking links (Calendly-style, one dojang calendar) ==== */
const BK_SITE="https://app.kickly.pro/";
const BKDOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const bkDefTypes=()=>[
  {id:"trial",name:"Free Trial Class",ic:"🥋",min:40,cap:2,members:false,excl:false,pool:"trial",lead:true,on:true,notice:12,ahead:21,desc:"A free 40-minute class for new students. Wear comfortable clothes — no uniform needed. Please arrive 10 minutes early.",hours:{1:[["16:55","17:35"]],2:[["18:25","19:05"]],3:[["16:55","17:35"]],4:[["18:25","19:05"]]}},
  {id:"private",name:"Private Class",ic:"⭐",min:40,cap:1,members:true,excl:true,pool:"appt",lead:false,on:true,notice:12,ahead:21,desc:"One-on-one time with an instructor. Included in your membership.",hours:{1:[["15:30","16:10"]],2:[["15:30","16:10"]],3:[["15:30","16:10"]],4:[["15:30","16:10"]]}},
  {id:"bday",name:"Birthday Party",ic:"🎂",min:90,cap:1,members:false,excl:true,pool:"party",lead:false,on:true,notice:72,ahead:120,desc:"Celebrate your child’s birthday at {school_short}! A 90-minute Taekwondo party led by our instructors. Saturdays 1:30–3:00 PM, one party per Saturday.",ask:"Birthday child’s name & age, number of guests, and anything we should know",alt:("Saturday 1:30 PM doesn’t work, or the date you want is taken? Call or text "+(SCHL().phone)+" or email "+(SCHL().email)+" — we’ll try to find another time."),hours:{6:[["13:30","15:00"]]}},
  {id:"boost",name:"Boost Class",ic:"⚡",min:40,cap:4,members:true,excl:false,pool:"appt",lead:false,on:true,notice:12,ahead:21,desc:"Small-group extra practice. Included in your membership.",hours:{1:[["15:30","16:10"]],2:[["15:30","16:10"]],3:[["15:30","16:10"]],4:[["15:30","16:10"]]}}];
const bcfg=()=>{const a=D.bcfg||[];return a.find(x=>x.id==="main")||{id:"main",types:bkDefTypes(),closed:[]}};
function bcfgEnsure(){if(!D.bcfg)D.bcfg=[];if(!D.bcfg.some(x=>x.id==="main")){D.bcfg.push({id:"main",types:bkDefTypes(),closed:[]});save()}return D.bcfg.find(x=>x.id==="main")}
const bkType=id=>bcfg().types.find(t=>t.id===id);
const hm2m=s=>{const [h,m]=String(s).split(":").map(Number);return h*60+(m||0)};
const m2hm=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
const bkPool=t=>t.pool||t.id;
const bkPoolCap=(c,p)=>Math.max(1,...c.types.filter(t=>bkPool(t)===p).map(t=>+t.cap||1));
const bkNowLocal=()=>{const d=new Date();return ymd(d)+"T"+m2hm(d.getHours()*60+d.getMinutes())};
function bkSlots(t,date,taken,c){c=c||bcfg();if((c.closed||[]).includes(date))return [];const dow=parseD(date).getDay(),wins=(t.hours||{})[dow]||[],min=+t.min||40,out=[],p=bkPool(t),pc=bkPoolCap(c,p);
  const lim=addDays(today(),0)+"T"+m2hm(0),now=new Date(),noticeMs=(+t.notice||0)*36e5;
  wins.forEach(([a,b])=>{for(let x=hm2m(a);x+min<=hm2m(b);x+=min){const hm=m2hm(x),when=parseD(date);when.setHours(Math.floor(x/60),x%60,0,0);if(when-now<noticeMs)continue;
    const mine=taken.filter(s=>s.p===p&&s.d===date&&s.t===hm),used=new Set(mine.map(s=>s.id)),cnt=mine.length,cap=Math.min(+t.cap||1,pc);
    const ok=t.excl?cnt===0:cnt<cap;let ids=[];if(ok){const key=`${p}_${date}_${hm.replace(":","")}`;if(t.excl)for(let n=1;n<=pc;n++)ids.push(key+"_"+n);else{for(let n=1;n<=pc;n++)if(!used.has(key+"_"+n)){ids.push(key+"_"+n);break}}}
    out.push({t:hm,e:m2hm(x+min),ok:ok&&ids.length>0,left:t.excl?(ok?1:0):cap-cnt,ids,p})}});return out}
/* ---- backend: cloud (Firestore) or local ---- */
const BK={list:[],on:false,un:null,taken:[],tAt:0};
const BKS=()=>CLOUD?BK.list:(D.bks||(D.bks=[]));
const bkLocalTaken=()=>(D.bks||[]).filter(b=>b.status==="booked").flatMap(b=>(b.sl||[]).map(id=>{const [p,d,t]=id.split("_");return {id,p,d,t:t.slice(0,2)+":"+t.slice(2),b:b.id}}));
async function bkTaken(){if(!CLOUD)return bkLocalTaken();await fbInit();const q=FB.fs.query(FB.fs.collection(FB.db,TEN+"bslot"),FB.fs.where("d",">=",today()));const r=await FB.fs.getDocs(q);const out=[];r.docs.forEach(x=>{const v=x.data();out.push({id:x.id,p:v.p,d:v.d,t:v.t,b:v.b})});return out}
async function bkCreate(b){if(!CLOUD){const t=bkLocalTaken();if(b.sl.some(id=>t.some(x=>x.id===id)))throw new Error("taken");(D.bks||(D.bks=[])).push(b);save();return}
  await fbInit();const w=FB.fs.writeBatch(FB.db),{id,...data}=b;w.set(FB.fs.doc(FB.db,TEN+"bookings",id),data);b.sl.forEach(s=>{const [p,d,t]=s.split("_");w.set(FB.fs.doc(FB.db,TEN+"bslot",s),{d,t:t.slice(0,2)+":"+t.slice(2),p,b:id})});await w.commit()}
async function bkGet(id){if(!CLOUD)return (D.bks||[]).find(b=>b.id===id)||null;await fbInit();const s=await FB.fs.getDoc(FB.fs.doc(FB.db,TEN+"bookings",id));return s.exists()?Object.assign({id},s.data()):null}
async function bkCancel(b,by){if(!CLOUD){b.status="cancelled";b.cAt=nowTs();b.cBy=by;save();return}
  await FB.fs.updateDoc(FB.fs.doc(FB.db,TEN+"bookings",b.id),{status:"cancelled",cAt:nowTs(),cBy:by});for(const s of b.sl||[]){try{await FB.fs.deleteDoc(FB.fs.doc(FB.db,TEN+"bslot",s))}catch(e){}}b.status="cancelled"}
function bkStart(){if(BK.on||!CLOUD||!CS.staff)return;BK.on=true;BK.un=FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"bookings"),snap=>{snap.docChanges().forEach(x=>{const i=BK.list.findIndex(b=>b.id===x.doc.id);if(x.type==="removed"){if(i>=0)BK.list.splice(i,1);return}const v=Object.assign({id:x.doc.id},x.doc.data());if(i>=0)BK.list[i]=v;else BK.list.push(v)});bkProcAll();if(!isPubH(location.hash.slice(1))&&(view==="booking"||view==="calendar"||view==="home"))try{render()}catch(e){}},()=>{})}
function bkStop(){try{BK.un&&BK.un()}catch(e){}BK.on=false;BK.list=[];pcStop()}
function pcStart(){if(PC.on||!CLOUD||!CS.staff||!canP("billing"))return;PC.on=true;PC.un=FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"paycust"),snap=>{snap.docChanges().forEach(x=>{if(x.type==="removed"){delete PC.map[x.doc.id];return}try{PC.map[x.doc.id]=JSON.parse(x.doc.data().j)}catch(e){}});remoteChanged()},e=>console.warn("paycust",e))}
function pcStop(){try{PC.un&&PC.un()}catch(e){}PC.on=false;PC.map={}}
async function fnCall(n,data,ms){const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const fn=await import(base+"firebase-functions.js");return (await fn.httpsCallable(fn.getFunctions(FB.app,"us-central1"),n,{timeout:ms||60000})(data||{})).data}
/* staff: connect new bookings to students / leads */
function bkProcAll(){if(CLOUD&&!CS.staff)return;let ch=false;BKS().forEach(b=>{if(b.proc||b.status!=="booked")return;const t=bkType(b.type)||{},upd={proc:1};
  let s=b.sid&&byId(b.sid);if(!s)s=matchStu(b.kid,b.email,b.phone);
  if(s){upd.sid=s.id;logH(s,`Booked ${b.tname} · ${fmtD(b.date,{weekday:"short",month:"short",day:"numeric"})} ${t12(b.start)}`);ch=true}
  else if(t.lead){const ph=normPhone(b.phone||""),em=(b.email||"").toLowerCase();let l=D.L.find(x=>(em&&(x.email||"").toLowerCase()===em)||(ph&&normPhone(x.phone||"")===ph));const nm=String(b.kid||"").trim().split(/\s+/);
    if(!l){l={id:uid("l"),first:nm[0]||"New",last:nm.slice(1).join(" "),parent:b.parent||"",phone:ph||b.phone||"",email:b.email||"",source:"Website",status:"Trial Booked",trial:b.date,trialTime:b.start,created:today(),notes:"Booked online"+(b.note?" · "+b.note:""),bk:b.id};if(b.sms)l.smsOk=true;l.pin=newPin();D.L.unshift(l)}
    else{l.trial=b.date;l.trialTime=b.start;l.bk=b.id;if(["New Lead","Follow Up","Lost"].includes(l.status))l.status="Trial Booked";if(!l.pin)l.pin=newPin()}upd.lid=l.id;ch=true}
  Object.assign(b,upd);if(CLOUD)FB.fs.updateDoc(FB.fs.doc(FB.db,TEN+"bookings",b.id),upd).catch(()=>{});else ch=true});if(ch)save()}
/* ---- public pages ---- */
const BKP={};
function bkPubRender(h,qs){const pq=new URLSearchParams(qs||"");document.body.classList.add("pub");const back=CLOUD&&!me()?"":`<a class="pubback" href="#booking">‹ Back to Kickly</a>`;
  const wrap=x=>`${back}<div class="ppage"><div class="phero"><div class="pband"><img src="${esc(LOGO())}" alt="${esc(SCHL().name)}"></div></div><div class="pin">${x}<p class="bklegal">${esc(SCHL().name)} · ${HOMEL()?'<a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a> · <a href="terms.html" target="_blank" rel="noopener">Terms &amp; Conditions</a> · <a href="sms.html" target="_blank" rel="noopener">Text messages</a>':'Powered by Kickly · <a href="kickly-privacy.html" target="_blank" rel="noopener">Privacy Policy</a>'}</p></div></div>`;
  if(h.startsWith("bm-"))return bkManage(h.slice(3),wrap);
  const c=bcfg();if(h==="bk"){const L=c.types.filter(t=>t.on&&!t.members);$("#page").innerHTML=wrap(`<h1>Book a time</h1><p>Pick what you’d like to book.</p><div class="bkl">${L.map(t=>`<a class="bkt" href="#bk-${t.id}"><span class="bki">${t.ic}</span><span><b>${esc(t.name)}</b><small>${t.min} min</small></span><span>›</span></a>`).join("")||'<p class="mut">Nothing to book right now.</p>'}</div>`);return}
  const t=bkType(h.slice(3));if(!t||!t.on){$("#page").innerHTML=wrap(("<h1>Not available</h1><p>This booking link isn’t open right now. Please call "+(SCHL().name)+" at "+(SCHL().phone)+".</p>"));return}
  if(t.members&&!pq.get("s")){$("#page").innerHTML=wrap(`<h1>${esc(t.name)}</h1><p>This is for current ${esc(SCHL().short)} students. Please use the link we sent you, or ask the front desk for one.</p><p>Call <a href="tel:${schTel()}">${esc(SCHL().phone)}</a></p>`);return}
  if(BKP.tid!==t.id||BKP.qs!==qs){Object.assign(BKP,{tid:t.id,qs,date:"",slot:null,taken:null,pre:{s:pq.get("s")||"",n:pq.get("n")||"",pn:pq.get("pn")||"",e:pq.get("e")||"",ph:pq.get("ph")||"",re:pq.get("re")||""}})}
  BKP.wrap=wrap;bkDraw();if(!BKP.taken){bkTaken().then(x=>{BKP.taken=x;bkDraw()}).catch(e=>{console.warn(e);BKP.taken=[];bkDraw()})}}
const bkAlt=x=>esc(x).replace(/\(?\b(\d{3})\)?[-. ]?(\d{3})[-. ](\d{4})\b/g,(m,a,b,c)=>`<a href="tel:${a}${b}${c}">${m}</a>`).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,e=>`<a href="mailto:${e}">${e}</a>`);
function bkDays(t){const out=[];for(let i=0;i<=(+t.ahead||21);i++){const d=addDays(today(),i),S=bkSlots(t,d,BKP.taken||[]);if(S.length)out.push({d,S,n:S.filter(x=>x.ok).length})}return out}
function bkDraw(){const t=bkType(BKP.tid);if(!t)return;const keep={};document.querySelectorAll(".bkform [name]").forEach(el=>keep[el.name]=el.value);
  const days=BKP.taken?bkDays(t):[],open=days.filter(x=>x.n);if(BKP.taken&&(!BKP.date||!open.some(x=>x.d===BKP.date)))BKP.date=(open[0]||{}).d||"";
  const day=days.find(x=>x.d===BKP.date),P0=BKP.pre;
  $("#page").innerHTML=BKP.wrap(`<h1>${esc(t.ic+" "+t.name)}</h1><p class="bkmeta">⏱ ${t.min} min · ${esc(schAddr(1))}${t.members?" · Included in your membership":""}</p>${t.desc?`<p>${esc(schFill(t.desc))}</p>`:""}${P0.re?`<p class="bknote">You’re changing an existing booking. Pick a new time — the old one is cancelled when you book.</p>`:""}
  ${!BKP.taken?'<p class="mut">Loading open times…</p>':!open.length?(t.alt?`<p class="bknote">No open times right now. ${bkAlt(t.alt)}</p>`:("<p class=\"bknote\">No open times right now. Please call us at <a href=\"tel:"+(schTel())+"\">"+(SCHL().phone)+"</a>.</p>")):`
  <div class="pl" style="margin-top:14px;display:flex;align-items:center">Pick a day<span class="bkarr"><button type="button" data-a="bkScr" data-n="-1" aria-label="Earlier days">‹</button><button type="button" data-a="bkScr" data-n="1" aria-label="Later days">›</button></span></div><div class="bkdays" id="bkDays">${open.map(x=>{const dd=parseD(x.d);return `<button type="button" class="bkd${x.d===BKP.date?" on":""}" data-a="bkDay" data-d="${x.d}"><small>${BKDOW[dd.getDay()]}</small><b>${dd.getDate()}</b><small>${dd.toLocaleString("en-US",{month:"short"})}</small></button>`}).join("")}</div>
  <div class="pl">${fmtD(BKP.date,{weekday:"long",month:"long",day:"numeric"})}</div><div class="bkslots">${(day?day.S:[]).map(s=>`<button type="button" class="bks${!s.ok?" no":""}${BKP.slot===s.t?" on":""}" ${s.ok?`data-a="bkSlot" data-t="${s.t}"`:"disabled"}>${t12(s.t)}${false?``:""}</button>`).join("")}</div>
  <p class="fine">Times are Pacific time. Grey = not available.</p>${t.alt?`<p class="bknote">💬 ${bkAlt(t.alt)}</p>`:""}
  <form class="pform bkform" data-form="bkGo" novalidate>
   <div class="pf"><label>Student’s name <span class="req">*</span></label><input name="kid" value="${esc(keep.kid??P0.n)}" required></div>
   <div class="pf"><label>Parent / guardian name <span class="req">*</span></label><input name="parent" value="${esc(keep.parent??P0.pn)}" required></div>
   <div class="pf"><label>Email <span class="req">*</span></label><input name="email" type="email" inputmode="email" value="${esc(keep.email??P0.e)}" required></div>
   <div class="pf"><label>Phone <span class="req">*</span></label><input name="phone" type="tel" inputmode="tel" placeholder="925-555-0123" value="${esc(keep.phone??P0.ph)}" required>${HOMEL()?`<label class="bksms"><input type="checkbox" name="sms" ${keep.sms?"checked":""}> <span>Text me reminders about this booking from ${esc(SCHL().name)}. Msg frequency varies. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help. <a href="terms.html" target="_blank" rel="noopener">Terms</a> · <a href="privacy.html" target="_blank" rel="noopener">Privacy</a></span></label>`:""}</div>
   <div class="pf"><label>${t.ask?esc(t.ask):t.lead?"Student’s age & anything we should know":"Anything we should work on?"} <span class="mut" style="font-weight:400">(optional)</span></label><textarea name="note" maxlength="500">${esc(keep.note||"")}</textarea></div>
   <p class="perr" id="perr"></p><button class="pbtn" ${BKP.slot?"":"disabled"}>${BKP.slot?`Book ${fmtD(BKP.date,{weekday:"short",month:"short",day:"numeric"})} · ${t12(BKP.slot)}`:"Pick a time above"}</button></form>`}`)}
P.bkScr=d=>{const e=$("#bkDays");if(e)e.scrollBy({left:(+d.n)*Math.max(200,e.clientWidth-80),behavior:"smooth"})};P.bkDay=d=>{const sl=($("#bkDays")||{}).scrollLeft||0;BKP.date=d.d;BKP.slot=null;bkDraw();const e=$("#bkDays");if(e)e.scrollLeft=sl};P.bkSlot=d=>{const sl=($("#bkDays")||{}).scrollLeft||0;BKP.slot=d.t;bkDraw();const e0=$("#bkDays");if(e0)e0.scrollLeft=sl;const b=document.querySelector(".bkform");b&&b.scrollIntoView({behavior:"smooth",block:"start"})};
P.bkGo=async f=>{const t=bkType(BKP.tid),err=m=>{$("#perr").textContent=m;const b=f.querySelector(".pbtn");if(b){b.disabled=false;b.textContent="Try again"}return null};if(!BKP.slot)return err("Please pick a time.");
  const v=k=>(f[k].value||"").trim(),kid=v("kid"),parent=v("parent"),email=v("email"),ph=normPhone(v("phone"));
  if(!kid)return err("Please add the student’s name.");if(!parent)return err("Please add the parent’s name.");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err("Please check the email address.");if(!ph)return err("Please enter a 10-digit phone number.");
  const s=bkSlots(t,BKP.date,BKP.taken||[]).find(x=>x.t===BKP.slot);if(!s||!s.ok)return err("That time was just taken. Please pick another.");
  const b={id:tok().slice(0,24),type:t.id,tname:t.name,date:BKP.date,start:s.t,end:s.e,sl:s.ids,kid,parent,email,phone:ph,note:v("note").slice(0,500),sid:BKP.pre.s||"",status:"booked",at:nowTs(),re:BKP.pre.re||""};if(f.sms&&f.sms.checked)b.sms=true;
  const pb=f.querySelector(".pbtn");pb.disabled=true;pb.textContent="Booking…";
  try{try{await bkCreate(b)}catch(e0){if(!b.sms)throw e0;delete b.sms;await bkCreate(b)}}catch(e){console.warn(e);BKP.taken=await bkTaken().catch(()=>BKP.taken);BKP.slot=null;bkDraw();return toast("Sorry — that time was just taken. Please pick another.")}
  if(b.re){try{const o=await bkGet(b.re);if(o&&o.status==="booked")await bkCancel(o,"family (rescheduled)")}catch(e){}}
  if(!CLOUD)bkProcAll();BKP.tid=null;history.replaceState(null,"","#bm-"+b.id);bkManage(b.id,BKP.wrap,true)};
const bkG=b=>{const z=x=>x.replace(/[-:]/g,""),s=b.date.replace(/-/g,"")+"T"+z(b.start)+"00",e=b.date.replace(/-/g,"")+"T"+z(b.end)+"00";return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(b.tname+(" · "+(SCHL().name)))}&dates=${s}/${e}&ctz=America/Los_Angeles&location=${encodeURIComponent(((SCHL().name+", "+schAddr())))}&details=${encodeURIComponent("Student: "+b.kid+"\nManage: "+BK_SITE+SQ()+"#bm-"+b.id)}`};
P.bkIcs=d=>{const b=BKP.cur;if(!b)return;const z=x=>x.replace(/[-:]/g,"");const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Kickly//EN","BEGIN:VEVENT","UID:"+b.id+"@amahub","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART;TZID=America/Los_Angeles:"+z(b.date)+"T"+z(b.start)+"00","DTEND;TZID=America/Los_Angeles:"+z(b.date)+"T"+z(b.end)+"00","SUMMARY:"+b.tname+(" · "+(SCHL().name)),("LOCATION:"+(schIcsLoc())),"DESCRIPTION:Student: "+b.kid,"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download=SCHL().short+" booking.ics";document.body.appendChild(a);a.click();a.remove()};
async function bkManage(id,wrap,fresh){$("#page").innerHTML=wrap('<p class="mut">Loading…</p>');let b=null;try{b=await bkGet(id)}catch(e){}BKP.cur=b;
  if(!b){$("#page").innerHTML=wrap(("<h1>Booking not found</h1><p>Please call "+(SCHL().name)+" at "+(SCHL().phone)+".</p>"));return}
  const t=bkType(b.type)||{},past=b.date<today(),can=b.status==="booked"&&!past,q=new URLSearchParams({s:b.sid||"",n:b.kid,pn:b.parent,e:b.email,ph:b.phone,re:b.id});
  $("#page").innerHTML=wrap(`<div style="text-align:center">${b.status==="cancelled"?'<div class="bkok x">✕</div><h1>Booking cancelled</h1>':`<div class="bkok">✓</div><h1>${fresh?"You’re booked!":"Your booking"}</h1>`}<p>${esc(b.tname)} for <b>${esc(b.kid)}</b></p></div>
  <div class="bkcard"><b>${fmtD(b.date,{weekday:"long",month:"long",day:"numeric"})}</b><span>${t12(b.start)} – ${t12(b.end)} · Pacific time</span><span class="mut">${esc(SCHL().name)} · ${esc(schAddr(1))}</span></div>
  ${can?`<div class="bkbtns"><a class="bkb" href="${esc(bkG(b))}" target="_blank" rel="noopener">📆 Add to Google Calendar</a><button class="bkb" data-a="bkIcs">📅 Add to Apple / Outlook</button>${t.on?`<a class="bkb" href="#bk-${b.type}?${q}">Change time</a>`:""}<button class="bkb red" data-a="bkCx" data-id="${b.id}">Cancel booking</button></div>
  <p class="fine" style="text-align:center">${fresh?`We emailed this to ${esc(b.email)}. `:""}We’ll remind you the day before. Bookmark this page to change or cancel.</p>`:b.status==="cancelled"&&t.on?`<div class="bkbtns"><a class="bkb" href="#bk-${b.type}?${q.toString().replace(/&re=[^&]*/,"")}">Book a new time</a></div>`:""}`)}
P.bkCx=async d=>{const b=BKP.cur;if(!b)return;const el=document.querySelector('[data-a="bkCx"]');if(el&&!el.dataset.sure){el.dataset.sure=1;el.textContent="Tap again to cancel";return}
  el.disabled=true;el.textContent="Cancelling…";try{await bkCancel(b,"family")}catch(e){console.warn(e);el.disabled=false;el.textContent="Cancel booking";return toast("Couldn’t cancel. Please call us.")}bkManage(b.id,BKP.wrap||(x=>x))};
/* ---- staff: Booking view ---- */
const BKV={tab:"up",ed:null};
const bkHoursTxt=t=>{const g={};Object.entries(t.hours||{}).forEach(([d,w])=>{if(!w.length)return;const k=w.map(([a,b])=>t12(a).replace(":00","")).join(", ");(g[k]||(g[k]=[])).push(BKDOW[d])});return Object.entries(g).map(([k,ds])=>ds.join("/")+" "+k).join(" · ")||"No hours set"};
const bkLink=t=>BK_SITE+SQ()+"#bk-"+t.id;
V.booking=()=>{const c=CLOUD?bcfg():bcfgEnsure();{const m=(D.bcfg||[]).find(x=>x.id==="main");if(m&&!m.bday1&&(isBoss()||!CLOUD)){m.bday1=1;if(!m.types.some(t=>t.id==="bday")){const d=bkDefTypes().find(t=>t.id==="bday");const i=m.types.findIndex(t=>t.id==="boost");m.types.splice(i<0?m.types.length:i,0,d)}save()}}if(BKV.ed)return bkTypeEd();if(CLOUD&&!(D.bcfg||[]).some(x=>x.id==="main")&&isBoss())bcfgEnsure();
  const seg=`<div class="seg" style="margin-bottom:14px">${[["up","Upcoming"],["types","Types & hours"],["closed","Closed days"]].map(([k,l])=>`<button data-a="bkTab" data-t="${k}" aria-pressed="${BKV.tab===k}">${l}</button>`).join("")}</div>`;
  let body="";
  if(BKV.tab==="up"){const L=BKS().filter(b=>b.status==="booked"&&b.date>=today()).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)),cx=BKS().filter(b=>b.status==="cancelled"&&b.date>=today()).length;const g={};L.forEach(b=>(g[b.date]||(g[b.date]=[])).push(b));
    body=`<div class="card">${L.length?Object.entries(g).map(([d,bs])=>`<h3 class="bkh">${d===today()?"Today · ":d===addDays(today(),1)?"Tomorrow · ":""}${fmtD(d,{weekday:"long",month:"short",day:"numeric"})}</h3>${bs.map(b=>{const t=bkType(b.type)||{};return `<div class="li lib" data-a="bkOpen" data-id="${b.id}"><span class="bkst">${t12(b.start)}</span><div class="t"><b>${t.ic||"📅"} ${esc(b.tname)} · ${esc(b.kid)}</b><small>${esc(b.parent)} · ${esc(b.phone)}${b.note?" · “"+esc(b.note.slice(0,60))+"”":""}</small></div>${b.sid?'<span class="tag g">Student</span>':b.lid?'<span class="tag b">Lead</span>':""}</div>`}).join("")}`).join(""):'<p class="empty">No upcoming bookings. Share a link from “Types & hours”, or send one from a student or lead.</p>'}${cx?`<p class="mut sm" style="margin:10px 0 0">${cx} cancelled</p>`:""}</div>`}
  if(BKV.tab==="types")body=`<div class="col" style="gap:10px">${c.types.map((t,i)=>`<div class="card bktc"><div class="row" style="align-items:center;gap:10px"><span class="bki">${t.ic}</span><div style="flex:1;min-width:0"><b style="font-size:17px">${esc(t.name)}</b><div class="mut sm">${t.min} min · ${t.excl?"one family at a time":"up to "+t.cap+" per time"}${t.members?" · students only":" · anyone"}${c.types.some(o=>o!==t&&bkPool(o)===bkPool(t))?" · shares time with "+c.types.filter(o=>o!==t&&bkPool(o)===bkPool(t)).map(o=>esc(o.name)).join(", "):""}</div><div class="sm" style="margin-top:4px">🕒 ${esc(bkHoursTxt(t))}</div></div><span class="tag ${t.on?"g":"n"}">${t.on?"Active":"Off"}</span></div>
    <div class="row" style="margin-top:10px;gap:6px"><button class="btn sm" data-a="bkCopy" data-i="${i}">Copy link</button><button class="btn sm" data-a="foGo" data-h="bk-${t.id}?s=preview">Preview</button>${canP("manage")?`<button class="btn sm sp" data-a="bkEd" data-i="${i}">Edit</button>`:""}</div></div>`).join("")}</div>
    ${canP("manage")?`<button class="btn" style="margin-top:12px" data-a="bkNewT">+ New booking type</button>`:""}<p class="mut sm" style="margin-top:12px">Times that overlap a class schedule change, a closed day, or another booking are hidden automatically. “Students only” links work only when sent from Kickly (they carry the student’s name).</p>`;
  if(BKV.tab==="closed")body=`<div class="card"><p class="mut sm" style="margin-top:0">No bookings on these days (holidays, events, studio closed).</p><div class="list">${(c.closed||[]).filter(d=>d>=today()).sort().map(d=>`<div class="li"><div class="t"><b>${fmtD(d,{weekday:"short",month:"short",day:"numeric",year:"numeric"})}</b></div>${isBoss()?`<button class="btn sm ghost" data-a="bkClRm" data-d="${d}" style="color:var(--red)">Remove</button>`:""}</div>`).join("")||'<p class="empty">No closed days.</p>'}</div>
    ${canP("manage")?`<form class="row" data-form="bkClAdd" style="margin-top:10px"><input type="date" name="d" min="${today()}" required style="flex:1"><button class="btn pri">Add</button></form>`:""}</div>`;
  return ["Booking",seg+body,`<button class="btn" data-a="bkAll">Copy public link</button>`]};
P.bkTab=d=>{BKV.tab=d.t;render()};
const bkCfgSave=()=>{const c=bcfgEnsure();save();return c};
P.bkCopy=d=>{const t=bcfg().types[+d.i];const u=bkLink(t);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(t.members?"Link copied. Students-only links need the student’s name — use “Send form” on their profile.":"Link copied.")).catch(()=>prompt("Copy this link:",u))};
P.bkAll=()=>{const u=BK_SITE+SQ()+"#bk";(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Copied — this page lists everything anyone can book.")).catch(()=>prompt("Copy this link:",u))};
P.bkClAdd=f=>{const c=bcfgEnsure();const d=f.d.value;if(!d)return;c.closed=[...new Set([...(c.closed||[]).filter(x=>x>=today()),d])].sort();save();render();toast("Closed day added.")};
P.bkClRm=d=>{const c=bcfgEnsure();c.closed=(c.closed||[]).filter(x=>x!==d.d);save();render()};
P.bkNewT=()=>{BKV.ed={i:-1,t:{id:uid("bt"),name:"",ic:"📅",min:40,cap:1,members:false,excl:false,pool:"",lead:false,on:true,notice:12,ahead:21,desc:"",hours:{}}};render();scrollTo(0,0)};
P.bkEd=d=>{BKV.ed={i:+d.i,t:JSON.parse(JSON.stringify(bcfg().types[+d.i]))};render();scrollTo(0,0)};
function bkTypeEd(){const {t,i}=BKV.ed,others=bcfg().types.filter(o=>o.id!==t.id);
  return [i<0?"New booking type":"Edit booking type",`<div class="card form" style="max-width:720px">
  <div class="two"><label><span>Name <span class="req">*</span></span><input data-in="bkeN" value="${esc(t.name)}" placeholder="e.g. Private Class"></label><label>Icon<input data-in="bkeI" value="${esc(t.ic)}" maxlength="4" style="width:80px"></label></div>
  <label>Description for families<textarea data-in="bkeD">${esc(t.desc||"")}</textarea></label>
  <label>Note under the times <span class="mut" style="font-weight:400">(optional — e.g. “Time doesn’t work? Call us…”)</span><textarea data-in="bkeAlt" rows="2">${esc(t.alt||"")}</textarea></label>
  <label>Question on the form <span class="mut" style="font-weight:400">(optional)</span><input data-in="bkeAsk" value="${esc(t.ask||"")}" placeholder="e.g. Child’s age and number of guests"></label>
  <div class="two"><label>Length (minutes)<input type="number" min="10" step="5" data-in="bkeM" value="${t.min}"></label><label>Families per time<input type="number" min="1" data-in="bkeC" value="${t.cap}" ${t.excl?"disabled":""}></label></div>
  <label class="chk"><input type="checkbox" data-ch="bkeX" ${t.excl?"checked":""}> One family at a time (private) — blocks the whole time</label>
  <label>Shares time with<select data-ch="bkeP"><option value="">Nothing — its own times</option>${others.map(o=>`<option value="${bkPool(o)}" ${t.pool&&t.pool===bkPool(o)?"selected":""}>${esc(o.name)}</option>`).join("")}</select></label>
  <p class="mut sm" style="margin:-4px 0 0">If Private and Boost share the same 3:30 time, a private booking closes it for boost and the other way around.</p>
  <label class="chk"><input type="checkbox" data-ch="bkeS" ${t.members?"checked":""}> Students only (link sent from Kickly)</label>
  <label class="chk"><input type="checkbox" data-ch="bkeL" ${t.lead?"checked":""}> New families become Leads with a trial date</label>
  <div class="two"><label>Book at least … hours ahead<input type="number" min="0" data-in="bkeO" value="${t.notice}"></label><label>Up to … days ahead<input type="number" min="1" max="120" data-in="bkeA" value="${t.ahead}"></label></div>
  <label class="chk"><input type="checkbox" data-ch="bkeOn" ${t.on?"checked":""}> Active</label></div>
  <div class="card" style="max-width:720px"><div class="ch"><h2>Open hours</h2></div><p class="mut sm" style="margin-top:0">Each window is split into ${t.min}-minute times. For a ${t.min}-minute window, that’s one time.</p><div id="bkeH">${bkeHours()}</div></div>
  <div id="bnCard">${bnCard()}</div>
  <div class="row" style="margin-top:14px;max-width:720px"><button class="btn" data-a="bkeX0">Cancel</button>${i>=0?`<button class="btn ghost" style="color:var(--red)" data-a="bkeDel">Delete</button>`:""}<button class="btn pri sp" data-a="bkeSave">Save</button></div>`]}
function bkeHours(){const t=BKV.ed.t;return [1,2,3,4,5,6,0].map(d=>{const w=(t.hours||{})[d]||[];return `<div class="bkeh"><b>${BKDOW[d]}</b><div class="col" style="gap:6px;flex:1">${w.map(([a,b],j)=>`<div class="row" style="gap:6px;align-items:center;flex-wrap:nowrap"><input type="time" data-in="bkeW" data-d="${d}" data-j="${j}" data-k="0" value="${a}" style="width:auto"><span class="mut">to</span><input type="time" data-in="bkeW" data-d="${d}" data-j="${j}" data-k="1" value="${b}" style="width:auto"><button class="btn sm ghost" data-a="bkeWRm" data-d="${d}" data-j="${j}" style="color:var(--red)" aria-label="Remove">✕</button></div>`).join("")||'<span class="mut sm">Closed</span>'}</div><button class="btn sm" data-a="bkeWAdd" data-d="${d}">+ Time</button></div>`}).join("")}
const bkE=()=>BKV.ed.t;
IN.bkeAlt=x=>bkE().alt=x.value;IN.bkeAsk=x=>bkE().ask=x.value;IN.bkeN=x=>bkE().name=x.value;IN.bkeI=x=>bkE().ic=x.value;IN.bkeD=x=>bkE().desc=x.value;IN.bkeM=x=>bkE().min=Math.max(5,+x.value||40);IN.bkeC=x=>bkE().cap=Math.max(1,+x.value||1);IN.bkeO=x=>bkE().notice=Math.max(0,+x.value||0);IN.bkeA=x=>bkE().ahead=Math.max(1,+x.value||21);
IN.bkeX=x=>{bkE().excl=x.checked;if(x.checked)bkE().cap=1;render()};IN.bkeP=x=>bkE().pool=x.value;IN.bkeS=x=>bkE().members=x.checked;IN.bkeL=x=>bkE().lead=x.checked;IN.bkeOn=x=>bkE().on=x.checked;
IN.bkeW=x=>{const h=bkE().hours[x.dataset.d];h[+x.dataset.j][+x.dataset.k]=x.value};
P.bkeWAdd=d=>{const t=bkE();(t.hours[d.d]||(t.hours[d.d]=[])).push(["15:30",m2hm(hm2m("15:30")+(+t.min||40))]);$("#bkeH").innerHTML=bkeHours()};
P.bkeWRm=d=>{bkE().hours[d.d].splice(+d.j,1);$("#bkeH").innerHTML=bkeHours()};
P.bkeX0=()=>{BKV.ed=null;render()};
P.bkeSave=()=>{const {t,i}=BKV.ed;if(!t.name.trim())return toast("Please give it a name.");for(const w of Object.values(t.hours||{}))for(const [a,b] of w)if(!a||!b||hm2m(b)-hm2m(a)<(+t.min||40))return toast(`Each window must be at least ${t.min} minutes.`);
  if(!t.pool)t.pool=t.id;const c=bcfgEnsure();if(i<0)c.types.push(t);else c.types[i]=t;save();BKV.ed=null;BKV.tab="types";render();toast("Saved.")};
P.bkeDel=()=>{const {i}=BKV.ed;sheet(`<h3 style="font-size:22px">Delete this booking type?</h3><p class="mut" style="margin:0">Existing bookings stay. The link stops working.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="bkeDelGo">Delete</button></div>`)};
P.bkeDelGo=()=>{const c=bcfgEnsure();c.types.splice(BKV.ed.i,1);save();closeSheet();BKV.ed=null;render();toast("Deleted.")};
P.bkOpen=d=>{const b=BKS().find(x=>x.id===d.id);if(!b)return;const s=b.sid&&byId(b.sid),l=b.lid&&lead(b.lid);
  sheet(`<h3 style="font-size:22px">${esc((bkType(b.type)||{}).ic||"📅")} ${esc(b.tname)}</h3><p style="margin:2px 0 10px"><b>${fmtD(b.date,{weekday:"long",month:"long",day:"numeric"})} · ${t12(b.start)}–${t12(b.end)}</b>${b.status==="cancelled"?' <span class="tag r">Cancelled</span>':""}</p>
  <dl class="dl"><dt>Student</dt><dd>${esc(b.kid)}</dd><dt>Parent</dt><dd>${esc(b.parent)}</dd><dt>Phone</dt><dd><a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></dd><dt>Email</dt><dd>${esc(b.email)}</dd>${b.note?`<dt>Note</dt><dd>${esc(b.note)}</dd>`:""}<dt>Booked</dt><dd>${fmtD(b.at.slice(0,10),{month:"short",day:"numeric"})}</dd></dl>
  <div class="row" style="flex-wrap:wrap">${s?`<button class="btn" data-a="openStu" data-id="${s.id}">Open ${esc(s.first)}</button>`:""}${l?`<button class="btn" data-a="bkLead" data-id="${l.id}">Open lead</button>`:""}<button class="btn" data-a="bkCopyM" data-id="${b.id}">Copy family’s link</button>${b.status==="booked"?`<button class="btn ghost sp" style="color:var(--red)" data-a="bkStaffCx" data-id="${b.id}">Cancel booking</button>`:""}</div>`)};
P.bkLead=d=>{closeSheet();leadPanel(d.id)};
P.bkCopyM=d=>{const u=BK_SITE+SQ()+"#bm-"+d.id;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Copied the family’s manage link.")).catch(()=>prompt("Copy:",u))};
P.bkStaffCx=async d=>{const b=BKS().find(x=>x.id===d.id),el=document.querySelector('[data-a="bkStaffCx"]');if(el&&!el.dataset.sure){el.dataset.sure=1;el.textContent="Tap again — the family gets an email";return}
  try{await bkCancel(b,who())}catch(e){console.warn(e);return toast("Couldn’t cancel.")}if(b.sid&&byId(b.sid)){logH(byId(b.sid),`${b.tname} on ${fmtD(b.date)} cancelled`);save()}closeSheet();render();toast("Booking cancelled.")};
/* lead: send a booking link */
P.bkLeadSend=d=>{const l=lead(d.id),L=bcfg().types.filter(t=>t.on&&!t.members);
  sheet(`<h3 style="font-size:22px">Send a booking link to ${esc(l.first)}’s family</h3>${l.email?`<div class="sfto"><span class="mut sm">To</span> <b>${esc(l.email)}</b></div>`:'<p class="err">No email on file — copy the link and text it.</p>'}<div class="col" style="gap:8px">${L.map(t=>`<div class="sfrow"><b>${t.ic} ${esc(t.name)}</b><span class="row" style="gap:6px"><button class="btn sm" data-a="bkLCopy" data-t="${t.id}" data-id="${l.id}">Copy link</button><button class="btn sm pri" data-a="bkLGo" data-t="${t.id}" data-id="${l.id}" ${l.email?"":"disabled"}>Send</button></span></div>`).join("")||'<p class="mut">No open booking types. Turn one on in Booking.</p>'}</div>`)};
const bkLeadLink=(t,l)=>BK_SITE+SQ()+"#bk-"+t+"?"+new URLSearchParams({n:name(l),pn:l.parent||"",e:l.email||"",ph:l.phone||""});
P.bkLCopy=d=>{const u=bkLeadLink(d.t,lead(d.id));(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Link copied — paste it in a text.")).catch(()=>prompt("Copy:",u))};
P.bkLGo=async d=>{const l=lead(d.id),t=bkType(d.t),u=bkLeadLink(d.t,l),pf=(l.parent||"").trim().split(" ")[0]||"there";
  const body=`<p>Hi ${esc(pf)},</p><p>Thanks for your interest in ${esc(SCHL().name)}! Pick a time for ${esc(l.first)}’s ${esc(t.name.toLowerCase())} here:</p><p style="text-align:center;margin:24px 0"><a href="${esc(u)}" style="background:#d42a2f;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">Pick a time</a></p><p>See you soon!<br>${esc(SCHL().name)}</p>`;
  try{if(CLOUD)await FB.fs.setDoc(fdoc("outbox","bk_"+l.id+"_"+Date.now()),{...OBX(),to:l.email,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:`${SCHL().name} · Book ${l.first}’s ${t.name}`,html:mailHTML({body},null)},by:CS.user?.uid||"",at:nowTs()})}catch(e){return toast("Couldn’t send the email.")}
  (l.sent||(l.sent=[])).push({k:"bk:"+t.id,at:nowTs()});save();closeSheet();toast(`Sent to ${l.email}.`)};

/* ---- per booking type notifications (Calendly-style) ---- */
const BNV={student_name:"Student Name",student_first:"Student First Name",parent_name:"Parent Name",event_name:"Event Name",event_date:"Event Date",event_time:"Event Time",location:"Location",event_description:"Event Description"};
const BNK=[["conf","✉️","Email confirmation"],["cancel","✉️","Email cancellation"],["rem","⏰","Email reminder"],["follow","💬","Email follow-up"]];
const bnDef=(t,k)=>{const tr=!!t.lead;return ({
  conf:{sub:"Booked: {event_name} on {event_date} at {event_time}",body:("<p>Hi {parent_name},</p><p>You’re all set! {student_first}’s <b>{event_name}</b> is on <b>{event_date}</b> at <b>{event_time}</b>.</p><p>📍 {location}</p><p>{event_description}</p><p>See you soon!<br>"+(SCHL().name)+"</p>")},
  cancel:{sub:"Cancelled: {event_name} on {event_date}",body:("<p>Hi {parent_name},</p><p>{student_first}’s <b>{event_name}</b> on {event_date} at {event_time} was cancelled.</p><p>Want a new time? Use the button below, or reply to this email.</p><p>"+(SCHL().name)+"</p>")},
  rem:{on:true,hours:[24,3],sub:"Reminder: {event_name} on {event_date} at {event_time}",body:("<p>Hi {parent_name},</p><p>This is a friendly reminder that {student_first}’s <b>{event_name}</b> is at <b>{event_time}</b> on <b>{event_date}</b>.</p><p>📍 {location}</p><p>See you soon!<br>"+(SCHL().name)+"</p>")},
  follow:{on:tr,hours:1,sub:tr?"How did {student_first} like class?":"Thanks for coming, {student_first}!",body:tr?("<p>Hi {parent_name},</p><p>Thank you for bringing {student_first} to {school_short} today! We hope {student_first} had a great time.</p><p>Ready to keep going? Just reply to this email or call us at "+(SCHL().phone)+" and we’ll help you pick the right program.</p><p>"+(SCHL().name)+"</p>"):("<p>Hi {parent_name},</p><p>Thanks for coming to {event_name} today! Keep practicing at home — see you in class.</p><p>"+(SCHL().name)+"</p>")}})[k]};
const bnGet=(t,k)=>Object.assign({},bnDef(t,k),(t.notif||{})[k]||{});
const bnSample=t=>({student_name:"Mia Park",student_first:"Mia",parent_name:"Jenny",event_name:t.name,event_date:"Tuesday, December 8",event_time:"3:30 PM – 4:10 PM",location:((SCHL().name)+", "+(schAddr(1))),event_description:t.desc||""});
const bnSub=(k,n)=>k==="conf"?"Sends right after booking":k==="cancel"?"Sends right when cancelled":k==="rem"?(n.hours||[]).length?"Sends "+(n.hours||[]).slice().sort((a,b)=>b-a).map(h=>h>=24&&h%24===0?(h/24)+" day"+(h>24?"s":""):h+" hour"+(h>1?"s":"")).join(", ")+" before":"No times set":`Sends ${n.hours} hour${n.hours>1?"s":""} after it ends`;
function bnCard(){const t=BKV.ed.t;return `<div class="card" style="max-width:720px"><div class="ch"><h2>Notifications</h2></div><p class="mut sm" style="margin-top:0">Emails families get for this booking. Tap ✎ to change the words.</p><div class="col" style="gap:8px">
  ${BNK.map(([k,ic,l])=>{const n=bnGet(t,k),tog=k==="rem"||k==="follow";return `<div class="bnrow"><span class="bnic">${ic}</span><div style="flex:1;min-width:0"><b>${l}</b><div class="mut sm">${esc(bnSub(k,n))}</div></div><button class="btn sm ghost" data-a="bnEd" data-k="${k}" aria-label="Edit">✎</button>${tog?`<label class="sw"><input type="checkbox" data-ch="bnOn" data-k="${k}" ${n.on?"checked":""}><span></span></label>`:'<span style="width:46px"></span>'}</div>`}).join("")}
  <div class="bnrow dis"><span class="bnic">💬</span><div style="flex:1"><b>Text reminder</b><div class="mut sm">Needs text messaging connected — coming later</div></div><span class="tag n">Soon</span></div></div></div>`}
const bnN=k=>{const t=BKV.ed.t;t.notif=t.notif||{};t.notif[k]=Object.assign(bnGet(t,k),t.notif[k]||{});return t.notif[k]};
IN.bnOn=x=>{bnN(x.dataset.k).on=x.checked;const r=x.closest(".bnrow");if(r)r.querySelector(".mut").textContent=bnSub(x.dataset.k,bnN(x.dataset.k))};
/* chip editor */
const bnChip=v=>`<span class="vchip" contenteditable="false" data-v="${v}">${BNV[v]||v}</span>`;
const toChips=s=>String(s||"").replace(/\{(\w+)\}/g,(m,v)=>BNV[v]?bnChip(v):m);
const fromChips=(el,plain)=>{const c=el.cloneNode(true);c.querySelectorAll(".vchip").forEach(x=>x.replaceWith(document.createTextNode("{"+x.dataset.v+"}")));return plain?c.textContent.replace(/\s+/g," ").trim():cleanHTML(c.innerHTML)};
const BNE={k:null,n:null,rng:null,tgt:null};
const bnSave=()=>{const s=getSelection();if(!s.rangeCount)return;const a=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement);const ed=a&&a.closest&&a.closest(".bned");if(ed){BNE.rng=s.getRangeAt(0).cloneRange();BNE.tgt=ed.id}};["selectionchange","keyup","mouseup","input"].forEach(ev=>document.addEventListener(ev,bnSave));
P.bnEd=d=>{const t=BKV.ed.t,k=d.k,n=JSON.parse(JSON.stringify(bnGet(t,k)));BNE.k=k;BNE.n=n;BNE.tgt="bnB";const l=BNK.find(x=>x[0]===k)[2];
  sheet(`<div class="ch"><h2>${l}</h2><button class="btn sm" data-sx aria-label="Close">✕</button></div>
  ${k==="rem"?`<div class="blbl" style="margin-top:0">Send</div><div class="row" style="gap:6px;flex-wrap:wrap" id="bnHrs">${bnHrs()}</div>`:k==="follow"?`<label class="sm" style="font-weight:600;display:grid;gap:4px">Send<select data-ch="bnFH">${[1,2,3,6,24].map(h=>`<option value="${h}" ${+n.hours===h?"selected":""}>${h===24?"1 day":h+" hour"+(h>1?"s":"")} after it ends</option>`).join("")}</select></label>`:""}
  <div class="bnlab"><b>Subject</b><a href="#" data-a="bnRestore" data-w="sub">Restore default</a></div><div class="bned one" id="bnS" contenteditable="true">${toChips(esc(n.sub))}</div>
  <div class="bnlab"><b>Body</b><a href="#" data-a="bnRestore" data-w="body">Restore default</a></div>
  <div class="bnbox"><div class="tb"><button data-a="bnCmd" data-c="bold"><b>B</b></button><button data-a="bnCmd" data-c="italic"><i>I</i></button><span class="sep"></span><button data-a="bnCmd" data-c="insertUnorderedList">•≡</button><button data-a="bnCmd" data-c="insertOrderedList">1.</button><button data-a="bnCmd" data-c="createLink">🔗</button><span class="sp"></span><div class="bnvw"><button data-a="bnVars">⊕ Variables</button><div class="bnvm" id="bnVm" hidden>${Object.entries(BNV).map(([v,l])=>`<button data-a="bnIns" data-v="${v}">${l}</button>`).join("")}</div></div></div>
  <div class="bned" id="bnB" contenteditable="true">${toChips(n.body)}</div></div>
  <p class="mut sm" style="margin:6px 0 0">${k==="cancel"?"A “Book a new time” button":"A “Change or cancel” button"} is added at the bottom automatically.</p>
  <div class="row" style="margin-top:12px"><button class="btn" data-a="bnTest">Send me a test</button><span class="sp"></span><button class="btn" data-sx>Cancel</button><button class="btn pri" data-a="bnDone">Done</button></div>`);
  setTimeout(()=>{const b=$("#bnB");if(b){b.focus();const r=document.createRange();r.selectNodeContents(b);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}},50)};
function bnHrs(){const n=BNE.n;return (n.hours||[]).slice().sort((a,b)=>b-a).map(h=>`<span class="chip2">${h>=24&&h%24===0?(h/24)+" day"+(h>24?"s":""):h+" hour"+(h>1?"s":"")} before <button data-a="bnHrRm" data-h="${h}" aria-label="Remove">✕</button></span>`).join("")+`<select data-ch="bnHrAdd" style="width:auto;padding:4px 8px"><option value="">+ Add time</option>${[1,2,3,6,12,24,48,72].filter(h=>!(n.hours||[]).includes(h)).map(h=>`<option value="${h}">${h>=24?(h/24)+" day"+(h>24?"s":""):h+" hour"+(h>1?"s":"")} before</option>`).join("")}</select>`}
P.bnHrRm=d=>{BNE.n.hours=(BNE.n.hours||[]).filter(h=>h!==+d.h);$("#bnHrs").innerHTML=bnHrs()};
IN.bnHrAdd=x=>{if(!x.value)return;(BNE.n.hours||(BNE.n.hours=[])).push(+x.value);$("#bnHrs").innerHTML=bnHrs()};
IN.bnFH=x=>BNE.n.hours=+x.value;
P.bnCmd=(d,el,e)=>{e&&e.preventDefault();const b=$("#bnB");b.focus();if(BNE.rng&&BNE.tgt==="bnB"){const s=getSelection();s.removeAllRanges();s.addRange(BNE.rng)}if(d.c==="createLink"){const u=prompt("Link address (https://…)");if(!u||!/^https?:\/\//i.test(u))return;document.execCommand("createLink",false,u)}else document.execCommand(d.c,false,null)};
P.bnVars=(d,el,e)=>{e&&e.preventDefault();const m=$("#bnVm");m.hidden=!m.hidden};
document.addEventListener("mousedown",e=>{const m=document.getElementById("bnVm");if(m&&!m.hidden&&!e.target.closest(".bnvw"))m.hidden=true});document.addEventListener("keydown",e=>{const m=document.getElementById("bnVm");if(e.key==="Escape"&&m&&!m.hidden){m.hidden=true;e.stopPropagation()}},true);
P.bnIns=(d,el,e)=>{e&&e.preventDefault();$("#bnVm").hidden=true;const id=BNE.tgt||"bnB",ed=$("#"+id);ed.focus();const s=getSelection();if(BNE.rng&&ed.contains(BNE.rng.startContainer)){s.removeAllRanges();s.addRange(BNE.rng)}else{const r=document.createRange();r.selectNodeContents(ed.lastElementChild||ed);r.collapse(false);s.removeAllRanges();s.addRange(r)}const r=s.getRangeAt(0);r.deleteContents();const tmp=document.createElement("span");tmp.innerHTML=bnChip(d.v);const chip=tmp.firstChild,sp=document.createTextNode("\u00a0");r.insertNode(sp);r.insertNode(chip);const r2=document.createRange();r2.setStartAfter(sp);r2.collapse(true);s.removeAllRanges();s.addRange(r2);BNE.rng=r2.cloneRange()};
P.bnRestore=(d,el,e)=>{e&&e.preventDefault();const def=bnDef(BKV.ed.t,BNE.k);if(d.w==="sub")$("#bnS").innerHTML=toChips(esc(def.sub));else $("#bnB").innerHTML=toChips(def.body)};
const bnRead=()=>{const n=BNE.n;n.sub=fromChips($("#bnS"),true);n.body=fromChips($("#bnB"));return n};
P.bnDone=()=>{const n=bnRead();if(!n.sub||!n.body.replace(/<[^>]*>/g,"").trim())return toast("Please add a subject and a message.");const t=BKV.ed.t;t.notif=t.notif||{};t.notif[BNE.k]=n;closeSheet();const c=$("#bnCard");if(c)c.outerHTML=`<div id="bnCard">${bnCard()}</div>`;toast("Updated — tap Save to keep it.")};
P.bnTest=async()=>{const n=bnRead(),t=BKV.ed.t,v=bnSample(t),to=(me()&&me().email)||CS.user?.email;if(!CLOUD||!to)return toast("Test emails work in the live app.");
  const f=s=>String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?esc(v[k]):m);
  try{await FB.fs.setDoc(fdoc("outbox","bntest_"+Date.now()),{...OBX(),to,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:"[Test] "+f(n.sub).replace(/&amp;/g,"&"),html:mailHTML({body:f(n.body)},null)},by:CS.user?.uid||"",at:nowTs()});toast("Test sent to "+to+".")}catch(e){toast("Couldn’t send the test.")}};

/* ==== Family Portal — staff side (invites + the per-family data the portal reads) ==== */
const PORTAL_URL=BK_SITE+"portal.html";
const PT={cache:null,timer:0,links:null};
const ptEmails=s=>[s.email,s.g2e].filter(Boolean).map(e=>String(e).trim().toLowerCase()).filter(e=>/@/.test(e));
const ptKids=fid=>D.S.filter(s=>s.pfam===fid&&stat(s)!=="inactive");
function ptAssign(s){const em=ptEmails(s);if(!s.pfam){const sib=D.S.find(x=>x.pfam&&ptEmails(x).some(e=>em.includes(e)));s.pfam=sib?sib.pfam:uid("fm")}D.S.forEach(x=>{if(!x.pfam&&!isStaffProg(x.prog)&&ptEmails(x).some(e=>em.includes(e)))x.pfam=s.pfam});return s.pfam}
const ptQ=s=>new URLSearchParams({s:s.id,n:name(s),pn:s.parent||"",e:s.email||"",ph:s.phone||""}).toString();
function ptData(fid){const K=ptKids(fid),t=today(),emails=[...new Set(K.flatMap(ptEmails))];
  const kid=s=>{const b=bOf(s.belt),nb=bNext(s.belt),days=[];for(let i=0;i<7;i++){const d=addDays(t,i);classesOn(d).filter(c=>cProgs(c).includes(s.prog)).forEach(c=>days.push({d,t:c.start,e:c.end,n:cName(c)}))}
    const att=[...new Set(attOf(s.id).filter(a=>a.ts.slice(0,10)>=addDays(t,-365)).map(a=>a.ts.slice(0,10)))].sort().reverse(),attN=attOf(s.id).length,since=s.since||"";
    const fz=s.freeze&&!s.freeze.ended&&(s.freeze.started||s.freeze.from>t)?{from:s.freeze.from,to:s.freeze.to||""}:null;
    const pg=k=>{const p=tplPage(k);return p?BK_SITE+SQ()+"#p-"+p.id+"?"+ptQ(s):""};
    const mm=memOf(s),mb=mDue(mm);
    return {id:s.id,first:s.first,last:s.last,ph:s.photo||"",prog:s.prog||"",mem:s.mem||"",plan:mm&&mb?{n:mm.name,bank:mb,card:DP().on?cardP(mb):mb,dual:DP().on,by:payBy(s)}:null,status:stat(s),dob:s.dob||"",
      belt:{id:b.id,n:b.name,c:b.color,c2:b.color2||""},next:nb?{id:nb.id,n:nb.name,c:nb.color,c2:nb.color2||""}:null,prev:BL().slice(0,Math.max(0,bIx(s.belt))).map(x=>x.id),cnt:sinceCount(s),req:reqOf(s),ready:isReady(s),
      hist:(s.hist||[]).slice().reverse().map(h=>{const x=bOf(h.belt);return {n:x.name,c:x.color,c2:x.color2||"",d:h.date}}),att,attN,since,classes:days,
      books:BKS().filter(b=>b.sid===s.id&&b.status==="booked"&&b.date>=t).map(b=>({id:b.id,n:b.tname,d:b.date,t:b.start})),
      agr:(s.agr||[]).filter(x=>!x.void).map(x=>({t:x.title,signed:x.signed||"",u:!x.signed&&x.tok?BK_SITE+SQ()+"#s-"+x.tok:""})),
      inv:INV().filter(i=>i.sid===s.id&&!i.void&&invLeft(i)>0).map(i=>({no:i.no,t:invTitle(i),left:invLeft(i),due:i.due||i.date})),credit:crOf(s),
      frz:fz,leave:s.offPlan&&!s.offPlan.done?s.offPlan.date:"",
}};
  const ev=D.E.filter(e=>e.date>=t&&e.date<=addDays(t,60)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,8).map(e=>({n:e.title,d:e.date,t:e.start||"",p:e.place||""}));
  const last=(K[0]&&K[0].last)||"";const parents={};K.forEach(s=>{if(s.email)parents[s.email.trim().toLowerCase()]=(s.parent||"").trim().split(/\s+/)[0];if(s.g2e)parents[s.g2e.trim().toLowerCase()]=(s.g2n||"").trim().split(/\s+/)[0]});
  return {emails,j:JSON.stringify({name:last?last+" family":"Your family",kids:K.map(kid),ev,parents,cyc0:D.cfg.cyc0||"2026-10-19",news:(D.cfg.newsUrl&&!/claude\.ai\/artifact/.test(D.cfg.newsUrl))?D.cfg.newsUrl:"",belts:BL().map(x=>({id:x.id,n:x.name,c:x.color,c2:x.color2||""})),phone:((SCHL().phone))})}}
function ptSoon(){if(!CLOUD||!CS.ready||!isBossRole())return;clearTimeout(PT.timer);PT.timer=setTimeout(ptSync,4000)}
async function ptSync(force){if(!CLOUD||!CS.ready||!isBossRole())return;try{if(!PT.cache){PT.cache={};const r=await FB.fs.getDocs(FB.fs.collection(FB.db,TEN+"fam"));r.docs.forEach(x=>PT.cache[x.id]=x.data().j)}
  const fids=[...new Set(D.S.filter(s=>s.pfam&&s.portal).map(s=>s.pfam))];
  for(const fid of fids){const x=ptData(fid);if(!x.emails.length)continue;if(force!==fid&&PT.cache[fid]===x.j)continue;await FB.fs.setDoc(fdoc("fam",fid),{emails:x.emails,j:x.j,at:Date.now()});PT.cache[fid]=x.j}}catch(e){console.warn("portal sync",e)}}
async function ptLinks(){if(!CLOUD)return {};try{const r=await FB.fs.getDocs(FB.fs.collection(FB.db,TEN+"plink"));const m={};r.docs.forEach(x=>{const v=x.data();(m[v.fam]||(m[v.fam]=[])).push(Object.assign({uid:x.id},v))});PT.links=m;return m}catch(e){return {}}}
IN.ptNews=x=>{const v=x.value.trim();if(v&&!/^https?:\/\//.test(v))return toast("Please paste a full link starting with https://");D.cfg.newsUrl=v;save();toast("Newsletter link saved for all families.")};
P.ptOpen=async d=>{const s=byId(d.id),em=ptEmails(s);sheet(`<p class="mut">Loading…</p>`);if(s.pfam&&s.portal)ptSync(s.pfam).catch(()=>{});const L=s.pfam?((await ptLinks())[s.pfam]||[]):[];if(!byId(d.id))return;
  const kids=s.pfam?ptKids(s.pfam):[s];
  sheet(`<div class="ch"><h2>📲 Family portal</h2><button class="btn sm" data-sx>Close</button></div>
  <p class="mut sm" style="margin:0 0 10px">Parents sign in with their email and a password they make (or Google). They see only their own kids: belt progress, attendance, schedule, bookings, agreements and bills.</p>
  ${em.length?`<div class="list">${em.map(e=>{const l=L.find(x=>x.email===e);return `<div class="li"><div class="t"><b>${esc(e)}</b><small>${l?`✅ Joined ${fmtD(new Date(l.at).toISOString().slice(0,10),{month:"short",day:"numeric"})}${l.last?" · last opened "+fmtD(new Date(l.last).toISOString().slice(0,10),{month:"short",day:"numeric"}):""}`:s.portal&&s.portal.inv?"Invited "+fmtD(s.portal.inv.slice(0,10),{month:"short",day:"numeric"})+" · not joined yet":"Not invited"}</small></div></div>`}).join("")}</div>`:`<p class="err">No email on file. Add the parent’s email with Edit first.</p>`}
  ${kids.length>1?`<p class="sm" style="margin:8px 0 0">One login shows: <b>${kids.map(k=>esc(k.first)).join(", ")}</b></p>`:""}
  <p class="mut sm" style="margin:8px 0 0">Second parent? Add their email as Guardian 2 in Edit → More details.</p>
  ${isBoss()?`<label class="sm" style="display:grid;gap:4px;margin-top:12px;font-weight:600">Newsletter link (banner on every family’s portal home)<input data-ch="ptNews" value="${esc(D.cfg.newsUrl||"https://alphamartialarts.github.io/alpha-weekly/")}" placeholder="https://…"></label>`:""}
  <div class="row" style="margin-top:12px;flex-wrap:wrap">${em.length?`<button class="btn pri" data-a="ptInvite" data-id="${s.id}">${s.portal&&s.portal.inv?"Send invite again":"Send invite"}</button><button class="btn" data-a="ptCopy" data-id="${s.id}">Copy invite link</button>`:""}${L.length?`<button class="btn ghost sp" style="color:var(--red)" data-a="ptOut" data-id="${s.id}">Sign out all devices</button>`:""}</div>`)};
async function ptMakeInv(s,email){const t=tok();await FB.fs.setDoc(fdoc("pinv",t),{email,fam:s.pfam,exp:Date.now()+7*864e5,used:false,by:CS.user?.uid||"",at:Date.now()});return PORTAL_URL+SQ()+"#i="+t}
P.ptInvite=async d=>{const s=byId(d.id),em=ptEmails(s);if(!em.length)return;if(!CLOUD)return toast("Invites work in the live app.");
  ptAssign(s);ptKids(s.pfam).forEach(k=>{k.portal=Object.assign(k.portal||{},{inv:nowTs()})});s.portal=Object.assign(s.portal||{},{inv:nowTs()});save();
  try{await ptSync(s.pfam);const kids=ptKids(s.pfam).map(k=>k.first);for(const e of em){const u=await ptMakeInv(s,e);
    const body=`<p>Hi ${esc((s.parent||"").trim().split(" ")[0]||"there")},</p><p>You’re invited to the <b>${esc(SCHL().short)} Family Portal</b>! See ${esc(kids.join(" & ")||s.first)}’s belt progress, attendance, class schedule, bookings and more — all in one place.</p><p style="text-align:center;margin:24px 0"><a href="${esc(u)}" style="background:#d42a2f;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">Set up my account</a></p><p style="color:#646a78;font-size:13px">You’ll make a password (or use Google). This link works once and expires in 7 days.</p><p>${esc(SCHL().name)}</p>`;
    await FB.fs.setDoc(fdoc("outbox","pinv_"+s.pfam+"_"+Date.now()),{...OBX(),to:e,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:`Your ${SCHL().short} Family Portal invite`,html:mailHTML({body},null)},by:CS.user?.uid||"",at:nowTs()})}
    logH(s,"Family portal invite sent to "+em.join(", "));save();closeSheet();toast("Invite sent to "+em.join(", ")+".")}catch(e){console.warn(e);toast("Couldn’t send the invite.")}};
P.ptCopy=async d=>{const s=byId(d.id),em=ptEmails(s);if(!CLOUD)return toast("Invite links work in the live app.");ptAssign(s);ptKids(s.pfam).forEach(k=>{k.portal=Object.assign(k.portal||{},{inv:nowTs()})});save();await ptSync(s.pfam);const u=await ptMakeInv(s,em[0]);
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(`Copied — it works once, for ${em[0]}.`)).catch(()=>prompt("Copy this link:",u))};
P.ptOut=async d=>{const s=byId(d.id),el=document.querySelector('[data-a="ptOut"]');if(el&&!el.dataset.sure){el.dataset.sure=1;el.textContent="Tap again — they’ll need a new invite";return}
  try{const L=(await ptLinks())[s.pfam]||[];for(const l of L)await FB.fs.deleteDoc(fdoc("plink",l.uid));logH(s,"Family portal: all devices signed out");save();closeSheet();toast("Signed out. Send a new invite when they’re ready.")}catch(e){toast("Couldn’t sign them out.")}};

/* ==== Practice videos (staff side). Families watch them in the Family Portal. ==== */
const VTOP=[["poomsae","Poomsae (forms)"],["oss","One-step sparring"],["sparring","Sparring"],["ht","Hand techniques"],["sd","Self-defense"],["td","Target drills"],["kicks","Kicks"],["falling","Falling techniques"],["review","Review & testing"],["other","Other"]];
const VWEEK={1:["oss","sparring"],2:["ht","sd"],3:["poomsae","td"],4:["oss","sparring"],5:["ht","sd"],6:["poomsae","td"],7:["falling"],8:["review"]};
const VWNAME={1:"One Step Sparring & Sparring",2:"Hand Technique & Self Defense",3:"Poomsae & Target Drill",4:"One Step Sparring & Sparring",5:"Hand Technique & Self Defense",6:"Poomsae & Target Drill",7:"Falling Technique",8:"Review & Belt Testing"};
const vTop=k=>(VTOP.find(x=>x[0]===k)||[,k])[1];
const VIDS=()=>D.pvid||(D.pvid=[]);
const ytId=u=>{const m=String(u||"").match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);return m?m[1]:""};
const ytThumb=id=>id?`https://i.ytimg.com/vi/${id}/mqdefault.jpg`:"";
const CYC_SKIP=["2026-11-23","2026-12-21","2026-12-28"];
function cycSt(anchorYmd,ymd,extra){const dn=x=>{const p=x.split("-");return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)},SK=CYC_SKIP.concat(extra||[]).map(dn),A=dn(anchorYmd),t=dn(ymd),dow=new Date(t*864e5).getUTCDay(),mon=dow===0?t+1:t-(dow-1),
  idx=m=>{const w=Math.round((m-A)/7),sk=SK.filter(s=>s>=A&&s<m).length;return(((w-sk)%8)+8)%8+1};let nm=mon+7;while(SK.includes(nm))nm+=7;
  return SK.includes(mon)?{skip:true,cur:0,next:idx(nm)}:{skip:false,cur:idx(mon),next:idx(nm)}}
const vWeek=d=>cycSt(D.cfg.cyc0||"2026-10-19",d||today()).cur;
const VV={belt:"",ed:null,prac:null,un:null};
function vPracStart(){if(VV.un||!CLOUD)return;VV.prac=[];VV.un=FB.fs.onSnapshot(FB.fs.query(FB.fs.collection(FB.db,TEN+"practice"),FB.fs.where("d",">=",addDays(today(),-60))),s=>{s.docChanges().forEach(x=>{const i=VV.prac.findIndex(p=>p.id===x.doc.id);if(x.type==="removed"){if(i>=0)VV.prac.splice(i,1);return}const v=Object.assign({id:x.doc.id},x.doc.data());if(i>=0)VV.prac[i]=v;else VV.prac.push(v)});if(view==="videos"&&!VV.ed)try{render()}catch(e){}},()=>{})}
const vPrac=()=>CLOUD?(VV.prac||[]):(D.prac||[]);
const VLV_A=[["la","Little Alpha","Little Alpha"],["aw","Alpha Warrior","Alpha Warrior"],["int","Alpha Warrior INT","Alpha Intermediate"],["adv","Alpha Warrior ADV","Alpha Advanced"],["advp","Alpha Warrior ADV Plus","Alpha Advanced Plus"],["bbc","Alpha Black Belt Club","Black Belt Club"]],VLC_A={la:"#f25c2a",aw:"#e0b400",int:"#046b3a",adv:"#d1222b",advp:"#7b3f98",bbc:"#1e1e1e"};
/* video levels: Alpha keeps its hand-made levels; a new school uses its own programs (in Setup order) */
const VLVL=()=>D.cfg.starter?D.cfg.programs.filter(p=>!p.staff).map(p=>["p:"+p.name,p.name,p.name,p.color]):VLV_A;
const vlc=k=>{const x=VLVL().find(y=>y[0]===k);return (x&&x[3])||VLC_A[k]||"#999"};
const lvName=k=>(VLVL().find(x=>x[0]===k)||[,k])[1],lvOfProg=p=>(VLVL().find(x=>x[2]===p||x[1]===p)||[])[0]||"";
const lvI=k=>{const i=VLVL().findIndex(x=>x[0]===k);return i<0?99:i};
V.videos=()=>{if(VV.ed)return vEditor();vPracStart();const w=vWeek(),bf=VV.belt,L=VIDS().filter(v=>!bf||(v.lv||[]).includes(bf)||!(v.lv||[]).length).sort((a,b)=>lvI((a.lv||[""])[0])-lvI((b.lv||[""])[0])||(a.order||0)-(b.order||0)||a.title.localeCompare(b.title));
  const P=vPrac(),cnt=id=>P.filter(p=>p.vid===id&&p.d>=addDays(today(),-30)).length;
  const bl=k=>`<span class="vbelt" style="background:${vlc(k)}"></span>${esc(lvName(k))}`;
  return ["Videos",`<div class="card vcyc"><div><b>${w?`Week ${w} of 8 · ${esc(VWNAME[w])}`:"8-week curriculum"}</b><div class="mut sm">${w?"Families see this week’s videos first in the portal.":"Set the date Week 1 started so families see this week’s topic."}</div></div>${isBoss()?`<label class="sm" style="display:flex;gap:6px;align-items:center;white-space:nowrap">Week 1 started<input type="date" data-ch="vCyc" value="${esc(D.cfg.cyc0||"2026-10-19")}" style="width:auto"></label>`:""}</div>
  <div class="vchips"><button class="${!bf?"on":""}" data-a="vBelt" data-b="">All levels</button>${VLVL().map(([k])=>`<button class="${bf===k?"on":""}" data-a="vBelt" data-b="${k}">${bl(k)}</button>`).join("")}</div>
  ${L.length?`<div class="vgrid">${L.map(v=>{const id=ytId(v.url);return `<div class="vcard" data-a="vEd" data-id="${v.id}"><div class="vth" style="${id?`background-image:url(${ytThumb(id)})`:""}">${id?"":"🎬"}<span>▶</span></div><div class="vb"><b>${esc(v.title)}</b><div class="mut sm">${(v.lv||[]).length?(v.lv||[]).map(x=>esc(lvName(x))).join(", "):"All levels"} · ${esc(vTop(v.topic))}</div><div class="sm" style="margin-top:4px">✓ ${cnt(v.id)} practiced · 30 days</div></div></div>`}).join("")}</div>`:`<div class="card"><p class="empty">No videos${bf?" for this level":""} yet. Upload to YouTube as <b>Unlisted</b>, then tap <b>+ Add video</b>.</p></div>`}
  <p class="mut sm">Tip: on YouTube choose <b>Unlisted</b> — only people with the link (your families) can watch, and it won’t show up in search.</p>`,
  `<button class="btn pri" data-a="vNew">+ Add video</button>`]};
IN.vCyc=x=>{D.cfg.cyc0=x.value;save();render();toast("Curriculum week updated.")};
P.vBelt=d=>{VV.belt=d.b;render()};
P.vNew=()=>{VV.ed={id:"",title:"",url:"",lv:VV.belt?[VV.belt]:[],topic:"poomsae",desc:"",order:0};render();scrollTo(0,0)};
P.vEd=d=>{VV.ed=JSON.parse(JSON.stringify(VIDS().find(v=>v.id===d.id)));render();scrollTo(0,0)};
function vEditor(){const v=VV.ed,id=ytId(v.url),P=vPrac().filter(p=>p.vid===v.id),who=[...new Set(P.map(p=>p.kid))].map(byId).filter(Boolean);
  return [v.id?"Edit video":"Add video",`<div class="grid2"><div class="col"><div class="card form">
  <label><span>YouTube link <span class="req">*</span></span><input data-in="veU" value="${esc(v.url)}" placeholder="https://youtu.be/…"></label>
  <label><span>Title <span class="req">*</span></span><input data-in="veT" value="${esc(v.title)}" placeholder="e.g. Taegeuk 5 — step by step"></label>
  <label>Topic<select data-ch="veP">${VTOP.map(([k,l])=>`<option value="${k}" ${v.topic===k?"selected":""}>${l}</option>`).join("")}</select></label>
  <div><span style="font-size:14px;font-weight:600">Class levels</span> <span class="mut sm">(none = everyone)</span><div class="mut sm" style="margin-top:2px">${D.cfg.starter?"Higher levels also see it: a video for one program shows for the programs after it in your Setup list too.":"Higher levels also see it: an Alpha Warrior video shows for INT, ADV, ADV Plus and Black Belt Club too. Little Alpha videos show only for Little Alpha."}</div><div class="vchips" style="margin-top:6px">${VLVL().map(([k,l])=>`<button class="${(v.lv||[]).includes(k)?"on":""}" data-a="veB" data-b="${k}"><span class="vbelt" style="background:${vlc(k)}"></span>${esc(l)}</button>`).join("")}</div></div>
  <label>What to focus on <span class="mut sm">(optional)</span><textarea data-in="veD" placeholder="e.g. Watch once, then follow along slowly. Chamber before each block.">${esc(v.desc||"")}</textarea></label></div>
  <div class="row"><button class="btn" data-a="veX">Cancel</button>${v.id?`<button class="btn ghost" style="color:var(--red)" data-a="veDel">Delete</button>`:""}<button class="btn pri sp" data-a="veSave">Save</button></div></div>
  <div class="col"><div class="card"><div class="ch"><h2>Preview</h2></div><div id="vePrev">${vPrevH(id)}</div></div>
  ${v.id?`<div class="card"><div class="ch"><h2>Practiced · 60 days</h2></div>${who.length?who.map(s=>`<div class="li"><div class="t"><b>${esc(name(s))}</b><small>${P.filter(p=>p.kid===s.id).length} time(s) · last ${fmtD(P.filter(p=>p.kid===s.id).map(p=>p.d).sort().pop(),{month:"short",day:"numeric"})}</small></div></div>`).join(""):'<p class="mut sm" style="margin:0">Nobody yet.</p>'}</div>`:""}</div></div>`]}
const vPrevH=id=>id?`<div class="vplay"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1" title="Video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:'<p class="mut sm" style="margin:0">Paste a YouTube link to see it here.</p>';
IN.veU=x=>{VV.ed.url=x.value.trim();const p=$("#vePrev");if(p)p.innerHTML=vPrevH(ytId(VV.ed.url))};IN.veT=x=>VV.ed.title=x.value;IN.veD=x=>VV.ed.desc=x.value;IN.veP=x=>VV.ed.topic=x.value;
P.veB=d=>{const a=VV.ed.lv||(VV.ed.lv=[]),i=a.indexOf(d.b);if(i>=0)a.splice(i,1);else a.push(d.b);const y=scrollY;render();scrollTo(0,y)};
P.veX=()=>{VV.ed=null;render()};
P.veSave=()=>{const v=VV.ed;if(!ytId(v.url))return toast("Please paste a YouTube link (youtu.be/… or youtube.com/watch?v=…).");if(!v.title.trim())return toast("Please add a title.");
  v.title=v.title.trim();if(!v.id){v.id=uid("vd");v.at=nowTs();v.by=who();VIDS().push(v)}else{const i=VIDS().findIndex(x=>x.id===v.id);VIDS()[i]=v}save();VV.ed=null;render();toast("Saved — families in those classes can watch it now.")};
P.veDel=()=>sheet(`<h3 style="font-size:22px">Delete this video?</h3><p class="mut" style="margin:0">Families won’t see it anymore. The YouTube video itself stays on YouTube.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="veDelGo">Delete</button></div>`);
P.veDelGo=()=>{D.pvid=VIDS().filter(x=>x.id!==VV.ed.id);save();closeSheet();VV.ed=null;render();toast("Deleted.")};

/* ==== Automations (automatic emails) — the server sends them; settings live in "autos" ==== */
const AUTOT=[
 {k:"inquiry",ic:"📝",l:"Inquiry form sent",to:"lead",when:"now",d:"Right after a family fills out a Lead Capture form.",sub:"Thanks for reaching out, {parent_name}!",body:"Hi {parent_name},\n\nThank you for your interest in {school_name}! We got your message about {first_name} and will call you within one day to find a good time for a free trial class.\n\nWant to pick a time now? Book here: {trial_link}\n\nSee you soon!\n{school_name}"},
 {k:"trial_after",ic:"💬",l:"After the trial",to:"lead",when:"hour",days:1,d:"The day after a trial class, for leads who haven’t enrolled yet.",sub:"How did {first_name} like class?",body:"Hi {parent_name},\n\nThank you for bringing {first_name} to {school_short} yesterday! We hope {first_name} had fun.\n\nIf you have any questions about our programs or would like to sign up, just reply to this email or call us at {school_phone}.\n\n{school_name}"},
 {k:"welcome",ic:"🎉",l:"Welcome new student",to:"student",when:"hour",d:"The day a new student is added.",sub:"Welcome to the {school_short} family, {first_name}!",body:"Hi {parent_name},\n\nWelcome to {school_name}! We’re so excited to have {first_name} with us.\n\nA few tips for the first weeks:\n• Arrive 5–10 minutes early\n• Bring a water bottle\n• Ask us anything — we’re here to help\n\nSee you on the mat!\n{school_name}"},
 {k:"birthday",ic:"🎂",l:"Birthday",to:"student",when:"hour",d:"On the student’s birthday.",sub:"Happy birthday, {first_name}! 🎉",body:"Hi {first_name},\n\nHappy birthday from all of us at {school_name}! We hope you have an amazing day. 🎂🥋\n\n{school_name}"},
 {k:"promoted",ic:"🥋",l:"Belt promotion",to:"student",when:"hour",days:1,d:"The day after a student gets a new belt.",sub:"Congratulations on your new belt, {first_name}!",body:"Hi {parent_name},\n\nCongratulations! {first_name} earned the {belt} belt. We’re so proud of all the hard work.\n\nKeep it up!\n{school_name}"},
 {k:"absent",ic:"👋",l:"We miss you",to:"student",when:"hour",days:14,dlab:"days without a class",d:"When an active student hasn’t come to class for a while. Sent once each time.",sub:"We miss you, {first_name}!",body:"Hi {parent_name},\n\nWe haven’t seen {first_name} in class for a little while and wanted to check in. Is everything okay?\n\nIf schedules are tricky, we’re happy to help find a class time that works. Just reply to this email.\n\nHope to see you soon!\n{school_name}"}];
const autoOf=k=>(D.autos||[]).find(a=>a.id===k);
const autoGet=k=>{const t=AUTOT.find(x=>x.k===k),a=autoOf(k);return Object.assign({id:k,on:false,sub:t.sub,body:t.body,hour:9,days:t.days||0},a||{})};
const AU={ed:null};
const autoWhen=(t,a)=>t.when==="now"?"Right away":t.when==="fixed"?t.fixed:`${t.days&&t.k!=="absent"?"Next day":t.k==="absent"?`After ${a.days} days away`:"That day"} · ${t12(String(a.hour).padStart(2,"0")+":00")}`;
const autoSample={first_name:"Mia",parent_name:"Jenny",date:"Tuesday, December 8",time:"3:30 PM",booking:"Private Class",belt:"Blue",days:"14",trial_link:BK_SITE+SQ()+"#bk-trial"};
const autoFill=(s,v)=>String(s||"").replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
const autoHTML=b=>String(b||"").split(/\n{2,}/).map(p=>`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");
function autoView(seg){const L=AUTOT.map(t=>{const a=autoGet(t.k);return `<div class="li auli"><div class="auhit lib" data-a="auEd" data-k="${t.k}"><span class="bki">${t.ic}</span><div class="t"><b>${esc(t.l)}</b><small>${esc(autoWhen(t,a))} · to ${t.to==="lead"?"new families":t.to==="both"?"everyone who booked":"student families"}</small></div></div>${canP("autos")?`<label class="sw"><input type="checkbox" data-ch="auOn" data-k="${t.k}" ${a.on?"checked":""}><span></span></label>`:`<span class="tag ${a.on?"g":"n"}">${a.on?"On":"Off"}</span>`}</div>`}).join("");
  const bkRow=`<div class="li auli"><div class="auhit lib" data-a="auBk"><span class="bki">📅</span><div class="t"><b>Booking emails</b><small>Confirmation, cancellation, reminders and follow-up — set for each booking type</small></div></div><span class="mut" style="font-size:20px">›</span></div>`;
  return ["Communication",`${seg}<p class="mut" style="margin:0 0 12px">These emails go out by themselves. Tap one to change the words or the time.${mailLive()?"":" <b>Email sending isn’t connected yet</b> — they’ll start once it is."}</p><div class="card" style="padding:4px 14px"><div class="list">${bkRow}${L}</div></div>
  <p class="mut sm" style="margin-top:10px">Use {first_name} (student) and {parent_name}. Families get each email once.</p>`]}
P.auBk=()=>{BKV.tab="types";BKV.ed=null;location.hash="booking"};
function autoEd(seg){const t=AUTOT.find(x=>x.k===AU.ed),a=AU.a;
  return ["Communication",`${seg}<div class="row" style="margin-bottom:12px"><button class="btn sm" data-a="auBack">‹ Automations</button></div><div class="grid2"><div class="col">
  <div class="card form"><div class="ch" style="margin:0"><h2>${t.ic} ${esc(t.l)}</h2></div><p class="mut sm" style="margin:0">${esc(t.d)}</p>
   <label class="chk"><input type="checkbox" data-ch="aueOn" ${a.on?"checked":""}> On</label>
   ${t.when==="hour"?`<div class="two">${t.k==="absent"?`<label>Days without a class<input type="number" min="5" max="90" data-in="aueDays" value="${a.days}"></label>`:""}<label>Send at<select data-ch="aueHour">${[7,8,9,10,11,12,13,14,15,16,17,18,19].map(h=>`<option value="${h}" ${+a.hour===h?"selected":""}>${t12(String(h).padStart(2,"0")+":00")}</option>`).join("")}</select></label></div>`:`<p class="sm" style="margin:0"><b>When:</b> ${esc(autoWhen(t,a))}</p>`}
   <label>Subject<input data-in="aueSub" value="${esc(a.sub)}" maxlength="150"></label>
   <label>Message<textarea data-in="aueBody" style="min-height:220px">${esc(a.body)}</textarea></label>
   <div class="row" style="gap:6px;flex-wrap:wrap">${["{first_name}","{parent_name}","{school_name}",...(t.k.includes("book")||t.k==="remind"?["{booking}","{date}","{time}"]:[]),...(t.k==="promoted"?["{belt}"]:[]),...(t.k==="inquiry"?["{trial_link}"]:[])].map(x=>`<button class="tag2" data-a="aueTag" data-t="${x}">+ ${x}</button>`).join("")}</div></div>
  <div class="row"><button class="btn" data-a="auBack">Cancel</button><button class="btn" data-a="auReset">Reset words</button><button class="btn" data-a="auTest">Send me a test</button><button class="btn pri sp" data-a="auSave">Save</button></div></div>
  <div class="col"><div class="card"><div class="ch"><h2>Preview</h2></div><div id="auPrev">${autoPrev()}</div></div></div></div>`]}
function autoPrev(){const t=AUTOT.find(x=>x.k===AU.ed),a=AU.a,bk=t.k.includes("book")||t.k==="remind";return `<div class="aupv"><div class="aupvs">${esc(autoFill(a.sub,autoSample))}</div>${mailHTML({body:autoHTML(autoFill(a.body,autoSample))+(bk?`<p style="font-size:17px"><b>${autoSample.date}</b><br>3:30 – 4:10 PM<br><span style="color:#646a78">${esc(SCHL().name)} · ${esc(schAddr(1))}</span></p><p style="text-align:center"><span style="background:#121318;color:#fff;padding:10px 18px;border-radius:10px;font-weight:bold;display:inline-block">Change or cancel</span></p>`:"")},null)}</div>`}
const auRe=()=>{const e=$("#auPrev");if(e)e.innerHTML=autoPrev()};
P.auEd=d=>{AU.ed=d.k;AU.a=JSON.parse(JSON.stringify(autoGet(d.k)));render();scrollTo(0,0)};
P.auBack=()=>{AU.ed=null;render()};
IN.aueOn=x=>AU.a.on=x.checked;IN.aueHour=x=>AU.a.hour=+x.value;IN.aueDays=x=>AU.a.days=Math.max(5,+x.value||14);
IN.aueSub=x=>{AU.a.sub=x.value;auRe()};IN.aueBody=x=>{AU.a.body=x.value;auRe()};
P.aueTag=d=>{const ta=document.querySelector("[data-in=aueBody]"),p=ta.selectionStart??ta.value.length;ta.value=ta.value.slice(0,p)+d.t+ta.value.slice(ta.selectionEnd??p);AU.a.body=ta.value;ta.focus();ta.selectionStart=ta.selectionEnd=p+d.t.length;auRe()};
const autoPut=a=>{if(!D.autos)D.autos=[];const i=D.autos.findIndex(x=>x.id===a.id);if(i>=0)D.autos[i]=a;else D.autos.push(a);save()};
P.auSave=()=>{if(!canP("autos"))return toast("You don’t have permission to change automations.");const a=AU.a;if(!a.sub.trim()||!a.body.trim())return toast("Please add a subject and a message.");autoPut(a);AU.ed=null;render();toast("Saved.")};
P.auReset=()=>{const t=AUTOT.find(x=>x.k===AU.ed);AU.a.sub=t.sub;AU.a.body=t.body;render()};
IN.auOn=x=>{if(!canP("autos")){x.checked=!x.checked;return toast("You don’t have permission to change automations.")}const a=autoGet(x.dataset.k);a.on=x.checked;autoPut(a);toast(`${AUTOT.find(t=>t.k===a.id).l}: ${a.on?"on":"off"}`)};
P.auTest=async()=>{const a=AU.a,to=(me()&&me().email)||CS.user?.email;if(!CLOUD||!to)return toast("Test emails work in the live app.");
  try{await FB.fs.setDoc(fdoc("outbox","autotest_"+Date.now()),{...OBX(),to,replyTo:D.cfg.replyTo||((SCHL().email)),message:{subject:"[Test] "+autoFill(a.sub,autoSample),html:mailHTML({body:autoHTML(autoFill(a.body,autoSample))},null)},by:CS.user?.uid||"",at:nowTs()});toast("Test sent to "+to+".")}catch(e){toast("Couldn’t send the test.")}};
const vMsg0=V.messages;V.messages=()=>{smsStart();const seg=`<div class="seg" style="margin-bottom:14px"><button data-a="mTab" data-t="send" aria-pressed="${M.tab!=="auto"}">✉️ Send</button><button data-a="mTab" data-t="auto" aria-pressed="${M.tab==="auto"}">⚡ Automations</button>${canP("inbox")?`<button data-a="mTab" data-t="inbox" aria-pressed="${M.tab==="inbox"&&MB.mbx!=="me"}" class="mbt-d">🏢 Dojang · info@${mbU("info")?` <span class="mbcount">${mbU("info")}</span>`:""}</button>`:""}${mbMine()?`<button data-a="mTab" data-t="inboxMe" aria-pressed="${M.tab==="inbox"&&MB.mbx==="me"}" class="mbt-p">👤 Personal · ${esc(mbMine().split("@")[0])}@${mbU("me")?` <span class="mbcount">${mbU("me")}</span>`:""}</button>`:""}${canP("inbox")?`<button data-a="mTab" data-t="texts" aria-pressed="${M.tab==="texts"}">💬 Texts <span class="mbcount smsbadge" ${smsUnread()?"":"hidden"}>${smsUnread()||""}</span></button>`:""}</div>`;if(M.tab==="texts"&&canP("inbox"))return smsView(seg);if(M.tab==="inbox"&&canP("inbox"))return mbView(seg);if(M.tab==="auto")return AU.ed?autoEd(seg):autoView(seg);const r=vMsg0();r[1]=seg+r[1];return r};
P.mTab=d=>{if(d.t==="inbox"||d.t==="inboxMe"){const want=d.t==="inboxMe"?"me":"info";M.tab="inbox";AU.ed=null;if(MB.mbx!==want){P.mbSw({m:want});scrollTo(0,0);return}if(!MB.busy)mbLoad();render();scrollTo(0,0);return}M.tab=d.t;AU.ed=null;render();scrollTo(0,0)};

/* ================= TEXTS — two-way SMS through Twilio (server sends; Firestore sms/{digits}) ================= */
const SX={list:null,on:false,unsub:[],cur:"",msgs:null,mu:null,st:null,draft:{},q:""};
const smsDig=p=>{const d=String(p||"").replace(/\D/g,"");return d.length===11&&d[0]==="1"?d.slice(1):d.length===10?d:""};
const smsFmt=p=>{const d=smsDig(p);return d?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:String(p||"")};
function smsWho(p){const d=smsDig(p);if(!d)return null;const st=D.S.find(x=>smsDig(x.phone)===d);if(st)return{n:st.parent?`${st.parent} · ${name(st)}`:name(st),a:"openStudent",id:st.id};
  const l=(D.L||[]).find(x=>smsDig(x.phone)===d);return l?{n:(l.parent?`${l.parent} · `:"")+name(l),lead:1,a:"openLead",id:l.id}:null}
function smsSnap(M,s){s.docChanges().forEach(c=>{if(c.type==="removed")M.delete(c.doc.id);else M.set(c.doc.id,Object.assign({id:c.doc.id},c.doc.data()))});return [...M.values()]}
const smsUnread=()=>(SX.list||[]).filter(x=>x.unread).length;
function smsStart(){if(SX.on||!CLOUD||!CS.staff||!canP("inbox"))return;SX.on=true;const f=FB.fs;
  SX.unsub.push(f.onSnapshot(f.query(f.collection(FB.db,TEN+"sms"),f.orderBy("last","desc"),f.limit(150)),s=>{SX.list=smsSnap(SX.lm||(SX.lm=new Map()),s).sort((a,b)=>(b.last||0)-(a.last||0));smsDraw()},e=>{SX.err=e.message;smsDraw()}));
  fnCall("smsStatus",{}).then(r=>{SX.st=r;smsDraw()}).catch(()=>{SX.st={keys:false,from:""};smsDraw()})}
function smsOpen(id){if(SX.cur===id&&SX.mu)return;if(SX.mu)SX.mu();SX.cur=id;SX.msgs=null;if(!id){SX.mu=null;return}const f=FB.fs;SX.mm=new Map();
  SX.mu=f.onSnapshot(f.query(f.collection(FB.db,TEN+"sms",id,"msgs"),f.orderBy("t","desc"),f.limit(200)),s=>{SX.msgs=smsSnap(SX.mm,s).sort((a,b)=>a.t-b.t);smsDraw();
    const th=(SX.list||[]).find(x=>x.id===id);if(th&&th.unread&&view==="messages"&&M.tab==="texts"){th.unread=false;f.updateDoc(f.doc(FB.db,TEN+"sms",id),{unread:false}).catch(()=>{})}},()=>{})}
function smsDraw(){if(view==="messages"&&M.tab==="texts"){const fx=$("#smsTx"),v=fx?fx.value:null,foc=document.activeElement===fx;render();const t=$("#smsTx");if(t&&v!=null){t.value=v;if(foc)t.focus()}const b=$("#smsFeed");if(b)b.scrollTop=b.scrollHeight}
  document.querySelectorAll(".smsbadge").forEach(e=>{const n=smsUnread();e.textContent=n||"";e.hidden=!n})}
const smsReady=()=>SX.st&&SX.st.keys&&SX.st.from;
function smsView(seg){smsStart();const L=(SX.list||[]).filter(t=>{if(!SX.q)return true;const w=smsWho(t.p),q=SX.q.toLowerCase();return (w&&w.n.toLowerCase().includes(q))||smsDig(t.p).includes(q.replace(/\D/g,"")||"~")||(t.lastX||"").toLowerCase().includes(q)});
  const th=SX.cur&&(SX.list||[]).find(x=>x.id===SX.cur),cp=SX.cur?{id:SX.cur,p:"+1"+SX.cur.slice(-10)}:null,w=cp&&smsWho(cp.p);
  const top=!SX.st?"":!smsReady()?`<div class="card smsset"><b>💬 Texting isn’t connected yet.</b><p class="mut sm" style="margin:4px 0 0">${!SX.st.keys?"The Twilio keys aren’t set in Cloud Shell yet.":"Add the Kickly texting number in Texting settings."} Until then, nothing is sent.</p>${isBoss()?'<button class="btn sm" data-a="smsSet" style="margin-top:8px">⚙️ Texting settings</button>':""}</div>`:"";
  const list=`<div class="smsl${cp?" hasth":""}"><div class="smslh"><input type="search" placeholder="Search texts" value="${esc(SX.q)}" data-in="smsQ" aria-label="Search texts"><button class="btn sm pri" data-a="smsNew">+ New</button>${isBoss()?'<button class="btn sm ghost" data-a="smsSet" aria-label="Texting settings" title="Texting settings">⚙️</button>':""}</div>
    ${SX.list===null?'<p class="mut sm" style="padding:14px">Loading…</p>':L.length?L.map(t=>{const w=smsWho(t.p);return `<button class="smsr${t.id===SX.cur?" on":""}${t.unread?" un":""}" data-a="smsGo" data-id="${t.id}"><span class="smsav">${w?esc(w.n[0].toUpperCase()):"#"}</span><span class="smsb"><span class="sms1"><b>${esc(w?w.n:smsFmt(t.p))}</b><small>${mbWhen(t.last)}</small></span><span class="sms2">${t.lastD==="out"?"You: ":""}${esc(t.lastX||"")}</span></span>${t.opt==="out"?'<span class="tag r">STOP</span>':""}</button>`}).join(""):'<p class="mut sm" style="padding:14px">No texts yet.</p>'}</div>`;
  const thv=cp?`<div class="smst"><div class="smsth"><button class="btn sm ghost smsbk" data-a="smsGo" data-id="" aria-label="Back to texts">‹</button><span class="smsb"><b>${esc(w?w.n:smsFmt(cp.p))}</b><small class="mut">${smsFmt(cp.p)}${w&&w.lead?" · lead":""}</small></span>${w?`<button class="btn sm ghost" data-a="${w.a}" data-id="${w.id}">Open ${w.lead?"lead":"student"}</button>`:""}<a class="btn sm ghost" href="tel:${smsDig(cp.p)}" aria-label="Call">📞</a></div>
    <div class="smsfeed" id="smsFeed">${SX.msgs===null?'<p class="mut sm">Loading…</p>':SX.msgs.length?SX.msgs.map((m,i)=>{const pd=i&&new Date(SX.msgs[i-1].t).toDateString()===new Date(m.t).toDateString();return `${pd?"":`<div class="chday"><span>${chDay(m.t)}</span></div>`}<div class="smsm ${m.d}"><div class="smsbub">${esc(m.x).replace(/\n/g,"<br>")}</div><small>${m.auto==="trial"?"⏰ Trial reminder · ":m.d==="out"&&m.by?esc(chNm(m.by))+" · ":""}${new Date(m.t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</small></div>`}).join(""):'<p class="mut sm" style="text-align:center">No messages yet. Say hi!</p>'}</div>
    ${th&&th.opt==="out"?'<div class="smsoff">🚫 This number texted STOP. Kickly can’t text them until they text START.</div>':`<form class="smscomp" data-form="smsSendGo" data-id="${cp.id}"><textarea id="smsTx" name="x" rows="2" maxlength="1200" placeholder="${smsReady()?"Text message…":"Texting isn’t connected yet"}" aria-label="Text message" data-in="smsCnt">${esc(SX.draft[cp.id]||"")}</textarea><span class="smsfoot"><small class="mut" id="smsCnt">${smsSeg(SX.draft[cp.id]||"")}</small><button class="btn pri" ${smsReady()?"":"disabled"}>Send</button></span></form>`}</div>`:'<div class="smst smsempty mut">Pick a conversation, or tap <b>+ New</b>.</div>';
  return ["Communication",seg+top+`<div class="card smsw">${list}${thv}</div>`]}
const smsSeg=x=>{const n=String(x||"").length;return n?`${n} characters · ${Math.ceil(n/(/[^\x00-\x7f]/.test(x)?70:160))} text${n>(/[^\x00-\x7f]/.test(x)?70:160)?"s":""}`:"Texts over 160 letters count as more than one."};
IN.smsCnt=t=>{const f=t.closest("form");if(f)SX.draft[f.dataset.id]=t.value;const c=$("#smsCnt");if(c)c.textContent=smsSeg(t.value)};
IN.smsQ=t=>{SX.q=t.value;const p=t.selectionStart;render();const n=$('[data-in="smsQ"]');if(n){n.focus();n.setSelectionRange(p,p)}};
P.smsGo=d=>{smsOpen(d.id||"");render();const b=$("#smsFeed");if(b)b.scrollTop=b.scrollHeight};
P.smsSendGo=async f=>{const id=f.dataset.id,x=f.x.value.trim();if(!x)return;const b=f.querySelector("button");b.disabled=true;b.textContent="Sending…";
  try{await fnCall("smsSend",{to:"+1"+id.slice(-10),x});SX.draft[id]="";f.x.value="";const c=$("#smsCnt");if(c)c.textContent=smsSeg("")}catch(e){toast(String(e.message||"Couldn’t send.").replace(/^.*?: /,""))}b.disabled=!smsReady();b.textContent="Send"};
function smsTo(phone){const d=smsDig(phone);if(!d)return toast("That phone number doesn’t look right.");closeSheet();M.tab="texts";AU.ed=null;smsOpen("1"+d);location.hash="messages";render()}
P.smsNew=()=>{const P2=[...D.S.filter(s=>s.status!=="inactive"&&smsDig(s.phone)).map(s=>({n:(s.parent?s.parent+" · ":"")+name(s),p:s.phone})),...(D.L||[]).filter(l=>smsDig(l.phone)&&!["Enrolled","Lost"].includes(l.status)).map(l=>({n:(l.parent?l.parent+" · ":"")+name(l)+" (lead)",p:l.phone}))].sort((a,b)=>a.n.localeCompare(b.n));
  sheet(`<h3 style="font-size:20px">New text</h3><form data-form="smsNewGo"><label>Phone number<input name="p" type="tel" inputmode="tel" required list="smsPeople" placeholder="Name or (925) 555-0100" autocomplete="off"></label><datalist id="smsPeople">${P2.map(x=>`<option value="${esc(smsFmt(x.p))}">${esc(x.n)}</option>`).join("")}</datalist><button class="btn pri" style="width:100%;margin-top:10px">Start text</button></form>`)};
P.smsNewGo=f=>smsTo(f.p.value);
P.smsLead=d=>{const l=lead(d.id);if(l)smsTo(l.phone)};P.smsStu=d=>{const s=byId(d.id);if(s)smsTo(s.phone)};
const SMS_TRIAL_DEF="Hi {parent_name}! Reminder: {first_name}'s free trial class at {school_name} is {day} at {time}. Comfy clothes and a water bottle are all you need. Questions? Just reply to this text!";
P.smsSet=()=>{const c=D.cfg.sms||{},t=Object.assign({on:false,hours:[24,2],body:SMS_TRIAL_DEF},c.trial||{}),hk=h=>`<label class="chk"><input type="checkbox" name="h${h}" ${t.hours.includes(h)?"checked":""}> ${h===24?"The day before (24 hours)":"2 hours before"}</label>`;
  sheet(`<h3 style="font-size:20px">💬 Texting settings</h3><p class="mut sm" style="margin:2px 0 12px">Keys: ${SX.st&&SX.st.keys?'<b style="color:var(--ok)">connected ✓</b>':"<b>not set yet</b> (Cloud Shell)"}</p>
  <form data-form="smsSetGo"><label>Kickly texting number (from Twilio)<input name="from" type="tel" value="${esc(c.from?smsFmt(c.from):"")}" placeholder="(925) 555-0100"></label>
  <h4 style="margin:16px 0 6px">⏰ Trial class reminders</h4><label class="chk"><input type="checkbox" name="on" ${t.on?"checked":""}> Text families before their free trial class <small class="mut">(only families who agreed to texts — the box on the online booking form, or “agreed to texts” on the lead)</small></label>${hk(24)}${hk(2)}
  <label style="display:flex;flex-direction:column;gap:6px;margin-top:10px">Message<textarea name="body" rows="5" style="width:100%;box-sizing:border-box" maxlength="600">${esc(t.body)}</textarea></label><p class="mut sm" style="margin:4px 0 0">Fills in: {parent_name} {first_name} {day} {time}. Never sent between 8 PM and 8 AM. The first text to a number adds “Reply STOP to opt out.”</p>
  <p class="smsprev" id="smsPrev">${esc(autoFill(t.body,{parent_name:"Jenny",first_name:"Mia",day:"tomorrow",time:"4:30 PM"}))}</p>
  <button class="btn pri" style="width:100%;margin-top:10px">Save</button></form>`)};
P.smsSetGo=f=>{const d=smsDig(f.from.value);if(f.from.value.trim()&&!d)return toast("Check the texting number.");D.cfg.sms=Object.assign({},D.cfg.sms,{from:d?"+1"+d:"",trial:{on:f.on.checked,hours:[24,2].filter(h=>f["h"+h].checked),body:f.body.value.trim()||SMS_TRIAL_DEF}});save();closeSheet();toast("Saved.");if(SX.st)SX.st.from=D.cfg.sms.from;render()};

/* ================= INBOX (info@ Gmail, read live — nothing stored) ================= */
const MB={box:"inbox",q:"",list:null,next:"",unread:0,err:"",busy:false,th:null,stu:{},mail:"",lc:{},tc:{},pre:false,sel:new Set(),mbx:"info",unr:{info:0,me:0}};
const mbFrom=()=>{const me_=MB.mbx==="me"&&mbMine();return `<div class="mbfrom ${me_?"p":"d"}">${me_?"👤 Sending from your <b>personal</b> email":"🏢 Sending from the <b>dojang</b> email"} · <b>${esc(me_||MB.mail||((SCHL().email)))}</b></div>`};
const mbU=k=>MB.mbx===k?MB.unread:(MB.unr[k]||0);
const mbMine=()=>{const m=me();const e=String((m&&m.email)||"").toLowerCase();return CLOUD&&m&&m.role==="owner"&&e.endsWith("@"+SCHL().email.toLowerCase().split("@")[1])&&e!==((SCHL().email))?e:""};
const mbCall=(n,d)=>CLOUD?fnCall(n,Object.assign({mbx:MB.mbx==="me"&&mbMine()?"me":"info"},d||{}),90000):mbDemo(n,d);
const mbErr=e=>{const m=String((e&&e.message)||e||"");return /not-connected/.test(m)?"setup":/permission/i.test((e&&e.code)||"")?"No inbox access for this account.":(m||"Couldn’t reach Gmail.")};
const mbWhen=t=>{if(!t)return "";const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}):d.getFullYear()===n.getFullYear()?d.toLocaleDateString("en-US",{month:"short",day:"numeric"}):d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})};
const mbSig=()=>"Best Regards,\n"+(MB.mbx==="me"&&mbMine()?((me()&&me().name)||"Master Woo")+"\n":"")+((SCHL().name)+"\n"+(SCHL().tag)+"\nPhone: "+(SCHL().phone)+"\nWeb: "+(schWeb()));
const mbKey=()=>MB.box+"|"+MB.q;
async function mbLoad(more){if(MB.busy)return;MB.busy=true;MB.err="";const key=mbKey();if(!more){const c=MB.lc[key];MB.list=c?c.list:null;MB.next=c?c.next:""}if(M.tab==="inbox"&&view==="messages")render();
  try{const r=await mbCall("mailList",{box:MB.box,q:MB.q,page:more?MB.next:""});if(key!==mbKey()){MB.busy=false;return mbLoad()}MB.list=(more&&MB.list?MB.list:[]).concat(r.threads||[]);MB.next=r.next||"";MB.unread=r.unread||0;if(r.box)MB.mail=r.box;if(!more)MB.lc[key]={list:MB.list,next:MB.next};mbPrefetch()}
  catch(e){MB.err=mbErr(e);MB.list=MB.list||[]}MB.busy=false;if(view==="messages"&&M.tab==="inbox"&&!$("#ov").classList.contains("on"))render();else if(view==="messages")render()}
const mbRow=(t,ck)=>`<div class="mbr${t.unread?" un":""}${ck&&MB.sel.has(t.id)?" sel":""}" data-a="mbOpen" data-id="${esc(t.id)}" tabindex="0" role="button">${ck?`<label class="mbck" data-a="mbSel" data-id="${esc(t.id)}"><input type="checkbox" ${MB.sel.has(t.id)?"checked":""} aria-label="Select"></label>`:""}<span class="mbdot" aria-hidden="true"></span><div class="t"><div class="l1"><b>${esc(t.mine&&!t.from?((SCHL().name)):(t.from||t.fromE||"(unknown)"))}</b>${(t.fam||[]).map(f=>`<span class="ftag" data-a="openStu" data-id="${esc(f.id)}" title="Open profile">${esc(f.n)}</span>`).join("")}<span class="d">${mbWhen(t.date)}</span></div><div class="s">${esc(t.sub)}${t.n>1?` <span class="mut">(${t.n})</span>`:""}</div><div class="sn">${esc(t.snip)}</div></div><button class="mbst${t.star?" on":""}" data-a="mbStar" data-id="${esc(t.id)}" aria-label="${t.star?"Unstar":"Star"}">${t.star?"★":"☆"}</button></div>`;
const mbSetup=()=>`<div class="card"><div class="ch"><h2>Connect the info@ inbox</h2></div><p style="margin:0 0 8px">Kickly reads and answers <b>${esc(MB.mail)}</b> right from Gmail — nothing is copied or stored. It needs a one-time permission in Google Workspace (owner, about 15 minutes).</p>
  <ol class="sm" style="margin:0;padding-left:18px;line-height:1.7"><li>Google Cloud console (project ama-hub-6f6fc): turn on <b>Gmail API</b> and <b>IAM Service Account Credentials API</b>.</li><li>Cloud Shell: give the app’s service account permission to sign for itself (command from Claude).</li><li>Google Workspace Admin → Security → API controls → <b>Domain-wide delegation</b> → add the service account’s Client ID with scope <code>https://www.googleapis.com/auth/gmail.modify</code>.</li><li>Deploy the mail functions, then tap <b>Try again</b>.</li></ol>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-a="mbRe">Try again</button></div></div>`;
/* email text: "Label ( very-long-tracking-url )" → Label as a link; long bare links shortened to their site name */
function mbFmt(t){let h=esc(String(t||"").replace(/\n{3,}/g,"\n\n"));
  h=h.replace(/([^\n()]{1,90}?)[ \t]*\n?[ \t]*\([ \t]*(https?:\/\/[^\s)]+)[ \t]*\)/g,(_,l,u)=>`<a href="${u}" target="_blank" rel="noopener">${l.trim()}</a>`);
  h=h.replace(/(^|[\s>])(https?:\/\/[^\s<]+)/g,(_,p,u)=>{let d=u;try{d=new URL(u.replace(/&amp;/g,"&")).hostname.replace(/^www\./,"")}catch(e){}return `${p}<a href="${u}" target="_blank" rel="noopener">${u.length>50?d+" ↗":u}</a>`});
  return h}
function mbView(seg){const B=[["inbox","Inbox"],["families","Families"],["unread","Unread"],["starred","Starred"],["sent","Sent"],["all","All mail"]];
  const L=MB.list;
  const mine=mbMine();
  return ["Communication",seg+`<div class="card mbx"><div class="ch"><h2>${MB.mbx==="me"&&mbMine()?"👤 Personal":"🏢 Dojang"} inbox</h2><span class="mut sm">${esc(MB.mail)}</span><button class="btn sm" data-a="mbNew">✏️ New email</button><button class="btn sm ghost" data-a="mbRe" aria-label="Refresh">↻</button></div>
  <form class="mbq" data-form="mbSearch"><input name="q" type="search" value="${esc(MB.q)}" placeholder="Search mail — name, subject, words" aria-label="Search mail"></form>
  <div class="mbchips">${B.map(([k,l])=>`<button class="bchip${MB.box===k?" on":""}" data-a="mbBox" data-b="${k}">${l}${k==="inbox"&&MB.unread?` <b class="mbn">${MB.unread}</b>`:""}</button>`).join("")}${/^lb:/.test(MB.box)?`<button class="bchip on" data-a="mbFolders">📁 ${esc(mbLName(MB.box.slice(3)))} ▾</button>`:""}</div>
  ${MB.err==="setup"?mbSetup():MB.err?`<p class="sm" style="color:var(--red);margin:10px 0">${esc(MB.err)} <a href="#" data-a="mbRe">Try again</a></p>`:""}
  ${L&&L.length?mbBulk(L):""}
  ${!L&&MB.busy?'<p class="mut" style="padding:16px 0;margin:0">Loading mail…</p>':L&&L.length?`<div class="mbl">${L.map(t=>mbRow(t,1)).join("")}</div>${MB.next?`<div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm" data-a="mbMore">${MB.busy?"Loading…":"Load more"}</button></div>`:""}`:L&&!MB.err?`<p class="mut" style="padding:16px 0;margin:0">${MB.q?"No mail matches that search.":MB.box==="inbox"?"Inbox zero. Nice.":"Nothing here."}</p>`:""}</div>`]}
P.mbSw=d=>{if(MB.mbx===d.m)return;MB.unr[MB.mbx]=MB.unread;MB.mbx=d.m;Object.assign(MB,{list:null,next:"",lc:{},tc:{},stu:{},labels:null,th:null,box:"inbox",q:"",err:"",unread:MB.unr[d.m]||0,mail:d.m==="me"?mbMine():((SCHL().email))});MB.sel.clear();closePanel();mbLoad()};
P.mbBox=d=>{MB.box=d.b;MB.sel.clear();mbLoad()};P.mbRe=()=>{mbLoad()};P.mbMore=()=>mbLoad(true);
P.mbSearch=f=>{MB.q=(f.q.value||"").trim();MB.sel.clear();mbLoad()};
P.mbStar=async d=>{const t=(MB.list||[]).find(x=>x.id===d.id)||(MB.th&&MB.th.id===d.id?MB.th:null);const on=!(t&&t.star);if(t)t.star=on;Object.values(MB.stu).forEach(L=>(L.list||[]).forEach(x=>{if(x.id===d.id)x.star=on}));render();if(MB.th&&MB.th.id===d.id){MB.th.star=on;mbDraw()}
  try{await mbCall("mailModify",{id:d.id,act:on?"star":"unstar"})}catch(e){toast(mbErr(e))}};
/* thread */
function mbFirst(th){const f=(th.fam||[])[0];const pn=f&&f.p?f.p:"";const lastIn=[...(th.msgs||[])].reverse().find(m=>!m.mine);const nm=(pn||(lastIn&&lastIn.fromN)||"").trim().split(/\s+/)[0];return nm&&!/@/.test(nm)?nm:"there"}
function mbDraw(){const th=MB.th;if(!th)return;const ai=aiOk();
  panel(`<div class="ch mbth"><h2>${esc(th.sub)}</h2><button class="btn sm" data-close>Close</button></div>
  <div class="mbacts"><button class="btn sm" data-a="mbAct" data-act="${th.inbox?"archive":"inbox"}">${th.inbox?"🗄️ Archive":"📥 Move to inbox"}</button><button class="btn sm" data-a="mbMoveTo">📁 Move to…</button><button class="btn sm" data-a="mbAct" data-act="unread">✉️ Mark unread</button><button class="btn sm" data-a="mbStar" data-id="${esc(th.id)}">${th.star?"★ Starred":"☆ Star"}</button><button class="btn sm ghost" data-a="mbAct" data-act="trash" style="color:var(--red)">🗑️ Delete</button>${th.gmail?`<a class="btn sm ghost" href="${esc(th.gmail)}" target="_blank" rel="noopener">Open in Gmail ↗</a>`:""}</div>
  ${(th.lbs||[]).length?`<div class="mbchips" style="margin:6px 0 0">${th.lbs.map(id=>`<span class="lbtag">📁 ${esc(mbLName(id))} <button data-a="mbUnlabel" data-l="${esc(id)}" aria-label="Remove from folder">✕</button></span>`).join("")}</div>`:""}
  ${(th.fam||[]).length?`<p class="sm" style="margin:6px 0 0">Family: ${th.fam.map(f=>`<a href="#" data-a="openStu" data-id="${esc(f.id)}">${esc(f.n)}</a>`).join(", ")}</p>`:""}
  <div class="mbmsgs">${(th.msgs||[]).map((m,i,A)=>{const open=i===A.length-1||(th.exp||{})[m.id],dt=esc(new Date(m.date).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})),who=esc(m.mine?((SCHL().name)):m.fromN||m.from);
    if(!open)return `<button class="mbm mbmc${m.mine?" mine":""}" data-a="mbExp" data-id="${esc(m.id)}"><div class="mh"><b>${who}</b><span>${dt}</span></div><div class="mbsn">${esc(String(m.body||"").replace(/\s+/g," ").slice(0,140))}</div></button>`;
    return `<div class="mbm${m.mine?" mine":""}${m.html?" hasf":""}"><div class="mh"><b>${who}</b><span>${dt}</span></div>${m.html?`<iframe class="mbf" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" title="Email" srcdoc="${esc(mbDoc(m.html))}"></iframe>`:`<div class="mbody">${mbFmt(m.body)}</div>${m.quoted?'<div class="mq">··· earlier message hidden</div>':""}`}${(m.att||[]).length?`<div class="matt">${m.att.map(a=>`<span>📎 ${esc(a.n)}${a.size?` · ${Math.max(1,Math.round(a.size/1024))} KB`:""}</span>`).join("")}${th.gmail?` <a href="${esc(th.gmail)}" target="_blank" rel="noopener">Open in Gmail ↗</a>`:""}</div>`:""}</div>`}).join("")}</div>
  ${th.rep||th.draft!=null?"":`<div class="mbrbar"><button class="btn pri" data-a="mbReply">↩ Reply</button>${ai?`<button class="btn" data-a="mbReply" data-ai="1">✨ Reply with AI draft</button>`:""}</div>`}
  ${th.rep||th.draft!=null?`<form class="mbrep" data-form="mbSend">${mbFrom()}<label class="sm mut">To<input name="to" value="${esc(th.replyTo||"")}" required></label>
  <textarea name="body" id="mbTx" rows="9" aria-label="Your reply">${esc(th.draft!=null?th.draft:`Hi ${mbFirst(th)},\n\n\n\n${mbSig()}`)}</textarea>
  <div class="row">${ai?`<button type="button" class="btn" data-a="mbAI" id="mbAIb">✨ AI draft</button>`:""}<span class="sp"></span><button class="btn pri" id="mbSendB">Send reply</button></div>
  ${ai?`<p class="mut sm" style="margin:0">AI reads this conversation and writes a draft for you to check. It leaves blanks like [date] for anything it doesn’t know.</p>`:""}</form>`:""}`);mbFit();
  $("#pan").classList.add("panw");const tx=$("#mbTx");if(tx&&th.rep==="focus"){th.rep=true;const i=tx.value.indexOf("\n\n")+2;tx.focus();tx.setSelectionRange(i,i);tx.scrollIntoView({block:"center"})}
  tx&&tx.addEventListener("input",()=>{th.draft=tx.value})}
P.mbOpen=async(d,el,e)=>{if(e&&e.target.closest("[data-a=openStu],[data-a=mbStar]"))return;const c=MB.tc[d.id];
  if(c){MB.th=c;mbDraw();mbCall("mailThread",{id:d.id}).then(t=>{MB.tc[d.id]=t;if(MB.th&&MB.th.id===d.id){t.draft=MB.th.draft;const changed=(t.msgs||[]).length!==(MB.th.msgs||[]).length;MB.th=t;if(changed&&$("#ov").classList.contains("on"))mbDraw()}}).catch(()=>{});const t=(MB.list||[]).find(x=>x.id===d.id);if(t&&t.unread){t.unread=false;MB.unread=Math.max(0,MB.unread-1);if(view==="messages")render()}return}
  MB.th={id:d.id,sub:"Loading…",msgs:[]};panel(`<div class="ch"><h2>Loading…</h2><button class="btn sm" data-close>Close</button></div><p class="mut">Opening the conversation…</p>`);$("#pan").classList.add("panw");
  try{MB.th=await mbCall("mailThread",{id:d.id});MB.tc[d.id]=MB.th;const t=(MB.list||[]).find(x=>x.id===d.id);if(t&&t.unread){t.unread=false;MB.unread=Math.max(0,MB.unread-1)}mbDraw();if(view==="messages")render()}catch(e){closePanel();toast(mbErr(e)==="setup"?"Connect the inbox first (Communication → Inbox).":mbErr(e))}};
P.mbAct=async d=>{const th=MB.th;if(!th)return;const a=d.act;
  if(a==="trash"&&!d.ok)return sheet(`<h3 style="font-size:22px">Delete this conversation?</h3><p class="mut" style="margin:0">It goes to Gmail’s Trash (kept 30 days), for everyone using ${esc(MB.mail)}.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="mbAct" data-act="trash" data-ok="1">Delete</button></div>`);
  closeSheet();try{await mbCall("mailModify",{id:th.id,act:a});
    if(a==="archive"||a==="trash"||a==="unread"){closePanel();if(MB.list){if(a==="unread"){const t=MB.list.find(x=>x.id===th.id);if(t)t.unread=true;MB.unread++}else if(MB.box==="inbox"||MB.box==="families"||MB.box==="unread"||a==="trash")MB.list=MB.list.filter(x=>x.id!==th.id)}Object.values(MB.stu).forEach(L=>{if(a==="trash")L.list=(L.list||[]).filter(x=>x.id!==th.id)});render();toast(a==="archive"?"Archived.":a==="trash"?"Deleted.":"Marked unread.",a==="archive"?()=>{mbCall("mailModify",{id:th.id,act:"inbox"}).then(()=>mbLoad())}:null)}
    else{th.inbox=true;mbDraw();mbLoad()}}catch(e){toast(mbErr(e))}};
function mbDoc(h){return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline' https:; font-src https: data:"><base target="_blank"><style>html,body{margin:0;padding:0;background:#fff;color:#202124}body{font:15px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;padding:12px 14px;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}a{color:#1a73e8}.gmail_quote,blockquote[type=cite],.yahoo_quoted,#appendonsend,#divRplyFwdMsg,#divRplyFwdMsg~*{display:none!important}</style></head><body>${h}</body></html>`}
/* size each email frame to its content; shrink wide newsletters to fit the phone */
function mbFit(){document.querySelectorAll("iframe.mbf").forEach(f=>{const fit=()=>{try{const d=f.contentDocument;if(!d||!d.body)return;const w=f.clientWidth,sw=d.documentElement.scrollWidth;if(sw>w+4&&!d.body.dataset.z){d.body.dataset.z=1;d.body.style.zoom=(w/sw).toFixed(3)}f.style.height=Math.min(6000,d.documentElement.scrollHeight+4)+"px"}catch(e){}};f.addEventListener("load",()=>{fit();setTimeout(fit,400);setTimeout(fit,1500)});fit()})}
P.mbExp=d=>{const th=MB.th;if(!th)return;th.exp=th.exp||{};th.exp[d.id]=1;mbDraw()};
P.mbReply=d=>{const th=MB.th;if(!th)return;th.rep="focus";mbDraw();if(d.ai)P.mbAI()};
P.mbAI=async()=>{const th=MB.th,b=$("#mbAIb");if(!th)return;if(b){b.disabled=true;b.textContent="✨ Writing…"}
  try{const r=await mbCall("mailDraft",{id:th.id,author:(me()&&me().name)||""});th.draft=(r.text||"").trim()+`\n\n${mbSig()}`;mbDraw();toast("Draft ready — check it before sending.")}
  catch(e){toast(mbErr(e));if(b){b.disabled=false;b.textContent="✨ AI draft"}}};
P.mbSend=async f=>{const th=MB.th,body=(f.body.value||"").trim(),to=(f.to.value||"").trim();if(!body||!to)return toast("Add who it goes to and a message.");
  const b=$("#mbSendB");if(b){b.disabled=true;b.textContent="Sending…"}
  try{await mbCall("mailSend",{threadId:th.id,to,body});th.draft=null;(th.msgs||(th.msgs=[])).push({mine:true,fromN:((SCHL().name)),date:Date.now(),body,att:[]});MB.tc[th.id]=th;mbDraw();toast("Sent.");mbStuReset();MB.lc={};if(view==="messages")mbLoad();mbCall("mailThread",{id:th.id,peek:true}).then(t=>{MB.tc[th.id]=t;if(MB.th&&MB.th.id===th.id&&MB.th.draft==null){MB.th=t}}).catch(()=>{})}
  catch(e){toast(mbErr(e));if(b){b.disabled=false;b.textContent="Send reply"}}};
/* folders (Gmail labels) */
const mbLName=id=>{const l=(MB.labels||[]).find(x=>x.id===id);return l?l.name:"Folder"};
async function mbLabels(force){if(MB.labels&&!force)return MB.labels;const r=await mbCall("mailLabels",{});MB.labels=r.labels||[];return MB.labels}
const mbFolderList=(act)=>`${(MB.labels||[]).length?`<div class="list">${MB.labels.map(l=>`<div class="li rowb" data-a="${act}" data-l="${esc(l.id)}" tabindex="0"><div class="t"><b>📁 ${esc(l.name)}</b><small>${l.total} conversation${l.total===1?"":"s"}${l.unread?` · ${l.unread} unread`:""}</small></div>${act==="mbPickFolder"?`<button class="btn sm ghost" data-a="mbFRen" data-l="${esc(l.id)}" aria-label="Rename">Rename</button><button class="btn sm ghost" data-a="mbFDel" data-l="${esc(l.id)}" aria-label="Delete" style="color:var(--red)">✕</button>`:""}</div>`).join("")}</div>`:'<p class="mut" style="margin:0">No folders yet.</p>'}
  <form class="form" data-form="mbFNew" data-then="${act}" style="display:flex;gap:8px;align-items:end"><label style="flex:1">New folder<input name="n" required placeholder="e.g. Belt testing"></label><button class="btn">Create</button></form>`;
P.mbFolders=async()=>{if(MB.sel.size)return P.mbMoveTo({bulk:1});sheet(`<div class="ch"><h2>Folders</h2><button class="btn sm" data-sx>Close</button></div><p class="mut">Loading…</p>`);try{await mbLabels(true)}catch(e){return toast(mbErr(e))}
  sheet(`<div class="ch"><h2>Folders</h2><button class="btn sm" data-sx>Close</button></div><p class="mut sm" style="margin:-4px 0 6px">These are the same folders (labels) as in Gmail.</p>${mbFolderList("mbPickFolder")}`)};
P.mbPickFolder=(d,el,e)=>{if(e&&e.target.closest("button"))return;MB.box="lb:"+d.l;MB.sel.clear();closeSheet();mbLoad()};
P.mbMoveTo=async d=>{const bulk=!!(d&&d.bulk);MB.bulkMove=bulk;sheet(`<div class="ch"><h2>Move ${bulk?MB.sel.size+" conversation"+(MB.sel.size>1?"s":""):""} to folder</h2><button class="btn sm" data-sx>Close</button></div><p class="mut">Loading…</p>`);try{await mbLabels()}catch(e){return toast(mbErr(e))}
  sheet(`<div class="ch"><h2>Move ${bulk?MB.sel.size+" conversation"+(MB.sel.size>1?"s":"")+" ":""}to folder</h2><button class="btn sm" data-sx>Close</button></div><p class="mut sm" style="margin:-4px 0 6px">${bulk?"They leave":"It leaves"} the Inbox and go${bulk?"":"es"} into the folder.</p>${mbFolderList("mbMoveGo")}<div class="row" style="margin-top:6px"><button class="btn sm ghost" data-a="mbBrowse">See what’s in a folder instead</button></div>`)};
P.mbBrowse=async()=>{MB.bulkMove=false;sheet(`<div class="ch"><h2>Folders</h2><button class="btn sm" data-sx>Close</button></div><p class="mut sm" style="margin:-4px 0 6px">Pick a folder to see what’s in it. These are the same folders (labels) as in Gmail.</p>${mbFolderList("mbPickFolder")}`)};
P.mbMoveGo=async d=>{if(MB.bulkMove&&MB.sel.size)return mbBulkGo("move",d.l);const th=MB.th;if(!th)return;closeSheet();try{await mbCall("mailModify",{id:th.id,act:"move",label:d.l});const nm=mbLName(d.l);th.inbox=false;th.lbs=[...new Set([...(th.lbs||[]),d.l])];MB.tc[th.id]=th;MB.lc={};
    if(MB.list&&!/^lb:/.test(MB.box)&&MB.box!=="all"&&MB.box!=="starred")MB.list=MB.list.filter(x=>x.id!==th.id);closePanel();render();
    toast(`Moved to ${nm}.`,()=>{mbCall("mailModify",{id:th.id,act:"inbox"}).then(()=>mbCall("mailModify",{id:th.id,act:"unlabel",label:d.l})).then(()=>{MB.lc={};mbLoad()})})}catch(e){toast(mbErr(e))}};
P.mbUnlabel=async d=>{const th=MB.th;if(!th)return;try{await mbCall("mailModify",{id:th.id,act:"unlabel",label:d.l});th.lbs=(th.lbs||[]).filter(x=>x!==d.l);MB.tc[th.id]=th;MB.lc={};mbDraw();if(MB.box==="lb:"+d.l&&MB.list){MB.list=MB.list.filter(x=>x.id!==th.id);render()}toast(`Removed from ${mbLName(d.l)}.`)}catch(e){toast(mbErr(e))}};
P.mbFNew=async f=>{const n=(f.n.value||"").trim();if(!n)return;try{const r=await mbCall("mailLabels",{create:n});MB.labels=null;await mbLabels(true);if(f.dataset.then==="mbMoveGo")return P.mbMoveGo({l:r.label.id});P.mbFolders();toast(`Folder “${r.label.name}” created.`)}catch(e){toast(/exists|409/i.test(String(e.message))?"A folder with that name already exists.":mbErr(e))}};
P.mbFRen=d=>{const l=(MB.labels||[]).find(x=>x.id===d.l);if(!l)return;sheet(`<h3 style="font-size:22px">Rename folder</h3><form class="form" data-form="mbFRenGo" data-l="${esc(l.id)}"><label>Name<input name="n" value="${esc(l.name)}" required></label><div class="row"><button type="button" class="btn sp" data-a="mbFolders">Back</button><button class="btn pri">Save</button></div></form>`)};
P.mbFRenGo=async f=>{try{await mbCall("mailLabels",{rename:f.dataset.l,name:(f.n.value||"").trim()});await mbLabels(true);P.mbFolders();if(view==="messages")render()}catch(e){toast(mbErr(e))}};
P.mbFDel=d=>{const l=(MB.labels||[]).find(x=>x.id===d.l);if(!l)return;sheet(`<h3 style="font-size:22px">Delete folder “${esc(l.name)}”?</h3><p class="mut" style="margin:0">Only the folder goes. The ${l.total} conversation${l.total===1?"":"s"} in it stay in All mail (and the Inbox, if they’re there).</p><div class="row"><button class="btn sp" data-a="mbFolders">Back</button><button class="btn pri" data-a="mbFDelGo" data-l="${esc(l.id)}">Delete folder</button></div>`)};
P.mbFDelGo=async d=>{try{await mbCall("mailLabels",{remove:d.l});if(MB.box==="lb:"+d.l){MB.box="inbox"}await mbLabels(true);MB.lc={};P.mbFolders();mbLoad()}catch(e){toast(mbErr(e))}};
/* select several, then act on them all */
function mbBulk(L){const n=MB.sel.size,all=L.length&&L.every(t=>MB.sel.has(t.id));
  return `<div class="mbbulk${n?" on":""}"><label class="mbck" data-a="mbSelAll"><input type="checkbox" ${all?"checked":""} aria-label="Select all"></label>${n?`<b class="mbbn">${n}<span> selected</span></b><span class="mbba"><button class="mbbb" data-a="mbMoveTo" data-bulk="1" title="Move to folder" aria-label="Move to folder">📁<span>Move</span></button><button class="mbbb" data-a="mbBulkAct" data-act="archive" title="Archive" aria-label="Archive">🗄️<span>Archive</span></button><button class="mbbb" data-a="mbBulkAct" data-act="read" title="Mark read" aria-label="Mark read">📖<span>Read</span></button><button class="mbbb" data-a="mbBulkAct" data-act="unread" title="Mark unread" aria-label="Mark unread">✉️<span>Unread</span></button><button class="mbbb del" data-a="mbBulkAct" data-act="trash" title="Delete" aria-label="Delete">🗑️<span>Delete</span></button><button class="mbbb" data-a="mbSelNone" title="Clear selection" aria-label="Clear selection">✕</button></span>`:'<span class="mut sm">Select all</span>'}</div>`}
P.mbSel=(d,el,e)=>{e&&e.stopPropagation();MB.sel.has(d.id)?MB.sel.delete(d.id):MB.sel.add(d.id);render()};
P.mbSelAll=()=>{const L=MB.list||[];const all=L.length&&L.every(t=>MB.sel.has(t.id));if(all)MB.sel.clear();else L.forEach(t=>MB.sel.add(t.id));render()};
P.mbSelNone=()=>{MB.sel.clear();render()};
P.mbBulkAct=d=>{if(d.act==="trash"&&!d.ok)return sheet(`<h3 style="font-size:22px">Delete ${MB.sel.size} conversation${MB.sel.size>1?"s":""}?</h3><p class="mut" style="margin:0">They go to Gmail’s Trash (kept 30 days).</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="mbBulkAct" data-act="trash" data-ok="1">Delete</button></div>`);return mbBulkGo(d.act)};
async function mbBulkGo(act,label){const ids=[...MB.sel];if(!ids.length)return;closeSheet();
  try{await mbCall("mailModify",{ids,act,label});const nm=label?mbLName(label):"";
    const L=MB.list||[];if(act==="read"||act==="unread"){L.forEach(t=>{if(MB.sel.has(t.id)){if(t.unread&&act==="read")MB.unread=Math.max(0,MB.unread-1);if(!t.unread&&act==="unread")MB.unread++;t.unread=act==="unread"}})}
    else if(act==="trash"||((act==="archive"||act==="move")&&!/^lb:/.test(MB.box)&&MB.box!=="all"&&MB.box!=="starred"&&MB.box!=="sent"))MB.list=L.filter(t=>!MB.sel.has(t.id));
    ids.forEach(id=>{delete MB.tc[id]});MB.lc={};MB.sel.clear();render();
    toast(act==="move"?`Moved ${ids.length} to ${nm}.`:act==="archive"?`Archived ${ids.length}.`:act==="trash"?`Deleted ${ids.length}.`:`Marked ${ids.length} ${act}.`,act==="move"||act==="archive"?()=>{mbCall("mailModify",{ids,act:"inbox"}).then(()=>act==="move"?mbCall("mailModify",{ids,act:"unlabel",label}):null).then(()=>{MB.lc={};mbLoad()})}:null)}
  catch(e){toast(mbErr(e))}}
/* new email */
P.mbNew=d=>{const s=d&&d.sid?byId(d.sid):null;const fn=s?((s.parent||"").trim().split(/\s+/)[0]||"there"):"there";
  panel(`<div class="ch"><h2>New email</h2><button class="btn sm" data-close>Close</button></div><p class="mut sm" style="margin:-4px 0 8px">From ${esc(MB.mail)}${s?` · to ${esc(name(s))}’s family`:""}</p>
  <form class="mbrep" data-form="mbNewGo">${mbFrom()}<label class="sm mut">To<input name="to" value="${esc(s?s.email:"")}" required placeholder="parent@email.com"></label><label class="sm mut">Subject<input name="sub" required value="${s?"":""}"></label>
  <textarea name="body" rows="10" aria-label="Message">Hi ${esc(fn)},\n\n\n\n${esc(mbSig())}</textarea><div class="row"><span class="sp"></span><button class="btn pri">Send</button></div></form>`);$("#pan").classList.add("panw")};
P.mbNewGo=async f=>{const to=(f.to.value||"").trim(),sub=(f.sub.value||"").trim(),body=(f.body.value||"").trim();if(!to||!sub||!body)return toast("Fill in To, Subject and the message.");
  try{await mbCall("mailSend",{to,subject:sub,body});closePanel();toast("Sent.");mbStuReset();if(view==="messages"&&M.tab==="inbox")mbLoad()}catch(e){toast(mbErr(e))}};
/* open faster: quietly load the newest few conversations (without marking them read) */
function mbPrefetch(){if(!CLOUD||MB.box!=="inbox"||MB.q)return;(MB.list||[]).slice(0,6).forEach(t=>{if(MB.tc[t.id]&&MB.tc[t.id].n===t.n)return;mbCall("mailThread",{id:t.id,peek:true}).then(x=>{x.n=t.n;MB.tc[t.id]=x}).catch(()=>{})})}
setInterval(()=>{if(MB.pre||!CLOUD||!CS.ready||!canP("inbox"))return;MB.pre=true;const b=MB.box,q=MB.q;MB.box="inbox";MB.q="";mbCall("mailList",{box:"inbox"}).then(r=>{MB.lc["inbox|"]={list:r.threads||[],next:r.next||""};MB.unread=r.unread||0;if(r.box)MB.mail=r.box;if(!MB.list&&b==="inbox"&&!q){MB.list=MB.lc["inbox|"].list;MB.next=MB.lc["inbox|"].next}const L=MB.list;MB.list=MB.lc["inbox|"].list;mbPrefetch();MB.list=L;if(view==="messages")render()}).catch(()=>{}).finally(()=>{MB.box=b;MB.q=q})},4000);
/* student profile → Emails */
const mbStuReset=()=>{MB.stu={}};
function mbStu(s){const k=s.id,L=MB.stu[k];
  if(!L){MB.stu[k]={busy:true};mbCall("mailList",{box:"all",emails:[s.email]}).then(r=>{MB.stu[k]={list:r.threads||[]};if(PE.open===k&&PE.ptab==="emails")render()}).catch(e=>{MB.stu[k]={err:mbErr(e)};if(PE.open===k)render()})}
  const X=MB.stu[k]||{};
  return `<div class="card mbx"><div class="ch"><h2>Emails with ${esc(s.email)}</h2><button class="btn sm" data-a="mbNew" data-sid="${esc(s.id)}">✏️ New email</button><button class="btn sm ghost" data-a="mbStuRe" data-id="${esc(s.id)}" aria-label="Refresh">↻</button></div>
  ${X.busy?'<p class="mut" style="margin:0">Loading…</p>':X.err==="setup"?`<p class="mut" style="margin:0">Connect the info@ inbox first (Communication → Inbox).</p>`:X.err?`<p class="sm" style="color:var(--red);margin:0">${esc(X.err)}</p>`:(X.list||[]).length?`<div class="mbl">${X.list.map(mbRow).join("")}</div>`:'<p class="mut" style="margin:0">No emails with this family yet.</p>'}
  <p class="mut sm" style="margin:10px 0 0">Everything to or from this address in ${esc(MB.mail)} — sent from Kickly or Gmail. Read live from Gmail; nothing is stored in Kickly.</p></div>`}
P.mbStuRe=d=>{delete MB.stu[d.id];render()};
/* unread badge: check every 3 minutes while signed in with inbox access */
const mbUnrCheck=()=>{if(!(CLOUD&&CS.ready&&canP("inbox")&&document.visibilityState==="visible"))return;["info",...(mbMine()?["me"]:[])].forEach(k=>{if(k===MB.mbx&&(MB.busy||(view==="messages"&&M.tab==="inbox")))return;mbCall("mailList",{box:"unread",mbx:k}).then(r=>{const v=r.unread||0;if(k===MB.mbx){if(v!==MB.unread){MB.unread=v;if(view==="messages")render()}}else if(v!==MB.unr[k]){MB.unr[k]=v;if(view==="messages")render()}}).catch(()=>{})})};
setInterval(mbUnrCheck,180000);setTimeout(()=>{const w=setInterval(()=>{if(CLOUD&&CS.ready&&me()){clearInterval(w);mbUnrCheck()}},3000)},6000);
/* local demo data (no cloud) so the screens can be tried */
function mbDemo(n,d){const now=Date.now(),h=3600e3,S=D.S.filter(x=>x.email).slice(0,3);const fam=i=>S[i]?[{id:S[i].id,n:name(S[i]),p:S[i].parent||""}]:[];
  const T=[{id:"t1",sub:"Re: [AMA] Upcoming belt testing",from:"Jiyoung Kim",fromE:(S[0]||{}).email||"jiyoung@example.com",snip:"Siho can do the Saturday slot. Does he need new sparring gear?",date:now-2*h,n:3,unread:true,star:false,inbox:true,fam:fam(0)},
    {id:"t2",sub:"Out next week",from:"Daniel Reyes",fromE:(S[1]||{}).email||"dan@example.com",snip:"The boys will miss Mon–Wed, we're traveling.",date:now-5*h,n:1,unread:true,star:true,inbox:true,fam:fam(1)},
    {id:"t3",sub:"Your payout is on the way",from:"Stripe",fromE:"notifications@stripe.com",snip:"$4,210.00 is on its way to your bank.",date:now-26*h,n:1,unread:false,star:false,inbox:true,fam:[]}];
  return new Promise(res=>setTimeout(()=>{
    if(n==="mailList"){let L=T;if(d.box==="families")L=T.filter(t=>t.fam.length);if(d.box==="unread")L=T.filter(t=>t.unread);if(d.box==="starred")L=T.filter(t=>t.star);if(d.box==="sent")L=[];if(d.emails)L=T.filter(t=>d.emails.includes(t.fromE));if(d.q)L=L.filter(t=>(t.sub+t.from+t.snip).toLowerCase().includes(d.q.toLowerCase()));res({threads:L,next:"",unread:T.filter(t=>t.unread).length,box:((SCHL().email))})}
    else if(n==="mailThread"){const t=T.find(x=>x.id===d.id)||T[0];res({id:t.id,sub:t.sub,fam:t.fam,star:t.star,inbox:true,replyTo:t.fromE,gmail:"",msgs:t.id==="t1"?[{mine:true,fromN:((SCHL().name)),date:now-50*h,body:("Hi Jiyoung,\n\nBelt testing is Dec 19. Please pick a time slot.\n\nMaster Woo\n"+(SCHL().name)),att:[]},{mine:false,fromN:"Jiyoung Kim",date:now-2*h,body:"Siho can do the Saturday slot. Does he need new sparring gear?",att:[{n:"gear.jpg",size:182000}],quoted:true}]:[{mine:false,fromN:t.from,date:t.date,body:t.snip,att:[]}]})}
    else if(n==="mailLabels"){MB._dl=MB._dl||[{id:"Label_1",name:"Belt testing",total:4,unread:1},{id:"Label_2",name:"Billing",total:12,unread:0}];if(d.create){const l={id:"Label_"+(MB._dl.length+1),name:d.create,total:0,unread:0};MB._dl.push(l);res({label:l})}else if(d.remove){MB._dl=MB._dl.filter(x=>x.id!==d.remove);res({ok:true})}else if(d.rename){const l=MB._dl.find(x=>x.id===d.rename);l.name=d.name;res({label:l})}else res({labels:MB._dl.slice()})}
    else if(n==="mailDraft")res({text:"Hi Jiyoung,\n\nSaturday works — Siho is set for the [time] slot. His current sparring gear is fine for testing, so there’s no need to buy new.\n\nSee you then!"});
    else res({ok:true})},250))}

/* ---- landing page editor ---- */
P.newPage=()=>{FO.edit={kind:"page",x:{id:"",title:"",status:"active",formId:D.forms[0]?.id||"",headline:"",desc:"",img:"",fee:0,agree:{on:false,text:"I give permission for my child to take part in martial arts activities."},thanks:"Thank you! We’ll be in touch soon.",redirect:"",notify:true}};render();scrollTo(0,0)};
P.editPage=d=>{FO.edit={kind:"page",x:JSON.parse(JSON.stringify(pageOf(d.id)))};render();scrollTo(0,0)};
function pageEditor(){const x=FO.edit.x,imgs=D.media.filter(m=>m.type.startsWith("image/"));
  return [x.id?"Edit landing page":"New landing page",`<div class="grid2"><div class="col">
  <div class="card form"><label>Page name (only staff see this) <span class="req">*</span><input data-in="peT" value="${esc(x.title)}" placeholder="e.g. Winter Day Camp"></label><label class="chk"><input type="checkbox" data-ch="peOn" ${x.status==="active"?"checked":""}> Active</label></div>
  <div class="card form"><div class="ch" style="margin:0"><h2>Page</h2></div>
    <label>Picture at the top<select data-ch="peImg"><option value="">School logo banner</option>${imgs.map(m=>`<option value="${m.id}" ${m.id===x.img?"selected":""}>${esc(m.name)}</option>`).join("")}</select></label>${imgs.length?"":'<p class="mut sm" style="margin:-6px 0 0">Upload pictures in Settings → Library to use them here.</p>'}
    <label>Headline<input data-in="peH" value="${esc(x.headline)}" placeholder="What is this page about?"></label>
    <div><span style="font-size:14px;font-weight:600">Description</span><div class="mcard" style="margin-top:4px"><div class="tb"><button data-a="peCmd" data-c="bold"><b>B</b></button><button data-a="peCmd" data-c="italic"><i>I</i></button><button data-a="peCmd" data-c="underline"><u>U</u></button><span class="sep"></span><button data-a="peCmd" data-c="insertUnorderedList">•≡</button><button data-a="peCmd" data-c="justifyCenter" title="Center">≡</button></div><div class="ed" id="peD" contenteditable="true" data-in="peD" data-ph="Tell families what to expect…" style="min-height:120px">${cleanHTML(x.desc)}</div></div></div></div>
  <div class="card form"><div class="ch" style="margin:0"><h2>Sign-up</h2></div>
    <label>Form<select data-ch="peF">${D.forms.filter(f=>!isFamF(f)||f.id===x.formId).map(f=>`<option value="${f.id}" ${f.id===x.formId?"selected":""}>${esc(f.title)}</option>`).join("")}</select></label>
    <label>Fee ($) <input type="number" min="0" data-in="peFee" value="${x.fee||""}" placeholder="0 = free"></label>
    <label>📝 Agreement to sign on this page<select data-ch="peAgTpl"><option value="">None</option>${AGT().map(t=>`<option value="${esc(t.id)}" ${x.agrTpl===t.id?"selected":""}>${esc(t.title)}</option>`).join("")}</select></label>
    <p class="mut sm" style="margin:-4px 0 0">${AGT().length?"Shows the full agreement on the page with an “I agree” box and a signature. Each sign-up becomes a Lead with the agreement already signed.":"Make agreement templates in Agreements first (for example a Liability waiver)."}</p></div>
  <div class="card form"><div class="ch" style="margin:0"><h2>After they sign up</h2></div>
    <label>Thank-you message<textarea data-in="peTy">${esc(x.thanks)}</textarea></label>
    <label>Or send them to a web page (optional)<input type="url" data-in="peR" value="${esc(x.redirect)}" placeholder="https://yourschool.com/thank-you"></label>
    <label class="chk"><input type="checkbox" data-ch="peN" ${x.notify?"checked":""}> Email ${esc(SCHL().email)} when someone signs up</label></div>
  </div><div class="col" style="position:sticky;top:84px"><div class="card"><div class="ch"><h2>Live preview</h2></div><div class="pubwrap" id="pePrev">${pubPageHTML(x,{preview:true})}</div></div></div></div>
  <div class="row" style="margin-top:16px"><button class="btn" data-a="foBack">Cancel</button>${x.id?`<button class="btn ghost" style="color:var(--red)" data-a="delPage">Delete</button>`:""}<button class="btn pri sp" data-a="peSave">${x.id?"Save":"Create page"}</button></div>`]}
const peRe=()=>{$("#pePrev").innerHTML=pubPageHTML(FO.edit.x,{preview:true})};
const PX=()=>FO.edit.x;
IN.peT=t=>PX().title=t.value;IN.peOn=t=>PX().status=t.checked?"active":"off";IN.peImg=t=>{PX().img=t.value;peRe()};IN.peH=t=>{PX().headline=t.value;peRe()};IN.peD=t=>{PX().desc=t.innerHTML;peRe()};
IN.peF=t=>{PX().formId=t.value;peRe()};IN.peAgTpl=t=>{const x=PX();x.agrTpl=t.value;if(t.value){const T=AGT().find(y=>y.id===t.value);x.agree.on=true;x.agree.text=`I am the parent or guardian, and I have read and agree to the ${T?T.title:"agreement"} above.`}else x.agree.on=false;render()};IN.peFee=t=>{PX().fee=Math.max(0,+t.value||0);peRe()};IN.peAg=t=>{const g=PX().agree;g.on=t.checked;if(g.on&&!g.text.trim())g.text="I give permission for my child to take part in martial arts activities and understand the risks of physical activity.";render()};IN.peAgT=t=>{PX().agree.text=t.value;peRe()};IN.peTy=t=>PX().thanks=t.value;IN.peR=t=>PX().redirect=t.value;IN.peN=t=>PX().notify=t.checked;
P.peCmd=d=>{$("#peD").focus();document.execCommand(d.c,false,null);PX().desc=$("#peD").innerHTML;peRe()};
P.peSave=()=>{const x=PX();if(!x.title.trim())return toast("Please give the page a name.");if(!formOf(x.formId))return toast("Pick a form for this page.");x.desc=cleanHTML(x.desc);
  if(x.id){const i=D.pages.findIndex(p=>p.id===x.id);D.pages[i]=x}else{x.id=uid("p");x.created=today();D.pages.unshift(x)}save();FO.edit=null;FO.open=x.id;FO.openType="page";FO.tab="pages";render();toast("Landing page saved.")};
P.delPage=()=>sheet(`<h3 style="font-size:22px">Delete “${esc(PX().title)}”?</h3><p class="mut" style="margin:0">Sign-ups stay saved under its form.</p><div class="row"><button class="btn sp" data-sx>Cancel</button><button class="btn pri" data-a="delPageGo" data-go>Delete</button></div>`);
P.delPageGo=()=>{const id=PX().id;D.pages=D.pages.filter(p=>p.id!==id);save();closeSheet();FO.edit=null;FO.open=null;render();toast("Page deleted.")};

/* ---- public form + page (what families see) ---- */
function fieldHTML(q,dis){const id="q_"+q.id,r=q.req||q.type==="name",lab=`<label for="${id}">${esc(q.label)}${r?' <span class="req">*</span>':""}</label>`,a=`id="${id}" name="${q.id}" ${r?"required":""} ${dis?"disabled":""}`;
  switch(q.type){
    case"long":return `<div class="pf">${lab}<textarea ${a}></textarea></div>`;
    case"select":return `<div class="pf">${lab}<select ${a}><option value="">Select…</option>${(q.opts||[]).map(o=>`<option>${esc(o)}</option>`).join("")}</select></div>`;
    case"yesno":return `<div class="pf"><span class="pl">${esc(q.label)}${r?' <span class="req">*</span>':""}</span><div class="yn"><label><input type="radio" name="${q.id}" value="Yes" ${r?"required":""} ${dis?"disabled":""}> Yes</label><label><input type="radio" name="${q.id}" value="No" ${dis?"disabled":""}> No</label></div></div>`;
    case"sig":return `<div class="pf"><span class="pl">${esc(q.label)}${r?' <span class="req">*</span>':""}</span><div class="sigw"><canvas class="sigpad" data-sig="${q.id}" width="600" height="170" aria-label="Sign here with your finger or mouse"></canvas><span class="sigph">Sign here</span><button type="button" class="sigx" data-a="sigClear" data-q="${q.id}">Clear</button></div><p class="fine">Date signed: ${fmtD(today(),{month:"long",day:"numeric",year:"numeric"})}</p></div>`;
    case"file":return `<div class="pf">${lab}<input type="file" accept="image/*,application/pdf" ${a}><p class="fine">Photo or PDF, up to 10 MB.</p></div>`;
    case"check":return `<div class="pf"><label class="pc"><input type="checkbox" ${a} value="Yes"> ${esc(q.label)}${r?' <span class="req">*</span>':""}</label></div>`;
    case"phone":return `<div class="pf">${lab}<input type="tel" inputmode="tel" placeholder="925-555-0123" ${a}>${q.sms?`<label class="pc sm"><input type="checkbox" name="${q.id}_sms" value="Yes" ${dis?"disabled":""}> Text me updates</label><p class="fine">By checking this box you agree to receive text messages (class alerts, announcements, billing notices) from ${esc(SCHL().name)}. Message frequency varies. Message and data rates may apply. Reply HELP for help, STOP to opt out.</p>`:""}</div>`;
    default:return `<div class="pf">${lab}<input type="${q.type==="email"?"email":q.type==="date"?"date":q.type==="number"?"number":"text"}" ${q.type==="email"?'inputmode="email"':""} ${a}></div>`}}
const pageAgr=p=>p&&p.agrTpl?AGT().find(t=>t.id===p.agrTpl)||null:null;
const AGSIG={id:"_agsig",type:"sig",label:"Parent / guardian signature",req:true};
function pubFormHTML(f,o={}){const T=pageAgr(o.page),ag=o.page&&o.page.agree.on?`<div class="pf agree"><span class="pl">Agreement</span><p>${esc(o.page.agree.text)}</p><label class="pc"><input type="checkbox" name="_agree" ${o.preview?"disabled":""}> I agree <span class="req">*</span></label></div>`:"";let used=false;
  if(T)used=true;
  const fh=f.fields.map(q=>{let h=fieldHTML(q,o.preview);if(q.type==="sig"&&ag&&!used){used=true;h=ag+h}return h}).join("");
  return `<form class="pform" data-form="pubSubmit" data-f="${esc(f.id)}" data-p="${esc(o.page?.id||"")}" novalidate>${fh}
  ${T?`<div class="pf pagr"><span class="pl">📝 ${esc(T.title)}</span><div class="pagrdoc">${trialWaiverPublic(T.body)}</div></div>${ag}${fieldHTML(AGSIG,o.preview)}`:used?"":ag}
  ${o.page&&o.page.fee?`<p class="fee">Fee: <b>${money(o.page.fee)}</b> <span>· pay at the front desk</span></p>`:""}
  <p class="perr" id="perr"></p><button class="pbtn" ${o.preview?'type="button"':""}>${o.page&&o.page.fee?"Sign up":"Submit"}</button></form>`}
async function pubUpload(file,sid){if(!CLOUD)return file.size<1.5e6?await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file)}):"";
  await fbInit();const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const st=await import(base+"firebase-storage.js");const r=st.ref(st.getStorage(FB.app),TEN+`subs/${sid}/${file.name.replace(/[^\w.\- ]+/g,"_").slice(-80)}`);await st.uploadBytes(r,file,{contentType:file.type||"application/octet-stream"});return st.getDownloadURL(r)}
(()=>{let c=null,ctx=null;const pt=(e)=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".sigpad");if(!t)return;e.preventDefault();c=t;ctx=c.getContext("2d");ctx.lineWidth=3.2;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#111";const [x,y]=pt(e);ctx.beginPath();ctx.moveTo(x,y);c.setPointerCapture&&c.setPointerCapture(e.pointerId);c.dataset.ink="1";c.parentNode.classList.add("inked")});
  document.addEventListener("pointermove",e=>{if(!c)return;const [x,y]=pt(e);ctx.lineTo(x,y);ctx.stroke()});
  addEventListener("pointerup",()=>{c=null})})();
P.sigClear=d=>{const c=document.querySelector(`[data-sig="${d.q}"]`);if(!c)return;c.getContext("2d").clearRect(0,0,c.width,c.height);delete c.dataset.ink;c.parentNode.classList.remove("inked")};
const subVal=(q,v)=>{if(!v)return '<span class="mut" style="font-weight:400">—</span>';if(q.type==="sig")return `<img src="${esc(v)}" alt="Signature" class="subsig">`;if(q.type==="file"){const i=v.indexOf("|");const n=i>0?v.slice(0,i):"File",u=i>0?v.slice(i+1):v;return u?`<a href="${esc(u)}" target="_blank" rel="noopener">📎 ${esc(n)}</a>`:esc(n)}return esc(v)};
function pubPageHTML(p,o={}){const f=formOf(p.formId),img=p.img&&D.media.find(m=>m.id===p.img);
  return `<div class="ppage"><div class="phero">${img?`<img src="${img.data}" alt="">`:`<div class="pband"><img src="${esc(LOGO())}" alt="${esc(SCHL().name)}"></div>`}</div>
  <div class="pin">${p.headline?`<h1>${esc(p.headline)}</h1>`:""}${p.desc?`<div class="pdesc">${cleanHTML(p.desc.replace("<h3>1-year agreement</h3>","<h3>1-year and 6-month agreements</h3>"))}</div>`:""}${f?pubFormHTML(f,Object.assign({page:p},o)):'<p class="mut">Pick a form.</p>'}</div>
  <p class="pfoot">${esc(SCHL().name)} · ${esc(schAddr(1))} · ${esc(SCHL().phone)}</p></div>`}
let PUB=null;
function pubRender(){{const [h0,q0]=location.hash.slice(1).split("?");if(/^(bk|bm)(-|$)/.test(h0)){closePanel();closeSheet();return bkPubRender(h0,q0)}}const [h,qs]=location.hash.slice(1).split("?"),pq=new URLSearchParams(qs||""),[k,...rest]=h.split("-"),id=rest.join("-");ensureForms();document.body.classList.add("pub");
  const kiosk=k==="k",p=(k==="p"||kiosk)&&pageOf(id),f=k==="f"&&formOf(id);PUB={k,id};
  const back=CLOUD&&!me()?"":`<a class="pubback" href="#${p&&isFamP(p)?"fams":"forms"}">‹ Back to Kickly</a>`;
  if(!p&&!f){$("#page").innerHTML=back+'<p class="empty">This page isn’t available.</p>';return}
  if((p||f).status!=="active"){$("#page").innerHTML=back+("<div class=\"ppage\"><div class=\"pin\"><h1>Sign-ups are closed</h1><p>Please call "+(SCHL().name)+" at "+(SCHL().phone)+".</p></div></div>");return}
  $("#page").innerHTML=(kiosk?`<a class="pubback" href="#forms" style="opacity:.25">Exit kiosk</a>`:back)+(p?pubPageHTML(p):`<div class="ppage"><div class="pin"><h1>${esc(f.title)}</h1>${pubFormHTML(f)}</div></div>`);
  PUB.stu=pq.get("s")||"";const fm=(p?formOf(p.formId):f);if(fm&&!kiosk)fm.fields.forEach(q=>{const el=document.querySelector(`.pform [name="${q.id}"]`);if(!el||el.value)return;const v=q.type==="name"?pq.get("n"):q.type==="email"?pq.get("e"):q.type==="phone"?pq.get("ph"):/parent/i.test(q.label)?pq.get("pn"):"";if(v)el.value=v});if(fm)pubDates(fm);scrollTo(0,0)}
function pubDates(f){const g=q=>document.querySelector(`.pform [name="${q.id}"]`),fq=f.fields.find(q=>qRole(f,q)==="from"),tq=f.fields.find(q=>qRole(f,q)==="to");
  f.fields.forEach(q=>{if(q.type!=="date")return;const el=g(q),md=qMinDays(f,q);if(!el||md==null)return;el.min=addDays(today(),md);if(md>0){const n=document.createElement("p");n.className="fine";n.textContent=qRole(f,q)==="end"?`We need ${md} days’ notice — the earliest date is ${fmtD(el.min,{month:"long",day:"numeric",year:"numeric"})}.`:`Earliest date: ${fmtD(el.min,{month:"long",day:"numeric",year:"numeric"})}.`;el.after(n)}});
  if(fq&&tq&&g(fq)&&g(tq)){const a=g(fq),b=g(tq),n=document.createElement("p");n.className="fine";n.textContent="A freeze can last up to 3 months.";b.after(n);const up=()=>{if(!a.value)return;b.min=addDays(a.value,1);b.max=addMonths(a.value,3);if(b.value&&(b.value<b.min||b.value>b.max))b.value=""};a.addEventListener("change",up);up()}}
P.pubSubmit=async fm=>{const f=formOf(fm.dataset.f),p=fm.dataset.p&&pageOf(fm.dataset.p),err=m=>{$("#perr").textContent=m;const b=fm.querySelector(".pbtn");if(b)b.disabled=false;return null};const sid=uid("u"),later=[];
  const vals={};for(const q of [...f.fields,...(pageAgr(p)?[AGSIG]:[])]){let v;if(q.type==="sig"){const c=fm.querySelector(`[data-sig="${q.id}"]`);if(c&&c.dataset.ink){const o=document.createElement("canvas");o.width=300;o.height=85;const x=o.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,300,85);x.drawImage(c,0,0,300,85);v=o.toDataURL("image/jpeg",.7)}else v="";if(q.req&&!v){c&&c.scrollIntoView({block:"center"});return err(`Please sign: “${q.label}”.`)}vals[q.id]=v;continue}
    if(q.type==="file"){const el=fm.querySelector(`[name="${q.id}"]`),file=el&&el.files[0];if(q.req&&!file){el.focus();return err(`Please add a file: “${q.label}”.`)}if(file){if(file.size>10*1048576)return err("That file is bigger than 10 MB.");later.push([q.id,file])}vals[q.id]="";continue}
    if(q.type==="yesno")v=(fm.querySelector(`[name="${q.id}"]:checked`)||{}).value||"";else if(q.type==="check")v=fm.querySelector(`[name="${q.id}"]`).checked?"Yes":"";else v=(fm.querySelector(`[name="${q.id}"]`).value||"").trim();
    if((q.req||q.type==="name")&&!v){fm.querySelector(`[name="${q.id}"]`).focus();return err(`Please fill in “${q.label}”.`)}
    if(v&&q.type==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))return err("Please check the email address.");
    if(v&&q.type==="phone"){const n=normPhone(v);if(!n)return err("Please enter a 10-digit phone number.");v=n;const s=fm.querySelector(`[name="${q.id}_sms"]`);if(s&&s.checked)vals[q.id+"_sms"]="Yes"}
    vals[q.id]=v}
  for(const q of f.fields){const v=vals[q.id];if(q.type!=="date"||!v)continue;const md=qMinDays(f,q),r=qRole(f,q);
    if(md!=null&&v<addDays(today(),md))return err(r==="end"?`We need ${md} days’ notice. Please pick ${fmtD(addDays(today(),md),{month:"long",day:"numeric"})} or later.`:`“${q.label}”: please pick ${fmtD(addDays(today(),md),{month:"long",day:"numeric"})} or later.`);
    if(r==="to"){const fq=f.fields.find(x=>qRole(f,x)==="from"),fv=fq&&vals[fq.id];if(fv&&v<=fv)return err("The return date must be after the freeze start date.");if(fv&&v>addMonths(fv,3))return err(`A freeze can last up to 3 months. Please pick ${fmtD(addMonths(fv,3),{month:"long",day:"numeric"})} or earlier.`)}}
  if(p&&p.agree.on&&!fm._agree.checked)return err("Please check “I agree” to continue.");
  const pb=fm.querySelector(".pbtn");if(pb){pb.disabled=true;pb.textContent="Sending…"}
  for(const [qid,file] of later){try{vals[qid]=file.name+"|"+await pubUpload(file,sid)}catch(e){console.warn(e);return err("Couldn’t upload the file. Please try again.")}}
  const s={id:sid,formId:f.id,pageId:p?p.id:"",...(PUB&&PUB.stu?{stu:PUB.stu}:{}),at:nowTs(),vals,amount:p?p.fee:0,agreed:!!(p&&p.agree.on)};D.subs.push(s);if(f.toLead&&(!CLOUD||CS.staff))toLead(s);save();if(!CLOUD)autoReq();
  const msg=p?p.thanks:"Thank you! We received your answers.";
  fm.outerHTML=`<div class="pdone"><div class="ok">✓</div><h2>${esc(msg)}</h2>${p&&p.redirect?`<p><a href="${esc(p.redirect)}">Continue</a></p>`:""}${PUB&&PUB.k==="k"?'<p class="mut">This screen resets in a few seconds.</p>':""}</div>`;
  if(PUB&&PUB.k==="k")setTimeout(()=>{if(location.hash==="#k-"+PUB.id)pubRender()},5000)};

/* ================= start ================= */
/* ================= CLOUD (Firebase) ================= */
const FBV="10.12.2";
const CC={S:"students",A:"attendance",L:"leads",E:"events",pays:"payments",promo:"promotions",mail:"mail",media:"media",forms:"forms",pages:"pages",subs:"submissions",appts:"appointments",shifts:"shifts",ao:"aone",aock:"aoneck",stk:"stasks",aop:"aopriv",sch:"sched",tor:"timeoff",evsub:"evsub",mtg:"meetings",pres:"presence",chch:"chatch",inv:"invoices",bcfg:"bookcfg",autos:"autos",pvid:"pvideos",mtpl:"mtemplates",agd:"agenda",gro:"growth"};
const CS={user:null,staff:null,ready:false,base:{},unsub:[],timer:0,rt:0,ownerExists:null,creating:false,pw:null,loaded:new Set(),staffDocs:{},invites:{}};
let FB=null;
const isBossRole=()=>["owner","manager"].includes(CS.staff?.role);
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem("amaHub."+k);localStorage.setItem("amaHub."+k,v)}catch(e){return null}};
async function fbInit(){if(FB)return FB;const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;
  const [a,au,fs]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
  const app=a.initializeApp(window.AMA_FB);let db;try{db=fs.initializeFirestore(app,{localCache:fs.persistentLocalCache({tabManager:fs.persistentMultipleTabManager()})})}catch(e){db=fs.getFirestore(app)}
  FB={app,auth:au.getAuth(app),db,au,fs};fs.getDoc(fs.doc(db,TEN+"site","school")).then(x=>{if(!x.exists())return;PUBS=x.data();logoPaint();const b=document.body.classList;if(b.contains("pub")&&!b.contains("gate")&&!/^s-/.test(location.hash.slice(1)))try{pubRender()}catch(e){}else document.querySelectorAll(".sghead>img").forEach(i=>i.src=LOGO())}).catch(()=>{});return FB}
/* every school’s data lives under TEN ("" = the original root, which is Alpha’s); global: users, schools, outbox */
/* outbox tag: which school sent it; other schools send from Kickly’s address (replies go to the school) */
const OBX=()=>Object.assign(SID()?{sid:SID()}:{},SID()&&SID()!==HOME?{from:`${String(SCHL().name||"Kickly").replace(/[<>"]/g,"").slice(0,70)} <no-reply@kickly.pro>`}:{});
const GLOBC=new Set(["users","schools","outbox","smsnum"]);
const fdoc=(c,id)=>FB.fs.doc(FB.db,GLOBC.has(c)?c:TEN+c,id);
/* brand-new school: a simple, generic setup they can edit (no Alpha programs, belts, prices or schedule) */
function starterCfg(){const nm=window.__signupName||"";return {starter:1,school:nm?{name:nm,short:nm.length>16?nm.split(/\s+/)[0]:nm}:{},beltV2:1,mem26:1,sched26:1,sched27:1,
  programs:[{name:"Little Tigers",color:"#f08a24"},{name:"Kids",color:"#2f9e44"},{name:"Teens & Adults",color:"#1c5fd1"},{name:"Black Belt Club",color:"#111111"}],
  groups:["Demo Team","Competition Team","Leadership Team","Testing Candidates"],
  mems:[{name:"Monthly Membership",price:0,len:0,desc:"Set your price in Setup"}],req:20,mia:10,classes:[]}}
function emptyD(){const x=seed();const keep={v:3,cfg:x.cfg,team:[]};Object.keys(CC).forEach(k=>keep[k]=[]);return keep}
const recId=(k,r)=>r.id||(k==="A"?(r.sid+"_"+r.ts).replace(/[^\w-]/g,"-"):k==="promo"?(r.sid+"_"+r.date+"_"+r.belt):uid("x"));
/* push local changes */
function cloudSave(){clearTimeout(CS.timer);CS.timer=setTimeout(cloudPush,350)}
async function cloudPush(){if(!FB)return;const pubOnly=!CS.staff;const ops=[];
  for(const [k,c] of Object.entries(CC)){if(pubOnly&&c!=="submissions")continue;if((c==="payments"||c==="invoices")&&!isBossRole()&&!(CS.staff&&CS.staff.acc&&CS.staff.acc.p&&CS.staff.acc.p.billing))continue;if(c==="aopriv"&&CS.staff?.role!=="owner")continue;
    const base=CS.base[c]||(CS.base[c]={}),seen=new Set();
    const jc=k==="A"?(CS.jc||(CS.jc=new WeakMap())):null;for(const r of D[k]||[]){if(!r.id)r.id=recId(k,r);let j=jc&&jc.get(r);if(!j){j=JSON.stringify(r);if(jc)jc.set(r,j)}seen.add(r.id);if(base[r.id]!==j)ops.push({c,id:r.id,j})}
    if(!pubOnly&&CS.loaded.has(c))for(const id of Object.keys(base))if(!seen.has(id)){
      if(PERM.delBoss&&!isBossRole()&&PERM_DEL.has(c)){try{(D[k]||(D[k]=[])).push(JSON.parse(base[id]));CS.permBlocked=1}catch(e){}continue}
      ops.push({c,id,del:1})}}
  if(CS.permBlocked){CS.permBlocked=0;setTimeout(()=>{render();toast("Only the owner or a manager can delete that here. Ask a manager to remove it.")},0)}
  if(!pubOnly&&isBossRole()&&CS.loaded.has("config")){const j=JSON.stringify(D.cfg);if(CS.base.cfg!==j){ops.push({c:"config",id:"main",j});if(D.cfg.starter){clearTimeout(window.__pubT);window.__pubT=setTimeout(()=>pubSchSync(),1500)}}}
  if(!ops.length)return;
  for(let i=0;i<ops.length;i+=400){const b=FB.fs.writeBatch(FB.db);const part=ops.slice(i,i+400);
    part.forEach(o=>{if(o.del)b.delete(fdoc(o.c,o.id));else{if(o.j.length>900000)return toast("A record is too big to save (try a smaller picture).");const doc={j:o.j,by:CS.user?.uid||"public",at:Date.now()};if(o.c==="timeoff"){try{const J=JSON.parse(o.j);doc.uid=String(J.uid||"");doc.st=String(J.status||"pending")}catch(e){doc.uid="";doc.st="pending"}}if(o.c==="chatch"){try{const J=JSON.parse(o.j),m=J.mem;doc.mem=Array.isArray(m)?m:[];doc.ann=J.ann===true}catch(e){doc.mem=[];doc.ann=false}}b.set(fdoc(o.c,o.id),doc)}});
    part.forEach(o=>{if(o.c==="config")CS.base.cfg=o.j;else{const bs=CS.base[o.c]||(CS.base[o.c]={});if(o.del)delete bs[o.id];else bs[o.id]=o.j}});
    try{await b.commit()}catch(e){console.error(e);part.forEach(o=>{if(o.c==="config")CS.base.cfg=null;else if(!o.del)delete (CS.base[o.c]||{})[o.id]});toast(/permission/i.test(e.code||e.message)?"You don’t have permission to change that.":"Couldn’t save to the cloud. Check the internet and try again.")}}}
/* listen to remote changes */
let lastTouch=0;document.addEventListener("pointerdown",()=>{lastTouch=Date.now()},true);document.addEventListener("keydown",()=>{lastTouch=Date.now()},true);
function remoteChanged(){clearTimeout(CS.rt);CS.rt=setTimeout(()=>{if(!CS.ready)return;if(isPubH(location.hash.slice(1)))return;if(Date.now()-lastTouch<1500)return remoteChanged();
  if(view==="checkin"||document.body.classList.contains("gate"))return;
  const a=document.activeElement;if($("#ov").classList.contains("on")||$("#sheet").classList.contains("on")||(a&&a.closest&&a.closest("#page")&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))return remoteChanged();
  const y=scrollY;render();scrollTo(0,y)},300)}
function listenCol(k,c){return FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+c),snap=>{const base=CS.base[c]||(CS.base[c]={});let ch=false;
    const chg=snap.docChanges(),arr=D[k]||(D[k]=[]);let pos=null,rm=null;
    if(chg.length>20){pos=new Map();arr.forEach((r,i)=>pos.set(r.id,i))}
    const idx=id=>{if(pos){const i=pos.get(id);return i===undefined?-1:i}return arr.findIndex(y=>y.id===id)};
    chg.forEach(x=>{const id=x.doc.id;
      if(x.type==="removed"){delete base[id];const i=idx(id);if(i>=0){if(pos){(rm||(rm=new Set())).add(i);pos.delete(id)}else arr.splice(i,1);ch=true}return}
      const xd=x.doc.data(),j=xd.j;if(base[id]===j)return;base[id]=j;let r;try{r=JSON.parse(j)}catch(e){return}if(c==="timeoff"&&xd.st){r.status=xd.st;if(xd.uid)r.uid=xd.uid}const i=idx(id);if(c==="meetings"&&i>=0&&typeof mtMerge==="function"){r=mtMerge(arr[i],r);if(JSON.stringify(r)!==j)CS.rePush=1}if(i>=0)arr[i]=r;else{arr.push(r);if(pos)pos.set(id,arr.length-1)}if(CS.jc)CS.jc.set(r,j);ch=true});
    if(rm){const keep=arr.filter((_,i)=>!rm.has(i));arr.length=0;arr.push(...keep)}
    CS.loaded.add(c);if(ch){AIX=null;if(c==="submissions")autoLeads();if(c==="submissions"||c==="students")autoReq();if((c==="meetings"||c==="presence")&&typeof mtLive==="function")mtLive();if(CS.rePush){CS.rePush=0;cloudSave()}if(c==="presence"){const ps=view==="aone"&&AO.tab==="meet"?JSON.stringify(MTG().map(m=>mtEditingBy(m.id))):"";if(ps&&ps!==MT.psig){MT.psig=ps;remoteChanged()}}else remoteChanged()}cloudStep()},err=>{CS.loaded.add(c);cloudStep()})}
function teamMirror(){D.team=[...Object.entries(CS.staffDocs).map(([id,x])=>Object.assign({id},x)),...Object.entries(CS.invites).map(([id,x])=>({id:"inv-"+id,token:id,name:x.name||"",email:x.email,role:x.role,pos:x.pos||"",acc:x.acc||null,status:"invited",invited:x.invited,by:x.by,sentAt:x.sentAt||""}))]}
function autoLeads(){if(!CS.staff)return;let n=0;(D.subs||[]).forEach(s=>{const f=formOf(s.formId);if(f&&f.toLead&&!s.leadId&&!s.leadDone){toLead(s);s.leadDone=1;n++}
    if(f&&f.alert&&!s.notified&&isBossRole()&&s.at>=addDays(today(),-3)){s.notified=1;n++;const nm=(s.vals.n||"").trim()||"A family";staffMail(ownerMails(),`${f.title} · ${nm}`,`<p><b>${esc(nm)}</b> sent a <b>${esc(f.title)}</b>.</p><p>${f.fields.filter(q=>q.id!=="n"&&s.vals[q.id]&&q.type!=="sig"&&q.type!=="file").map(q=>`${esc(q.label)}: <b>${esc(s.vals[q.id])}</b>`).join("<br>")}</p><p>Open Lead Capture → Forms → ${esc(f.title)} to see the signature and files.</p>`,"#forms")}});if(n)save()}
function cloudStep(){if(CS.ready||!CS.staff)return;if(!CS.loaded.has("config")||!CS.loaded.has("students")||!CS.loaded.has("staff"))return;
  CS.ready=true;migrate();try{pphApply()}catch(e){}setTimeout(()=>{try{chStart()}catch(e){console.warn(e)}setTimeout(()=>{try{if(me())chAutoOpen()}catch(e){}},600);try{bkStart()}catch(e){console.warn(e)}try{pcStart()}catch(e){console.warn(e)}},0);setTimeout(()=>{try{mailDue()}catch(e){}},3000);setTimeout(pushInit,2000);setTimeout(()=>{try{ptSync()}catch(e){}},8000);if(isBossRole())save();if(CS.pw){const m=me(),p=CS.pw;CS.pw=null;if(m)unlockKey(m,p).catch(()=>{})}route()}
function stopListen(){try{chStop()}catch(e){}try{bkStop()}catch(e){}CS.unsub.forEach(u=>{try{u()}catch(e){}});CS.unsub=[];CS.base={};CS.loaded=new Set();CS.staffDocs={};CS.invites={}}
async function tenFor(user){let us=null;try{const x=await FB.fs.getDoc(FB.fs.doc(FB.db,"users",user.uid));us=x.exists()?x.data():null}catch(e){}
  const want=us&&us.sid?"schools/"+us.sid+"/":(isPubH(location.hash.slice(1))?TEN:HOMET);if(want===TEN)return;TEN=want;PUBS=null;
  try{const x=await FB.fs.getDoc(fdoc("site","school"));if(x.exists())PUBS=x.data()}catch(e){}try{logoPaint()}catch(e){}}
async function loadUser(user){stopListen();D=emptyD();CS.ready=false;pubReset();await tenFor(user);if(isPubH(location.hash.slice(1)))loadPublic();
  let snap;try{snap=await FB.fs.getDoc(fdoc("staff",user.uid))}catch(e){snap=null}
  if(!snap||!snap.exists()){if(CS.creating)return;CS.staff=null;CS.ready=true;if(isPubH(location.hash.slice(1)))return route();return gateScreen(`<h1>No staff profile</h1><p>This sign-in isn’t linked to Kickly staff yet. Ask the owner for an invite link.</p><button class="btn" data-a="logout">Sign out</button>`)}
  const st=snap.data();if(st.status!=="active"){CS.staff=null;CS.ready=true;if(isPubH(location.hash.slice(1)))return route();return gateScreen(`<h1>Account turned off</h1><p>Ask the owner to turn your account back on.</p><button class="btn" data-a="logout">Sign out</button>`)}
  CS.staff=Object.assign({id:user.uid},st);CS.staffDocs[user.uid]=st;teamMirror();
  gateLoad("Getting the latest data…");
  CS.unsub.push(FB.fs.onSnapshot(fdoc("config","perm"),d=>{PERM=d.exists()?d.data():{}},()=>{}));
  CS.unsub.push(FB.fs.onSnapshot(fdoc("config","main"),d=>{const j=d.exists()?d.data().j:null;if(j&&CS.base.cfg!==j){CS.base.cfg=j;try{const pj=JSON.parse(j);D.cfg=Object.assign(D.cfg,pj);if(!pj.starter){delete D.cfg.starter;if(!("school" in pj))delete D.cfg.school}}catch(e){}try{buildNav()}catch(e){}remoteChanged()}
      if(!d.exists()&&!(d.metadata&&d.metadata.fromCache)&&isBossRole()&&!CS.loaded.has("config")){D.cfg=starterCfg();const s=seed();D.forms=s.forms||[];D.pages=s.pages||[]}CS.loaded.add("config");cloudStep()},()=>{CS.loaded.add("config");cloudStep()}));
  CS.unsub.push(FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"staff"),s=>{s.docChanges().forEach(x=>{if(x.type==="removed")delete CS.staffDocs[x.doc.id];else CS.staffDocs[x.doc.id]=x.doc.data()});
      const mine=CS.staffDocs[user.uid];if(!mine||mine.status!=="active"){if(CS.ready){toast("Your account was turned off.");P.logout()}return}CS.staff=Object.assign({id:user.uid},mine);teamMirror();CS.loaded.add("staff");remoteChanged();cloudStep()},()=>{CS.loaded.add("staff");cloudStep()}));
  if(isBossRole())CS.unsub.push(FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"invites"),s=>{s.docChanges().forEach(x=>{if(x.type==="removed")delete CS.invites[x.doc.id];else CS.invites[x.doc.id]=x.doc.data()});teamMirror();remoteChanged()},()=>{}));
  for(const [k,c] of Object.entries(CC)){if(((c==="payments"||c==="invoices")&&!isBossRole()&&!(CS.staff&&accOf(CS.staff).p.billing))||((c==="aopriv"||c==="evsub")&&CS.staff?.role!=="owner")||!colOkC(c)){CS.loaded.add(c);continue}CS.unsub.push(listenCol(k,c))}
  CS.unsub.push(FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+"signdone"),signDoneSnap,()=>{}));MAGS.p.clear();CS.unsub.push(magWatch(user.uid));CS.unsub.push(upWatch(user.uid));CS.unsub.push(pphWatch())}
function loadPublic(){if(CS.pubListening)return;CS.pubListening=1;CS.pubUn=[];["forms","pages","bookcfg"].forEach(c=>{const k=c==="bookcfg"?"bcfg":c;CS.pubUn.push(FB.fs.onSnapshot(FB.fs.collection(FB.db,TEN+c),snap=>{const arr=D[k]||(D[k]=[]),base=CS.base[c]||(CS.base[c]={});snap.docChanges().forEach(x=>{const j=x.doc.data().j;base[x.doc.id]=j;try{const r=JSON.parse(j),i=arr.findIndex(y=>y.id===r.id);if(i>=0)arr[i]=r;else arr.push(r)}catch(e){}});CS.loaded.add(c);if(pubReady()&&isPubH(location.hash.slice(1))){document.body.classList.remove("gate");pubRender()}},()=>{CS.loaded.add(c);if(pubReady()&&isPubH(location.hash.slice(1))){document.body.classList.remove("gate");pubRender()}}))})}
function pubReset(){(CS.pubUn||[]).forEach(u=>{try{u()}catch(e){}});CS.pubUn=[];CS.pubListening=0;["forms","pages","bookcfg"].forEach(c=>CS.loaded&&CS.loaded.delete(c))}
const fbErr=e=>({"auth/invalid-credential":"Wrong email or password.","auth/wrong-password":"Wrong password.","auth/user-not-found":"We couldn’t find an account with that email.","auth/email-already-in-use":"This email already has an account — sign in instead.","auth/weak-password":"Use at least 8 characters.","auth/too-many-requests":"Too many tries. Wait a minute and try again.","auth/network-request-failed":"No internet connection.","auth/invalid-email":"Please enter a valid email."}[e&&e.code]||"Something went wrong. Please try again.");
function cloudBoot(){D=emptyD();gateLoad("Connecting…");
  fbInit().then(async()=>{try{const o=await FB.fs.getDoc(fdoc("meta","owner"));CS.ownerExists=o.exists()}catch(e){CS.ownerExists=true}
    if(isPubH(location.hash.slice(1)))loadPublic();
    FB.au.onAuthStateChanged(FB.auth,async u=>{CS.user=u;if(u){if(!CS.creating)await loadUser(u)}else{stopListen();pubReset();CS.staff=null;D=emptyD();CS.ready=true;for(const k in VK)delete VK[k];route()}})})
  .catch(e=>{console.error(e);gateScreen(`<h1>Can’t connect</h1><p>Kickly couldn’t reach the cloud. Check the internet and reload.</p><button class="btn" onclick="location.reload()">Reload</button>`)})}
/* cloud versions of account actions */
if(CLOUD){
  const tkn=()=>FB.auth.currentUser;
  const INV=(()=>{try{return (new URLSearchParams(location.search).get("inv")||"").replace(/[^a-z0-9]/g,"").slice(0,24)}catch(e){return ""}})();
const loginExtra=()=>`<p class="mut sm" style="margin:0"><a href="#" data-a="fbForgot">Forgot your password?</a></p>${!URLSID?(INV?`<p class="mut sm" style="margin:0">You’re invited! <a href="#" data-a="fbSignup">Start your school</a></p>`:`<p class="mut sm" style="margin:0">New to Kickly? <a href="https://kickly.pro/#demo">Request a demo</a></p>`):""}${CS.ownerExists===false?`<p class="mut sm" style="margin:0">First time here? <a href="#" data-a="fbOwnerForm">Create the owner account</a></p>`:""}`;
  loginRender=function(){if(location.hash==="#signup"&&!URLSID)return P.fbSignup();gateScreen(`<h1>Staff sign in</h1><form class="form" data-form="login"><label>Email<input name="e" type="email" inputmode="email" autocomplete="username"></label><label>Password<input name="p" type="password" autocomplete="current-password"></label><p class="err" id="gErr"></p><button class="btn pri">Sign in</button></form>${loginExtra()}`)};
  P.fbOwnerForm=()=>gateScreen(`<h1>Create owner account</h1><p class="mut" style="margin:0">Do this once. Then invite staff from Team.</p><form class="form" data-form="ownerGo"><label>Your name<input name="n" placeholder="e.g. Master Woo" autocomplete="name"></label><label>Email<input name="e" type="email" inputmode="email" autocomplete="username"></label><label>Password (8+ characters)<input name="p" type="password" autocomplete="new-password"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password"></label><p class="err" id="fErr"></p><button class="btn pri">Create owner account</button></form><p class="mut sm" style="margin:0"><a href="#" data-a="fbBack">Back to sign in</a></p>`);
  P.fbSignup=()=>!INV?gateScreen(`<h1>Kickly is invite-only</h1><p class="mut" style="margin:0">To start your school on Kickly, request a demo and we’ll send you a personal invite link.</p><p style="margin:0"><a class="btn pri" href="https://kickly.pro/#demo">Request a demo</a></p><p class="mut sm" style="margin:0"><a href="#" data-a="fbBack">← Back to sign in</a></p>`):gateScreen(`<h1>Start your school</h1><p class="mut" style="margin:0">Free to set up. You’ll be the owner, then invite your staff.</p><form class="form" data-form="signupGo"><label>School name<input name="s" placeholder="e.g. Tiger Taekwondo Academy" autocomplete="organization"></label><label>Your name<input name="n" placeholder="e.g. Master Kim" autocomplete="name"></label><label>Email<input name="e" type="email" inputmode="email" autocomplete="username"></label><label>Password (8+ characters)<input name="p" type="password" autocomplete="new-password"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password"></label><label class="chk"><input type="checkbox" name="ok"> I agree to Kickly’s <a href="kickly-terms.html" target="_blank">Terms of Service</a> and <a href="kickly-privacy.html" target="_blank">Privacy Policy</a></label><p class="err" id="fErr"></p><button class="btn pri">Create my school</button></form><p class="mut sm" style="margin:0">Already have an account? <a href="#" data-a="fbBack">Sign in</a></p>`);
  const slugOf=t=>{let x=String(t||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,30).replace(/-+$/,"");return x.length>=3?x:("school-"+Math.random().toString(36).slice(2,7))};
  P.signupGo=async f=>{const sn=f.s.value.trim(),n=f.n.value.trim(),e=f.e.value.trim().toLowerCase(),p=f.p.value,err=t=>$("#fErr").textContent=t;
    if(sn.length<2)return err("Please enter your school’s name.");if(!n)return err("Please enter your name.");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return err("Please enter a valid email.");if(p.length<8)return err("Use at least 8 characters.");if(p!==f.p2.value)return err("The two passwords don’t match.");if(!f.ok.checked)return err("Please agree to the Terms and Privacy Policy.");
    const btn=f.querySelector("button.pri");btn.disabled=true;btn.textContent="Creating…";CS.creating=true;let u=null;
    try{u=FB.auth.currentUser&&FB.auth.currentUser.email===e?FB.auth.currentUser:(await FB.au.createUserWithEmailAndPassword(FB.auth,e,p)).user}catch(x){CS.creating=false;btn.disabled=false;btn.textContent="Create my school";return err(fbErr(x))}
    try{const iv=await FB.fs.getDoc(FB.fs.doc(FB.db,"kickly","invites","list",INV));if(!iv.exists()||iv.data().used){CS.creating=false;btn.disabled=false;btn.textContent="Create my school";return err("This invite link was already used or isn’t valid. Ask us for a new one.")}}catch(x){CS.creating=false;btn.disabled=false;btn.textContent="Create my school";return err("This invite link isn’t valid. Ask us for a new one.")}
    const base=slugOf(sn);let ok=null;
    for(let i=0;i<6&&!ok;i++){const sid=i?base.slice(0,27)+"-"+(i<3?i+1:Math.random().toString(36).slice(2,6)):base;TEN="schools/"+sid+"/";
      try{const b=FB.fs.writeBatch(FB.db);b.set(FB.fs.doc(FB.db,"schools",sid),{owner:u.uid,at:Date.now(),inv:INV});b.update(FB.fs.doc(FB.db,"kickly","invites","list",INV),{used:true,usedBy:u.uid,sid,usedAt:Date.now()});b.set(fdoc("meta","owner"),{uid:u.uid});b.set(fdoc("staff",u.uid),{name:n,email:e,role:"owner",status:"active",joined:today(),vsalt:tok(),terms:"2026-12-06"});b.set(FB.fs.doc(FB.db,"users",u.uid),{sid,at:Date.now()});await b.commit();ok=sid}catch(x){console.warn("signup",sid,x)}}
    if(!ok){TEN=URLSID?"schools/"+URLSID+"/":HOMET;CS.creating=false;btn.disabled=false;btn.textContent="Create my school";return err("Couldn’t create your school. Please try again in a minute.")}
    window.__signupName=sn;history.replaceState(null,"","?s="+ok+"#home");CS.ownerExists=true;CS.creating=false;CS.pw=p;PUBS=null;await loadUser(u);toast("Welcome to Kickly! Let’s get your school ready.")};
  P.fbBack=()=>{if(location.hash==="#signup")history.replaceState(null,"","#home");loginRender()};
  P.fbForgot=()=>gateScreen(`<h1>Reset password</h1><form class="form" data-form="fbForgotGo"><label>Your email<input name="e" type="email" inputmode="email"></label><p class="err" id="gErr"></p><button class="btn pri">Email me a reset link</button></form><p class="mut sm" style="margin:0"><a href="#" data-a="fbBack">Back to sign in</a></p>`);
  P.fbForgotGo=async f=>{try{await FB.au.sendPasswordResetEmail(FB.auth,f.e.value.trim());gateScreen(`<h1>Check your email</h1><p>If that email has an account, a reset link is on its way. Note: your locked private info will need to be entered again after a reset.</p><button class="btn" data-a="fbBack">Back to sign in</button>`)}catch(e){$("#gErr").textContent=fbErr(e)}};
  P.login=async f=>{const e=f.e.value.trim(),p=f.p.value;$("#gErr").textContent="";try{CS.pw=p;await FB.au.signInWithEmailAndPassword(FB.auth,e,p)}catch(x){CS.pw=null;$("#gErr").textContent=fbErr(x)}};
  P.logout=async()=>{for(const k in VK)delete VK[k];$("#more").classList.remove("on");try{localStorage.removeItem(KIO)}catch(e){}history.replaceState(null,"","#home");try{await FB.au.signOut(FB.auth)}catch(e){}};
  P.ownerGo=async f=>{const n=f.n.value.trim(),e=f.e.value.trim().toLowerCase(),p=f.p.value,err=t=>$("#fErr").textContent=t;
    if(!n)return err("Please enter your name.");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return err("Please enter a valid email.");if(p.length<8)return err("Use at least 8 characters.");if(p!==f.p2.value)return err("The two passwords don’t match.");
    CS.creating=true;try{const c=await FB.au.createUserWithEmailAndPassword(FB.auth,e,p);const u=c.user,b=FB.fs.writeBatch(FB.db);
      b.set(fdoc("meta","owner"),{uid:u.uid});b.set(fdoc("staff",u.uid),{name:n,email:e,role:"owner",status:"active",joined:today(),vsalt:tok(),terms:"2026-12-06"});if(SID()){b.set(FB.fs.doc(FB.db,"schools",SID()),{owner:u.uid,at:Date.now()});b.set(FB.fs.doc(FB.db,"users",u.uid),{...OBX(),at:Date.now()})}await b.commit();
      CS.ownerExists=true;CS.creating=false;CS.pw=p;await loadUser(u);toast("Owner account created. Invite staff from Team.")}catch(x){CS.creating=false;err(x.code?fbErr(x):"Couldn’t finish setup. Is the database set up with the Kickly rules?")}};
  joinRender=async function(t){gateLoad("Loading invite…");await fbInit();let s;try{s=await FB.fs.getDoc(fdoc("invites",t))}catch(e){s=null}
    if(!s||!s.exists())return gateScreen(`<h1>Link expired</h1><p>This invite link isn’t valid anymore. Ask the owner or a manager to send a new one.</p><a class="btn" href="#home">Go to sign in</a>`);
    const m=s.data();gateScreen(`<h1>Join Kickly</h1><p class="mut" style="margin:0">${esc(m.by||((SCHL().name)))} invited you as <b>${ROLES[m.role].l}</b>.</p>
    <form class="form" data-form="join" data-t="${esc(t)}"><label>Your name<input name="n" value="${esc(m.name||"")}" autocomplete="name"></label><label>Email<input value="${esc(m.email)}" readonly></label>
    <label>Password (8+ characters)<input name="p" type="password" autocomplete="new-password"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password"></label><p class="err" id="gErr"></p><button class="btn pri">Create my account</button></form>`)};
  P.join=async f=>{const err=t=>$("#gErr").textContent=t,t=f.dataset.t,n=f.n.value.trim(),p=f.p.value;if(!n)return err("Please enter your name.");if(p.length<8)return err("Use at least 8 characters.");if(p!==f.p2.value)return err("The two passwords don’t match.");
    let inv;try{inv=(await FB.fs.getDoc(fdoc("invites",t))).data()}catch(e){}if(!inv)return err("This link isn’t valid anymore.");
    CS.creating=true;try{let u;try{u=(await FB.au.createUserWithEmailAndPassword(FB.auth,inv.email,p)).user}catch(x){if(x.code==="auth/email-already-in-use")u=(await FB.au.signInWithEmailAndPassword(FB.auth,inv.email,p)).user;else throw x}
      await FB.fs.setDoc(fdoc("staff",u.uid),Object.assign({name:n,email:inv.email,role:inv.role,status:"active",joined:today(),invite:t,vsalt:tok()},inv.acc?{acc:inv.acc}:{},inv.pos?{pos:inv.pos}:{}));if(SID())await FB.fs.setDoc(FB.fs.doc(FB.db,"users",u.uid),{...OBX(),at:Date.now()});try{await FB.fs.deleteDoc(fdoc("invites",t))}catch(e){}
      CS.creating=false;CS.pw=p;history.replaceState(null,"","#home");await loadUser(u);toast("You’re all set, "+n.split(" ")[0]+"!")}catch(x){CS.creating=false;err(x.code?fbErr(x):"Couldn’t finish. Ask the owner for a new invite link.")}};
  P.tmInviteGo=async f=>{const n=f.n.value.trim(),e=f.e.value.trim().toLowerCase(),err=t=>$("#fErr").textContent=t;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return err("Please enter a valid email.");
    if(TEAM().some(x=>x.email.toLowerCase()===e))return err("Someone with this email is already on the team.");const id=tok(),g=taInv(),x={email:e,name:n,role:g.role,acc:g.acc,pos:g.pos,by:me()?.name||((SCHL().name)),invited:today()};
    try{await FB.fs.setDoc(fdoc("invites",id),x);closePanel();inviteSheet({token:id,email:e,name:n,role:x.role,pos:x.pos,by:x.by},false)}catch(z){err("Couldn’t create the invite.")}};
  P.tmReset=async d=>{const x=TEAM().find(y=>y.id===d.id);try{await FB.au.sendPasswordResetEmail(FB.auth,x.email);closeSheet();toast(`Password reset email sent to ${x.email}.`)}catch(e){toast(fbErr(e))}};
  P.tmOff=async d=>{const x=TEAM().find(y=>y.id===d.id);try{await FB.fs.updateDoc(fdoc("staff",x.id),{status:x.status==="disabled"?"active":"disabled"});closeSheet();toast(x.status==="disabled"?"Account turned back on.":"Account turned off.")}catch(e){toast("You don’t have permission to change that.")}};
  P.tmDel=async d=>{const x=TEAM().find(y=>y.id===d.id);try{if(x.status==="invited")await FB.fs.deleteDoc(fdoc("invites",x.token));else await FB.fs.deleteDoc(fdoc("staff",x.id));closeSheet();toast(x.status==="invited"?"Invite canceled.":"Removed from team.")}catch(e){toast("You don’t have permission to change that.")}};
  IN.tmRole=async t=>{const x=TEAM().find(y=>y.id===t.dataset.id);try{if(x.status==="invited")return toast("Cancel and resend the invite to change its role.");await FB.fs.updateDoc(fdoc("staff",x.id),{role:t.value,vw:vwOf(Object.assign({},x,{role:t.value}))});toast(`${x.name||x.email} is now ${ROLES[t.value].l}.`)}catch(e){t.value=x.role;toast("You don’t have permission to change that.")}};
  checkPw=async(m,pw)=>{try{const u=FB.auth.currentUser;await FB.au.reauthenticateWithCredential(u,FB.au.EmailAuthProvider.credential(u.email,pw));return true}catch(e){return false}};
  vaultWrite=async(m,obj)=>{const k=VK[m.id];if(!k)throw new Error("locked");const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(JSON.stringify(obj)));m.vault={iv:b64e(iv),ct:b64e(ct)};await FB.fs.updateDoc(fdoc("staff",m.id),{vault:m.vault,vsalt:m.vsalt})};
  P.pwChange=async f=>{const m=me(),err=t=>$("#pwErr").textContent=t;if(!(await checkPw(m,f.o.value)))return err("Current password is wrong.");const n=f.n.value;if(n.length<8)return err("Use at least 8 characters.");if(n!==f.n2.value)return err("The two new passwords don’t match.");
    let v=null;try{if(!VK[m.id])await unlockKey(m,f.o.value);v=await vaultRead(m)}catch(e){}
    try{await FB.au.updatePassword(FB.auth.currentUser,n)}catch(e){return err(fbErr(e))}await unlockKey(m,n);if(v&&Object.keys(v).length)await vaultWrite(m,v);f.reset();toast("Password changed.")};
}

if(CLOUD)cloudBoot();
route();if(!CLOUD)setTimeout(()=>{try{chStart();chAutoOpen()}catch(e){}},800);
}

/* ---- new version check: when we publish an update, open apps offer a one-tap refresh ---- */
(()=>{const mine=(document.querySelector('meta[name="ama-v"]')||{}).content;if(!mine||mine==="0")return;let shown=false;
  const check=async()=>{if(shown||document.visibilityState!=="visible")return;try{const r=await fetch("version.txt?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=(await r.text()).trim();if(v&&v!==mine){shown=true;const b=document.createElement("button");b.className="updbar";b.innerHTML="✨ Kickly was updated — <b>tap to refresh</b>";b.onclick=()=>location.reload();document.body.appendChild(b)}}catch(e){}};
  setInterval(check,3*60*1000);document.addEventListener("visibilitychange",check);setTimeout(check,15000)})();
/* Enter in a search box (or any box outside a form) closes the phone keyboard */
document.addEventListener("keydown",e=>{const t=e.target;if(e.key!=="Enter"||e.isComposing||!t||t.tagName!=="INPUT"||t.closest("form"))return;if(/^(text|search|)$/.test(t.type||"")){e.preventDefault();t.blur()}});
document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.tagName==="INPUT"&&!t.closest("form")&&/^(text|search|)$/.test(t.type||"")&&!t.getAttribute("enterkeyhint"))t.setAttribute("enterkeyhint",/search|find|이름|name/i.test(t.placeholder+" "+(t.getAttribute("aria-label")||""))||t.type==="search"?"search":"done")});
/* Click anywhere on a date box (not just the little calendar icon) to open the calendar */
document.addEventListener("click",e=>{const t=e.target;if(!(t instanceof HTMLInputElement)||!/^(date|datetime-local|month)$/.test(t.type)||t.disabled||t.readOnly)return;try{t.showPicker&&t.showPicker()}catch(_){}},true);
