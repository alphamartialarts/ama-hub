/* Family Portal — parents see only their own kids. Data comes from fam/{id}, written by Kickly. */
(()=>{
const FBV="10.12.2",HUB="https://app.kickly.pro/";
let FB=null,ST={user:null,link:null,fam:null,tab:"home",kid:0,un:null,vids:[],prac:[],vun:null,pun:null,vid:null};
const $=s=>document.querySelector(s),app=()=>$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pD=s=>{const [y,m,d]=String(s).slice(0,10).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>ymd(new Date());
const fmt=(s,o)=>s?pD(s).toLocaleDateString("en-US",o||{month:"short",day:"numeric"}):"";
const t12=hm=>{if(!hm)return"";const [h,m]=hm.split(":").map(Number);return (h%12||12)+":"+String(m).padStart(2,"0")+(h<12?" AM":" PM")};
const money=n=>"$"+(+n||0).toFixed(2);
const beltBar=b=>b?`<span class="belt" style="background:${b.c2?`linear-gradient(90deg,${b.c} 0 42%,${b.c2} 42% 58%,${b.c} 58%)`:b.c}"></span>`:"";
const errMsg=e=>/permission|insufficient/i.test((e&&(e.code||e.message))||"")?"The portal isn’t switched on yet at "+PS.short+" (permissions). Please let the front desk know.":({"auth/invalid-credential":"Wrong email or password.","auth/wrong-password":"Wrong email or password.","auth/user-not-found":"Wrong email or password.","auth/email-already-in-use":"This email already has an account — enter its password below.","auth/weak-password":"Use at least 8 characters.","auth/too-many-requests":"Too many tries. Please wait a few minutes.","auth/network-request-failed":"No internet connection.","auth/invalid-email":"Please check the email address.","auth/popup-closed-by-user":"Google sign-in was closed.","auth/popup-blocked":"Your browser blocked the Google window. Please allow pop-ups and try again."}[e&&e.code]||("Something went wrong. Please try again."+(e&&e.code?" ("+e.code+")":"")));
/* School profile (name, phone, logo): public copy at site/school, saved from Kickly → School profile */
const PS={name:"Alpha Martial Arts",short:"Alpha",phone:"(925) 895-9337",email:"info@amatkdo.com",street:"1919 2nd St",city:"Livermore",logo:"logo.png",cls:null,lv:null};
const GEN=()=>!!PS.lv;/* a school set up in Kickly (not Alpha’s hand-made pages) */
async function psLoad(){if(TEN!==HOMET)Object.assign(PS,{name:"",short:"",phone:"",email:"",street:"",city:"",logo:"logo.png",cls:null,lv:null});try{const x=await Promise.race([FB.fs.getDoc(FB.fs.doc(FB.db,TEN+"site","school")),new Promise(r=>setTimeout(()=>r(null),2500))]);if(x&&x.exists()){const d=x.data();for(const k in PS)if(d[k])PS[k]=d[k];document.querySelectorAll(".boot img").forEach(i=>i.src=PS.logo);document.title=PS.short+" Family Portal"}}catch(e){}}
async function fb(){if(FB)return FB;const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const [a,au,fs]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
  const ap=a.initializeApp(window.AMA_FB);FB={ap,au,fs,auth:au.getAuth(ap),db:fs.getFirestore(ap)};await psLoad();return FB}
/* school data lives under TEN ("" = Alpha’s original root); users/{uid}.sid says which school a family belongs to */
const URLSID=(()=>{try{const x=new URLSearchParams(location.search).get("s")||"";return /^[a-z0-9][a-z0-9-]{2,39}$/.test(x)?x:""}catch(e){return ""}})();
const HOMET="schools/alpha/";let TEN=URLSID?"schools/"+URLSID+"/":HOMET;const SID=()=>TEN?TEN.split("/")[1]:"";
const doc=(c,id)=>FB.fs.doc(FB.db,TEN+c,id);
/* logo on the sign-in screens: original on light, white version on dark (only the built-in Alpha logo has one) */
const pLogoW=()=>/^logo\.png/.test(PS.logo||"logo.png")?"logo-white.png":"";
const pLogoLD=()=>{const w=pLogoW();return `<img class="gll" src="${esc(PS.logo)}" alt="${esc(PS.name)}"><img class="gld${w?"":" tile"}" src="${esc(w||PS.logo)}" alt="">`};
const shell=(inner,cls)=>`<div class="gate ${cls||""}"><div class="ghd">${pLogoLD()}</div><div class="gin">${inner}</div><p class="foot">${esc(PS.name)}${PS.phone?" · "+esc(PS.phone):""}</p></div>`;
const gBtn=`<button class="gbtn" data-a="google"><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>`;
/* ---------- screens ---------- */
function loginView(msg){app().innerHTML=shell(`<h1>Family Portal</h1><p class="mut">Belt progress, schedule, bookings and more.</p>
  <form id="lf" class="f"><label>Email<input name="e" type="email" autocomplete="username" required></label><label>Password<input name="p" type="password" autocomplete="current-password" required></label><p class="err" id="er">${esc(msg||"")}</p><button class="pbtn">Sign in</button></form>
  <div class="or"><span>or</span></div>${gBtn}<p class="small"><a href="#" data-a="forgot">Forgot password?</a></p><p class="small mut">New here? Use the invite link ${esc(PS.short)} emailed you.</p>`)}
async function inviteView(tk){app().innerHTML=shell('<p class="mut">Checking your invite…</p>');let v=null;try{const s=await FB.fs.getDoc(doc("pinv",tk));v=s.exists()?s.data():null}catch(e){}
  const cu=FB.auth.currentUser;if(v&&v.used&&cu&&v.usedBy===cu.uid){history.replaceState(null,"",location.pathname);return}
  if(!v||v.used||v.exp<Date.now()){app().innerHTML=shell(`<h1>This invite link has expired</h1><p>Invite links work once and for 7 days. Please ask ${esc(PS.short)} to send a new one, or sign in if you already made an account.</p><button class="pbtn" data-a="toLogin">Sign in</button>`);return}
  ST.inv={tk,email:v.email,fam:v.fam};
  app().innerHTML=shell(`<h1>Welcome to ${esc(PS.short)}! 👋</h1><p class="mut">Set up your Family Portal account.</p>
  <form id="sf" class="f"><label>Email<input value="${esc(v.email)}" disabled></label><label>Make a password<input name="p" type="password" minlength="8" autocomplete="new-password" required placeholder="At least 8 characters"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password" required></label><p class="err" id="er"></p><button class="pbtn">Create my account</button></form>
  <div class="or"><span>or</span></div>${gBtn}<p class="small mut">With Google, use the Google account for ${esc(v.email)}.</p>`)}
async function claim(u){const i=ST.inv;if(!i)return;if((u.email||"").toLowerCase()!==i.email){await FB.au.signOut(FB.auth);ST.inv=i;throw {code:"x",msg:`Please use ${i.email} — that’s the email ${esc(PS.short)} invited.`}}
  let done=false;try{const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const fn=await import(base+"firebase-functions.js");const r=await fn.httpsCallable(fn.getFunctions(FB.ap,"us-central1"),"portalClaim")({tk:i.tk,sid:SID()});done=!!(r.data&&r.data.ok)}
  catch(e){if(/^(Please|This invite)/.test((e&&e.message)||""))throw {code:String(e.code||""),msg:e.message};ST.cErr=String((e&&(e.code||e.message))||"?")}
  if(!done){try{await FB.fs.setDoc(doc("plink",u.uid),{fam:i.fam,email:i.email,tok:i.tk,at:Date.now(),last:Date.now()});await FB.fs.setDoc(FB.fs.doc(FB.db,"users",u.uid),{sid:SID(),at:Date.now()})}catch(e){throw {code:"x",msg:"Couldn’t link your account yet. Please send this to "+PS.short+": "+(ST.cErr||"")+" / "+(e.code||e.message||"")}}try{await FB.fs.updateDoc(doc("pinv",i.tk),{used:true,usedBy:u.uid})}catch(e){}}ST.inv=null;history.replaceState(null,"",location.pathname)}
async function signedIn(u){ST.user=u;if(ST.inv){app().innerHTML=shell('<div class="spin"></div><p class="mut" style="text-align:center">Setting up your account…</p>');try{await claim(u)}catch(e){return inviteErr(e)}}else{app().innerHTML=shell('<div class="spin"></div><p class="mut" style="text-align:center">Opening your family page…</p>')}
  {let us=null;try{const x=await FB.fs.getDoc(FB.fs.doc(FB.db,"users",u.uid));us=x.exists()?x.data():null}catch(e){}const want=us&&us.sid?"schools/"+us.sid+"/":HOMET;if(want!==TEN){TEN=want;await psLoad()}}
  let l=null;try{const s=await FB.fs.getDoc(doc("plink",u.uid));l=s.exists()?s.data():null}catch(e){}
  if(!l){app().innerHTML=shell(`<h1>Not linked to a family yet</h1><p>You’re signed in as <b>${esc(u.email||"")}</b>, but this account isn’t connected to an ${esc(PS.short)} family. Please use the invite link ${esc(PS.short)} emailed you, or ask the front desk.</p><button class="pbtn" data-a="out">Sign out</button>`);return}
  ST.link=l;ST.tab="home";ST.kid=0;setTimeout(pnInit,1500);try{FB.fs.updateDoc(doc("plink",u.uid),{last:Date.now()})}catch(e){}
  if(location.hash==="#news"){ST.tab="news";ST.nSeen0=null}vStart(l.fam);nStart(l.fam);if(ST.un)ST.un();ST.un=FB.fs.onSnapshot(doc("fam",l.fam),s=>{try{ST.fam=s.exists()?JSON.parse(s.data().j):null}catch(e){ST.fam=null}draw()},()=>{app().innerHTML=shell(`<h1>Can’t open your family</h1><p>Please ask ${esc(PS.short)} to send a new invite.</p><button class="pbtn" data-a="out">Sign out</button>`)})}
function inviteErr(e){console.warn(e);const b=document.querySelector("#sf .pbtn");if(b){b.disabled=false;b.textContent=b.dataset.l||"Create my account"}const x=$("#er");if(x)x.textContent=e.msg||errMsg(e);else{inviteView(ST.inv.tk).then(()=>{const y=$("#er");if(y)y.textContent=e.msg||errMsg(e)})}}
/* ---------- main app ---------- */
const TABS=[["home","🏠","Home"],["videos","🎬","Videos"],["progress","📈","Progress"],["schedule","📅","Schedule"],["more","⋯","More"]];
function draw(){const F=ST.fam;if(!F){app().innerHTML=shell(`<h1>Almost ready</h1><p>${esc(PS.short)} is setting up your family page. Please check back in a few minutes.</p><button class="pbtn" data-a="out">Sign out</button>`);return}
  const K=F.kids||[];if(ST.kid>=K.length)ST.kid=0;const k=K[ST.kid];
  const body=ST.tab==="news"?newsView(F):ST.tab==="videos"?(ST.vid?player(k,K):videos(k,K,F)):ST.tab==="home"?home(F):ST.tab==="progress"?progress(k,K):ST.tab==="schedule"?schedule(F):more(F);
  const first=((F.parents||{})[(ST.user.email||"").toLowerCase()]||(ST.user.displayName||"").split(" ")[0]||"");
  app().innerHTML=`<div class="top"><img src="${esc(PS.logo)}" alt=""><div><b>${ST.tab==="news"?`<a href="#" data-a="tab" data-t="home" class="back">‹ Announcements</a>`:ST.tab==="home"?`Hi${first?", "+esc(first):""} 👋`:ST.vid?`<a href="#" data-a="vback" class="back">‹ Videos</a>`:esc(TABS.find(t=>t[0]===ST.tab)[2])}</b><small>${esc(F.name||"")}</small></div>${bellBtn()}</div><main class="main">${body}</main>
  <nav class="tabs">${TABS.map(([id,ic,l])=>`<button data-a="tab" data-t="${id}" class="${ST.tab===id?"on":""}"><b>${ic}</b>${l}</button>`).join("")}</nav>`;scrollTo(0,0)}
const kidTabs=K=>K.length>1?`<div class="kids">${K.map((x,i)=>`<button data-a="kid" data-i="${i}" class="${i===ST.kid?"on":""}">${esc(x.first)}</button>`).join("")}</div>`:"";
function todo(F){const out=[];(F.kids||[]).forEach(k=>{(k.agr||[]).filter(a=>a.u).forEach(a=>out.push(`<a class="todo" href="${esc(a.u)}">✍️ <b>Sign:</b> ${esc(a.t)} (${esc(k.first)}) →</a>`));(k.inv||[]).forEach(i=>out.push(`<div class="todo">💳 <b>${money(i.left)} due</b> · ${esc(i.t)} (${esc(k.first)}) · due ${fmt(i.due)}</div>`))});return out.join("")}
function kidCard(k){const pct=k.req?Math.min(100,Math.round(k.cnt/k.req*100)):0,st=k.frz?`<span class="tag b">❄ Frozen${k.frz.to?" · back "+fmt(k.frz.to):""}</span>`:k.status==="active"?'<span class="tag g">Active</span>':`<span class="tag">${esc(k.status)}</span>`;
  const ph=(ST.ph&&ST.ph[k.id])||k.ph||"";
  return `<div class="card"><div class="kidhd"><label class="kav" title="${ph?"Change photo":"Add a photo"}">${ph?`<img src="${esc(ph)}" alt="${esc(k.first)}">`:`<span>${esc((k.first||"?")[0])}</span>`}<i aria-hidden="true">📷</i><input type="file" accept="image/*" data-kph="${esc(k.id)}" hidden></label><div style="flex:1;min-width:0"><div class="row"><b class="big">${esc(k.first)}</b>${st}</div><div class="mut small">${esc(k.prog)} · ${esc(k.belt.n)} belt</div></div></div>${beltBar(k.belt)}
  ${k.next?`<div class="prog"><i style="width:${pct}%"></i></div><div class="small"><b>${k.cnt} / ${k.req}</b> classes toward ${esc(k.next.n)}${k.ready?' · <b class="ok">Ready to test! 🎉</b>':""}</div>`:'<div class="small">Top belt 🥋</div>'}
  ${k.leave?`<div class="small warn">Membership ends ${fmt(k.leave,{month:"long",day:"numeric"})}</div>`:""}</div>`}
function weekList(F,lim){const L=[];(F.kids||[]).forEach(k=>{(k.classes||[]).forEach(c=>L.push({d:c.d,t:c.t,x:`${esc(c.n)}`,k:k.first}));(k.books||[]).forEach(b=>L.push({d:b.d,t:b.t,x:`⭐ ${esc(b.n)}`,k:k.first}))});(F.ev||[]).forEach(e=>{if(e.d<=ymd(new Date(Date.now()+7*864e5)))L.push({d:e.d,t:e.t,x:`🎉 ${esc(e.n)}`,k:""})});
  L.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));const multi=(F.kids||[]).length>1;
  return L.slice(0,lim||50).map(x=>`<div class="li"><span><b>${x.d===today()?"Today":fmt(x.d,{weekday:"short"})}</b> · ${x.x}${multi&&x.k?` <span class="mut">(${esc(x.k)})</span>`:""}</span><b>${t12(x.t)}</b></div>`).join("")||'<p class="mut small">Nothing this week.</p>'}
/* ---------- phone notifications (free) ---------- */
const pnCan=()=>"Notification" in window&&"serviceWorker" in navigator&&!!window.AMA_VAPID;
const pnIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const pnApp=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const pnOn=()=>{try{return pnCan()&&Notification.permission==="granted"&&localStorage.getItem("alphaFam.push")==="1"}catch(e){return false}};
async function pnReg(){const reg=await navigator.serviceWorker.register("firebase-messaging-sw.js");await navigator.serviceWorker.ready;const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const ms=await import(base+"firebase-messaging.js");const M=ms.getMessaging(FB.ap);
  const tk=await ms.getToken(M,{vapidKey:window.AMA_VAPID,serviceWorkerRegistration:reg});if(!tk)throw new Error("no token");
  await FB.fs.setDoc(doc("ppush",ST.user.uid),{tokens:FB.fs.arrayUnion(tk),fam:ST.link.fam,at:Date.now()},{merge:true});
  if(!window.__pnFg){window.__pnFg=1;ms.onMessage(M,p=>{const d=p.data||{};reg.showNotification(d.title||PS.name,{body:d.body||"",icon:"logo-192.png",badge:"badge-96.png",tag:d.k||"alpha",data:{u:d.u||"portal.html"}}).catch(()=>{})})}}
function pnInit(){if(pnOn()&&ST.link)pnReg().catch(e=>console.warn("push",e))}
function pnBox(){if(!pnCan()||pnOn())return "";try{if(localStorage.getItem("alphaFam.pushNo")==="1")return ""}catch(e){}
  if(pnIOS()&&!pnApp())return `<div class="card pn"><b>🔔 Get ${esc(PS.short)} updates on your phone — free</b><p class="mut">Class changes, reminders and news, right on your lock screen. On iPhone, first add this page to your Home Screen:</p><ol class="mut"><li>Tap <b>Share</b> (square with ↑) in Safari</li><li>Tap <b>Add to Home Screen</b></li><li>Open <b>${esc(PS.short)} Family</b> from the new icon and tap the bell here</li></ol><button class="lnk" data-a="pnNo">Not now</button></div>`;
  if(Notification.permission==="denied")return "";
  return `<div class="card pn"><b>🔔 Get ${esc(PS.short)} updates on your phone — free</b><p class="mut">Class changes, reminders and news, right on your lock screen.</p><button class="pbtn" data-a="pnOn">Turn on notifications</button><button class="lnk" data-a="pnNo">Not now</button></div>`}
function home(F){
  return `${pnBox()}${todo(F)}${annBox(F)}${newsBox(F)}${focusBox(F,1)}${(F.kids||[]).map(kidCard).join("")}<h3>This week</h3><div class="card">${weekList(F,6)}</div>`}
function progress(k,K){if(!k)return "";const m={};(k.att||[]).forEach(d=>{const x=d.slice(0,7);(m[x]||(m[x]=[])).push(d)});const all=Object.keys(m).sort().reverse(),mons=ST.attAll?all:all.slice(0,3);
  const yr=new Date().getFullYear()+"",thisYr=(k.att||[]).filter(d=>d.slice(0,4)===yr).length,sinceN=k.since?(k.att||[]).filter(d=>d>=k.since).length:0;
  const mon=x=>`<div class="mon"><b>${pD(x+"-01").toLocaleDateString("en-US",{month:"long",year:x.slice(0,4)!==yr?"numeric":undefined})}</b> <span class="mut small">${m[x].length} class${m[x].length>1?"es":""}</span><div class="dots">${m[x].slice().reverse().map(d=>`<span>${+d.slice(8)}</span>`).join("")}</div></div>`;
  return `${kidTabs(K)}${kidCard(k)}<h3>Attendance</h3><div class="card"><div class="astat"><div><b>${thisYr}</b><span>in ${yr}</span></div><div><b>${k.attN!=null?k.attN:(k.att||[]).length}</b><span>all-time</span></div>${k.since&&k.next?`<div><b>${k.cnt!=null?k.cnt:sinceN}</b><span>since last test</span></div>`:""}</div>
  ${mons.length?mons.map(mon).join("")+(all.length>3?`<button class="lnk" data-a="attAll">${ST.attAll?"Show less":"Show the last 12 months"}</button>`:""):'<p class="mut small">No classes yet.</p>'}</div>
  <h3>Belt history</h3><div class="card">${(k.hist||[]).map((h,i)=>`<div class="li"><span class="bh">${beltBar(h)}${esc(h.n)}${i===0?' <span class="mut small">· now</span>':""}</span><span class="mut small">${fmt(h.d,{month:"short",day:"numeric",year:"numeric"})}</span></div>`).join("")||'<p class="mut small">—</p>'}</div>`}
const AP="By appointment only";
const SCH={2026:{mw:[["3:30–4:10p",["Boost / Private",AP]],["4:10–4:50p","Little Alpha","Alpha Warrior"],["4:55–5:35p","Intermediate","Advanced Plus"],["5:40–6:20p","B.B.C 1","Advanced"],["6:25–7:05p","Alpha Warrior + Little Alpha","Trials"],["7:10–8:00p",["Fitness"]]],
  tt:[["3:30–4:10p",["Boost / Private",AP]],["4:10–4:50p","Alpha Warrior","Little Alpha"],["4:55–5:35p","Advanced","Trials"],["5:40–6:20p","Little Alpha","Alpha Warrior"],["6:25–7:05p","Intermediate","Advanced Plus"],["7:10–8:00p","Teen & Adult","B.B.C 2"]],
  fri:"Friday is for one of these, depending on the week: Poomsae Team practice · Parents’ Night Out · Advanced belt testing · Special events",
  sat:[["9:30–10:10a","Leadership","L.A + A.W"],["10:10–10:50a",["Demonstration Team"]],["10:50–11:00a",["Mentoring Time"]],["11:00–11:40a",["Leadership +"]],["1:30–3:00p",["Birthday Party"]],["TBA",["Black Belt Testing"]]]},
 2027:{mw:[["3:30–4:10p",["Boost / Private",AP]],["4:10–4:50p","Little Alpha","Alpha Warrior"],["4:55–5:35p","Advanced Plus","Trials"],["5:40–6:20p","Intermediate","Advanced"],["6:25–7:05p","Alpha Warrior + Little Alpha","Special Team (coming soon)"],["7:10–8:00p",["B.B.C 1"]]],
  tt:[["3:30–4:10p",["Boost / Private",AP]],["4:10–4:50p","Alpha Warrior","Little Alpha"],["4:55–5:35p","Advanced","Intermediate"],["5:40–6:20p","Little Alpha","Alpha Warrior"],["6:25–7:05p","Trials","Advanced Plus"],["7:10–8:00p","Teen & Adult","B.B.C 2"]],
  fri:[["4:00–6:00p","Beast Poomsae Team","Special Team (coming soon)"]],
  sat:[["9:30–10:10a","Leadership","L.A + A.W"],["10:10–10:50a",["Demonstration Team"]],["10:50–11:00a",["Mentoring Time"]],["11:00–11:40a",["Leadership +"]],["1:30–3:00p",["Birthday Party"]],["TBA",["Black Belt Testing"]]]}};
const short=p=>({"Alpha Intermediate":"Intermediate","Alpha Advanced":"Advanced","Alpha Advanced Plus":"Advanced Plus","Black Belt Club":"B.B.C","Little Alpha":"Little Alpha","Alpha Warrior":"Alpha Warrior","Teen & Adult":"Teen & Adult","Fitness":"Fitness"})[p]||p;
const mine=(cell,F)=>(F.kids||[]).some(k=>{const sp=short(k.prog);return sp&&(cell===sp||(sp==="B.B.C"&&cell.startsWith("B.B.C"))||cell.split(" + ").includes(sp))});
function schedTable(rows,F){return `<table class="sch"><thead><tr><th>Time</th><th>Mat 1</th><th>Mat 2</th></tr></thead><tbody>${rows.map(r=>{const c=x=>`<td class="${x==="Trials"?"tr":""}${mine(x,F)?" me":""}">${esc(x)}</td>`;return Array.isArray(r[1])?`<tr><td class="t">${r[0]}</td><td colspan="2" class="${mine(r[1][0],F)?"me":""}">${esc(r[1][0])}${r[1][1]?`<small>${esc(r[1][1])}</small>`:""}</td></tr>`:`<tr><td class="t">${r[0]}</td>${c(r[1])}${c(r[2])}</tr>`}).join("")}</tbody></table>`}
const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const tShort=hm=>{const [h,m]=String(hm||"").split(":").map(Number);return isNaN(h)?"":(h%12||12)+":"+String(m||0).padStart(2,"0")+(h<12?"a":"p")};
function schedGen(F){const C=PS.cls||[],days=[1,2,3,4,5,6,0].filter(d=>C.some(c=>c.d===d));if(!days.length)return `<h3>🗓️ Class schedule</h3><div class="card"><p class="small mut" style="margin:0">The class schedule is coming soon.</p></div>`;
  const td=new Date().getDay(),d=days.includes(+ST.sd)?+ST.sd:days.includes(td)?td:days[0],mats=C.some(c=>c.m>1),progs=new Set((F.kids||[]).map(k=>k.prog));
  const L=C.filter(c=>c.d===d).sort((a,b)=>a.s.localeCompare(b.s)||a.m-b.m);
  return `<h3>🗓️ Class schedule</h3><div class="dtabs">${days.map(x=>`<button data-a="sd" data-d="${x}" class="${x===d?"on":""}">${DN[x]}</button>`).join("")}</div>
  <div class="card schc"><table class="sch"><tbody>${L.map(c=>`<tr><td class="t">${tShort(c.s)}–${tShort(c.e)}</td><td class="${(c.p||[]).some(x=>progs.has(x))?"me":""}">${esc(c.n||(c.p||[]).join(" + ")||"Class")}${mats?`<small>Mat ${c.m}</small>`:""}</td></tr>`).join("")}</tbody></table></div>${(F.kids||[]).length?'<p class="small mut" style="margin:-4px 2px 0">Your kids’ classes are highlighted.</p>':""}`}
function schedBox(F){if(GEN())return schedGen(F);const y=ST.sy||(today()>="2027-01-01"?"2027":"2026"),d=ST.sd||({1:"mw",3:"mw",2:"tt",4:"tt",5:"fri",6:"sat"}[new Date().getDay()]||"mw"),S=SCH[y],v=S[d];
  return `<h3>🗓️ Class schedule</h3><div class="seg2">${["2026","2027"].map(x=>`<button data-a="sy" data-y="${x}" class="${x===y?"on":""}">${x}${x==="2027"?" · from Jan":""}</button>`).join("")}</div>
  <div class="dtabs">${[["mw","Mon / Wed"],["tt","Tue / Thu"],["fri","Fri"],["sat","Sat"]].map(([k,l])=>`<button data-a="sd" data-d="${k}" class="${k===d?"on":""}">${l}</button>`).join("")}</div>
  <div class="card schc">${typeof v==="string"?`<p class="small" style="margin:0">${esc(v)}</p>`:schedTable(v,F)}</div>${(F.kids||[]).length?'<p class="small mut" style="margin:-4px 2px 0">Your kids’ classes are highlighted.</p>':""}`}
function focusBox(F,mini){if(GEN())return "";const st=wst(F),w=st.cur,nx=st.next;if(st.skip)return `${mini?"":"<h3>🎯 Training focus</h3>"}<div class="card focus${mini?" mini":""}" data-a="tab" data-t="schedule"><div class="fnow"><small>🎯 Holiday week · no curriculum</small><b>Enjoy the break!</b><span>When classes resume: Week ${nx} · ${esc(VWNAME[nx])}</span></div></div>`;if(mini)return `<div class="card focus mini" data-a="tab" data-t="schedule"><div class="fnow"><small>🎯 Training focus · Week ${w} of 8</small><b>${esc(VWNAME[w])}</b><span>Next week: ${esc(VWNAME[nx])}</span></div></div>`;return `<h3>🎯 Training focus</h3><div class="card focus"><div class="fnow"><small>This week · Week ${w} of 8</small><b>${esc(VWNAME[w])}</b><span>Next: ${esc(VWNAME[nx])}</span></div><div class="fgrid">${[1,2,3,4,5,6,7,8].map(i=>`<span class="${i===w?"cur":i===nx?"nx":""}"><i>${i}</i>${esc(VWNAME[i])}</span>`).join("")}</div><p class="small mut" style="margin:8px 0 0">8-week cycle ending in belt testing. Weeks run Sunday–Saturday; Thanksgiving week and Winter Break are skipped.</p></div>`}
function newsBox(F){if(GEN()&&!F.news)return "";const u=F.news||"https://alphamartialarts.github.io/alpha-weekly/";return `<a class="news" href="${esc(u)}" target="_blank" rel="noopener"><span class="nwk">ALPHA WEEKLY</span><b>This week at Alpha</b><span class="nsub">Events, belt testing & news</span><span class="ngo">Read the newsletter →</span></a>`}
function schedule(F){const K=F.kids||[];
  return `<div class="card">${weekList(F)}</div>${schedBox(F)}${focusBox(F)}
  ${(F.ev||[]).length?`<h3>Coming up at ${esc(PS.short)}</h3><div class="card">${F.ev.map(e=>`<div class="li"><span>🎉 ${esc(e.n)}</span><span class="mut small">${fmt(e.d,{weekday:"short",month:"short",day:"numeric"})}${e.t?" · "+t12(e.t):""}</span></div>`).join("")}</div>`:""}`}
function more(F){const K=F.kids||[];
  const bills=K.flatMap(k=>(k.inv||[]).map(i=>`<div class="li"><span>#${i.no} · ${esc(i.t)} <span class="mut">(${esc(k.first)})</span></span><b class="red">${money(i.left)}</b></div>`)).join("");
  const cr=K.reduce((a,k)=>a+(+k.credit||0),0);
  const agr=K.flatMap(k=>(k.agr||[]).map(a=>a.u?`<a class="li lk" href="${esc(a.u)}"><span>${esc(a.t)} <span class="mut">(${esc(k.first)})</span></span><span class="tag r">Sign</span></a>`:`<div class="li"><span>${esc(a.t)} <span class="mut">(${esc(k.first)})</span></span><span class="tag g">Signed</span></div>`)).join("");
  const plans=K.filter(k=>k.plan).map(k=>{const p=k.plan;return `<div class="li"><span><b>${esc(k.first)}</b> · ${esc(p.n)}<br><span class="mut small">${p.dual?`${money(p.bank)}/mo bank (ACH) · ${money(p.card)}/mo card`:`${money(p.bank)}/mo`}</span></span>${p.dual?`<span class="tag ${p.by==="ach"?"g":""}">${p.by==="ach"?"Bank":"Card"}</span>`:""}</div>`}).join("");
  const dual=K.some(k=>k.plan&&k.plan.dual&&k.plan.by==="card");
  return `<h3>💳 Billing</h3><div class="card">${plans}${bills||'<p class="mut small" style="margin:0">Nothing due. 🎉</p>'}${dual?'<p class="small" style="margin:8px 0 0;color:var(--ok)">💡 Bank autopay (ACH) has the lower price.</p>':""}<button class="pbtn" data-a="paySet" style="margin-top:10px;width:100%">💳 Set up or update payment method</button><p class="mut small" style="margin:6px 0 0">Opens Stripe’s secure page. ${esc(PS.short)} never sees your card or bank number.</p>${cr>0?`<div class="li"><span>Credit</span><b class="ok">${money(cr)}</b></div>`:""}</div>
  <h3>📄 Agreements</h3><div class="card">${agr||'<p class="mut small" style="margin:0">No agreements yet.</p>'}</div>
  <h3>📞 Contact ${esc(PS.short)}</h3><div class="card"><a class="li lk" href="tel:${esc(PS.phone.replace(/[^\d+]/g,""))}"><span>Call ${esc(PS.phone)}</span><span>›</span></a><a class="li lk" href="mailto:${esc(PS.email)}"><span>Email ${esc(PS.email)}</span><span>›</span></a><div class="li"><span class="mut small">${esc([PS.street,PS.city].filter(Boolean).join(", "))}</span></div></div>
  <h3>👤 Account</h3><div class="card"><div class="li"><span class="small">Signed in as <b>${esc(ST.user.email||"")}</b></span></div><a class="li lk" href="#" data-a="reset"><span>Change password</span><span>›</span></a><a class="li lk" href="#" data-a="out"><span style="color:#b42318">Sign out</span><span>›</span></a></div>`}
/* ---------- announcements: every email and phone notice the school sent this family (pnote, written by Kickly's server) ---------- */
const nKey=()=>"alphaFam.nseen."+TEN+((ST.link&&ST.link.fam)||"");
const nSeen=()=>{try{return +localStorage.getItem(nKey())||0}catch(e){return 0}};
const nNew=()=>(ST.notes||[]).filter(n=>n.at>nSeen()).length;
function nMarkSeen(){if(ST.nSeen0==null)ST.nSeen0=nSeen();const top=Math.max(0,...(ST.notes||[]).map(n=>n.at));try{if(top>ST.nSeen0)localStorage.setItem(nKey(),String(top))}catch(e){}}
function nStart(fam){if(ST.nun)return;ST.nun=live(FB.fs.query(FB.fs.collection(FB.db,TEN+"pnote"),FB.fs.where("fams","array-contains",fam)),d=>{const v=d.data();return {id:d.id,at:+v.at||0,s:v.s||"",n:v.n||"",h:v.h||"",f:v.f||"",fu:v.fu||"",t:v.t||""}},
  L=>{ST.notes=L.sort((a,b)=>b.at-a.at).slice(0,150);if(!ST.fam)return;if(ST.tab==="news"){nMarkSeen();const y=scrollY;draw();scrollTo(0,y)}else if(ST.tab==="home"){const y=scrollY;draw();scrollTo(0,y)}else bellUpd()})}
function bellBtn(){const n=nNew();return `<button class="bell${ST.tab==="news"?" on":""}" data-a="tab" data-t="news" aria-label="Announcements${n?` (${n} new)`:""}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-1.7 1.7A1 1 0 0 0 4 19.4h16a1 1 0 0 0 .7-1.7Z"/></svg>${n?`<i>${n>9?"9+":n}</i>`:""}</button>`}
function bellUpd(){const b=document.querySelector(".top .bell");if(b)b.outerHTML=bellBtn()}
/* fill the per-family words the email used ({parent_name}, {first_name}) */
function nTok(t,F){const kids=(F.kids||[]).map(k=>k.first).filter(Boolean),fn=kids.length>1?kids.slice(0,-1).join(", ")+" & "+kids[kids.length-1]:kids[0]||"your child";
  const pn=((F.parents||{})[(ST.user.email||"").toLowerCase()])||(ST.user.displayName||"").split(" ")[0]||"there";
  return String(t||"").replace(/\{first_name\}/g,esc(fn)).replace(/\{parent_name\}/g,esc(pn)).replace(/\{(\w+)\}/g,"")}
/* the email body is HTML from the school: keep simple formatting, drop anything active */
function nSafe(h){const box=new DOMParser().parseFromString("<div>"+h+"</div>","text/html").body.firstChild;if(!box)return "";
  const OK=/^(P|BR|B|STRONG|I|EM|U|S|UL|OL|LI|A|H1|H2|H3|H4|DIV|SPAN|BLOCKQUOTE|IMG|HR|TABLE|THEAD|TBODY|TR|TD|TH|SMALL|SUP|SUB|FONT|CENTER)$/,DROP=/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|TEXTAREA|SELECT|LINK|META|SVG|MATH|VIDEO|AUDIO|NOSCRIPT|TEMPLATE)$/;
  [...box.querySelectorAll("*")].forEach(el=>{if(!el.isConnected)return;if(DROP.test(el.tagName))return el.remove();if(!OK.test(el.tagName))return el.replaceWith(...el.childNodes);
    [...el.attributes].forEach(a=>{const n=a.name.toLowerCase(),v=a.value.trim();const keep=(el.tagName==="A"&&n==="href"&&/^(https?:|mailto:|tel:)/i.test(v))||(el.tagName==="IMG"&&n==="src"&&/^(https:|data:image\/(png|jpe?g|gif|webp);)/i.test(v))||(el.tagName==="IMG"&&n==="alt")||((el.tagName==="TD"||el.tagName==="TH")&&n==="colspan")||(n==="style"&&!/url\(|expression|position|behavior/i.test(v));if(!keep)el.removeAttribute(a.name)});
    if(el.tagName==="A"){el.setAttribute("target","_blank");el.setAttribute("rel","noopener")}});return box.innerHTML}
const nTxt=(n,F)=>{if(n.n)return n.n;const d=document.createElement("div");d.innerHTML=nSafe(nTok(n.h,F));return (d.textContent||"").replace(/\s+/g," ").trim()};
function nWhen(at,long){const d=new Date(at),t=d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}),day=ymd(d),y=ymd(new Date(Date.now()-864e5));
  if(day===today())return "Today · "+t;if(day===y)return "Yesterday"+(long?" · "+t:"");return d.toLocaleDateString("en-US",{weekday:long?"short":undefined,month:"short",day:"numeric",year:d.getFullYear()!==new Date().getFullYear()?"numeric":undefined})+(long?" · "+t:"")}
const nIc=n=>{const x=(n.s+" "+n.n).toLowerCase();return /test|belt/.test(x)?"🥋":/cancel|closed|closure|no class|weather/.test(x)?"⚠️":/camp|outing|party|night out|event|seminar|tournament|invite/.test(x)?"🎉":/tuition|payment|invoice|bill|fee/.test(x)?"💳":/schedule|change|time/.test(x)?"🗓️":"📣"};
function annBox(F){const L=ST.notes||[];if(!L.length)return "";const seen=nSeen(),nw=L.filter(n=>n.at>seen).length,top=L.slice(0,2);
  return `<div class="ann"><div class="annhd"><b>📣 Announcements</b>${nw?`<span class="tag r">${nw} new</span>`:""}<button class="lnk" data-a="tab" data-t="news">See all ›</button></div>
  ${top.map(n=>`<button class="annrow" data-a="nGo" data-id="${esc(n.id)}"><span class="nic">${nIc(n)}</span><span class="nmid"><b>${n.at>seen?'<i class="ndot"></i>':""}${esc(nTok(n.s||n.t,F)||"Notice")}</b><small>${esc(nTxt(n,F).slice(0,110))}</small></span><span class="nwhen">${nWhen(n.at)}</span></button>`).join("")}</div>`}
function newsView(F){const L=ST.notes;if(L==null)return '<p class="mut small" style="text-align:center;margin:30px 0">Loading…</p>';
  if(!L.length)return `<div class="card nempty"><div class="nbig">📣</div><b>No announcements yet</b><p class="mut small">Emails and notices from ${esc(PS.short)} will show up here, so you can always find them again.</p></div>`;
  const seen=ST.nSeen0!=null?ST.nSeen0:nSeen(),O=ST.nOpen||(ST.nOpen=new Set()),G=[];let cur=null;
  L.forEach(n=>{const d=new Date(n.at),k=n.at>seen?"New":d.getFullYear()+"-"+d.getMonth();if(!cur||cur.k!==k){cur={k,l:k==="New"?"New":d.toLocaleDateString("en-US",{month:"long",year:d.getFullYear()!==new Date().getFullYear()?"numeric":undefined}),L:[]};G.push(cur)}cur.L.push(n)});
  return `<p class="mut small nhint">Every email and notice from ${esc(PS.short)}, newest first. Tap one to read it.</p>${G.map(g=>`<h3 class="nmon">${esc(g.l)}${g.k==="New"?` <span class="tag r">${g.L.length}</span>`:""}</h3>${g.L.map(n=>{const op=O.has(n.id),nw=n.at>seen;
    return `<div class="card ncard${op?" open":""}${nw?" new":""}" id="n_${esc(n.id)}"><button class="nhead" data-a="nOpen" data-id="${esc(n.id)}" aria-expanded="${op}"><span class="nic">${nIc(n)}</span><span class="nmid"><b>${esc(nTok(n.s||n.t,F)||"Notice")}</b><small>${nWhen(n.at,1)}${n.fu?" · 📎":""}</small></span><span class="nchev">›</span></button>
    ${op?`<div class="nbody">${n.n&&n.s?`<div class="nsms">🔔 ${esc(n.n)}</div>`:""}${n.h?`<div class="nhtml">${nSafe(nTok(n.h,F))}</div>`:n.s?"":`<p>${esc(n.n)}</p>`}${n.fu?`<a class="nfile" href="${esc(n.fu)}" target="_blank" rel="noopener">📎 ${esc(n.f||"Attachment")}</a>`:""}</div>`:`<p class="nprev">${esc(nTxt(n,F).slice(0,160))}</p>`}</div>`}).join("")}`).join("")}
  <p class="mut small" style="text-align:center;margin:14px 0 4px">Questions? <a href="tel:${esc(PS.phone.replace(/[^\d+]/g,""))}">Call ${esc(PS.phone)}</a></p>`}
/* ---------- videos ---------- */
const VTOP={poomsae:"Poomsae (forms)",oss:"One-step sparring",sparring:"Sparring",ht:"Hand techniques",sd:"Self-defense",td:"Target drills",kicks:"Kicks",falling:"Falling techniques",review:"Review & testing",other:"Other"};
const VWEEK={1:["oss","sparring"],2:["ht","sd"],3:["poomsae","td"],4:["oss","sparring"],5:["ht","sd"],6:["poomsae","td"],7:["falling"],8:["review"]};
const VWNAME={1:"One Step Sparring & Sparring",2:"Hand Technique & Self Defense",3:"Poomsae & Target Drill",4:"One Step Sparring & Sparring",5:"Hand Technique & Self Defense",6:"Poomsae & Target Drill",7:"Falling Technique",8:"Review & Belt Testing"};
const ytId=u=>{const m=String(u||"").match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);return m?m[1]:""};
const CYC_SKIP=["2026-11-23","2026-12-21","2026-12-28"];
function cycSt(anchorYmd,ymd,extra){const dn=x=>{const p=x.split("-");return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)},SK=CYC_SKIP.concat(extra||[]).map(dn),A=dn(anchorYmd),t=dn(ymd),dow=new Date(t*864e5).getUTCDay(),mon=dow===0?t+1:t-(dow-1),
  idx=m=>{const w=Math.round((m-A)/7),sk=SK.filter(s=>s>=A&&s<m).length;return(((w-sk)%8)+8)%8+1};let nm=mon+7;while(SK.includes(nm))nm+=7;
  return SK.includes(mon)?{skip:true,cur:0,next:idx(nm)}:{skip:false,cur:idx(mon),next:idx(nm)}}
const wst=F=>cycSt(F.cyc0||"2026-10-19",today(),F.skipw);const week=F=>wst(F).cur;
const live=(q,map,cb)=>{const M=new Map();return FB.fs.onSnapshot(q,s=>{s.docChanges().forEach(x=>{if(x.type==="removed")M.delete(x.doc.id);else{const v=map(x.doc);if(v)M.set(x.doc.id,v)}});cb([...M.values()])},()=>{})};
function vStart(fam){if(!ST.vun)ST.vun=live(FB.fs.collection(FB.db,TEN+"pvideos"),d=>{try{return JSON.parse(d.data().j)}catch(e){return null}},L=>{ST.vids=L;if(ST.fam&&ST.tab==="videos")draw()});
  if(!ST.pun)ST.pun=live(FB.fs.query(FB.fs.collection(FB.db,TEN+"practice"),FB.fs.where("fam","==",fam)),d=>Object.assign({id:d.id},d.data()),L=>{ST.prac=L;if(ST.fam&&ST.tab==="videos")draw()})}
const pracOf=(k,vid)=>ST.prac.filter(p=>p.kid===k.id&&(!vid||p.vid===vid));
const streak=k=>{const days=new Set(pracOf(k).map(p=>p.d));let n=0,d=new Date();if(!days.has(ymd(d)))d.setDate(d.getDate()-1);while(days.has(ymd(d))){n++;d.setDate(d.getDate()-1)}return n};
function vRow(v,k,lock){const id=ytId(v.url),done=pracOf(k,v.id).some(p=>p.d===today()),n=pracOf(k,v.id).length;
  return lock?"":`<a class="vrow" href="#" data-a="vopen" data-id="${esc(v.id)}"><span class="vth" style="${id?`background-image:url(https://i.ytimg.com/vi/${id}/mqdefault.jpg)`:""}"><i>▶</i></span><span class="vt"><b>${esc(v.title)}</b><small>${esc(VTOP[v.topic]||"")}${n?` · practiced ${n}×`:""}</small></span><span class="ck${done?" on":""}">${done?"✓":""}</span></a>`}
const VLV=[["la","Little Alpha","Little Alpha"],["aw","Alpha Warrior","Alpha Warrior"],["int","Alpha Warrior INT","Alpha Intermediate"],["adv","Alpha Warrior ADV","Alpha Advanced"],["advp","Alpha Warrior ADV Plus","Alpha Advanced Plus"],["bbc","Alpha Black Belt Club","Black Belt Club"]],VLC={la:"#f25c2a",aw:"#e0b400",int:"#046b3a",adv:"#d1222b",advp:"#7b3f98",bbc:"#1e1e1e"};
const VL=()=>GEN()?PS.lv.map(n=>["p:"+n,n,n]):VLV;
const lvName=k=>(VL().find(x=>x[0]===k)||[,k])[1],lvOfProg=p=>(VL().find(x=>x[2]===p||x[1]===p)||[])[0]||"";
function videos(k,K,F){if(!k)return "";const V=ST.vids,w=week(F),me=lvOfProg(k.prog),mi=VL().findIndex(x=>x[0]===me);
  const at=l=>V.filter(v=>(v.lv||[]).includes(l)),all=V.filter(v=>!(v.lv||[]).length);
  /* Access builds up: Little Alpha sees only Little Alpha; from Alpha Warrior up, each level also sees every level below it (not Little Alpha). */
  const low=GEN()?(mi<0?[]:VL().slice(0,mi).map(x=>x[0])):me==="la"||mi<0?[]:VLV.slice(1,mi).map(x=>x[0]);
  const now=me?[...at(me),...all.filter(v=>!at(me).includes(v))]:all,nk="",nxt=[],
    rev=low.length?V.filter(v=>(v.lv||[]).some(l=>low.includes(l))&&!now.includes(v)):[];
  const others=me?[]:VL().map(([l,n])=>[n,at(l)]).filter(x=>x[1].length);
  const seen=new Set([...now,...nxt,...rev,...others.flatMap(x=>x[1])]),locked=V.filter(v=>!seen.has(v)).length;
  const wk=w?VWEEK[w]:[],focus=now.filter(v=>wk.includes(v.topic)),done=now.filter(v=>pracOf(k,v.id).length).length,st=streak(k);
  const dot=l=>`<span class="lvdot" style="background:${VLC[l]}"></span>`;
  const sec=(t,L,tag)=>L.length?`<h3>${t}${tag||""}</h3><div class="card">${L.map(v=>vRow(v,k)).join("")}</div>`:"";
  return `${kidTabs(K)}<div class="card wk">${w?`<b>This week · Week ${w} of 8</b><div class="small">${esc(VWNAME[w])}</div>`:`<b>${esc(k.first)}’s practice videos</b>`}<div class="prog"><i style="width:${now.length?Math.round(done/now.length*100):0}%"></i></div><div class="small mut">${me?esc(lvName(me))+" · ":""}${done} of ${now.length} practiced${st?` · 🔥 ${st}-day streak`:""}</div></div>
  ${!V.length?`<div class="card"><p class="mut small" style="margin:0">${esc(PS.short)} is adding practice videos — check back soon!</p></div>`:""}
  ${sec("⭐ This week",focus)}${sec(me?`${dot(me)} ${esc(lvName(me))}`:"For everyone",now.filter(v=>!focus.includes(v)))}${sec(nk?`${dot(nk)} ${esc(lvName(nk))} · next level`:"",nxt,' <span class="tag y">Preview</span>')}${low.slice().reverse().map(l=>sec(`↩ ${dot(l)} ${esc(lvName(l))}`,rev.filter(v=>(v.lv||[]).includes(l)&&!(v.lv||[]).some(x=>low.indexOf(x)>low.indexOf(l))))).join("")}
  ${others.map(([n,L])=>sec(esc(n),L)).join("")}
  ${locked?`<div class="card lockc">🔒 ${locked} more video${locked>1?"s":""} unlock at higher levels</div>`:""}`}
function player(k,K){const v=ST.vids.find(x=>x.id===ST.vid);if(!v){ST.vid=null;return videos(k,K,ST.fam)}const id=ytId(v.url),done=pracOf(k,v.id).some(p=>p.d===today()),st=streak(k);
  return `<div class="vplay">${id?`<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1" title="${esc(v.title)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`:`<a href="${esc(v.url)}" target="_blank" rel="noopener">Open video</a>`}</div>
  <h2 class="vtitle">${esc(v.title)}</h2><div class="small mut">${esc(VTOP[v.topic]||"")}</div>${v.desc?`<p>${esc(v.desc)}</p>`:""}
  ${K.length>1?`<div class="kids" style="margin-top:12px">${K.map((x,i)=>`<button data-a="kid" data-i="${i}" class="${i===ST.kid?"on":""}">${esc(x.first)}</button>`).join("")}</div>`:""}
  <button class="pbtn ${done?"done":""}" data-a="prac" data-id="${esc(v.id)}">${done?`✓ ${esc(k.first)} practiced today`:`✓ ${esc(k.first)} practiced this today`}</button>
  <p class="small mut" style="text-align:center">${st?`🔥 ${st}-day practice streak · `:""}Practiced ${pracOf(k,v.id).length}× · your instructors can see this</p>`}
async function practice(b){const F=ST.fam,k=(F.kids||[])[ST.kid],vid=b.dataset.id,id=`${ST.link.fam}_${k.id}_${today()}_${vid}`;b.disabled=true;
  try{const had=ST.prac.find(p=>p.id===id);if(had){await FB.fs.deleteDoc(doc("practice",id))}else{await FB.fs.setDoc(doc("practice",id),{fam:ST.link.fam,kid:k.id,vid,d:today(),at:Date.now(),uid:ST.user.uid});if(navigator.vibrate)navigator.vibrate(20)}}catch(e){alert("Couldn’t save. Please try again.")}b.disabled=false}
/* ---------- actions ---------- */
/* profile photo: square-crop the picture, shrink it, and send it to the dojang (Kickly puts it on the student's profile) */
async function kidPhoto(kid,file){if(!file||!/^image\//.test(file.type||"image/"))return alert("Please choose a photo.");
  const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const Z=320,m=Math.min(img.naturalWidth,img.naturalHeight),c=document.createElement("canvas");c.width=c.height=Z;
    c.getContext("2d").drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,Z,Z);const data=c.toDataURL("image/jpeg",.85);
    await FB.fs.setDoc(doc("pphoto",kid),{fam:ST.link.fam,kid,img:data,uid:ST.user.uid,at:Date.now()});(ST.ph||(ST.ph={}))[kid]=data;draw();alert("Photo updated! 📷")}
  catch(x){console.warn(x);alert("Couldn’t update the photo. Please try another picture.")}finally{URL.revokeObjectURL(url)}}
document.addEventListener("change",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.kph){const f=t.files&&t.files[0];t.value="";if(f)kidPhoto(t.dataset.kph,f)}});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
  if(a==="tab"){if(b.tagName==="A")e.preventDefault();ST.tab=b.dataset.t;ST.vid=null;ST.nSeen0=null;if(ST.tab==="news")nMarkSeen();else if(location.hash==="#news")history.replaceState(null,"",location.pathname+location.search);draw()}
  else if(a==="nOpen"){const id=b.dataset.id,O=ST.nOpen||(ST.nOpen=new Set());O.has(id)?O.delete(id):O.add(id);const y=scrollY;draw();scrollTo(0,y)}
  else if(a==="nGo"){e.preventDefault();ST.tab="news";ST.nSeen0=null;(ST.nOpen||(ST.nOpen=new Set())).add(b.dataset.id);nMarkSeen();draw();const c=document.getElementById("n_"+b.dataset.id);if(c)c.scrollIntoView({block:"start"})}
  else if(a==="pnNo"){try{localStorage.setItem("alphaFam.pushNo","1")}catch(x){}draw()}
  else if(a==="pnOn"){b.disabled=true;b.textContent="Turning on…";try{const p=await Notification.requestPermission();if(p!=="granted"){alert("Notifications are blocked. You can allow them for this site in your phone’s settings.");draw();return}
    await pnReg();localStorage.setItem("alphaFam.push","1");draw();alert("Notifications are on! 🎉")}catch(x){console.warn(x);b.disabled=false;b.textContent="Turn on notifications";alert("Couldn’t turn on notifications on this device.")}}
  else if(a==="vopen"){e.preventDefault();ST.vid=b.dataset.id;draw()}
  else if(a==="vback"){e.preventDefault();ST.vid=null;draw()}
  else if(a==="prac"){e.preventDefault();practice(b)}
  else if(a==="kid"){ST.kid=+b.dataset.i;draw()}
  else if(a==="attAll"){ST.attAll=!ST.attAll;const y=scrollY;draw();scrollTo(0,y)}
  else if(a==="paySet"){b.disabled=true;b.textContent="Opening…";try{const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const fn=await import(base+"firebase-functions.js");const r=await fn.httpsCallable(fn.getFunctions(FB.ap,"us-central1"),"portalPayLink")({});location.href=r.data.url}catch(e){b.disabled=false;b.textContent="💳 Set up or update payment method";alert("Couldn’t open the payment page. Please call (925) 895-9337.")}}
  else if(a==="sy"){ST.sy=b.dataset.y;const y=scrollY;draw();scrollTo(0,y)}
  else if(a==="sd"){ST.sd=b.dataset.d;const y=scrollY;draw();scrollTo(0,y)}
  else if(a==="out"||a==="toLogin"){e.preventDefault();if(ST.un)ST.un();ST.un=null;[ST.vun,ST.pun,ST.nun].forEach(u=>{try{u&&u()}catch(x){}});ST.vun=ST.pun=ST.nun=null;ST.notes=null;ST.vids=[];ST.prac=[];ST.vid=null;ST.fam=null;ST.inv=null;history.replaceState(null,"",location.pathname);await FB.au.signOut(FB.auth);loginView()}
  else if(a==="google"){e.preventDefault();const er=$("#er");b.classList.add("busy");try{const p=new FB.au.GoogleAuthProvider();if(ST.inv)p.setCustomParameters({login_hint:ST.inv.email});await FB.au.signInWithPopup(FB.auth,p)}catch(x){if(ST.inv&&x&&x.msg)return inviteErr(x);if(er)er.textContent=errMsg(x)}b.classList.remove("busy")}
  else if(a==="forgot"||a==="reset"){e.preventDefault();const em=a==="reset"?ST.user.email:(document.querySelector('#lf [name=e]')||{}).value;if(!em){$("#er").textContent="Type your email above first.";return}
    try{await FB.au.sendPasswordResetEmail(FB.auth,em)}catch(x){}const m=`If ${em} has an account, a reset link is on its way. Check your email.`;if($("#er"))$("#er").textContent=m;else alert(m)}});
document.addEventListener("submit",async e=>{const f=e.target;e.preventDefault();const er=$("#er"),btn=f.querySelector(".pbtn");const busy=x=>{if(btn){btn.disabled=x;btn.textContent=x?"Please wait…":btn.dataset.l||btn.textContent}};if(btn&&!btn.dataset.l)btn.dataset.l=btn.textContent;
  if(f.id==="lf"){busy(true);try{await FB.au.signInWithEmailAndPassword(FB.auth,f.e.value.trim(),f.p.value)}catch(x){er.textContent=errMsg(x);busy(false)}}
  if(f.id==="sf"){const p=f.p.value;if(p.length<8)return er.textContent="Use at least 8 characters.";if(p!==f.p2.value)return er.textContent="The two passwords don’t match.";busy(true);
    try{await FB.au.createUserWithEmailAndPassword(FB.auth,ST.inv.email,p)}catch(x){if(x&&x.code==="auth/email-already-in-use"){try{await FB.au.signInWithEmailAndPassword(FB.auth,ST.inv.email,p);return}catch(y){er.textContent="This email already has an account. Enter that password, or use “Forgot password?” on the sign-in page.";busy(false);return}}er.textContent=errMsg(x);busy(false)}}});
addEventListener("hashchange",()=>{if(location.hash==="#news"&&ST.fam&&ST.tab!=="news"){ST.tab="news";ST.vid=null;nMarkSeen();draw()}});
/* ---------- start ---------- */
(async()=>{try{await fb()}catch(e){app().innerHTML=shell("<h1>Can’t connect</h1><p>Check the internet and reload.</p>");return}
  const m=location.hash.match(/^#i=([\w-]+)/);if(m){await new Promise(r=>{const un=FB.au.onAuthStateChanged(FB.auth,()=>{un();r()})});await inviteView(m[1])}
  FB.au.onAuthStateChanged(FB.auth,u=>{if(u)signedIn(u);else if(!ST.inv)loginView()})})();
})();
(()=>{const mine=((document.querySelector('script[src^="portal.js"]')||{}).getAttribute?.("src")||"").split("v=")[1];if(!mine)return;let shown=false;
  const check=async()=>{if(shown||document.visibilityState!=="visible")return;try{const r=await fetch("version.txt?t="+Date.now(),{cache:"no-store"});const v=(await r.text()).trim();if(v&&v!==mine){shown=true;const b=document.createElement("button");b.className="updbar";b.textContent="✨ Updated — tap to refresh";b.onclick=()=>location.reload();document.body.appendChild(b)}}catch(e){}};
  setInterval(check,3*60*1000);document.addEventListener("visibilitychange",check)})();
