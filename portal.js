/* Alpha Family Portal — parents see only their own kids. Data comes from fam/{id}, written by AMA Hub. */
(()=>{
const FBV="10.12.2",HUB="https://alphamartialarts.github.io/ama-hub/";
let FB=null,ST={user:null,link:null,fam:null,tab:"home",kid:0,un:null};
const $=s=>document.querySelector(s),app=()=>$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pD=s=>{const [y,m,d]=String(s).slice(0,10).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>ymd(new Date());
const fmt=(s,o)=>s?pD(s).toLocaleDateString("en-US",o||{month:"short",day:"numeric"}):"";
const t12=hm=>{if(!hm)return"";const [h,m]=hm.split(":").map(Number);return (h%12||12)+":"+String(m).padStart(2,"0")+(h<12?" AM":" PM")};
const money=n=>"$"+(+n||0).toFixed(2);
const beltBar=b=>b?`<span class="belt" style="background:${b.c2?`linear-gradient(90deg,${b.c} 0 42%,${b.c2} 42% 58%,${b.c} 58%)`:b.c}"></span>`:"";
const errMsg=e=>({"auth/invalid-credential":"Wrong email or password.","auth/wrong-password":"Wrong email or password.","auth/user-not-found":"Wrong email or password.","auth/email-already-in-use":"This email already has an account — enter its password below.","auth/weak-password":"Use at least 8 characters.","auth/too-many-requests":"Too many tries. Please wait a few minutes.","auth/network-request-failed":"No internet connection.","auth/invalid-email":"Please check the email address.","auth/popup-closed-by-user":"Google sign-in was closed.","auth/popup-blocked":"Your browser blocked the Google window. Please allow pop-ups and try again."}[e&&e.code]||"Something went wrong. Please try again.");
async function fb(){if(FB)return FB;const base=window.AMA_FB_BASE||`https://www.gstatic.com/firebasejs/${FBV}/`;const [a,au,fs]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
  const ap=a.initializeApp(window.AMA_FB);FB={au,fs,auth:au.getAuth(ap),db:fs.getFirestore(ap)};return FB}
const doc=(c,id)=>FB.fs.doc(FB.db,c,id);
const shell=(inner,cls)=>`<div class="gate ${cls||""}"><div class="ghd"><img src="logo.png" alt="Alpha Martial Arts"></div><div class="gin">${inner}</div><p class="foot">Alpha Martial Arts · (925) 895-9337</p></div>`;
const gBtn=`<button class="gbtn" data-a="google"><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>`;
/* ---------- screens ---------- */
function loginView(msg){app().innerHTML=shell(`<h1>Alpha Family Portal</h1><p class="mut">Belt progress, schedule, bookings and more.</p>
  <form id="lf" class="f"><label>Email<input name="e" type="email" autocomplete="username" required></label><label>Password<input name="p" type="password" autocomplete="current-password" required></label><p class="err" id="er">${esc(msg||"")}</p><button class="pbtn">Sign in</button></form>
  <div class="or"><span>or</span></div>${gBtn}<p class="small"><a href="#" data-a="forgot">Forgot password?</a></p><p class="small mut">New here? Use the invite link Alpha emailed you.</p>`)}
async function inviteView(tk){app().innerHTML=shell('<p class="mut">Checking your invite…</p>');let v=null;try{const s=await FB.fs.getDoc(doc("pinv",tk));v=s.exists()?s.data():null}catch(e){}
  if(!v||v.used||v.exp<Date.now()){app().innerHTML=shell(`<h1>This invite link has expired</h1><p>Invite links work once and for 7 days. Please ask Alpha to send a new one, or sign in if you already made an account.</p><button class="pbtn" data-a="toLogin">Sign in</button>`);return}
  ST.inv={tk,email:v.email,fam:v.fam};
  app().innerHTML=shell(`<h1>Welcome to Alpha! 👋</h1><p class="mut">Set up your Family Portal account.</p>
  <form id="sf" class="f"><label>Email<input value="${esc(v.email)}" disabled></label><label>Make a password<input name="p" type="password" minlength="8" autocomplete="new-password" required placeholder="At least 8 characters"></label><label>Type it again<input name="p2" type="password" autocomplete="new-password" required></label><p class="err" id="er"></p><button class="pbtn">Create my account</button></form>
  <div class="or"><span>or</span></div>${gBtn}<p class="small mut">With Google, use the Google account for ${esc(v.email)}.</p>`)}
async function claim(u){const i=ST.inv;if(!i)return;if((u.email||"").toLowerCase()!==i.email){await FB.au.signOut(FB.auth);ST.inv=i;throw {code:"x",msg:`Please use ${i.email} — that’s the email Alpha invited.`}}
  await FB.fs.setDoc(doc("plink",u.uid),{fam:i.fam,email:i.email,tok:i.tk,at:Date.now(),last:Date.now()});
  try{await FB.fs.updateDoc(doc("pinv",i.tk),{used:true,usedBy:u.uid})}catch(e){}ST.inv=null;history.replaceState(null,"",location.pathname)}
async function signedIn(u){ST.user=u;if(ST.inv){try{await claim(u)}catch(e){return inviteErr(e)}}
  let l=null;try{const s=await FB.fs.getDoc(doc("plink",u.uid));l=s.exists()?s.data():null}catch(e){}
  if(!l){app().innerHTML=shell(`<h1>Not linked to a family yet</h1><p>You’re signed in as <b>${esc(u.email||"")}</b>, but this account isn’t connected to an Alpha family. Please use the invite link Alpha emailed you, or ask the front desk.</p><button class="pbtn" data-a="out">Sign out</button>`);return}
  ST.link=l;ST.tab="home";ST.kid=0;try{FB.fs.updateDoc(doc("plink",u.uid),{last:Date.now()})}catch(e){}
  if(ST.un)ST.un();ST.un=FB.fs.onSnapshot(doc("fam",l.fam),s=>{try{ST.fam=s.exists()?JSON.parse(s.data().j):null}catch(e){ST.fam=null}draw()},()=>{app().innerHTML=shell(`<h1>Can’t open your family</h1><p>Please ask Alpha to send a new invite.</p><button class="pbtn" data-a="out">Sign out</button>`)})}
function inviteErr(e){const x=$("#er");if(x)x.textContent=e.msg||errMsg(e);else{inviteView(ST.inv.tk).then(()=>{const y=$("#er");if(y)y.textContent=e.msg||errMsg(e)})}}
/* ---------- main app ---------- */
const TABS=[["home","🏠","Home"],["progress","📈","Progress"],["schedule","📅","Schedule"],["more","⋯","More"]];
function draw(){const F=ST.fam;if(!F){app().innerHTML=shell('<h1>Almost ready</h1><p>Alpha is setting up your family page. Please check back in a few minutes.</p><button class="pbtn" data-a="out">Sign out</button>');return}
  const K=F.kids||[];if(ST.kid>=K.length)ST.kid=0;const k=K[ST.kid];
  const body=ST.tab==="home"?home(F):ST.tab==="progress"?progress(k,K):ST.tab==="schedule"?schedule(F):more(F);
  const first=((F.parents||{})[(ST.user.email||"").toLowerCase()]||(ST.user.displayName||"").split(" ")[0]||"");
  app().innerHTML=`<div class="top"><img src="logo.png" alt=""><div><b>${ST.tab==="home"?`Hi${first?", "+esc(first):""} 👋`:esc(TABS.find(t=>t[0]===ST.tab)[2])}</b><small>${esc(F.name||"")}</small></div></div><main class="main">${body}</main>
  <nav class="tabs">${TABS.map(([id,ic,l])=>`<button data-a="tab" data-t="${id}" class="${ST.tab===id?"on":""}"><b>${ic}</b>${l}</button>`).join("")}</nav>`;scrollTo(0,0)}
const kidTabs=K=>K.length>1?`<div class="kids">${K.map((x,i)=>`<button data-a="kid" data-i="${i}" class="${i===ST.kid?"on":""}">${esc(x.first)}</button>`).join("")}</div>`:"";
function todo(F){const out=[];(F.kids||[]).forEach(k=>{(k.agr||[]).filter(a=>a.u).forEach(a=>out.push(`<a class="todo" href="${esc(a.u)}">✍️ <b>Sign:</b> ${esc(a.t)} (${esc(k.first)}) →</a>`));(k.inv||[]).forEach(i=>out.push(`<div class="todo">💳 <b>${money(i.left)} due</b> · ${esc(i.t)} (${esc(k.first)}) · due ${fmt(i.due)}</div>`))});return out.join("")}
function kidCard(k){const pct=k.req?Math.min(100,Math.round(k.cnt/k.req*100)):0,st=k.frz?`<span class="tag b">❄ Frozen${k.frz.to?" · back "+fmt(k.frz.to):""}</span>`:k.status==="active"?'<span class="tag g">Active</span>':`<span class="tag">${esc(k.status)}</span>`;
  return `<div class="card"><div class="row"><b class="big">${esc(k.first)}</b>${st}</div><div class="mut small">${esc(k.prog)} · ${esc(k.belt.n)} belt</div>${beltBar(k.belt)}
  ${k.next?`<div class="prog"><i style="width:${pct}%"></i></div><div class="small"><b>${k.cnt} / ${k.req}</b> classes toward ${esc(k.next.n)}${k.ready?' · <b class="ok">Ready to test! 🎉</b>':""}</div>`:'<div class="small">Top belt 🥋</div>'}
  ${k.leave?`<div class="small warn">Membership ends ${fmt(k.leave,{month:"long",day:"numeric"})}</div>`:""}</div>`}
function weekList(F,lim){const L=[];(F.kids||[]).forEach(k=>{(k.classes||[]).forEach(c=>L.push({d:c.d,t:c.t,x:`${esc(c.n)}`,k:k.first}));(k.books||[]).forEach(b=>L.push({d:b.d,t:b.t,x:`⭐ ${esc(b.n)}`,k:k.first}))});(F.ev||[]).forEach(e=>{if(e.d<=ymd(new Date(Date.now()+7*864e5)))L.push({d:e.d,t:e.t,x:`🎉 ${esc(e.n)}`,k:""})});
  L.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));const multi=(F.kids||[]).length>1;
  return L.slice(0,lim||50).map(x=>`<div class="li"><span><b>${x.d===today()?"Today":fmt(x.d,{weekday:"short"})}</b> · ${x.x}${multi&&x.k?` <span class="mut">(${esc(x.k)})</span>`:""}</span><b>${t12(x.t)}</b></div>`).join("")||'<p class="mut small">Nothing this week.</p>'}
function home(F){const bk=(F.kids||[]).find(k=>(k.book||[]).length);
  return `${todo(F)}${(F.kids||[]).map(kidCard).join("")}<h3>This week</h3><div class="card">${weekList(F,6)}</div>${bk?`<button class="pbtn" data-a="tab" data-t="schedule">📅 Book a private or boost class</button>`:""}`}
function progress(k,K){if(!k)return "";const m={};(k.att||[]).forEach(d=>{const x=d.slice(0,7);(m[x]||(m[x]=[])).push(d)});const mons=Object.keys(m).sort().reverse().slice(0,3);
  return `${kidTabs(K)}${kidCard(k)}<h3>Attendance</h3><div class="card">${mons.length?mons.map(x=>`<div class="mon"><b>${pD(x+"-01").toLocaleDateString("en-US",{month:"long"})}</b> <span class="mut small">${m[x].length} class${m[x].length>1?"es":""}</span><div class="dots">${m[x].slice().reverse().map(d=>`<span>${+d.slice(8)}</span>`).join("")}</div></div>`).join(""):'<p class="mut small">No classes yet.</p>'}</div>
  <h3>Belt history</h3><div class="card">${(k.hist||[]).map(h=>`<div class="li"><span class="bh">${beltBar(h)}${esc(h.n)}</span><span class="mut small">${fmt(h.d,{month:"short",year:"numeric"})}</span></div>`).join("")||'<p class="mut small">—</p>'}</div>`}
function schedule(F){const K=F.kids||[];
  return `<div class="card">${weekList(F)}</div>${K.map(k=>(k.books||[]).length||(k.book||[]).length?`<h3>${esc(k.first)} · book a time</h3><div class="card">${(k.book||[]).map(b=>`<a class="li lk" href="${esc(b.u)}"><span>${b.ic} ${esc(b.n)}</span><span>›</span></a>`).join("")}${(k.books||[]).length?`<p class="small mut" style="margin:8px 0 0">Booked: ${(k.books||[]).map(b=>`<a href="${HUB}#bm-${esc(b.id)}">${esc(b.n)} ${fmt(b.d)} ${t12(b.t)}</a>`).join(", ")}</p>`:""}</div>`:"").join("")}
  ${(F.ev||[]).length?`<h3>Coming up at Alpha</h3><div class="card">${F.ev.map(e=>`<div class="li"><span>🎉 ${esc(e.n)}</span><span class="mut small">${fmt(e.d,{weekday:"short",month:"short",day:"numeric"})}${e.t?" · "+t12(e.t):""}</span></div>`).join("")}</div>`:""}`}
function more(F){const K=F.kids||[];
  const bills=K.flatMap(k=>(k.inv||[]).map(i=>`<div class="li"><span>#${i.no} · ${esc(i.t)} <span class="mut">(${esc(k.first)})</span></span><b class="red">${money(i.left)}</b></div>`)).join("");
  const cr=K.reduce((a,k)=>a+(+k.credit||0),0);
  const agr=K.flatMap(k=>(k.agr||[]).map(a=>a.u?`<a class="li lk" href="${esc(a.u)}"><span>${esc(a.t)} <span class="mut">(${esc(k.first)})</span></span><span class="tag r">Sign</span></a>`:`<div class="li"><span>${esc(a.t)} <span class="mut">(${esc(k.first)})</span></span><span class="tag g">Signed</span></div>`)).join("");
  const req=K.flatMap(k=>[k.forms&&k.forms.freeze?`<a class="li lk" href="${esc(k.forms.freeze)}"><span>⏸️ Freeze ${esc(k.first)}’s membership</span><span>›</span></a>`:"",k.forms&&k.forms.inact?`<a class="li lk" href="${esc(k.forms.inact)}"><span>📝 End ${esc(k.first)}’s membership</span><span>›</span></a>`:""]).join("");
  return `<h3>💳 Billing</h3><div class="card">${bills||'<p class="mut small" style="margin:0">Nothing due. 🎉</p>'}${cr>0?`<div class="li"><span>Credit</span><b class="ok">${money(cr)}</b></div>`:""}<p class="mut small" style="margin:8px 0 0">Monthly tuition is still billed through Kicksite for now.</p></div>
  <h3>📄 Agreements</h3><div class="card">${agr||'<p class="mut small" style="margin:0">No agreements yet.</p>'}</div>
  ${req?`<h3>📝 Requests</h3><div class="card">${req}</div>`:""}
  <h3>📞 Contact Alpha</h3><div class="card"><a class="li lk" href="tel:9258959337"><span>Call (925) 895-9337</span><span>›</span></a><a class="li lk" href="mailto:info@amatkdo.com"><span>Email info@amatkdo.com</span><span>›</span></a><div class="li"><span class="mut small">1919 2nd St, Livermore</span></div></div>
  <h3>👤 Account</h3><div class="card"><div class="li"><span class="small">Signed in as <b>${esc(ST.user.email||"")}</b></span></div><a class="li lk" href="#" data-a="reset"><span>Change password</span><span>›</span></a><a class="li lk" href="#" data-a="out"><span style="color:#b42318">Sign out</span><span>›</span></a></div>`}
/* ---------- actions ---------- */
document.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
  if(a==="tab"){ST.tab=b.dataset.t;draw()}
  else if(a==="kid"){ST.kid=+b.dataset.i;draw()}
  else if(a==="out"||a==="toLogin"){e.preventDefault();if(ST.un)ST.un();ST.un=null;ST.fam=null;ST.inv=null;history.replaceState(null,"",location.pathname);await FB.au.signOut(FB.auth);loginView()}
  else if(a==="google"){e.preventDefault();const er=$("#er");try{const p=new FB.au.GoogleAuthProvider();if(ST.inv)p.setCustomParameters({login_hint:ST.inv.email});await FB.au.signInWithPopup(FB.auth,p)}catch(x){if(ST.inv&&x&&x.msg)return inviteErr(x);if(er)er.textContent=errMsg(x)}}
  else if(a==="forgot"||a==="reset"){e.preventDefault();const em=a==="reset"?ST.user.email:(document.querySelector('#lf [name=e]')||{}).value;if(!em){$("#er").textContent="Type your email above first.";return}
    try{await FB.au.sendPasswordResetEmail(FB.auth,em)}catch(x){}const m=`If ${em} has an account, a reset link is on its way. Check your email.`;if($("#er"))$("#er").textContent=m;else alert(m)}});
document.addEventListener("submit",async e=>{const f=e.target;e.preventDefault();const er=$("#er"),btn=f.querySelector(".pbtn");const busy=x=>{if(btn){btn.disabled=x;btn.textContent=x?"Please wait…":btn.dataset.l||btn.textContent}};if(btn&&!btn.dataset.l)btn.dataset.l=btn.textContent;
  if(f.id==="lf"){busy(true);try{await FB.au.signInWithEmailAndPassword(FB.auth,f.e.value.trim(),f.p.value)}catch(x){er.textContent=errMsg(x);busy(false)}}
  if(f.id==="sf"){const p=f.p.value;if(p.length<8)return er.textContent="Use at least 8 characters.";if(p!==f.p2.value)return er.textContent="The two passwords don’t match.";busy(true);
    try{await FB.au.createUserWithEmailAndPassword(FB.auth,ST.inv.email,p)}catch(x){if(x&&x.code==="auth/email-already-in-use"){try{await FB.au.signInWithEmailAndPassword(FB.auth,ST.inv.email,p);return}catch(y){er.textContent="This email already has an account. Enter that password, or use “Forgot password?” on the sign-in page.";busy(false);return}}er.textContent=errMsg(x);busy(false)}}});
/* ---------- start ---------- */
(async()=>{try{await fb()}catch(e){app().innerHTML=shell("<h1>Can’t connect</h1><p>Check the internet and reload.</p>");return}
  const m=location.hash.match(/^#i=([\w-]+)/);if(m)await inviteView(m[1]);
  FB.au.onAuthStateChanged(FB.auth,u=>{if(u)signedIn(u);else if(!ST.inv)loginView()})})();
})();
