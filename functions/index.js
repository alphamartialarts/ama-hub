/* Kickly server: AMA AI (Claude) + phone notifications for Team Chat.
   The Claude API key lives only in Google Secret Manager (ANTHROPIC_API_KEY). */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
admin.initializeApp();
const rdb = admin.firestore();
/* ---- Schools: each school's data lives under schools/{sid}/ ("" = Alpha's original space at the root).
   Every handler runs inside its school's context, and db.doc()/db.collection() add the prefix. ---- */
const { AsyncLocalStorage } = require("node:async_hooks");
const TCTX = new AsyncLocalStorage();
/* Alpha’s space is schools/alpha (links and accounts without a school open Alpha) */
const HOME = "alpha", HOMET = `schools/${HOME}/`;
const TEN = () => { const s = TCTX.getStore(); return s && s.ten != null ? s.ten : HOMET; };
const SIDOF = () => (TEN() ? TEN().split("/")[1] : "");
const SQ = () => (SIDOF() && SIDOF() !== HOME ? "?s=" + SIDOF() : "");
const GLOBALC = new Set(["users", "schools", "outbox", "smsnum", "stripeacct", "kickly"]);
const tp = (p) => (GLOBALC.has(String(p).split("/")[0]) ? p : TEN() + p);
const db = { doc: (p) => rdb.doc(tp(p)), collection: (p) => rdb.collection(tp(p)), getAll: (...a) => rdb.getAll(...a), runTransaction: (...a) => rdb.runTransaction(...a), batch: () => rdb.batch() };
const inTen = (ten, fn) => (ten === null ? undefined /* old root-level triggers: the root is frozen, nothing to do */ : TCTX.run({ ten }, fn));
async function tenList() { const out = []; try { (await rdb.collection("schools").get()).forEach((d) => { if (!d.data().off) out.push(`schools/${d.id}/`); }); } catch (e) {} return out; }
async function perTen(fn) { for (const ten of await tenList()) { try { await inTen(ten, fn); } catch (e) { console.error("school", ten || "(alpha)", e); } } }
const okSid = (x) => typeof x === "string" && /^[a-z0-9][a-z0-9-]{2,39}$/.test(x);
async function tenOfUid(uid) { if (!uid) return HOMET;
  try { const u = await rdb.doc(`users/${uid}`).get(); if (u.exists && okSid(u.data().sid)) return `schools/${u.data().sid}/`; } catch (e) {}
  return HOMET; }
async function schoolExists(sid) { try { return (await rdb.doc(`schools/${sid}`).get()).exists; } catch (e) { return false; } }
const NOT_YET = "This isn't set up for your school yet.";
async function tenCall(req, fn, rootOnly) {
  let ten = await tenOfUid(req.auth && req.auth.uid);
  if (ten === HOMET && req.data && okSid(req.data.sid) && await schoolExists(req.data.sid)) ten = `schools/${req.data.sid}/`; // portalClaim before the family is linked
  if (rootOnly && ten !== HOMET) throw new HttpsError("failed-precondition", NOT_YET);
  return inTen(ten, fn); }
async function tenReq(req, res, fn, rootOnly) {
  const q = String((req.query && req.query.s) || ""); let ten = HOMET;
  if (q) { if (!okSid(q) || !(await schoolExists(q))) { res.status(404).send("Not found"); return; } ten = `schools/${q}/`; }
  if (rootOnly && ten !== HOMET) { res.status(400).send(NOT_YET); return; }
  return inTen(ten, fn); }
const KEY = defineSecret("ANTHROPIC_API_KEY");
const REGION = "us-central1";
const MODEL = "claude-sonnet-5-5";
// USD per million tokens (Sonnet 5.5): input, output, cache read, cache write (approx. 1.25x input)
const PRICE = { in: 2, out: 10, cread: 0.1, cwrite: 2.5 };

const dayKey = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const monthKey = () => "m-" + dayKey().slice(0, 7);
const dayOfMonth = () => +dayKey().slice(8, 10);
// This month's AI use = sum of the daily docs (so the month is right even if an older version only counted days)
async function monthUse() {
  const k = dayKey(), y = k.slice(0, 8), refs = [];
  for (let i = 1; i <= +k.slice(8, 10); i++) refs.push(db.doc(`aiuse/${y}${String(i).padStart(2, "0")}`));
  const ds = await db.getAll(...refs);
  return ds.reduce((a, d) => { const x = d.data() || {}; return { c: a.c + (x.c || 0), n: a.n + (x.n || 0) }; }, { c: 0, n: 0 });
}
const prettyDay = () => new Date().toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", weekday: "long", month: "long", day: "numeric", year: "numeric" });

const TOOLS = [
  { name: "quick_list", description: "Get an exact list from Kickly. kinds: mia (absent alert students), ends (memberships ending in 30 days), test (students close to / ready for the next belt test), bday (birthdays in the next 7 days), today (today's classes, trials, my tasks).",
    input_schema: { type: "object", properties: { kind: { type: "string", enum: ["mia", "ends", "test", "bday", "today"] } }, required: ["kind"] } },
  { name: "find_students", description: "Look up students by name, parent name, or program. Returns status, program, belt, classes since last test, last class, membership end, and (if allowed) parent contact.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "search_meetings", description: "Search staff meeting notes (Today's Round, Weekly Report, notes) by keyword. Empty query returns the latest notes.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "channel_messages", description: "Read recent messages from a Team Chat channel (not private DMs).",
    input_schema: { type: "object", properties: { channel: { type: "string", description: "channel name without #" }, days: { type: "number", description: "how many days back, 1-31" } }, required: ["channel"] } },
  { name: "make_task", description: "Create a staff task for a staff member (or 'everyone'). Only do this when the user asks for a task.",
    input_schema: { type: "object", properties: { title: { type: "string" }, to: { type: "string", description: "staff member's name, or 'everyone'" }, due: { type: "string", description: "YYYY-MM-DD, default today" } }, required: ["title", "to"] } },
];

function system(staff) {
  return `You are AMA AI, the assistant inside Kickly, the staff app of ${SC.name} (a martial arts school at ${schFull()}; phone ${SC.phone}; email ${SC.email}).
You are talking with ${staff.name || "a staff member"} (role: ${staff.role}). Today is ${prettyDay()} (Pacific time).
Rules:
- Answer in the language the person writes in (Korean or English). Be short and clear, like a helpful coworker.
- For anything about students, attendance, memberships, belts, birthdays, classes, meeting notes or chat, use the tools. Never guess names or numbers; only use what the tools return.
- Show lists as compact markdown tables. Offer one useful next step when it fits (draft an email, make a task).
- Email or text drafts to families: warm, professional, brief, signed "${SC.name}". Staff send them themselves; you never send anything.
- Only create tasks when asked. You can't read private DMs, payment card data, or staff private info.
- You are not a lawyer, doctor or financial advisor; for injuries or medical questions, suggest the family talk to their doctor.`;
}

const aiAsk_ = async (req) => { await sch();
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const uid = req.auth.uid;
  const sd = await db.doc(`staff/${uid}`).get();
  const staff = sd.exists ? sd.data() : null;
  if (!staff || staff.status !== "active") throw new HttpsError("permission-denied", "No staff account.");
  const owner = staff.role === "owner";
  if (!owner && staff.ai !== true) throw new HttpsError("permission-denied", "AI is not turned on for this account.");
  const messages = req.data && req.data.messages;
  if (!Array.isArray(messages) || !messages.length) throw new HttpsError("invalid-argument", "No question.");
  if (JSON.stringify(messages).length > 250000) throw new HttpsError("invalid-argument", "Too long.");

  // Budget: $perDay builds up each day of the month (unused days roll over), never more than $perMonth in a month.
  let perDay = 1, perMonth = 20;
  try { const c = await db.doc("config/main").get(); if (c.exists) { const j = JSON.parse(c.data().j || "{}"); if (+j.aiDay > 0) perDay = +j.aiDay; if (+j.aiMonth > 0) perMonth = +j.aiMonth; } } catch (e) {}
  const dref = db.doc(`aiuse/${dayKey()}`), mref = db.doc(`aiuse/${monthKey()}`);
  const [ds, mused] = await Promise.all([dref.get(), monthUse()]);
  const used = ds.data() || { c: 0, n: 0 };
  const cap = Math.min(dayOfMonth() * perDay, perMonth);
  if ((mused.c || 0) >= perMonth) throw new HttpsError("resource-exhausted", "Monthly AI limit reached.");
  if (!owner && (mused.c || 0) >= cap) throw new HttpsError("resource-exhausted", "Today's AI budget is used up.");

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY.value(), "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL, max_tokens: 1500,
      system: [{ type: "text", text: system(staff), cache_control: { type: "ephemeral" } }],
      tools: TOOLS,
      messages: messages.slice(-24),
    }),
  });
  const out = await r.json();
  if (!r.ok) { console.error("anthropic", r.status, JSON.stringify(out).slice(0, 500)); throw new HttpsError("internal", "AI service error."); }
  const u = out.usage || {};
  const cost = ((u.input_tokens || 0) * PRICE.in + (u.output_tokens || 0) * PRICE.out + (u.cache_read_input_tokens || 0) * PRICE.cread + (u.cache_creation_input_tokens || 0) * PRICE.cwrite) / 1e6;
  const inc = admin.firestore.FieldValue.increment;
  await Promise.all([dref.set({ c: inc(cost), n: inc(1) }, { merge: true }), mref.set({ c: (mused.c || 0) + cost, n: (mused.n || 0) + 1 }), db.doc("aiuse/total").set({ c: inc(cost), n: inc(1) }, { merge: true })]);
  return { content: out.content, stop_reason: out.stop_reason, cost, day: { c: (used.c || 0) + cost, n: (used.n || 0) + 1 }, month: { c: (mused.c || 0) + cost, n: (mused.n || 0) + 1 }, perDay, perMonth };
};
exports.aiAsk = onCall({ region: REGION, secrets: [KEY], timeoutSeconds: 120, memory: "256MiB" }, (req) => tenCall(req, () => aiAsk_(req), false));

/* ---------- Team Chat translation (any active staff — translation only, no other AI) ---------- */
const chTrans_ = async (req) => { await sch();
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const sd = await db.doc(`staff/${req.auth.uid}`).get();
  if (!sd.exists || sd.data().status !== "active") throw new HttpsError("permission-denied", "No staff account.");
  const text = String((req.data && req.data.text) || "").slice(0, 4000), to = req.data && req.data.to === "ko" ? "ko" : "en";
  if (!text.trim()) throw new HttpsError("invalid-argument", "Nothing to translate.");
  let perMonth = 20;
  try { const c = await db.doc("config/main").get(); if (c.exists) { const j = JSON.parse(c.data().j || "{}"); if (+j.aiMonth > 0) perMonth = +j.aiMonth; } } catch (e) {}
  const mref = db.doc(`aiuse/${monthKey()}`), mused = await monthUse();
  if ((mused.c || 0) >= perMonth) throw new HttpsError("resource-exhausted", "Monthly AI limit reached.");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY.value(), "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1500,
      system: `Translate the staff chat message of a taekwondo school into natural ${to === "ko" ? "Korean (polite, as coworkers talk)" : "American English"}. Keep names, @mentions, numbers, links, emoji and taekwondo terms (Poomsae, Kibon, Beast, H.T) as they are. Reply with ONLY the translation.`,
      messages: [{ role: "user", content: text }] }),
  });
  const out = await r.json();
  if (!r.ok) { console.error("anthropic", r.status, JSON.stringify(out).slice(0, 300)); throw new HttpsError("internal", "Translation error."); }
  const u = out.usage || {}, cost = ((u.input_tokens || 0) * 1 + (u.output_tokens || 0) * 5) / 1e6, inc = admin.firestore.FieldValue.increment;
  await Promise.all([db.doc(`aiuse/${dayKey()}`).set({ c: inc(cost), n: inc(1) }, { merge: true }), mref.set({ c: (mused.c || 0) + cost, n: (mused.n || 0) + 1 }), db.doc("aiuse/total").set({ c: inc(cost), n: inc(1) }, { merge: true })]);
  return { text: (out.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim() };
};
exports.chTrans = onCall({ region: REGION, secrets: [KEY], timeoutSeconds: 60 }, (req) => tenCall(req, () => chTrans_(req), false));

/* ---------- phone notifications for Team Chat ---------- */
async function pushTo(uids, data) {
  const toks = [];
  const owners = {};
  for (const u of uids) {
    const d = await db.doc(`pushtok/${u}`).get();
    (d.exists ? d.data().tokens || [] : []).forEach((t) => { toks.push(t); owners[t] = u; });
  }
  if (!toks.length) return;
  const res = await admin.messaging().sendEachForMulticast({ tokens: toks, data, webpush: { headers: { Urgency: "high", TTL: "86400" } } });
  const bad = {};
  res.responses.forEach((x, i) => { if (!x.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(x.error && x.error.code || "")) (bad[owners[toks[i]]] = bad[owners[toks[i]]] || []).push(toks[i]); });
  await Promise.all(Object.entries(bad).map(([u, ts]) => db.doc(`pushtok/${u}`).update({ tokens: admin.firestore.FieldValue.arrayRemove(...ts) }).catch(() => {})));
}
const nameOf = async (u) => { if (u === "kickly") return (await sch()).hub; const d = await db.doc(`staff/${u}`).get(); return d.exists ? d.data().name || "Someone" : "Someone"; };
const body = (m) => (m.x || ((m.a || []).length ? "📎 " + m.a.map((f) => f.n).join(", ") : "")).slice(0, 180);

const pushChannel_ = async (ev) => { await sch();
  const m = ev.data && ev.data.data(); if (!m || m.del) return;
  const who = new Set([...(m.mt || []), ...(m.q && m.q.u ? [m.q.u] : [])]); who.delete(m.u);
  if (!who.size) return;
  let ch = ev.params.c, mem = null; try { const c = await db.doc(`chatch/${ev.params.c}`).get(); if (c.exists) { ch = JSON.parse(c.data().j).name || ch; mem = c.data().mem; } } catch (e) {}
  if (Array.isArray(mem) && mem.length) [...who].forEach((u) => { if (!mem.includes(u)) who.delete(u); });
  if (!who.size) return;
  await pushTo([...who], { title: `${await nameOf(m.u)} in #${ch}`, body: body(m), k: "c_" + ev.params.c });
};
exports.pushChannel = onDocumentCreated({ document: "chatch/{c}/msgs/{m}", region: REGION }, (ev) => inTen(null, () => pushChannel_(ev)));
exports.pushChannelT = onDocumentCreated({ document: "schools/{sid}/chatch/{c}/msgs/{m}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => pushChannel_(ev)));

const pushDM_ = async (ev) => { await sch();
  const m = ev.data && ev.data.data(); if (!m || m.del) return;
  const c = await db.doc(`dmconv/${ev.params.c}`).get(); if (!c.exists) return;
  const who = Object.keys(c.data().mm || {}).filter((u) => u !== m.u);
  await pushTo(who, { title: await nameOf(m.u), body: body(m), k: "d_" + ev.params.c });
};
exports.pushDM = onDocumentCreated({ document: "dmconv/{c}/msgs/{m}", region: REGION }, (ev) => inTen(null, () => pushDM_(ev)));
exports.pushDMT = onDocumentCreated({ document: "schools/{sid}/dmconv/{c}/msgs/{m}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => pushDM_(ev)));

const pushTask_ = async (ev) => { await sch();
  const a = ev.data && ev.data.after && ev.data.after.exists ? ev.data.after.data() : null; if (!a) return;
  const b = ev.data.before && ev.data.before.exists ? ev.data.before.data() : null;
  let t, pt = null; try { t = JSON.parse(a.j); if (b) pt = JSON.parse(b.j); } catch (e) { return; }
  const ccNew = ((t && t.cc) || []).filter((u) => !(pt && (pt.cc || []).includes(u)));
  if (!t || !t.to || (pt && pt.to === t.to && !ccNew.length)) return;
  if (t.quiet) return; /* Growth Checklist Timeline checkpoints: made in batches of 12, so no push each (the daily task alert covers them) */
  /* The task's own "by" (the name of the person who made it) is the sender. The doc's "by" is only whoever's app last saved it,
     which can be someone else (that is how a task Master Woo made showed up as "from Master Buck"). */
  const from = String(t.by || "").trim() || (a.by ? await nameOf(a.by) : "") || (await sch()).hub;
  let who = pt && pt.to === t.to ? ccNew : [t.to, ...(t.cc || [])];
  if (t.to === "all") { const q = await db.collection("staff").where("status", "==", "active").get(); who = q.docs.map((d) => d.id); }
  who = who.filter((u) => u && u !== a.by && u !== t.bu);
  if (t.by) { const nm = await Promise.all(who.map((u) => nameOf(u))); who = who.filter((u, i) => nm[i] !== t.by); } /* never tell the maker about their own task */
  if (!who.length) return;
  const due = t.due ? " · due " + new Date(t.due + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  await pushTo(who, { title: `New task from ${from}`, body: (t.t || "").slice(0, 160) + due, k: "h:aone" });
};
/* Time off: a new request goes to the owner (who approves) and the person's team leader (so they can plan) */
const timeoffNew_ = async (ev) => {
  const d = ev.data && ev.data.data(); if (!d) return; let r = {}; try { r = JSON.parse(d.j || "{}"); } catch (e) { return; }
  if (r.status !== "pending" || !r.uid) return;
  const staffQ = await db.collection("staff").get(), staff = {}; staffQ.forEach((x) => { staff[x.id] = x.data(); });
  const nm = (staff[r.uid] && staff[r.uid].name) || "Someone", fd = (x) => new Date(x + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const when = r.from === r.to || !r.to ? fd(r.from) : `${fd(r.from)} – ${fd(r.to)}`, part = r.allDay === false && r.start ? ` · ${r.start}–${r.end}` : "";
  const base = `🌴 Time off request · ${nm}\n${r.type || "Time off"} · ${when}${part}` + (r.note ? `\nReason: ${r.note}` : "");
  const owners = Object.keys(staff).filter((u) => staff[u].role === "owner" && staff[u].status === "active");
  for (const u of owners) if (u !== r.uid) await grDM(u, base + "\n\nApprove or deny in Schedule → Time off requests.");
  if (r.sv && r.sv !== r.uid && !owners.includes(r.sv)) await grDM(r.sv, base + "\n\nApprove or deny in Schedule → Time off requests.");
};
exports.timeoffNew = onDocumentCreated({ document: "timeoff/{id}", region: REGION }, (ev) => inTen(null, () => timeoffNew_(ev)));
exports.timeoffNewT = onDocumentCreated({ document: "schools/{sid}/timeoff/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => timeoffNew_(ev)));
/* Time off decided: tell the person; if a manager decided, tell the owner too */
const timeoffDec_ = async (ev) => {
  const b = ev.data && ev.data.before && ev.data.before.exists ? ev.data.before.data() : null, a = ev.data && ev.data.after && ev.data.after.exists ? ev.data.after.data() : null;
  if (!a || !b || b.st !== "pending" || !["approved", "denied"].includes(a.st)) return;
  let r = {}; try { r = JSON.parse(a.j || "{}"); } catch (e) { return; }
  const staffQ = await db.collection("staff").get(), staff = {}; staffQ.forEach((x) => { staff[x.id] = x.data(); });
  const nm = (staff[r.uid] && staff[r.uid].name) || "Someone", by = r.decidedBy || (r.decU && staff[r.decU] && staff[r.decU].name) || "a manager", ok = a.st === "approved";
  const fd = (x) => new Date(x + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }), when = r.from === r.to || !r.to ? fd(r.from) : `${fd(r.from)} – ${fd(r.to)}`;
  if (r.uid && r.uid !== r.decU) await grDM(r.uid, `${ok ? "✅" : "❌"} Your time off (${r.type || "Time off"} · ${when}) was ${a.st} by ${by}.`);
  const owners = Object.keys(staff).filter((u) => staff[u].role === "owner" && staff[u].status === "active");
  if (r.decU && !owners.includes(r.decU)) for (const u of owners) await grDM(u, `${ok ? "✅" : "❌"} ${by} ${a.st} ${nm}'s time off\n${r.type || "Time off"} · ${when}` + (r.note ? `\nReason: ${r.note}` : ""));
};
exports.timeoffDec = onDocumentWritten({ document: "timeoff/{id}", region: REGION }, (ev) => inTen(null, () => timeoffDec_(ev)));
exports.timeoffDecT = onDocumentWritten({ document: "schools/{sid}/timeoff/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => timeoffDec_(ev)));
/* Onboarding: when a new team member has signed every welcome document, tell the owner and their team supervisor */
const obSigned_ = async (ev) => {
  const b = ev.data && ev.data.before && ev.data.before.exists ? ev.data.before.data() : null, a = ev.data && ev.data.after && ev.data.after.exists ? ev.data.after.data() : null;
  if (!a || !a.ob || !a.signedAt || (b && b.signedAt)) return;
  const q = await db.collection("stagr").where("em", "==", String(a.em || "")).get(); let all = true, fd = a.fd || null, n = 0;
  q.forEach((d) => { const x = d.data(); if (!x.ob) return; n++; if (!x.signedAt) all = false; if (!fd && x.fd) fd = x.fd; });
  if (!all || !n) return;
  const staffQ = await db.collection("staff").get(), staff = {}; staffQ.forEach((d) => { staff[d.id] = d.data(); });
  const nm = (staff[a.uid] && staff[a.uid].name) || a.signName || a.em, first = String(nm).split(" ")[0];
  const day = fd && fd.d ? new Date(fd.d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "";
  const to = new Set(Object.keys(staff).filter((u) => staff[u].role === "owner" && staff[u].status === "active")); if (fd && fd.svu) to.add(fd.svu);
  for (const u of to) {
    const sup = fd && u === fd.svu;
    await grDM(u, `🎉 ${nm} signed all ${n} welcome document${n > 1 ? "s" : ""} — officially on the team!` + (day ? `\n🗓 First day: ${day}${fd.h ? " · " + fd.h : ""}` : "") + (fd && fd.sv ? `\n🥋 Supervisor & trainer: ${fd.sv}` : "")
      + (sup ? `\n\nYour onboarding tasks for ${first} are in Alpha One → Today: W-4 form${fd.jr ? ", school work permit" : ""}, locker and schedule.` : ""));
  }
};
exports.obSigned = onDocumentWritten({ document: "stagr/{id}", region: REGION }, (ev) => inTen(null, () => obSigned_(ev)));
exports.obSignedT = onDocumentWritten({ document: "schools/{sid}/stagr/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => obSigned_(ev)));
exports.pushTask = onDocumentWritten({ document: "stasks/{id}", region: REGION }, (ev) => inTen(null, () => pushTask_(ev)));
exports.pushTaskT = onDocumentWritten({ document: "schools/{sid}/stasks/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => pushTask_(ev)));

const pushTest_ = async (req) => { await sch();
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in.");
  const d = await db.doc(`pushtok/${req.auth.uid}`).get();
  const n = d.exists ? (d.data().tokens || []).length : 0;
  if (!n) return { ok: false, devices: 0 };
  await pushTo([req.auth.uid], { title: "Kickly 🔔", body: "Test alert — phone notifications are working!", k: "h:chat" });
  return { ok: true, devices: n };
};
exports.pushTest = onCall({ region: REGION }, (req) => tenCall(req, () => pushTest_(req), false));

/* ---- School profile (Kickly → Setup → School profile, saved in config/main) ---- */
const SCH0 = { name: "Alpha Martial Arts", short: "Alpha", phone: "(925) 895-9337", email: "info@amatkdo.com", street: "1919 2nd St", city: "Livermore", state: "CA", zip: "94550", web: "https://www.alphataekwondo.com", tag: "The Best Leaders", logo: "logo.png", hub: "Staff Hub" };
const SCHG = { name: "Your School", short: "Your School", phone: "", email: "", street: "", city: "", state: "", zip: "", web: "", tag: "", logo: "logo.png", hub: "Staff Hub" };
const SCC = {}; /* school profile cache per school */
const SC = new Proxy({}, { get: (_, k) => ((SCC[TEN()] || {}).o || (TEN() === HOMET ? SCH0 : SCHG))[k] });
async function sch() { const t = TEN(), c0 = SCC[t]; if (c0 && Date.now() - c0.at < 300000) return c0.o; SCC[t] = { at: Date.now(), o: (c0 && c0.o) || (t === HOMET ? SCH0 : SCHG) }; try { const cf = await cfgOf(), c = cf.school || {}; const o = Object.assign({}, t === HOMET && cf.school === undefined && !cf.starter ? SCH0 : SCHG); for (const k in c) if (c[k] !== "" && c[k] != null) o[k] = c[k]; SCC[t].o = o; } catch (e) {} return SCC[t].o; }
const SV = () => ({ school_name: SC.name, school_short: SC.short, school_phone: SC.phone, school_email: SC.email, school_city: SC.city });
const tokV = (v, k) => (v[k] != null ? v[k] : SV()[k]);
const schAddr = () => [SC.street, SC.city].filter(Boolean).join(", ");
const schFull = () => [SC.street, SC.city, SC.state].filter(Boolean).join(", ");

/* ---- Booking links: emails + staff alerts ---- */
const SITE = "https://app.kickly.pro/";
const LOGO = () => (/^https?:/.test(SC.logo) ? SC.logo : SITE + "logo.png");
const t12 = (hm) => { const [h, m] = String(hm).split(":").map(Number); return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " AM" : " PM"); };
const dLong = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const esc = (x) => String(x || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shell = (inner) => `<div style="background:#f4f5f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden"><div style="background:#0d0d0f;padding:16px 24px;text-align:center"><img src="${esc(LOGO())}" alt="${esc(SC.name)}" width="56" height="56" style="border-radius:50%;background:#fff"></div><div style="padding:24px;color:#121318;font-size:15px;line-height:1.6">${inner}</div><div style="padding:16px 24px;border-top:1px solid #e4e6eb;color:#646a78;font-size:12px;text-align:center">${esc([SC.name, schFull(), SC.phone, SC.email].filter(Boolean).join(" · "))}</div></div></div>`;
const btn = (url, label) => `<p style="text-align:center;margin:22px 0"><a href="${url}" style="background:#121318;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">${label}</a></p>`;
const when = (b) => `<p style="font-size:17px"><b>${dLong(b.date)}</b><br>${t12(b.start)} – ${t12(b.end)}<br><span style="color:#646a78">${esc(SC.name)} · ${esc(schAddr())}</span></p>`;
/* att (automatic emails): pictures marked inl show under the message, everything else is attached (download links from Storage) */
const attOk = (x) => x && typeof x.url === "string" && /^https:\/\/firebasestorage\.googleapis\.com\//.test(x.url);
const attImgs = (att) => (Array.isArray(att) ? att : []).filter((x) => attOk(x) && x.inl).slice(0, 5).map((x) => `<p style="text-align:center;margin:14px 0"><img src="${esc(x.url)}" alt="${esc(x.n || "")}" style="max-width:100%;height:auto;border-radius:10px"></p>`).join("");
const attFiles = (att) => (Array.isArray(att) ? att : []).filter((x) => attOk(x) && !x.inl).slice(0, 5).map((x) => ({ filename: String(x.n || "file").slice(0, 120), path: x.url }));
async function mailOut(id, to, subject, inner, att) { if (!to) return; await sch(); const files = attFiles(att); await db.doc(`outbox/${id}`).set({ to, replyTo: SC.email, message: { subject, html: shell(inner + attImgs(att)), ...(files.length ? { attachments: files } : {}) }, by: "system", sid: SIDOF(), ...(SIDOF() !== HOME ? { from: `${String(SC.name || "Kickly").replace(/[<>"]/g, "").slice(0, 70)} <no-reply@kickly.pro>` } : {}), at: new Date().toISOString() }); }
async function deskStaff() { const q = await db.collection("staff").where("status", "==", "active").get(); return q.docs.filter((d) => ["owner", "manager", "desk"].includes(d.data().role)).map((d) => d.id); }
const first = (n) => esc(String(n || "").trim().split(/\s+/)[0] || "there");


/* ---- Automations (settings in "autos", written by Kickly) ---- */
const fillT = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (tokV(v, k) != null ? esc(tokV(v, k)) : m));
const bodyHTML = (b, v) => fillT(b, v).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
const subT = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (tokV(v, k) != null ? tokV(v, k) : m));
async function getAuto(k) { try { const d = await db.doc(`autos/${k}`).get(); return d.exists ? JSON.parse(d.data().j) : null; } catch (e) { return null; } }
async function readCol(c) { const q = await db.collection(c).get(); const out = []; q.forEach((d) => { try { out.push(JSON.parse(d.data().j)); } catch (e) {} }); return out; }
async function once(key) { try { await db.doc(`autolog/${key}`).create({ at: new Date().toISOString() }); return true; } catch (e) { return false; } }
const laNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
const ymdOf = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addD = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymdOf(d); };
const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";


/* per booking type notifications (set in Booking → type → Notifications) */
const BN_DEF = {
  conf: (tr) => ({ sub: "Booked: {event_name} on {event_date} at {event_time}", body: "<p>Hi {parent_name},</p><p>You’re all set! {student_first}’s <b>{event_name}</b> is on <b>{event_date}</b> at <b>{event_time}</b>.</p><p>📍 {location}</p><p>{event_description}</p><p>See you soon!<br>{school_name}</p>" }),
  cancel: (tr) => ({ sub: "Cancelled: {event_name} on {event_date}", body: "<p>Hi {parent_name},</p><p>{student_first}’s <b>{event_name}</b> on {event_date} at {event_time} was cancelled.</p><p>Want a new time? Use the button below, or reply to this email.</p><p>{school_name}</p>" }),
  rem: (tr) => ({ on: true, hours: [24, 3], sub: "Reminder: {event_name} on {event_date} at {event_time}", body: "<p>Hi {parent_name},</p><p>This is a friendly reminder that {student_first}’s <b>{event_name}</b> is at <b>{event_time}</b> on <b>{event_date}</b>.</p><p>📍 {location}</p><p>See you soon!<br>{school_name}</p>" }),
  follow: (tr) => ({ on: tr, hours: 1, sub: tr ? "How did {student_first} like class?" : "Thanks for coming, {student_first}!", body: tr ? "<p>Hi {parent_name},</p><p>Thank you for bringing {student_first} to {school_short} today! We hope {student_first} had a great time.</p><p>Ready to keep going? Just reply to this email or call us at {school_phone} and we’ll help you pick the right program.</p><p>{school_name}</p>" : "<p>Hi {parent_name},</p><p>Thanks for coming to {event_name} today! Keep practicing at home — see you in class.</p><p>{school_name}</p>" }),
};
async function bkTypes() { try { const c = await db.doc("bookcfg/main").get(); return c.exists ? JSON.parse(c.data().j).types || [] : []; } catch (e) { return []; } }
function bnOf(types, b, k) { const t = types.find((x) => x.id === b.type) || { lead: b.type === "trial" }; return { t, n: Object.assign({}, BN_DEF[k](!!t.lead), (t.notif || {})[k] || {}) }; }
function bnVars(b, t) { return { student_name: b.kid, student_first: firstName(b.kid), parent_name: firstName(b.parent) || "there", event_name: b.tname, event_date: dLong(b.date), event_time: t12(b.start) + " – " + t12(b.end), location: SC.name + ", " + schAddr(), event_description: subT((t && t.desc) || "", {}) }; }
const fillH = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (tokV(v, k) != null ? esc(tokV(v, k)) : m));
async function bnSend(key, b, id, k, types) { const { t, n } = bnOf(types, b, k); if ((k === "rem" || k === "follow") && !n.on) return; const v = bnVars(b, t);
  const foot = k === "cancel" ? btn(SITE + SQ() + "#bk-" + b.type, "Book a new time") : btn(SITE + SQ() + "#bm-" + id, "Change or cancel");
  await mailOut(key, b.email, subT(n.sub, v), fillH(n.body, v) + foot); }

const bookingNew_ = async (ev) => { await sch();
  const b = ev.data && ev.data.data(); if (!b || b.status !== "booked") return; const id = ev.params.id;
  await bnSend(`bk_${id}`, b, id, "conf", await bkTypes());
  await pushTo(await deskStaff(), { title: `📅 New booking · ${b.tname}`, body: `${b.kid} · ${new Date(b.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} ${t12(b.start)}`, k: "h:booking" });
};
exports.bookingNew = onDocumentCreated({ document: "bookings/{id}", region: REGION }, (ev) => inTen(null, () => bookingNew_(ev)));
exports.bookingNewT = onDocumentCreated({ document: "schools/{sid}/bookings/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => bookingNew_(ev)));

const bookingChange_ = async (ev) => { await sch();
  const a = ev.data.after.exists ? ev.data.after.data() : null, b = ev.data.before.exists ? ev.data.before.data() : null;
  if (!a || !b || b.status !== "booked" || a.status !== "cancelled") return; const id = ev.params.id;
  const moved = a.cBy === "family (rescheduled)", byFam = String(a.cBy || "").startsWith("family");
  if (!moved) await bnSend(`bkx_${id}`, a, id, "cancel", await bkTypes());
  if (byFam) await pushTo(await deskStaff(), { title: moved ? `📅 Booking moved · ${a.tname}` : `📅 Booking cancelled · ${a.tname}`, body: `${a.kid} · was ${t12(a.start)} on ${new Date(a.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, k: "h:booking" });
};
exports.bookingChange = onDocumentWritten({ document: "bookings/{id}", region: REGION }, (ev) => inTen(null, () => bookingChange_(ev)));
exports.bookingChangeT = onDocumentWritten({ document: "schools/{sid}/bookings/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => bookingChange_(ev)));

const { onSchedule } = require("firebase-functions/v2/scheduler");
const bookingRemind_ = async () => { await sch();
  const now = laNow(), today = ymdOf(now), types = await bkTypes();
  const q = await db.collection("bookings").where("date", ">=", addD(today, -1)).where("date", "<=", addD(today, 4)).get();
  const at = (d, hm) => { const [h, m] = hm.split(":").map(Number); const x = new Date(d + "T00:00:00"); x.setHours(h, m, 0, 0); return x; };
  for (const d of q.docs) { const b = d.data(); if (b.status !== "booked") continue;
    const st = at(b.date, b.start), en = at(b.date, b.end), hrsTo = (st - now) / 36e5;
    const { n: rem } = bnOf(types, b, "rem");
    if (rem.on) for (const h of rem.hours || []) { if (hrsTo > 0 && hrsTo <= h && (b.at ? (st - new Date(b.at)) / 36e5 > h : true) && (await once(`bkr_${d.id}_${h}`))) await bnSend(`bkr_${d.id}_${h}`, b, d.id, "rem", types); }
    const { n: fol } = bnOf(types, b, "follow"), since = (now - en) / 36e5;
    if (fol.on && since >= (+fol.hours || 1) && since < (+fol.hours || 1) + 12 && (await once(`bkf_${d.id}`))) await bnSend(`bkf_${d.id}`, b, d.id, "follow", types);
  }
};
exports.bookingRemind = onSchedule({ schedule: "every 15 minutes", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 120 }, () => perTen(() => bookingRemind_()));

const autoInquiry_ = async (ev) => { await sch();
  let sub; try { sub = JSON.parse(ev.data.data().j); } catch (e) { return; }
  const a = await getAuto("inquiry"); if (!a || !a.on) return;
  let f; try { f = JSON.parse((await db.doc(`forms/${sub.formId}`).get()).data().j); } catch (e) { return; }
  if (!f || !f.toLead || f.kind === "fam") return;
  const val = (pred) => { const q = (f.fields || []).find(pred); return q ? (sub.vals || {})[q.id] || "" : ""; };
  const email = val((q) => q.type === "email"); if (!email) return;
  const v = { first_name: firstName(val((q) => q.type === "name")), parent_name: firstName(val((q) => /parent|guardian/i.test(q.label))) || "there", trial_link: SITE + SQ() + "#bk-trial" };
  if (await once(`inq_${ev.params.id}`)) await mailOut(`inq_${ev.params.id}`, email, subT(a.sub, v), bodyHTML(a.body, v), a.att);
};
exports.autoInquiry = onDocumentCreated({ document: "submissions/{id}", region: REGION }, (ev) => inTen(null, () => autoInquiry_(ev)));
exports.autoInquiryT = onDocumentCreated({ document: "schools/{sid}/submissions/{id}", region: REGION }, (ev) => inTen(`schools/${ev.params.sid}/`, () => autoInquiry_(ev)));

const autoRun_ = async () => { await sch();
  const now = laNow(), hour = now.getHours(), today = ymdOf(now), yest = addD(today, -1);
  const autos = {}; (await readCol("autos")).forEach((a) => { if (a && a.id) autos[a.id] = a; });
  const due = (k) => autos[k] && autos[k].on && +autos[k].hour === hour;
  if (!["birthday", "welcome", "promoted", "absent", "trial_after"].some(due)) return;
  const send = async (k, key, to, v) => { if (!to) return; if (await once(key)) await mailOut(key, to, subT(autos[k].sub, v), bodyHTML(autos[k].body, v), autos[k].att); };
  let S = null, belts = {};
  if (["birthday", "welcome", "promoted", "absent"].some(due)) {
    S = (await readCol("students")).filter((s) => s && s.status !== "inactive" && s.email && !/staff|alpha one/i.test(s.prog || ""));
    try { const c = JSON.parse((await db.doc("config/main").get()).data().j); (c.belts || (c.cfg && c.cfg.belts) || []).forEach((b) => (belts[b.id] = b.name)); } catch (e) {}
  }
  const V = (s) => ({ first_name: s.first || "", parent_name: firstName(s.parent) || "there" });
  if (due("birthday")) for (const s of S) if (s.status === "active" && s.dob && s.dob.slice(5, 10) === today.slice(5)) await send("birthday", `bday_${s.id}_${today.slice(0, 4)}`, s.email, V(s));
  if (due("welcome")) for (const s of S) if (s.status === "active" && s.joined && s.joined >= yest && s.joined <= today) await send("welcome", `welcome_${s.id}`, s.email, V(s));
  if (due("promoted")) for (const s of S) { const h = (s.hist || []).slice(-1)[0]; if (s.status === "active" && h && (s.hist || []).length > 1 && h.date >= addD(today, -3) && h.date < today) await send("promoted", `promo_${s.id}_${h.date}`, s.email, Object.assign(V(s), { belt: belts[h.belt] || "new" })); }
  if (due("absent")) {
    const last = {}; (await readCol("attendance")).forEach((x) => { if (x && x.sid && x.ts && (!last[x.sid] || x.ts > last[x.sid])) last[x.sid] = x.ts; });
    const n = +autos.absent.days || 14, lim = addD(today, -n), old = addD(today, -n - 30);
    for (const s of S) { const lv = [last[s.id] || "", s.lastSeen || ""].sort().pop().slice(0, 10); if (s.status === "active" && lv && lv <= lim && lv > old && (s.joined || "") <= lim) await send("absent", `absent_${s.id}_${lv}`, s.email, Object.assign(V(s), { days: String(n) })); }
  }
  if (due("trial_after")) for (const l of await readCol("leads")) if (l && l.email && (l.trial || "").slice(0, 10) === yest && !["Enrolled", "Lost"].includes(l.status) && (l.visits || []).some((v) => (v.ts || "").slice(0, 10) === yest)) await send("trial_after", `tafter_${l.id}_${yest}`, l.email, { first_name: l.first || "", parent_name: firstName(l.parent) || "there" });
};
exports.autoRun = onSchedule({ schedule: "every 1 hours", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 300 }, () => perTen(() => autoRun_()));

/* Family Portal: link a signed-in parent to their family using the invite code (server checks everything) */
const portalClaim_ = async (req) => { await sch();
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  const tk = String((req.data || {}).tk || ""); if (!/^[\w-]{10,80}$/.test(tk)) throw new HttpsError("invalid-argument", "Bad invite.");
  const ref = db.doc(`pinv/${tk}`), s = await ref.get(); if (!s.exists) throw new HttpsError("not-found", "This invite link is not valid.");
  const v = s.data(), email = String(req.auth.token.email || "").toLowerCase();
  if (v.used && v.usedBy !== req.auth.uid) throw new HttpsError("failed-precondition", `This invite was already used. Please sign in, or ask ${SC.short} for a new invite.`);
  if (v.exp < Date.now()) throw new HttpsError("deadline-exceeded", `This invite expired. Please ask ${SC.short} for a new one.`);
  if (email !== v.email) throw new HttpsError("permission-denied", `Please use ${v.email} — that’s the email ${SC.short} invited.`);
  await db.doc(`plink/${req.auth.uid}`).set({ fam: v.fam, email, tok: tk, at: Date.now(), last: Date.now() }); if (SIDOF()) await rdb.doc(`users/${req.auth.uid}`).set({ sid: SIDOF(), at: Date.now() });
  await ref.update({ used: true, usedBy: req.auth.uid });
  return { ok: true, fam: v.fam };
};
exports.portalClaim = onCall({ region: REGION }, (req) => tenCall(req, () => portalClaim_(req), false));


/* ================= Online payments (Stripe) =================
   Card and bank numbers never touch Kickly: families enter them on Stripe's own page.
   Secrets (set once in Cloud Shell):
     STRIPE_SECRET, STRIPE_WHSEC              — Alpha's own Stripe account (used until Alpha connects through Kickly)
     KICKLY_STRIPE_SECRET, KICKLY_CONNECT_WHSEC — Kickly's platform account (Stripe Connect): every other school
   Each school connects its own Stripe account (Standard). Charges are made on the school's account; Kickly never holds the money. */
const { onRequest } = require("firebase-functions/v2/https");
const STRIPE_SECRET = defineSecret("STRIPE_SECRET");
const STRIPE_WHSEC = defineSecret("STRIPE_WHSEC");
const KICKLY_STRIPE = defineSecret("KICKLY_STRIPE_SECRET");
const KICKLY_CONNECT_WHSEC = defineSecret("KICKLY_CONNECT_WHSEC");
const KKEY = () => String(KICKLY_STRIPE.value() || "").replace(/\s+/g, "");  // a pasted key sometimes picks up spaces or line breaks
const PAYSEC = [STRIPE_SECRET, KICKLY_STRIPE];
/* this school's Stripe: its connected account (paycfg/stripe.acct) through Kickly's platform key, or Alpha's own key */
async function payCfg() { try { const d = await db.doc("paycfg/stripe").get(); return d.exists ? d.data() : null; } catch (e) { return null; } }
async function stripeFor() { const c = await payCfg(), st = TCTX.getStore() || {};
  if (c && c.acct && c.ok) { const k = KKEY(); st.live = /^(sk|rk)_live/.test(k); return require("stripe")(k, { stripeAccount: c.acct }); }
  if (TEN() === HOMET) { const k = STRIPE_SECRET.value(); st.live = /^(sk|rk)_live/.test(k); return require("stripe")(k); }
  return null; }
const NO_STRIPE = "Online payments aren’t set up yet. The owner can connect Stripe in Memberships → Online payments.";
async function needStripe() { const st = await stripeFor(); if (!st) throw new HttpsError("failed-precondition", NO_STRIPE); return st; }
const platform = () => require("stripe")(KKEY());
/* Stripe's Accounts v2 API (new connected accounts must be created there; they still work with every v1 payments call) */
async function stripeV2(path, body) {
  const r = await fetch("https://api.stripe.com" + path, { method: "POST", headers: { Authorization: "Bearer " + KKEY(), "Stripe-Version": "2026-11-18.endive", "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("stripe v2", path, r.status, JSON.stringify(j)); throw new HttpsError("failed-precondition", "Stripe: " + ((j.error && j.error.message) || "error " + r.status)); }
  return j; }
const FN = "https://us-central1-ama-hub-6f6fc.cloudfunctions.net/";
const fkOf = (email) => "e_" + Buffer.from(String(email || "").trim().toLowerCase()).toString("base64url");
const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
async function cfgOf() { let c = {}; try { c = JSON.parse((await db.doc("config/main").get()).data().j) || {}; } catch (e) {}
  // membership plans may be saved by staff in their own doc (config/mems); that copy is the latest
  try { const m = await db.doc("config/mems").get(); if (m.exists) Object.assign(c, JSON.parse(m.data().j || "{}")); } catch (e) {}
  return c; }
function priceFns(cfg) {
  const d = Object.assign({ on: false, pct: 3, round: "dollar" }, cfg.dual || {});
  const cardP = (v) => { v = +v || 0; if (!d.on || !v) return v; const x = v * (1 + (+d.pct || 0) / 100); return d.round === "dollar" ? Math.ceil(x - 1e-9) : d.round === "half" ? Math.ceil(x * 2 - 1e-9) / 2 : Math.round(x * 100) / 100; };
  const memOf = (s) => (cfg.mems || []).find((m) => m.name === s.mem);
  const base = (s) => { const m = memOf(s); return !m || m.bill === "full" ? 0 : +m.price || 0; };
  return { d, cardP, base, due: (s, type) => (type === "us_bank_account" ? base(s) : cardP(base(s))) };
}
async function canBill(uid) {
  if (!uid) return false; const s = await db.doc(`staff/${uid}`).get(); if (!s.exists) return false; const v = s.data(); if (v.status !== "active") return false;
  if (v.role === "owner" || v.role === "manager") return true; return !!(v.acc && v.acc.role === v.role && v.acc.p && v.acc.p.billing);
}
/* Test-mode (sandbox) customers and cards don't exist in live mode: ignore them once the live key is in. */
const keyLive = () => { const s = TCTX.getStore(); return s && s.live != null ? s.live : null; };
async function pcGet(fk) { const d = await db.doc(`paycust/${fk}`).get(); if (!d.exists) return null; const r = JSON.parse(d.data().j), L = keyLive();
  if (L !== null && r.cus && !!r.live !== L) { delete r.cus; delete r.pend; r.pm = null; r.status = ""; r.fail = ""; } return r; }
async function pcSet(fk, patch) { const cur = (await pcGet(fk)) || { id: fk }; const L = keyLive(); const nx = Object.assign(cur, patch, { id: fk, at: Date.now() }, L === null ? {} : { live: L }); await db.doc(`paycust/${fk}`).set({ j: JSON.stringify(nx), by: "stripe", at: Date.now() }); return nx; }
async function payWrite(p) { await db.doc(`payments/${p.id}`).set({ j: JSON.stringify(p), by: "stripe", at: Date.now() }); }
const pmLabel = (pm) => !pm ? "" : pm.type === "us_bank_account" ? `Bank ••${pm.last4}` : `${(pm.brand || "Card").replace(/^\w/, (c) => c.toUpperCase())} ••${pm.last4}`;
const todayLA = () => dayKey();

async function familyOf(email) { const e = String(email || "").trim().toLowerCase(); return (await readCol("students")).filter((s) => s && String(s.email || "").trim().toLowerCase() === e && s.status !== "inactive"); }
function priceLines(kids, P) { return kids.filter((k) => P.base(k)).map((k) => P.d.on ? `${k.first}: ${money(P.base(k))}/mo with bank autopay (ACH) · ${money(P.cardP(P.base(k)))}/mo by card` : `${k.first}: ${money(P.base(k))}/mo`); }

/* staff: make (and optionally email) a secure setup link for a family */
const payLinkMake_ = async (req) => { await sch(); if (!(await stripeFor())) throw new HttpsError("failed-precondition", NO_STRIPE);
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "Only staff with billing access can do this.");
  const email = String((req.data || {}).email || "").trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpsError("invalid-argument", "This family has no email.");
  const tk = require("crypto").randomBytes(18).toString("base64url");
  await db.doc(`paylink/${tk}`).set({ fk: fkOf(email), email, exp: Date.now() + 14 * 864e5, by: req.auth.uid, at: Date.now() });
  const url = FN + "payLink?t=" + tk + (SIDOF() ? "&s=" + SIDOF() : "");
  if ((req.data || {}).send) {
    const kids = await familyOf(email), P = priceFns(await cfgOf()), lines = priceLines(kids, P), due = String((req.data || {}).due || "");
    await mailOut("paylink_" + tk, email, `Action needed: set up your payment method for ${SC.name}`,
      `<p>Hi ${first((kids[0] || {}).parent)},</p><p>We’re moving to a new, more secure payment system. Please set up your payment method${due ? ` by <b>${esc(due)}</b>` : ""} so ${kids.length ? esc(kids.map((k) => k.first).join(" & ")) + "’s" : "your"} classes continue without interruption. It takes about 2 minutes.</p>` +
      btn(url, "Set up my payment method") +
      (lines.length ? `<p style="background:#f4f5f7;border-radius:10px;padding:12px 14px">${lines.map(esc).join("<br>")}</p>` : "") +
      (P.d.on ? `<p>You can choose <b>bank autopay (ACH)</b> or a <b>credit/debit card</b>. The price you see is the price you pay — no surprise fees at checkout.</p>` : "") +
      `<p style="color:#646a78;font-size:13px">Your card or bank details go directly to our payment partner, Stripe. ${esc(SC.short)} never sees or stores your full card or account number. This link works for 14 days.</p><p>Questions? Reply to this email or call ${esc(SC.phone)}.</p><p>Thank you!<br>${esc(SC.name)}</p>`);
  }
  return { url };
};
exports.payLinkMake = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => payLinkMake_(req), false));

/* family taps the link → Stripe's secure page (card or bank) */
const payLink_ = async (req, res) => { await sch();
  try {
    const tk = String(req.query.t || ""); const L = tk && (await db.doc(`paylink/${tk}`).get());
    if (!L || !L.exists || L.data().exp < Date.now()) { res.status(410).send(`<meta name=viewport content="width=device-width"><div style="font-family:Arial;max-width:420px;margin:60px auto;text-align:center"><h2>This link has expired</h2><p>Please ask ${esc(SC.name)} for a new one: ${esc(SC.phone)}</p></div>`); return; }
    const { fk, email } = L.data(), st = await needStripe(); let pc = await pcGet(fk);
    const kids = await familyOf(email);
    if (!pc || !pc.cus) { const c = await st.customers.create({ email, name: (kids[0] && kids[0].parent) || email, metadata: { fk } }); pc = await pcSet(fk, { cus: c.id, email }); }
    const P = priceFns(await cfgOf()), lines = priceLines(kids, P);
    const ses = await st.checkout.sessions.create({ mode: "setup", customer: pc.cus, currency: "usd", payment_method_types: ["card", "us_bank_account"],
      payment_method_options: { us_bank_account: { verification_method: "instant" } },
      success_url: SITE + "paydone.html?ok=1", cancel_url: SITE + "paydone.html?c=1", metadata: { fk },
      custom_text: lines.length ? { submit: { message: lines.join("\n").slice(0, 1150) } } : undefined });
    res.redirect(303, ses.url);
  } catch (e) { console.error(e); res.status(500).send(`Something went wrong. Please call ${SC.name} at ${SC.phone}.`); }
};
exports.payLink = onRequest({ region: REGION, secrets: PAYSEC }, (req, res) => tenReq(req, res, () => payLink_(req, res), false));

/* family taps "Pay now" in an invoice email → Stripe's secure checkout for what's still owed */
const invPayUrl = (inv) => FN + "invPay?i=" + encodeURIComponent(inv.id) + "&k=" + encodeURIComponent(inv.pk || "") + (SIDOF() ? "&s=" + SIDOF() : "");
const invMsg = (t, m) => `<meta name=viewport content="width=device-width"><div style="font-family:Arial;max-width:420px;margin:60px auto;text-align:center;color:#121318"><img src="${esc(LOGO())}" width="72" height="72" style="border-radius:50%"><h2>${t}</h2><p style="color:#555b66">${m}</p><p style="color:#555b66">Questions? Call ${esc(SC.phone)}.</p></div>`;
const invPay_ = async (req, res) => { await sch();
  try {
    const id = String(req.query.i || ""), k = String(req.query.k || "");
    const d = id && k && (await db.doc(`invoices/${id}`).get()); if (!d || !d.exists) { res.status(404).send(invMsg("Invoice not found", "This link doesn’t match an invoice.")); return; }
    const inv = JSON.parse(d.data().j); if (!inv.pk || inv.pk !== k) { res.status(404).send(invMsg("Invoice not found", "This link doesn’t match an invoice.")); return; }
    if (inv.void) { res.send(invMsg("This invoice was cancelled", "There’s nothing to pay.")); return; }
    const sub = (inv.items || []).reduce((a, x) => a + (+x.q || 1) * (+x.p || 0), 0), tot = Math.max(0, sub - (+inv.disc || 0) - (+inv.cr || 0));
    const paid = (await readCol("payments")).filter((p) => p && p.inv === inv.id).reduce((a, p) => a + (+p.amount || 0), 0);
    let left = Math.round((tot - paid) * 100);
    /* tuition invoice made at the bank (ACH) price but paid by card online → card price, same as autopay (dual pricing) */
    let cardNote = ""; if (inv.pb === "bank" && left >= 50) { const P = priceFns(await cfgOf()); if (P.d.on) { const c = Math.round(P.cardP(left / 100) * 100); if (c > left) { cardNote = `Card price · bank (ACH) price is ${money(left / 100)}`; left = c; } } }
    if (left < 50) { res.send(invMsg("Already paid ✅", `Invoice #${inv.no} is paid. Thank you!`)); return; }
    const s = ((await readCol("students")).find((x) => x && x.id === inv.sid)) || {}, email = String(s.email || "").trim().toLowerCase(), fk = email ? fkOf(email) : "";
    const st = await needStripe(); let pc = fk ? await pcGet(fk) : null;
    if (fk && (!pc || !pc.cus)) { const c = await st.customers.create({ email, name: s.parent || email, metadata: { fk } }); pc = await pcSet(fk, { cus: c.id, email }); }
    const nm = `${s.first || ""} ${s.last || ""}`.trim(), mo = ((inv.items || []).find((x) => x.mo) || {}).mo;
    const ses = await st.checkout.sessions.create({ mode: "payment", customer: pc && pc.cus ? pc.cus : undefined, payment_method_types: ["card"],
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: left, product_data: { name: `Invoice #${inv.no}${nm ? " · " + nm : ""}`, description: ([(inv.items || []).map((x) => x.n).join(", "), cardNote].filter(Boolean).join(" — ")).slice(0, 300) || undefined } } }],
      payment_intent_data: { description: `Invoice #${inv.no}${nm ? " · " + nm : ""}`, metadata: Object.assign({ sid: String(inv.sid || ""), inv: inv.id, fk, name: nm.slice(0, 80), label: "Card (online)", note: `Invoice #${inv.no}` }, mo ? { month: mo } : {}) },
      success_url: SITE + "paydone.html?paid=" + inv.no, cancel_url: SITE + "paydone.html?pc=1", metadata: { inv: inv.id } });
    res.redirect(303, ses.url);
  } catch (e) { console.error(e); res.status(500).send(invMsg("Something went wrong", "We couldn’t open the payment page.") + `<p style="font-family:Arial;text-align:center;color:#9aa0aa;font-size:12px">${esc(String((e && e.message) || "").slice(0, 160))}</p>`); }
};
exports.invPay = onRequest({ region: REGION, secrets: PAYSEC }, (req, res) => tenReq(req, res, () => invPay_(req, res), false));

/* Stripe tells us what happened */
/* Two endpoints point here: Alpha's own account (STRIPE_WHSEC) and Kickly's Connect endpoint for every connected school
   (KICKLY_CONNECT_WHSEC; the event says which account → stripeacct/{acct} says which school). */
const stripeHook_ = async (req, res) => {
  const sig = req.headers["stripe-signature"], S = require("stripe"); let ev = null;
  try { ev = S(STRIPE_SECRET.value()).webhooks.constructEvent(req.rawBody, sig, STRIPE_WHSEC.value()); } catch (e) {
    try { ev = S(KKEY()).webhooks.constructEvent(req.rawBody, sig, String(KICKLY_CONNECT_WHSEC.value() || "").trim()); } catch (e2) { res.status(400).send("bad signature"); return; } }
  let ten = HOMET;
  if (ev.account) { const x = await rdb.doc(`stripeacct/${ev.account}`).get(); if (!x.exists || !okSid(x.data().sid)) { res.json({ ok: true, skip: "unknown account" }); return; } ten = `schools/${x.data().sid}/`; }
  return inTen(ten, () => stripeEvent(ev, res));
};
const stripeEvent = async (ev, res) => { await sch();
  try {
    const o = ev.data.object;
    if (ev.type === "account.updated" && ev.account) { await db.doc("paycfg/stripe").set({ ok: !!o.charges_enabled, at: Date.now() }, { merge: true }); res.json({ ok: true }); return; }
    const st = await stripeFor(); if (!st) { res.json({ ok: true, skip: "no stripe" }); return; }
    const savePm = async (si, cus, fk) => { const pm = si.payment_method; if (!pm || typeof pm === "string") return;
      const ok = si.status === "succeeded";
      if (ok) await st.customers.update(cus, { invoice_settings: { default_payment_method: pm.id } });
      const info = pm.type === "us_bank_account" ? { type: pm.type, last4: pm.us_bank_account.last4, bank: pm.us_bank_account.bank_name || "" } : { type: "card", last4: pm.card.last4, brand: pm.card.brand, funding: pm.card.funding, exp: `${pm.card.exp_month}/${String(pm.card.exp_year).slice(2)}` };
      if (ok) await pcSet(fk, { cus, pm: Object.assign({ id: pm.id }, info), status: "ok", fail: "", pend: null });
      else await pcSet(fk, { cus, pend: Object.assign({ id: pm.id, si: si.id }, info), status: (await pcGet(fk) || {}).pm ? "ok" : "verify" }); };
    if (ev.type === "checkout.session.completed" && o.mode === "setup") {
      const si = await st.setupIntents.retrieve(o.setup_intent, { expand: ["payment_method"] });
      await savePm(si, o.customer, o.metadata.fk || fkOf(o.customer_details && o.customer_details.email));
    }
    if (ev.type === "setup_intent.succeeded" || ev.type === "setup_intent.setup_failed") {
      const si = await st.setupIntents.retrieve(o.id, { expand: ["payment_method"] }); const cus = si.customer;
      if (cus) { const c = await st.customers.retrieve(cus); const fk = (c.metadata && c.metadata.fk) || fkOf(c.email);
        if (ev.type === "setup_intent.succeeded") await savePm(si, cus, fk);
        else { const cur = await pcGet(fk); if (cur && cur.pend && cur.pend.si === si.id) await pcSet(fk, { pend: null, status: cur.pm ? "ok" : "failed", fail: "Bank verification failed — send a new link" }); } }
    }
    if (ev.type === "payment_intent.succeeded" && o.metadata && o.metadata.sid) {
      const m = o.metadata, pm = m.label || "Stripe";
      await payWrite(Object.assign({ id: "st_" + o.id, sid: m.sid, amount: o.amount / 100, date: todayLA(), method: pm, stripe: o.id }, m.month ? { month: m.month } : {}, m.inv ? { inv: m.inv } : {}, m.note ? { note: m.note } : {}));
      if (m.fk) await pcSet(m.fk, { status: "ok", fail: "" });
      if (m.run) await db.doc(`payrun/${m.run}`).set({ status: "paid", pi: o.id, at: Date.now() }, { merge: true });
    }
    if (ev.type === "payment_intent.payment_failed" && o.metadata && o.metadata.sid) {
      const m = o.metadata, why = (o.last_payment_error && o.last_payment_error.message) || "Payment failed";
      if (m.fk) await pcSet(m.fk, { status: "failed", fail: why, failAt: todayLA() });
      if (m.run) await db.doc(`payrun/${m.run}`).set({ status: "failed", why, at: Date.now() }, { merge: true });
      await mailOut("payfail_" + o.id, SC.email, `Payment failed · ${m.name || m.sid}`, `<p><b>${esc(m.name || "")}</b>’s payment of <b>${money(o.amount / 100)}</b> failed.</p><p>${esc(why)}</p><p>They’re on the Alert student list in Kickly. You can send them a new payment link from their profile.</p>`);
    }
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).send("error"); }
};
exports.stripeHook = onRequest({ region: REGION, secrets: [STRIPE_SECRET, STRIPE_WHSEC, KICKLY_STRIPE, KICKLY_CONNECT_WHSEC] }, (req, res) => stripeHook_(req, res));

/* one-time charge to the card / bank on file (staff with billing access) */
const payCharge_ = async (req) => { await sch();
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "Only staff with billing access can do this.");
  const d = req.data || {}, amt = Math.round((+d.amount || 0) * 100), email = String(d.email || "").trim().toLowerCase();
  if (amt < 50) throw new HttpsError("invalid-argument", "The amount is too small.");
  const st = await needStripe();
  const fk = fkOf(email), pc = await pcGet(fk); if (!pc || !pc.cus || !pc.pm) throw new HttpsError("failed-precondition", "This family hasn’t set up a payment method yet.");
  try {
    const pi = await st.paymentIntents.create({ amount: amt, currency: "usd", customer: pc.cus, payment_method: pc.pm.id, payment_method_types: [pc.pm.type === "us_bank_account" ? "us_bank_account" : "card"], off_session: true, confirm: true,
      description: String(d.note || SC.name).slice(0, 200), metadata: { sid: String(d.sid || ""), fk, inv: String(d.inv || ""), note: String(d.note || "").slice(0, 200), name: String(d.name || "").slice(0, 80), label: pmLabel(pc.pm) } }, { idempotencyKey: "one_" + String(d.key || "") });
    return { status: pi.status };
  } catch (e) { throw new HttpsError("aborted", (e && e.message) || "The payment didn’t go through."); }
};
exports.payCharge = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => payCharge_(req), false));

/* Refunds: the owner, or staff whose position is at or above the refund position (default: Senior Admin Specialist) on that team */
async function canRefund(uid) {
  if (!uid) return false; const sd = await db.doc(`staff/${uid}`).get(); if (!sd.exists) return false; const v = sd.data(); if (v.status !== "active") return false;
  if (v.role === "owner") return true;
  const cfg = await cfgOf(), ao = await readCol("aone"), P = ao.filter((x) => x && x.k === "pos"), me = ao.find((x) => x && x.k === "staff" && x.uid === uid);
  const t = P.find((x) => x.name === cfg.rfPos) || P.find((x) => /senior/i.test(x.name || "") && /admin/i.test(x.name || "")); if (!t) return false;
  const mine = me && P.find((x) => x.name === me.pos); return !!(mine && mine.team === t.team && (+mine.rank || 0) >= (+t.rank || 0));
}
const payRefund_ = async (req) => { await sch(); const uid = req.auth && req.auth.uid;
  if (!(await canRefund(uid))) throw new HttpsError("permission-denied", "Only the owner and Senior Admin Specialists (and above) can give refunds.");
  const d = req.data || {}, pid = String(d.pid || ""), why = String(d.why || "").trim().slice(0, 300), cents = Math.round((+d.amount || 0) * 100);
  if (!pid || cents < 1) throw new HttpsError("invalid-argument", "Enter the refund amount.");
  if (!why) throw new HttpsError("invalid-argument", "Write the reason for the refund.");
  const ref = db.doc(`payments/${pid}`), snap = await ref.get(); if (!snap.exists) throw new HttpsError("not-found", "Payment not found.");
  const p = JSON.parse(snap.data().j || "{}"); if (!p.stripe) throw new HttpsError("failed-precondition", "This payment wasn’t made online — record the refund instead.");
  const left = Math.round((+p.amount || 0) * 100) - Math.round((+p.rf || 0) * 100); if (cents > left) throw new HttpsError("invalid-argument", `You can refund up to ${money(left / 100)}.`);
  const st = await needStripe(), who = ((await db.doc(`staff/${uid}`).get()).data() || {}).name || "Staff";
  let r; try { r = await st.refunds.create({ payment_intent: p.stripe, amount: cents, reason: "requested_by_customer", metadata: { sid: String(p.sid || ""), pid, by: who.slice(0, 80), why: why.slice(0, 200) } }, { idempotencyKey: "rf_" + pid + "_" + String(d.key || "") }); }
  catch (e) { throw new HttpsError("aborted", (e && e.message) || "Stripe couldn’t make the refund."); }
  const amt = cents / 100, date = todayLA();
  await payWrite({ id: "rf_" + r.id, sid: p.sid, amount: -amt, date, method: "Refund · " + (p.method || "Stripe"), note: "Refund: " + why, refOf: pid, by: who, stripeRf: r.id, rfStatus: r.status });
  p.rf = Math.round(((+p.rf || 0) + amt) * 100) / 100; await ref.set({ j: JSON.stringify(p), by: "stripe", at: Date.now() });
  try { const ss = await db.doc(`students/${p.sid}`).get(), sj = ss.exists ? JSON.parse(ss.data().j || "{}") : {}, to = String(sj.email || "").trim();
    if (to) await mailOut("refund_" + r.id, to, `Refund of ${money(amt)} · ${SC.name}`, `<p>Hi${sj.parent ? " " + esc(String(sj.parent).split(" ")[0]) : ""},</p><p>We’ve refunded <b>${money(amt)}</b> to your ${esc(p.method || "payment method")} for ${esc(sj.first || "your student")}.</p><p>Reason: ${esc(why)}</p><p>It usually shows on your statement in 5–10 business days.</p><p>Thank you,<br>${esc(SC.name)}</p>`); } catch (e) { console.warn("refund mail", e); }
  return { ok: true, status: r.status, amount: amt };
};
exports.payRefund = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => payRefund_(req), false));

/* monthly tuition autopay (only students with Autopay on, from the start month, on the billing day) */
const payRun_ = async () => { await sch();
  const cfg = await cfgOf(), pay = cfg.pay || {}; if (!pay.on) return;
  const today = todayLA(), month = today.slice(0, 7), day = +today.slice(8, 10);
  if (pay.start && month < pay.start) return; if (day < (+pay.day || 1)) return;
  const P = priceFns(cfg), st = await stripeFor(); if (!st) return;
  const S = (await readCol("students")).filter((s) => s && s.auto && s.status === "active" && s.email && !recActive(s));
  const paid = {}; (await readCol("payments")).forEach((p) => { if (p && p.month === month && p.sid) paid[p.sid] = (paid[p.sid] || 0) + (+p.amount || 0); });
  for (const s of S) {
    const run = `${s.id}_${month}`; const r = db.doc(`payrun/${run}`);
    try { await r.create({ at: Date.now(), status: "start" }); } catch (e) { continue; } // already tried this month
    const fk = fkOf(s.email), pc = await pcGet(fk); if (!pc || !pc.pm) { await r.set({ status: "nopm" }, { merge: true }); continue; }
    const left = Math.round((P.due(s, pc.pm.type) - (paid[s.id] || 0)) * 100); if (left < 50) { await r.set({ status: "paid-already" }, { merge: true }); continue; }
    try {
      const pi = await st.paymentIntents.create({ amount: left, currency: "usd", customer: pc.cus, payment_method: pc.pm.id, payment_method_types: [pc.pm.type === "us_bank_account" ? "us_bank_account" : "card"], off_session: true, confirm: true,
        description: `Tuition ${month} · ${s.first} ${s.last || ""}`.trim(), metadata: { sid: s.id, month, fk, run, name: `${s.first} ${s.last || ""}`.trim(), label: pmLabel(pc.pm) } }, { idempotencyKey: "tuition_" + run });
      await r.set({ status: pi.status, pi: pi.id }, { merge: true });
    } catch (e) { await r.set({ status: "failed", why: e.message }, { merge: true }); }
  }
};
exports.payRun = onSchedule({ schedule: "every day 07:00", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 540, secrets: PAYSEC }, () => perTen(() => payRun_()));

/* ================= Recurring billing (per student) =================
   s.rec = [{id, n, amt, every:"week"|"2week"|"month"|"year", start, ends:"never"|"count"|"date", count, until, how:"auto"|"invoice", dueIn, note, paused}]
   Each due date makes one invoice (idempotent via recrun/{sid_recid_date}); "auto" charges the saved card/bank. */
const ymdAdd = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const ymAdd = (d, n) => { const [y, m, dd] = d.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1)); const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(dd, last)); return t.toISOString().slice(0, 10); };
const recOcc = (r, k) => r.every === "week" ? ymdAdd(r.start, 7 * k) : r.every === "2week" ? ymdAdd(r.start, 14 * k) : r.every === "year" ? ymAdd(r.start, 12 * k) : ymAdd(r.start, k);
const recLive = (r, d, k) => !r.paused && r.start && d >= r.start && !(r.ends === "count" && k >= (+r.count || 0)) && !(r.ends === "date" && r.until && d > r.until);
const recActive = (s) => (s.rec || []).some((r) => !r.paused && r.start && !(r.ends === "date" && r.until && r.until < todayLA()) && !(r.ends === "count" && +r.count > 0 && recOcc(r, +r.count - 1) < todayLA()));
async function nextInvNo() {
  const ref = db.doc("meta/invno");
  return db.runTransaction(async (t) => { const d = await t.get(ref); let n = d.exists ? +d.data().n : 0;
    if (!n) n = (await readCol("invoices")).reduce((a, i) => Math.max(a, +i.no || 0), 1000);
    n += 1; t.set(ref, { n }); return n; });
}
const recRun_ = async () => { await sch();
  const cfg = await cfgOf(); if (!(cfg.rec && cfg.rec.on)) return;
  const today = todayLA(), from = ymdAdd(today, -6), P = priceFns(cfg); const st = await stripeFor();
  const S = (await readCol("students")).filter((s) => s && s.status === "active" && (s.rec || []).length);
  for (const s of S) for (const r of s.rec) {
    if (r.paused || !r.start || !(+r.amt > 0)) continue;
    for (let k = 0; k < 600; k++) { const d = recOcc(r, k); if (d > today) break; if (d < from) continue; if (!recLive(r, d, k)) continue;
      const key = `${s.id}_${r.id}_${d}`.replace(/[^\w-]/g, "-"), run = db.doc(`recrun/${key}`);
      try { await run.create({ at: Date.now(), status: "start" }); } catch (e) { continue; }
      try {
        const fk = s.email ? fkOf(s.email) : "", pc = fk ? await pcGet(fk) : null, pm = pc && pc.pm;
        const auto = r.how === "auto" && pm && st, type = pm ? pm.type : (s.payBy === "card" ? "card" : "us_bank_account");
        const amt = type === "us_bank_account" ? +r.amt : P.cardP(+r.amt), no = await nextInvNo(), id = "rv_" + key;
        const per = r.every === "month" ? new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) : "week of " + new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
        const inv = { id, pk: require("crypto").randomBytes(12).toString("base64url"), pb: type === "us_bank_account" && P.d.on ? "bank" : "", no, sid: s.id, date: d, due: auto ? d : ymdAdd(d, +r.dueIn >= 0 ? +r.dueIn : 7), items: [Object.assign({ n: `${r.n || "Tuition"} · ${r.every === "year" ? d.slice(0, 4) : per}`, q: 1, p: amt }, r.every === "month" ? { mo: d.slice(0, 7) } : {})], disc: 0, note: r.note || "", by: "Recurring billing", at: today + "T07:00", rec: r.id };
        await db.doc(`invoices/${id}`).set({ j: JSON.stringify(inv), by: "recurring", at: Date.now() });
        const nm = `${s.first} ${s.last || ""}`.trim();
        if (auto) {
          const pi = await st.paymentIntents.create({ amount: Math.round(amt * 100), currency: "usd", customer: pc.cus, payment_method: pm.id, payment_method_types: [pm.type === "us_bank_account" ? "us_bank_account" : "card"], off_session: true, confirm: true,
            description: `${r.n || "Tuition"} · ${nm} · Invoice #${no}`, metadata: { sid: s.id, inv: id, fk, name: nm, label: pmLabel(pm), note: `Invoice #${no}` } }, { idempotencyKey: "rec_" + key });
          await run.set({ status: pi.status, pi: pi.id, inv: id }, { merge: true });
        } else {
          if (s.email) await mailOut("recinv_" + key, s.email, `Invoice #${no} · ${r.n || "Tuition"} for ${s.first}`,
            `<p>Hi ${esc(((s.parent || "").trim().split(" ")[0]) || "there")},</p><p>Here’s ${esc(s.first)}’s invoice from ${esc(SC.name)}.</p>
            <table style="width:100%;border-collapse:collapse;margin:12px 0"><tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(inv.items[0].n)}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right"><b>${money(amt)}</b></td></tr>
            <tr><td style="padding:8px 0">Due</td><td style="padding:8px 0;text-align:right"><b>${new Date(inv.due + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</b></td></tr></table>
            ${r.note ? `<p>${esc(r.note)}</p>` : ""}${btn(invPayUrl(inv), "Pay now")}<p>You can also pay at the front desk. Questions? Reply to this email or call ${esc(SC.phone)}.</p><p>Thank you!<br>${esc(SC.name)}</p>`);
          await run.set({ status: "invoiced", inv: id }, { merge: true });
        }
      } catch (e) { console.error(e); await run.set({ status: "failed", why: e.message }, { merge: true }); }
    }
  }
};
exports.recRun = onSchedule({ schedule: "every day 06:30", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 540, secrets: PAYSEC }, () => perTen(() => recRun_()));

/* is Stripe connected? (owner/manager sees this in Memberships) */
const payStatus_ = async (req) => { await sch();
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No access.");
  const c = await payCfg();
  try {
    if (c && c.acct) { const a = await platform().accounts.retrieve(c.acct), ok = !!a.charges_enabled;
      if (ok !== !!c.ok) await db.doc("paycfg/stripe").set({ ok, at: Date.now() }, { merge: true });
      return { ok, mode: "connect", connected: true, needs: !ok, live: /^(sk|rk)_live/.test(KKEY()), name: (a.settings && a.settings.dashboard && a.settings.dashboard.display_name) || (a.business_profile && a.business_profile.name) || a.email || "" }; }
    if (TEN() !== HOMET) return { ok: false, mode: "connect", connected: false };
    const a = await require("stripe")(STRIPE_SECRET.value()).accounts.retrieve(); return { ok: true, mode: "own", live: !String(STRIPE_SECRET.value()).startsWith("sk_test"), name: (a.settings && a.settings.dashboard && a.settings.dashboard.display_name) || a.email || "" };
  } catch (e) { return { ok: false, why: e.message }; }
};
/* owner connects the school's own Stripe account (new or existing) through Stripe's onboarding pages */
const stripeConnect_ = async (req) => { await sch();
  const uid = req.auth && req.auth.uid, me = uid && (await db.doc(`staff/${uid}`).get());
  if (!me || !me.exists || me.data().role !== "owner" || me.data().status !== "active") throw new HttpsError("permission-denied", "Only the owner can connect Stripe.");
  let c = await payCfg();
  if (!c || !c.acct) {
    // the school's own Stripe account: full Stripe Dashboard, Stripe charges its fees and covers losses (like a "Standard" account)
    const a = await stripeV2("/v2/core/accounts", { contact_email: SC.email || me.data().email, display_name: SC.name, dashboard: "full",
      identity: { country: "us" },
      configuration: { merchant: { capabilities: { card_payments: { requested: true }, ach_debit_payments: { requested: true } } } },
      defaults: { currency: "usd", responsibilities: { fees_collector: "stripe", losses_collector: "stripe" } },
      metadata: { sid: SIDOF() } });
    c = { acct: a.id, ok: false, v: 2, at: Date.now() }; await db.doc("paycfg/stripe").set(c); await rdb.doc(`stripeacct/${a.id}`).set({ sid: SIDOF(), at: Date.now() }); }
  const back = SITE + SQ() + "#memberships";
  const l = await stripeV2("/v2/core/account_links", { account: c.acct, use_case: { type: "account_onboarding", account_onboarding: { return_url: back, refresh_url: back } } });
  return { url: l.url };
};
exports.stripeConnect = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => stripeConnect_(req).catch((e) => { if (e instanceof HttpsError) throw e; console.error("stripeConnect", e); throw new HttpsError("failed-precondition", "Stripe: " + ((e && e.raw && e.raw.message) || (e && e.message) || "couldn’t connect")); }), false));

exports.payStatus = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => payStatus_(req), false));

/* staff: "check again" — read the family's saved card / bank straight from Stripe and store it,
   for when Stripe's "all set" message (webhook) didn't reach Kickly */
const payRefresh_ = async (req) => { await sch();
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No access.");
  const email = String((req.data && req.data.email) || "").trim().toLowerCase(); if (!email) throw new HttpsError("invalid-argument", "No email.");
  const st = await needStripe(), fk = fkOf(email), pc = await pcGet(fk);
  const cuses = [];
  if (pc && pc.cus) cuses.push(pc.cus);
  try { const L = await st.customers.list({ email, limit: 10 }); L.data.forEach((c) => { if (!cuses.includes(c.id)) cuses.push(c.id); }); } catch (e) { console.warn("payRefresh list", e.message); }
  let best = null, bestCus = null;
  for (const cus of cuses) for (const type of ["card", "us_bank_account"]) {
    try { const r = await st.paymentMethods.list({ customer: cus, type, limit: 10 }); r.data.forEach((pm) => { if (!best || pm.created > best.created) { best = pm; bestCus = cus; } }); } catch (e) { console.warn("payRefresh pm", e.message); } }
  if (!best) return { found: false };
  const info = best.type === "us_bank_account" ? { type: best.type, last4: best.us_bank_account.last4, bank: best.us_bank_account.bank_name || "" } : { type: "card", last4: best.card.last4, brand: best.card.brand, funding: best.card.funding, exp: `${best.card.exp_month}/${String(best.card.exp_year).slice(2)}` };
  try { await st.customers.update(bestCus, { invoice_settings: { default_payment_method: best.id } }); } catch (e) { console.warn("payRefresh default", e.message); }
  await pcSet(fk, { cus: bestCus, email, pm: Object.assign({ id: best.id }, info), status: "ok", fail: "", pend: null });
  return { found: true, last4: info.last4, type: info.type };
};
exports.payRefresh = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => payRefresh_(req), false));

/* staff removes a saved card or bank (detached in Stripe too) */
const payRemove_ = async (req) => { await sch();
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No access.");
  const email = String((req.data && req.data.email) || "").trim().toLowerCase(); if (!email) throw new HttpsError("invalid-argument", "No email.");
  const st = await needStripe();
  const fk = fkOf(email), pc = await pcGet(fk); if (!pc) return { ok: true };
  for (const x of [pc.pm, pc.pend]) if (x && x.id) { try { await st.paymentMethods.detach(x.id); } catch (e) { console.warn(e.message); } }
  if (pc.cus) { try { await st.customers.update(pc.cus, { invoice_settings: { default_payment_method: "" } }); } catch (e) {} }
  await pcSet(fk, { pm: null, pend: null, status: "", fail: "" });
  return { ok: true };
};
exports.payRemove = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => payRemove_(req), false));

/* family portal: signed-in parent gets their own setup link */
const portalPayLink_ = async (req) => { await sch(); if (!(await stripeFor())) throw new HttpsError("failed-precondition", NO_STRIPE);
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  const pl = await db.doc(`plink/${req.auth.uid}`).get(); if (!pl.exists) throw new HttpsError("permission-denied", "No family linked.");
  const fam = await db.doc(`fam/${pl.data().fam}`).get(); if (!fam.exists) throw new HttpsError("not-found", "Family not found.");
  const email = String(req.auth.token.email || "").toLowerCase(), emails = (fam.data().emails || []).map((x) => String(x).toLowerCase());
  const use = emails.includes(email) ? email : emails[0]; if (!use) throw new HttpsError("failed-precondition", "No email on file.");
  const tk = require("crypto").randomBytes(18).toString("base64url");
  await db.doc(`paylink/${tk}`).set({ fk: fkOf(use), email: use, exp: Date.now() + 864e5, by: "portal:" + req.auth.uid, at: Date.now() });
  return { url: FN + "payLink?t=" + tk + (SIDOF() ? "&s=" + SIDOF() : "") };
};
exports.portalPayLink = onCall({ region: REGION, secrets: PAYSEC }, (req) => tenCall(req, () => portalPayLink_(req), false));

/* ================= Inbox: info@ Gmail inside Kickly =================
   Keyless: the functions' own service account signs a JWT (IAM signJwt) and Google Workspace
   domain-wide delegation lets it act as the mailbox. Nothing from Gmail is stored in Firestore. */
const MAIL_SA = "kickly-mail@ama-hub-6f6fc.iam.gserviceaccount.com", MAILBOX = "info@amatkdo.com", GSCOPE = "https://www.googleapis.com/auth/gmail.modify";
const MBX = new AsyncLocalStorage();
const curBox = () => (MBX.getStore() || {}).box || MAILBOX;
let GTOK = {};
async function mbWrap(req, fn) {
  let box = MAILBOX;
  if ((req.data || {}).mbx === "me") { const st = await canInbox(req.auth && req.auth.uid), em = String((req.auth && req.auth.token && req.auth.token.email) || "").toLowerCase();
    if (!st || st.role !== "owner" || !/@amatkdo\.com$/.test(em)) throw new HttpsError("permission-denied", "Only the owner's own mailbox."); box = em; }
  return MBX.run({ box }, fn);
}
async function canInbox(uid) {
  if (!uid) return null; const s = await db.doc(`staff/${uid}`).get(); if (!s.exists) return null; const v = s.data(); if (v.status !== "active") return null;
  if (v.role === "owner" || (v.acc && v.acc.role === v.role && v.acc.p && v.acc.p.inbox)) return v; return null;
}
async function gmailToken() {
  const box = curBox(), c = GTOK[box]; if (c && Date.now() < c.exp - 120000) return c.t;
  const MD = "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/", H = { "Metadata-Flavor": "Google" };
  const sa = await (await fetch(MD + "email", { headers: H })).text();
  const at = await (await fetch(MD + "token", { headers: H })).json();
  const now = Math.floor(Date.now() / 1000);
  const sj = await fetch(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(sa)}:signJwt`, { method: "POST", headers: { Authorization: "Bearer " + at.access_token, "content-type": "application/json" },
    body: JSON.stringify({ payload: JSON.stringify({ iss: sa, sub: box, scope: GSCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }) }) });
  const sjo = await sj.json(); if (!sj.ok) { console.error("signJwt", sj.status, JSON.stringify(sjo).slice(0, 400)); throw new HttpsError("failed-precondition", "not-connected:sign"); }
  const tk = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: sjo.signedJwt }) });
  const tko = await tk.json(); if (!tk.ok) { console.error("gmail token", tk.status, JSON.stringify(tko).slice(0, 400)); throw new HttpsError("failed-precondition", "not-connected:delegation"); }
  GTOK[box] = { t: tko.access_token, exp: Date.now() + (tko.expires_in || 3600) * 1000 }; return GTOK[box].t;
}
async function gm(path, opt = {}) {
  const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/" + path, Object.assign({}, opt, { headers: Object.assign({ Authorization: "Bearer " + (await gmailToken()), "content-type": "application/json" }, opt.headers || {}) }));
  if (r.status === 204) return {}; const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("gmail", path, r.status, JSON.stringify(j).slice(0, 300)); if (r.status === 403 && /disabled|not been used/i.test(JSON.stringify(j))) throw new HttpsError("failed-precondition", "not-connected:api"); throw new HttpsError("internal", "Gmail error."); }
  return j;
}
const hdr = (m, n) => { const h = ((m.payload || {}).headers || []).find((x) => x.name.toLowerCase() === n.toLowerCase()); return h ? h.value : ""; };
const addrs = (s) => (String(s || "").match(/[\w.+'-]+@[\w-]+(\.[\w-]+)+/g) || []).map((x) => x.toLowerCase());
const nameOfAddr = (s) => { const m = String(s || "").match(/^\s*"?([^"<]+?)"?\s*</); return m ? m[1].trim() : (addrs(s)[0] || ""); };
let FAMC = { at: 0, m: null };
async function famMap() {
  if (FAMC.m && Date.now() - FAMC.at < 120000) return FAMC.m;
  const m = {}; (await readCol("students")).forEach((s) => { if (!s || !s.email) return; for (const e of addrs(s.email)) (m[e] = m[e] || []).push({ id: s.id, n: `${s.first} ${s.last || ""}`.trim(), p: s.parent || "", st: s.status || "" }); }); FAMC = { at: Date.now(), m }; return m;
}
const b64d = (s) => Buffer.from(String(s || "").replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
const b64u = (s) => Buffer.from(s, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function partsOf(p, out = { text: "", html: "", att: [] }) {
  if (!p) return out;
  if (p.filename && p.body && (p.body.attachmentId || p.body.size)) out.att.push({ n: p.filename, size: p.body.size || 0, type: p.mimeType || "" });
  else if (p.mimeType === "text/plain" && p.body && p.body.data && !out.text) out.text = b64d(p.body.data);
  else if (p.mimeType === "text/html" && p.body && p.body.data && !out.html) out.html = b64d(p.body.data);
  (p.parts || []).forEach((x) => partsOf(x, out)); return out;
}
const ENT = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", zwnj: "", zwj: "", shy: "", ensp: " ", emsp: " ", thinsp: " ", hellip: "…", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", bull: "•", middot: "·", copy: "©", reg: "®", trade: "™", euro: "€", laquo: "«", raquo: "»" };
const unEnt = (t) => String(t || "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, e) => { const k = e.toLowerCase(); if (k[0] === "#") { const n = k[1] === "x" ? parseInt(k.slice(2), 16) : +k.slice(1); return n ? String.fromCodePoint(n) : ""; } return ENT[k] !== undefined ? ENT[k] : m; });
const tidy = (t) => unEnt(t).replace(/[\u200b-\u200f\u2060\ufeff\u034f\u00ad\u180e]/g, "").replace(/\r/g, "").replace(/[ \t\u00a0]+/g, " ").split("\n").map((l) => l.trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
const htmlText = (h) => tidy(String(h || "").replace(/<(style|script|head|title)[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|tr|h\d|table|blockquote)>/gi, "\n").replace(/<[^>]+>/g, ""));
function cutQuote(t) {
  const L = String(t || "").replace(/\r/g, "").split("\n"); const out = [];
  for (let i = 0; i < L.length; i++) { const l = L[i];
    if (/^On .{6,200}wrote:\s*$/.test(l) || (/^On .{6,200}$/.test(l) && /wrote:\s*$/.test(L[i + 1] || "")) || /^-{2,}\s*Original Message\s*-{2,}/i.test(l) || /^From: .+/.test(l) && /^(Sent|Date): /.test(L[i + 1] || "") || /님이 작성:\s*$/.test(l)) break;
    if (/^>/.test(l)) continue; out.push(l); }
  return out.join("\n").trim();
}
/* original HTML for a Gmail-like view; the app shows it in a sandboxed frame where scripts can't run */
const cleanHtml = (h) => String(h || "").replace(/<(script|iframe|object|embed|form|meta|link|base)\b[\s\S]*?(<\/\1>|>)/gi, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
const msgOut = (m, mine) => { const p = partsOf(m.payload); const full = p.text ? tidy(p.text) : htmlText(p.html); const body = cutQuote(full) || full.slice(0, 4000); const html = p.html && p.html.length < 200000 ? cleanHtml(p.html) : "";
  return { id: m.id, from: hdr(m, "From"), fromN: nameOfAddr(hdr(m, "From")), to: hdr(m, "To"), cc: hdr(m, "Cc"), date: +m.internalDate || 0, body: body.slice(0, 20000), html, quoted: full.length > body.length + 20, att: p.att, mine: addrs(hdr(m, "From")).includes(mine), mid: hdr(m, "Message-ID") || hdr(m, "Message-Id"), unread: (m.labelIds || []).includes("UNREAD") }; };

const mailList_ = async (req) => mbWrap(req, async () => { await sch();
  if (!(await canInbox(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No inbox access.");
  const d = req.data || {}, box = d.box || "inbox", famP = famMap(), unP = gm("labels/INBOX").then((x) => x.threadsUnread || 0).catch(() => 0);
  let q = String(d.q || "").slice(0, 400); const em = (d.emails || []).flatMap(addrs).slice(0, 20);
  if (em.length) q = `{${em.map((e) => `from:${e} to:${e} cc:${e}`).join(" ")}} ` + q;
  if (box === "unread") q += " is:unread"; if (box === "starred") q += " is:starred"; if (box === "sent") q += " in:sent";
  const lbl = box === "inbox" || box === "families" || box === "unread" ? "&labelIds=INBOX" : /^lb:[\w-]+$/.test(box) ? "&labelIds=" + encodeURIComponent(box.slice(3)) : "";
  const r = await gm(`threads?maxResults=${box === "families" ? 40 : 25}${lbl}${box === "all" || em.length ? "&includeSpamTrash=false" : ""}${q.trim() ? "&q=" + encodeURIComponent(q.trim()) : ""}${d.page ? "&pageToken=" + encodeURIComponent(d.page) : ""}`);
  const ids = (r.threads || []).map((t) => t.id);
  const [T, fams] = await Promise.all([Promise.all(ids.map((id) => gm(`threads/${id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Cc&metadataHeaders=Subject&metadataHeaders=Date`).catch(() => null))), famP]);
  let out = T.filter(Boolean).map((t) => { const M = t.messages || [], last = M[M.length - 1] || {}, firstM = M[0] || {};
    const who = new Set(); M.forEach((m) => [hdr(m, "From"), hdr(m, "To"), hdr(m, "Cc")].flatMap(addrs).forEach((a) => a !== curBox() && who.add(a)));
    const fam = []; who.forEach((a) => (fams[a] || []).forEach((x) => fam.some((y) => y.id === x.id) || fam.push(x)));
    const lastIn = [...M].reverse().find((m) => !addrs(hdr(m, "From")).includes(curBox())) || last;
    return { id: t.id, sub: hdr(firstM, "Subject") || "(no subject)", from: nameOfAddr(hdr(lastIn, "From")), fromE: addrs(hdr(lastIn, "From"))[0] || "", snip: tidy(last.snippet || "").replace(/\s+/g, " "), date: +last.internalDate || 0, n: M.length,
      unread: M.some((m) => (m.labelIds || []).includes("UNREAD")), star: M.some((m) => (m.labelIds || []).includes("STARRED")), inbox: M.some((m) => (m.labelIds || []).includes("INBOX")), fam: fam.slice(0, 4), mine: addrs(hdr(last, "From")).includes(curBox()) }; });
  if (box === "families") out = out.filter((t) => t.fam.length);
  const unread = await unP;
  return { threads: out, next: r.nextPageToken || "", unread, box: curBox() };
});
exports.mailList = onCall({ region: REGION, timeoutSeconds: 60, serviceAccount: MAIL_SA, memory: "512MiB" }, (req) => tenCall(req, () => mailList_(req), true));

const mailThread_ = async (req) => mbWrap(req, async () => { await sch();
  if (!(await canInbox(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No inbox access.");
  const id = String((req.data || {}).id || ""); if (!/^[\w-]+$/.test(id)) throw new HttpsError("invalid-argument", "Bad id.");
  const [t, fams] = await Promise.all([gm(`threads/${id}?format=full`), famMap()]), M = t.messages || [];
  if (!(req.data || {}).peek && M.some((m) => (m.labelIds || []).includes("UNREAD"))) await gm(`threads/${id}/modify`, { method: "POST", body: JSON.stringify({ removeLabelIds: ["UNREAD"] }) }).catch(() => {});
  const msgs = M.map((m) => msgOut(m, curBox())); const who = new Set(); M.forEach((m) => [hdr(m, "From"), hdr(m, "To"), hdr(m, "Cc")].flatMap(addrs).forEach((a) => a !== curBox() && who.add(a)));
  const fam = []; who.forEach((a) => (fams[a] || []).forEach((x) => fam.some((y) => y.id === x.id) || fam.push(x)));
  const lastIn = [...msgs].reverse().find((m) => !m.mine) || msgs[msgs.length - 1] || {};
  const lbs = [...new Set(M.flatMap((m) => m.labelIds || []))].filter((x) => /^Label_/.test(x));
  return { id, lbs, sub: hdr(M[0] || {}, "Subject") || "(no subject)", msgs, fam, replyTo: lastIn.mine ? (lastIn.to || "") : (hdr(M.find((m) => m.id === lastIn.id) || {}, "Reply-To") || lastIn.from || ""), star: M.some((m) => (m.labelIds || []).includes("STARRED")), inbox: M.some((m) => (m.labelIds || []).includes("INBOX")), gmail: `https://mail.google.com/mail/u/?authuser=${encodeURIComponent(curBox())}#all/${id}` };
});
exports.mailThread = onCall({ region: REGION, timeoutSeconds: 60, serviceAccount: MAIL_SA, memory: "512MiB" }, (req) => tenCall(req, () => mailThread_(req), true));

const encH = (s) => /^[\x20-\x7e]*$/.test(s) ? s : "=?UTF-8?B?" + Buffer.from(s, "utf8").toString("base64") + "?=";
const mailSend_ = async (req) => mbWrap(req, async () => { await sch();
  const st = await canInbox(req.auth && req.auth.uid); if (!st) throw new HttpsError("permission-denied", "No inbox access.");
  const d = req.data || {}, to = addrs(d.to).slice(0, 10), cc = addrs(d.cc).slice(0, 10), body = String(d.body || "").slice(0, 50000).trim();
  if (!to.length) throw new HttpsError("invalid-argument", "Add who it goes to."); if (!body) throw new HttpsError("invalid-argument", "Write a message.");
  let sub = String(d.subject || "").replace(/[\r\n]+/g, " ").slice(0, 300), inRe = "", refs = "", threadId = "";
  if (d.threadId) { const t = await gm(`threads/${encodeURIComponent(d.threadId)}?format=metadata&metadataHeaders=Message-ID&metadataHeaders=Message-Id&metadataHeaders=References&metadataHeaders=Subject`); const M = t.messages || [], last = M[M.length - 1];
    if (last) { inRe = hdr(last, "Message-ID") || hdr(last, "Message-Id"); refs = ((hdr(last, "References") || "") + " " + inRe).trim(); threadId = t.id; if (!sub) { const s0 = hdr(M[0], "Subject"); sub = /^re:/i.test(s0) ? s0 : "Re: " + s0; } } }
  const lk = (t) => t.replace(/\b((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)])/g, (u) => `<a href="${u.startsWith("www.") ? "https://" + u : u}">${u}</a>`).replace(/(\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b)/g, (p) => `<a href="tel:${p.replace(/\D/g, "")}">${p}</a>`);
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.55;color:#222">${lk(esc(body)).replace(/\n/g, "<br>")}</div>`, bnd = "kb" + Date.now().toString(36);
  const fromN = (curBox() === MAILBOX ? SC.name : (st.name || SC.name)).replace(/"/g, ""), H = [`From: "${fromN}" <${curBox()}>`, `To: ${to.join(", ")}`, cc.length ? `Cc: ${cc.join(", ")}` : "", `Subject: ${encH(sub || "(no subject)")}`, inRe ? `In-Reply-To: ${inRe}` : "", refs ? `References: ${refs}` : "", "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${bnd}"`].filter(Boolean);
  const raw = H.concat(["", `--${bnd}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", Buffer.from(body, "utf8").toString("base64"), `--${bnd}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", Buffer.from(html, "utf8").toString("base64"), `--${bnd}--`, ""]).join("\r\n");
  const r = await gm("messages/send", { method: "POST", body: JSON.stringify(Object.assign({ raw: b64u(raw) }, threadId ? { threadId } : {})) });
  return { ok: true, id: r.id, threadId: r.threadId, by: st.name || "" };
});
exports.mailSend = onCall({ region: REGION, timeoutSeconds: 60, serviceAccount: MAIL_SA }, (req) => tenCall(req, () => mailSend_(req), true));

const mailModify_ = async (req) => mbWrap(req, async () => { await sch();
  if (!(await canInbox(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No inbox access.");
  const d = req.data || {}, ids = (Array.isArray(d.ids) ? d.ids : [d.id]).map(String).filter((x) => /^[\w-]+$/.test(x)).slice(0, 100);
  if (!ids.length) throw new HttpsError("invalid-argument", "Bad id.");
  const A = { archive: { removeLabelIds: ["INBOX"] }, inbox: { addLabelIds: ["INBOX"] }, read: { removeLabelIds: ["UNREAD"] }, unread: { addLabelIds: ["UNREAD"] }, star: { addLabelIds: ["STARRED"] }, unstar: { removeLabelIds: ["STARRED"] } };
  const lid = String(d.label || ""); if (/^(move|label|unlabel)$/.test(d.act) && !/^Label_[\w-]+$/.test(lid)) throw new HttpsError("invalid-argument", "Bad folder.");
  if (!A[d.act] && !/^(move|label|unlabel|trash)$/.test(d.act)) throw new HttpsError("invalid-argument", "Unknown action.");
  const one = (id) => d.act === "move" ? gm(`threads/${id}/modify`, { method: "POST", body: JSON.stringify({ addLabelIds: [lid], removeLabelIds: ["INBOX"] }) })
    : d.act === "label" ? gm(`threads/${id}/modify`, { method: "POST", body: JSON.stringify({ addLabelIds: [lid] }) })
    : d.act === "unlabel" ? gm(`threads/${id}/modify`, { method: "POST", body: JSON.stringify({ removeLabelIds: [lid] }) })
    : d.act === "trash" ? gm(`threads/${id}/trash`, { method: "POST" })
    : gm(`threads/${id}/modify`, { method: "POST", body: JSON.stringify(A[d.act]) });
  for (let k = 0; k < ids.length; k += 10) await Promise.all(ids.slice(k, k + 10).map(one));
  return { ok: true };
});
exports.mailModify = onCall({ region: REGION, serviceAccount: MAIL_SA }, (req) => tenCall(req, () => mailModify_(req), true));

/* folders = Gmail labels */
const mailLabels_ = async (req) => mbWrap(req, async () => { await sch();
  if (!(await canInbox(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No inbox access.");
  const d = req.data || {};
  if (d.create) { const name = String(d.create).trim().slice(0, 80); if (!name) throw new HttpsError("invalid-argument", "Name the folder.");
    const r = await gm("labels", { method: "POST", body: JSON.stringify({ name, labelListVisibility: "labelShow", messageListVisibility: "show" }) }); return { label: { id: r.id, name: r.name } }; }
  if (d.rename) { const id = String(d.rename); if (!/^Label_[\w-]+$/.test(id)) throw new HttpsError("invalid-argument", "Bad folder.");
    const r = await gm(`labels/${id}`, { method: "PATCH", body: JSON.stringify({ name: String(d.name || "").trim().slice(0, 80) }) }); return { label: { id: r.id, name: r.name } }; }
  if (d.remove) { const id = String(d.remove); if (!/^Label_[\w-]+$/.test(id)) throw new HttpsError("invalid-argument", "Bad folder."); await gm(`labels/${id}`, { method: "DELETE" }); return { ok: true }; }
  const L = ((await gm("labels")).labels || []).filter((l) => l.type === "user");
  const C = await Promise.all(L.map((l) => gm(`labels/${l.id}`).catch(() => ({}))));
  return { labels: L.map((l, i) => ({ id: l.id, name: l.name, total: C[i].threadsTotal || 0, unread: C[i].threadsUnread || 0 })).sort((a, b) => a.name.localeCompare(b.name)) };
});
exports.mailLabels = onCall({ region: REGION, serviceAccount: MAIL_SA }, (req) => tenCall(req, () => mailLabels_(req), true));

const mailDraft_ = async (req) => mbWrap(req, async () => { await sch();
  const st = await canInbox(req.auth && req.auth.uid); if (!st) throw new HttpsError("permission-denied", "No inbox access.");
  if (st.role !== "owner" && st.ai !== true) throw new HttpsError("permission-denied", "AI is not turned on for this account.");
  const d = req.data || {}, id = String(d.id || ""); if (!/^[\w-]+$/.test(id)) throw new HttpsError("invalid-argument", "Bad id.");
  let perMonth = 20; try { const c = await db.doc("config/main").get(); if (c.exists) { const j = JSON.parse(c.data().j || "{}"); if (+j.aiMonth > 0) perMonth = +j.aiMonth; } } catch (e) {}
  const mref = db.doc(`aiuse/${monthKey()}`), dref = db.doc(`aiuse/${dayKey()}`), mused = await monthUse(); if ((mused.c || 0) >= perMonth) throw new HttpsError("resource-exhausted", "Monthly AI limit reached.");
  const t = await gm(`threads/${id}?format=full`), M = (t.messages || []).slice(-8).map((m) => msgOut(m, curBox())), fams = await famMap();
  const fam = []; M.forEach((m) => [m.from, m.to, m.cc].flatMap(addrs).forEach((a) => (fams[a] || []).forEach((x) => fam.some((y) => y.id === x.id) || fam.push(x))));
  const convo = M.map((m) => `--- ${m.mine ? SC.name + " (us)" : m.from} · ${new Date(m.date).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })}\n${m.body.slice(0, 4000)}`).join("\n\n");
  const sys = `You draft email replies for ${SC.name}, a martial arts school at ${schFull()} (phone ${SC.phone}, ${SC.email}). The reply is written by ${String(d.author || "the front desk").slice(0, 60)}.
Write ONLY the reply body: start with a short greeting using the parent's first name if known (e.g. "Hi Jiyoung,"), then the answer. Do NOT add a sign-off or signature — it is added automatically.
Warm, clear, short (usually 2–5 sentences), like a friendly instructor. Answer in the same language the parent wrote in.
Never invent facts you don't know (dates, prices, times, policies). Where a fact is needed and isn't in the emails, put a clear blank like [date] or [price] for staff to fill in.
${fam.length ? "Students in this family: " + fam.map((x) => x.n + (x.p ? ` (parent: ${x.p})` : "")).join("; ") + "." : ""}${d.hint ? "\nStaff note on what to say: " + String(d.hint).slice(0, 500) : ""}`;
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": KEY.value(), "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 700, system: sys, messages: [{ role: "user", content: "Email thread (oldest first):\n\n" + convo + "\n\nDraft our reply to the latest message." }] }) });
  const out = await r.json(); if (!r.ok) { console.error("anthropic", r.status, JSON.stringify(out).slice(0, 400)); throw new HttpsError("internal", "AI service error."); }
  const u = out.usage || {}, cost = ((u.input_tokens || 0) * PRICE.in + (u.output_tokens || 0) * PRICE.out) / 1e6, inc = admin.firestore.FieldValue.increment;
  await Promise.all([dref.set({ c: inc(cost), n: inc(1) }, { merge: true }), mref.set({ c: (mused.c || 0) + cost, n: (mused.n || 0) + 1 }), db.doc("aiuse/total").set({ c: inc(cost), n: inc(1) }, { merge: true })]);
  return { text: (out.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n").trim() };
});
exports.mailDraft = onCall({ region: REGION, secrets: [KEY], timeoutSeconds: 120, serviceAccount: MAIL_SA }, (req) => tenCall(req, () => mailDraft_(req), true));


/* ===== Friendly checklist reminder: 30 min before someone's shift (or usual finish time) ends, if items are still open.
   Each person's device keeps aoleft/{uid} up to date; we only read it. One reminder per person per day. ===== */
const AOMSG = ["Get the job done 💪 You’ve got this.", "We finish what we start.", "Almost there — finish strong!", "Leaders close the loop. Just a few more."];
const aoRemind_ = async () => { await sch();
  const d = dayKey(), now = new Date().toLocaleTimeString("en-GB", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hour12: false });
  const mins = (t) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); }, n = mins(now);
  const q = await db.collection("aoleft").where("d", "==", d).get();
  for (const doc of q.docs) {
    const u = doc.id, x = doc.data();
    if (!x.on || !(x.left > 0) || !/^\d\d:\d\d$/.test(x.end || "")) continue;
    const e = mins(x.end); if (n < e - 30 || n > e + 15) continue;
    try { await db.doc(`aoremind/${u}_${d}`).create({ at: Date.now(), left: x.left }); } catch (err) { continue; } // already reminded today
    const st = await db.doc(`staff/${u}`).get(); if (!st.exists || st.data().status !== "active") continue;
    const first = String(st.data().name || "").replace(/^(Master|Mr\.?|Ms\.?|Mrs\.?)\s+/i, "").split(" ")[0] || "there";
    const left = x.left, items = (x.items || []).map((t) => "○ " + t).join("\n") + (left > (x.items || []).length ? `\n…and ${left - x.items.length} more` : "");
    const text = `Hi ${first}! About 30 minutes left in your day. ${left} checklist item${left > 1 ? "s are" : " is"} still open:\n${items}\n\n${AOMSG[(new Date().getDate() + u.length) % AOMSG.length]}\nOpen ${SC.hub} → Today to check them off.`;
    const cid = "ao_" + u, cref = db.doc(`dmconv/${cid}`);
    if (!(await cref.get()).exists) await cref.set({ mm: { [u]: true, kickly: true }, ids: [u, "kickly"], by: "kickly", at: Date.now(), last: 0, name: "" });
    const t = Date.now();
    await cref.collection("msgs").doc("m" + t.toString(36)).set({ u: "kickly", t, x: text, a: [], mt: [], r: {}, pin: 0, task: "", e: 0, del: 0, q: null });
    await cref.update({ last: t });
  }
};
exports.aoRemind = onSchedule({ schedule: "every 10 minutes", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 120 }, () => perTen(() => aoRemind_()));

/* ---------- Team Chat: scheduled messages (/🕒) and reminders (/r) — checked every minute ---------- */
const chSched_ = async () => { await sch();
  const q = await db.collection("chsched").where("at", "<=", Date.now()).limit(60).get();
  const blank = { a: [], r: {}, pin: 0, task: "", e: 0, del: 0, q: null };
  for (const d of q.docs) {
    let s; // claim it so a slow run can never send twice
    try { s = await db.runTransaction(async (tx) => { const x = await tx.get(d.ref); if (!x.exists) throw new Error("gone"); tx.delete(d.ref); return x.data(); }); } catch (e) { continue; }
    try {
      const st = await db.doc(`staff/${s.by}`).get(); if (!st.exists || st.data().status !== "active") continue;
      const sd = st.data(), boss = sd.role === "owner" || sd.role === "manager", text = String(s.x || "").slice(0, 20000);
      // attachments uploaded when it was scheduled (already in Storage) go out with the message
      const att = (Array.isArray(s.a) ? s.a : []).slice(0, 10).filter((z) => z && typeof z.u === "string" && /^https:\/\//.test(z.u)).map((z) => ({ n: String(z.n || "file").slice(0, 200), s: +z.s || 0, ty: String(z.ty || "").slice(0, 100), u: z.u, th: typeof z.th === "string" ? z.th : "", w: +z.w || 0, h: +z.h || 0 }));
      if (!text && !(s.kind === "msg" && att.length)) continue;
      const k = String(s.k || ""), t = Date.now(), mid = "m" + t.toString(36) + Math.random().toString(36).slice(2, 6);
      if (s.kind === "msg") {
        if (k.startsWith("c_")) {
          const cref = db.doc(`chatch/${k.slice(2)}`), c = await cref.get(); if (!c.exists) continue;
          const cd = c.data(), mem = Array.isArray(cd.mem) ? cd.mem : [];
          if (mem.length && !mem.includes(s.by) && sd.role !== "owner") continue;
          if (cd.ann === true && !boss) continue;
          await cref.collection("msgs").doc(mid).set({ u: s.by, t, x: text, mt: Array.isArray(s.mt) ? s.mt : [], ...blank, a: att });
        } else if (k.startsWith("d_")) {
          const cref = db.doc(`dmconv/${k.slice(2)}`), c = await cref.get(); if (!c.exists || !(c.data().mm || {})[s.by]) continue;
          await cref.collection("msgs").doc(mid).set({ u: s.by, t, x: text, mt: Array.isArray(s.mt) ? s.mt : [], ...blank, a: att });
          await cref.update({ last: t });
        }
      } else if (s.kind === "rem") {
        const from = String(sd.name || "Someone");
        for (const u of (Array.isArray(s.to) ? s.to : []).slice(0, 40)) {
          const us = await db.doc(`staff/${u}`).get(); if (!us.exists || us.data().status !== "active") continue;
          const cid = "ao_" + u, cref = db.doc(`dmconv/${cid}`);
          if (!(await cref.get()).exists) await cref.set({ mm: { [u]: true, kickly: true }, ids: [u, "kickly"], by: "kickly", at: t, last: 0, name: "" });
          const msg = u === s.by ? `⏰ Reminder: ${text}` : `⏰ Reminder from ${from}: ${text}`, t2 = Date.now();
          await cref.collection("msgs").doc("m" + t2.toString(36) + u.slice(0, 4)).set({ u: "kickly", t: t2, x: msg, mt: [u], ...blank });
          await cref.update({ last: t2 });
        }
      }
    } catch (e) { console.error("chSched", d.id, e.message); }
  }
};
exports.chSched = onSchedule({ schedule: "every 1 minutes", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 120 }, () => perTen(() => chSched_()));

/* ================= Texting (SMS) through Twilio — two-way =================
   Secrets (set once in Cloud Shell): TWILIO_SID (AC…), TWILIO_TOKEN. The sending number is in Setup (cfg.sms.from).
   Messages live in sms/{digits}/msgs — only the server writes them; staff with Inbox access read them. */
const TW_SID = defineSecret("TWILIO_SID"), TW_TOKEN = defineSecret("TWILIO_TOKEN");
const e164 = (p) => { const d = String(p || "").replace(/\D/g, ""); return d.length === 10 ? "+1" + d : d.length === 11 && d[0] === "1" ? "+" + d : ""; };
const SMS_TRIAL_DEF = "Hi {parent_name}! Reminder: {first_name}'s free trial class at {school_name} is {day} at {time}. Comfy clothes and a water bottle are all you need. Questions? Just reply to this text!";
async function smsCfg() { const c = await cfgOf(); const s = c.sms || {}; return { from: e164(s.from), trial: Object.assign({ on: false, hours: [24, 2], body: SMS_TRIAL_DEF }, s.trial || {}) }; }
const twReady = () => { try { return /^AC\w{32}$/.test(TW_SID.value()) && TW_TOKEN.value().length > 20; } catch (e) { return false; } };
async function smsOut(to, x, extra) {
  const c = await smsCfg(); if (!c.from || !twReady()) throw new Error("setup");
  const ref = db.doc(`sms/${to.replace(/\D/g, "")}`), th = await ref.get();
  if (th.exists && th.data().opt === "out") throw new Error("optout");
  const body = th.exists && th.data().last ? x : x + "\n\nReply STOP to opt out.";
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TW_SID.value()}/Messages.json`, {
    method: "POST", headers: { Authorization: "Basic " + Buffer.from(TW_SID.value() + ":" + TW_TOKEN.value()).toString("base64"), "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: to, From: c.from, Body: body }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { console.error("twilio", r.status, j.code, j.message); throw new Error(j.message || "Twilio error " + r.status); }
  const t = Date.now(); await ref.collection("msgs").add(Object.assign({ d: "out", x: body, t, sid: j.sid || "" }, extra || {}));
  await ref.set({ p: to, last: t, lastX: body.slice(0, 140), lastD: "out" }, { merge: true });
}
const smsSend_ = async (req) => { await sch();
  if (!(await canInbox(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No texting access.");
  const to = e164((req.data || {}).to), x = String((req.data || {}).x || "").trim().slice(0, 1200);
  if (!to) throw new HttpsError("invalid-argument", "That phone number doesn’t look right."); if (!x) throw new HttpsError("invalid-argument", "Type a message.");
  try { await smsOut(to, x, { by: req.auth.uid }); } catch (e) {
    if (e.message === "setup") throw new HttpsError("failed-precondition", "Texting isn’t set up yet.");
    if (e.message === "optout") throw new HttpsError("failed-precondition", "This number replied STOP, so we can’t text it. They can text START to turn texts back on.");
    throw new HttpsError("internal", e.message); }
  return { ok: true };
};
exports.smsSend = onCall({ region: REGION, secrets: [TW_SID, TW_TOKEN] }, (req) => tenCall(req, () => smsSend_(req), true));
const smsStatus_ = async (req) => { await sch();
  if (!(await canInbox(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No texting access.");
  const c = await smsCfg(); return { keys: twReady(), from: c.from };
};
exports.smsStatus = onCall({ region: REGION, secrets: [TW_SID, TW_TOKEN] }, (req) => tenCall(req, () => smsStatus_(req), true));
/* Twilio posts incoming texts here (Twilio console → phone number → "A message comes in" → this URL, HTTP POST) */
const smsHook_ = async (req, res) => { await sch();
  const p = req.body || {}, url = FN + "smsHook", data = url + Object.keys(p).sort().map((k) => k + p[k]).join("");
  const sig = require("crypto").createHmac("sha1", TW_TOKEN.value()).update(Buffer.from(data, "utf-8")).digest("base64"), got = String(req.get("X-Twilio-Signature") || "");
  if (got.length !== sig.length || !require("crypto").timingSafeEqual(Buffer.from(got), Buffer.from(sig))) { res.status(403).send("Forbidden"); return; }
  const from = e164(p.From), x = String(p.Body || "").slice(0, 2000), nm = +p.NumMedia || 0;
  if (from) {
    const ref = db.doc(`sms/${from.replace(/\D/g, "")}`), t = Date.now(), kw = x.trim().toUpperCase(), txt = x || (nm ? "📷 Picture (open it in Twilio)" : "");
    await ref.collection("msgs").add({ d: "in", x: txt, t, sid: String(p.MessageSid || "") });
    const up = { p: from, last: t, lastX: txt.slice(0, 140), lastD: "in", unread: true };
    if (/^(STOP|STOPALL|UNSUBSCRIBE|CANCEL|END|QUIT|OPTOUT|REVOKE)$/.test(kw)) up.opt = "out";
    if (/^(START|UNSTOP|YES)$/.test(kw)) up.opt = "";
    await ref.set(up, { merge: true });
    try { const S = await db.collection("staff").where("status", "==", "active").get(), ids = [];
      S.forEach((d) => { const v = d.data(); if (v.role === "owner" || (v.acc && v.acc.role === v.role && v.acc.p && v.acc.p.inbox)) ids.push(d.id); });
      await pushTo(ids, { title: "New text 💬", body: txt.slice(0, 140), k: "h:messages" }); } catch (e) {}
  }
  res.type("text/xml").send("<Response></Response>");
};
exports.smsHook = onRequest({ region: REGION, secrets: [TW_TOKEN] }, (req, res) => tenReq(req, res, () => smsHook_(req, res), true));
/* Trial class reminders by text (Setup → Texting). Never between 8 PM and 8 AM. */
const smsTrial_ = async () => { await sch();
  const c = await smsCfg(); if (!c.from || !c.trial.on || !twReady()) return;
  const now = laNow(), hr = now.getHours(); if (hr < 8 || hr >= 20) return;
  const H = (c.trial.hours || []).map(Number).filter((h) => h > 0).sort((a, b) => a - b), today = ymdOf(now);
  for (const l of await readCol("leads")) {
    if (!l || l.status !== "Trial Booked" || l.smsOk !== true || !l.trial || !l.trialTime || !e164(l.phone)) continue;
    const d = l.trial.slice(0, 10), st = new Date(d + "T" + l.trialTime + ":00"), to = (st - now) / 36e5; if (to <= 0) continue;
    for (let i = 0; i < H.length; i++) { if (to > H[i]) continue; if (to <= (H[i - 1] || 0) + 1) break;
      const key = `smstr_${l.id}_${d}_${H[i]}`; if (await once(key)) {
        const v = { parent_name: firstName(l.parent) || firstName(l.first) || "there", first_name: l.first || "your child", time: t12(l.trialTime),
          day: d === today ? "today" : d === addD(today, 1) ? "tomorrow" : new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }) };
        try { await smsOut(e164(l.phone), String(c.trial.body || SMS_TRIAL_DEF).replace(/\{(\w+)\}/g, (m, k) => (tokV(v, k) != null ? tokV(v, k) : m)), { auto: "trial", lid: l.id }); } catch (e) { console.warn("smsTrial", l.id, e.message); } }
      break; }
  }
};
exports.smsTrial = onSchedule({ schedule: "every 15 minutes", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 120, secrets: [TW_SID, TW_TOKEN] }, () => inTen(HOMET, () => smsTrial_()));

/* ================= Family portal phone notifications (free) =================
   Parents turn them on in the portal (ppush/{uid}: tokens + fam). Staff who can use Communication send a short notice. */
async function famPush(fids, title, body, u) {
  const ids = [...new Set((fids || []).filter((x) => typeof x === "string" && x))], toks = [], owner = {}, famsHit = new Set();
  for (let i = 0; i < ids.length; i += 30) {
    const q = await db.collection("ppush").where("fam", "in", ids.slice(i, i + 30)).get();
    q.forEach((d) => { const v = d.data(); (v.tokens || []).forEach((t) => { if (!owner[t]) { toks.push(t); owner[t] = d.id; famsHit.add(v.fam); } }); });
  }
  let sent = 0; const bad = {};
  for (let i = 0; i < toks.length; i += 500) {
    const part = toks.slice(i, i + 500);
    const r = await admin.messaging().sendEachForMulticast({ tokens: part, data: { title: String(title).slice(0, 80), body: String(body).slice(0, 300), u: u || "portal.html", k: "fam" }, webpush: { headers: { Urgency: "high", TTL: "86400" } } });
    r.responses.forEach((x, j) => { if (x.success) sent++; else if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test((x.error && x.error.code) || "")) (bad[owner[part[j]]] = bad[owner[part[j]]] || []).push(part[j]); });
  }
  await Promise.all(Object.entries(bad).map(([u, ts]) => db.doc(`ppush/${u}`).update({ tokens: admin.firestore.FieldValue.arrayRemove(...ts) }).catch(() => {})));
  return { fams: famsHit.size, devices: sent };
}
const famNotify_ = async (req) => { await sch();
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError("unauthenticated", "Sign in first.");
  const sd = await db.doc(`staff/${uid}`).get(), s = sd.exists ? sd.data() : null;
  const ok = s && s.status === "active" && (s.role === "owner" || s.role === "manager" || (s.acc && !s.acc.jr && s.acc.role === s.role && Array.isArray(s.acc.v) && s.acc.v.includes("messages")));
  if (!ok) throw new HttpsError("permission-denied", "No access to send family notices.");
  const d = req.data || {}, title = String(d.title || SC.name).trim(), body = String(d.body || "").trim(), sub = String(d.sub || "").trim().slice(0, 200);
  if (!body && !sub) throw new HttpsError("invalid-argument", "Type the notice.");
  const fids = [...new Set((Array.isArray(d.fids) ? d.fids.slice(0, 2000) : []).filter((x) => typeof x === "string" && x && x.length < 80))];
  /* Family Portal → Announcements: one record per email/notice, readable only by the families it went to */
  if (fids.length) {
    const mid = /^[\w-]{1,60}$/.test(String(d.mid || "")) ? String(d.mid) : "";
    const at = Number(d.at) > 0 && Number(d.at) <= Date.now() + 864e5 ? Number(d.at) : Date.now();
    const fu = /^https:\/\/firebasestorage\.googleapis\.com\//.test(String(d.fu || "")) ? String(d.fu).slice(0, 1500) : "";
    const rec = { fams: fids, t: title.slice(0, 80), n: body.slice(0, 300), s: sub, h: String(d.html || "").slice(0, 60000), f: fu ? String(d.file || "").slice(0, 200) : "", fu, at, by: uid };
    try { await (mid ? db.doc(`pnote/${mid}`).set(rec) : db.collection("pnote").add(rec)); } catch (e) { console.warn("pnote", e.message); }
  }
  if (!body || d.rec) return { fams: 0, devices: 0, saved: fids.length };
  return Object.assign(await famPush(fids, title, body, "portal.html#news"), { saved: fids.length });
};
exports.famNotify = onCall({ region: REGION }, (req) => tenCall(req, () => famNotify_(req), false));


/* ================= Kickly plans (what schools pay Kickly) =================
   Billed on Kickly's own Stripe account (KICKLY_STRIPE_SECRET), not the school's.
   30-day free trial with no card; then Starter / Growth / Pro by active students, monthly or yearly.
   Founding schools: a code from kickly/founding gives $49/month for life, any size. Alpha (the home school) never pays. */
const KB_TRIAL_DAYS = 30, KB_GRACE_DAYS = 3;
const KB_PLANS = {
  starter: { name: "Starter", max: 75, m: 7900, y: 79200 },
  growth: { name: "Growth", max: 200, m: 12900, y: 129600 },
  pro: { name: "Pro", max: 0, m: 17900, y: 178800 },
  founding: { name: "Founding", max: 0, m: 4900, y: 0 } };
const kbPriceKey = (plan, iv) => `kickly_${plan}_${iv}`;
async function kbPrice(st, plan, iv) {
  const key = kbPriceKey(plan, iv), P = KB_PLANS[plan], amt = iv === "y" ? P.y : P.m; if (!amt) throw new HttpsError("invalid-argument", "That plan isn’t available.");
  const L = await st.prices.list({ lookup_keys: [key], active: true, limit: 1 }); if (L.data.length) return L.data[0].id;
  const prods = await st.products.search({ query: `metadata['kickly_plan']:'${plan}'` }).catch(() => ({ data: [] }));
  const prod = prods.data[0] || (await st.products.create({ name: "Kickly " + P.name, metadata: { kickly_plan: plan } }));
  const pr = await st.prices.create({ product: prod.id, currency: "usd", unit_amount: amt, recurring: { interval: iv === "y" ? "year" : "month" }, lookup_key: key, transfer_lookup_key: true });
  return pr.id; }
async function kbActiveCount() { return (await readCol("students")).filter((x) => x && x.status === "active").length; }
const kbPlanFor = (n) => (n <= KB_PLANS.starter.max ? "starter" : n <= KB_PLANS.growth.max ? "growth" : "pro");
async function kbSchool() { const sid = SIDOF(), r = rdb.doc(`schools/${sid}`), d = await r.get(); return { sid, r, v: d.exists ? d.data() : {} }; }
function kbView(v, n) {
  const exempt = SIDOF() === HOME || !!v.free; const at = +v.at || Date.now(), trialEnd = at + (+v.trialDays || KB_TRIAL_DAYS) * 864e5;
  const sub = v.kb || null, active = !!(sub && ["active", "trialing", "past_due"].includes(sub.status));
  const locked = (SIDOF() !== HOME && !!v.off) || (!exempt && !active && Date.now() > trialEnd + KB_GRACE_DAYS * 864e5);
  return { exempt, trialEnd, sub, active, locked, paused: SIDOF() !== HOME && !!v.off, students: n, flags: v.flags || {}, suggest: kbPlanFor(n), founding: !!(sub && sub.plan === "founding") || !!v.founding,
    plans: Object.entries(KB_PLANS).filter(([k]) => k !== "founding").map(([k, p]) => ({ k, name: p.name, max: p.max, m: p.m / 100, y: p.y / 100 })) }; }
async function kbSync(S, force) {
  const sub = S.v.kb; if (!sub || !sub.id) return S.v;
  if (!force && sub.synced && Date.now() - sub.synced < 6 * 3600e3) return S.v;
  try { const x = await platform().subscriptions.retrieve(sub.id);
    const it = x.items.data[0], pk = (it && it.price && it.price.lookup_key) || "";
    const kb = { id: x.id, cus: x.customer, status: x.status, plan: (pk.split("_")[1]) || sub.plan, iv: (pk.split("_")[2]) || sub.iv, end: (x.current_period_end || (it && it.current_period_end) || 0) * 1000, cancel: !!x.cancel_at_period_end, synced: Date.now() };
    await S.r.set({ kb }, { merge: true }); S.v.kb = kb; } catch (e) { console.warn("kbSync", e.message); }
  return S.v; }
async function kbStaff(req, ownerOnly) { const uid = req.auth && req.auth.uid, me = uid && (await db.doc(`staff/${uid}`).get());
  if (!me || !me.exists || me.data().status !== "active") throw new HttpsError("permission-denied", "No access.");
  if (ownerOnly && me.data().role !== "owner") throw new HttpsError("permission-denied", "Only the owner can change the Kickly plan.");
  return me.data(); }

/* status for the app (any staff of the school) */
const kbState_ = async (req) => { await kbStaff(req, false); const admin = await kxIsAdmin(req.auth.uid);
  const S = await kbSchool(); if (S.sid === HOME) return Object.assign(kbView(S.v, 0), { admin });
  await kbSync(S, !!(req.data && req.data.force));
  return Object.assign(kbView(S.v, await kbActiveCount()), { admin }); };
exports.kbState = onCall({ region: REGION, secrets: [KICKLY_STRIPE] }, (req) => tenCall(req, () => kbState_(req), false));

/* owner picks a plan → Stripe Checkout on Kickly's account (card saved now, first charge when the trial ends) */
const kbCheckout_ = async (req) => { await sch(); const me = await kbStaff(req, true);
  const S = await kbSchool(); if (S.sid === HOME) throw new HttpsError("failed-precondition", "This school doesn’t pay for Kickly.");
  const d = req.data || {}, iv = d.iv === "y" ? "y" : "m", n = await kbActiveCount(); let plan = String(d.plan || "");
  const code = String(d.code || "").trim().toUpperCase(); let codeUse = null;
  if (code) { const F = rdb.doc("kickly/founding");
    codeUse = await rdb.runTransaction(async (t) => { const f = await t.get(F), c = f.exists && f.data().codes && f.data().codes[code];
      if (!c || !(c.left > 0)) return null; if ((c.used || []).includes(S.sid)) return code;
      t.set(F, { codes: { [code]: { left: c.left - 1, used: (c.used || []).concat(S.sid) } } }, { merge: true }); return code; });
    if (!codeUse) throw new HttpsError("invalid-argument", "That code isn’t valid or has been used up.");
    plan = "founding"; }
  if (!KB_PLANS[plan]) throw new HttpsError("invalid-argument", "Pick a plan.");
  if (plan !== "founding" && KB_PLANS[plan].max && n > KB_PLANS[plan].max) throw new HttpsError("failed-precondition", `You have ${n} active students — the ${KB_PLANS[plan].name} plan is for up to ${KB_PLANS[plan].max}.`);
  const st = platform(), price = await kbPrice(st, plan, plan === "founding" ? "m" : iv);
  let cus = S.v.kb && S.v.kb.cus; if (!cus) { const c = await st.customers.create({ email: me.email || SC.email, name: SC.name, metadata: { sid: S.sid } }); cus = c.id; await S.r.set({ kb: { cus, status: "none" } }, { merge: true }); }
  const trialEnd = Math.floor(((+S.v.at || Date.now()) + (+S.v.trialDays || KB_TRIAL_DAYS) * 864e5) / 1000), back = SITE + SQ() + "#settings";
  const ses = await st.checkout.sessions.create({ mode: "subscription", customer: cus, line_items: [{ price, quantity: 1 }], payment_method_collection: "always", allow_promotion_codes: true, /* discount codes made in Kickly’s Stripe dashboard (Product catalog → Coupons) */
    subscription_data: Object.assign({ metadata: { sid: S.sid, plan } }, trialEnd > Math.floor(Date.now() / 1000) + 3600 * 48 ? { trial_end: trialEnd } : {}),
    metadata: { sid: S.sid, plan, code: codeUse || "" }, success_url: SITE + (SQ() ? SQ() + "&" : "?") + "kb={CHECKOUT_SESSION_ID}#settings", cancel_url: back });
  return { url: ses.url }; };
exports.kbCheckout = onCall({ region: REGION, secrets: [KICKLY_STRIPE] }, (req) => tenCall(req, () => kbCheckout_(req).catch((e) => { if (e instanceof HttpsError) throw e; console.error("kbCheckout", e); throw new HttpsError("failed-precondition", "Stripe: " + ((e.raw && e.raw.message) || e.message)); }), false));

/* back from Checkout: link the new subscription to the school */
const kbDone_ = async (req) => { await kbStaff(req, false);
  const S = await kbSchool(), id = String((req.data && req.data.session) || ""); if (!/^cs_/.test(id)) throw new HttpsError("invalid-argument", "No session.");
  const ses = await platform().checkout.sessions.retrieve(id); if (!ses || (ses.metadata && ses.metadata.sid) !== S.sid || !ses.subscription) throw new HttpsError("failed-precondition", "That checkout isn’t finished.");
  await S.r.set({ kb: { id: ses.subscription, cus: ses.customer, status: "active", plan: ses.metadata.plan } }, { merge: true }); S.v = (await S.r.get()).data();
  await kbSync(S, true); return kbView(S.v, await kbActiveCount()); };
exports.kbDone = onCall({ region: REGION, secrets: [KICKLY_STRIPE] }, (req) => tenCall(req, () => kbDone_(req), false));

/* owner manages card, invoices, plan or cancels — Stripe's billing portal on Kickly's account */
const kbPortal_ = async (req) => { await kbStaff(req, true);
  const S = await kbSchool(), cus = S.v.kb && S.v.kb.cus; if (!cus) throw new HttpsError("failed-precondition", "Pick a plan first.");
  const st = platform(), K = rdb.doc("kickly/config"); let cfg = (await K.get()).data() || {};
  if (!cfg.portal) { const c = await st.billingPortal.configurations.create({ business_profile: { headline: "Kickly — manage your plan" },
      features: { invoice_history: { enabled: true }, payment_method_update: { enabled: true }, customer_update: { enabled: true, allowed_updates: ["email", "address"] },
        subscription_cancel: { enabled: true, mode: "at_period_end" } } });
    cfg = { portal: c.id }; await K.set(cfg, { merge: true }); }
  const p = await st.billingPortal.sessions.create({ customer: cus, configuration: cfg.portal, return_url: SITE + SQ() + "#settings" });
  return { url: p.url }; };
exports.kbPortal = onCall({ region: REGION, secrets: [KICKLY_STRIPE] }, (req) => tenCall(req, () => kbPortal_(req).catch((e) => { if (e instanceof HttpsError) throw e; console.error("kbPortal", e); throw new HttpsError("failed-precondition", "Stripe: " + ((e.raw && e.raw.message) || e.message)); }), false));

/* nightly: refresh every school's plan status from Stripe */
exports.kbNightly = onSchedule({ schedule: "every day 03:10", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 300, secrets: [KICKLY_STRIPE] }, () => perTen(async () => { if (SIDOF() === HOME) return; const S = await kbSchool(); await kbSync(S, true); }));


/* ================= Kickly admin (Seong Woo): every school, plans, switches, codes =================
   Admins: the owner of Alpha (schools/alpha.owner) plus anyone in kickly/admins.uids. Runs outside any one school. */
async function kxIsAdmin(uid) { if (!uid) return false;
  try { const a = await rdb.doc(`schools/${HOME}`).get(); if (a.exists && a.data().owner === uid) return true; } catch (e) {}
  try { const k = await rdb.doc("kickly/admins").get(); return !!(k.exists && (k.data().uids || []).includes(uid)); } catch (e) { return false; } }
async function kxNeed(req) { if (!(await kxIsAdmin(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "Kickly admins only."); }
const kxList_ = async (req) => { await kxNeed(req);
  const out = [];
  for (const d of (await rdb.collection("schools").get()).docs) {
    const v = d.data(), sid = d.id, base = `schools/${sid}/`;
    let name = sid, email = "", students = 0, staff = 0;
    try { const c = await rdb.doc(base + "config/main").get(); const sc = (JSON.parse((c.data() || {}).j || "{}").school) || {}; name = sc.name || name; email = sc.email || ""; } catch (e) {}
    try { students = (await rdb.collection(base + "students").count().get()).data().count; } catch (e) {}
    try { staff = (await rdb.collection(base + "staff").count().get()).data().count; } catch (e) {}
    let ownerEmail = ""; try { if (v.owner) { const o = await rdb.doc(base + "staff/" + v.owner).get(); ownerEmail = (o.data() || {}).email || ""; } } catch (e) {}
    const at = +v.at || 0, trialEnd = at + (+v.trialDays || KB_TRIAL_DAYS) * 864e5;
    out.push({ sid, name, email, ownerEmail, at, trialEnd, trialDays: +v.trialDays || KB_TRIAL_DAYS, home: sid === HOME, free: !!v.free, off: !!v.off, flags: v.flags || {}, kb: v.kb || null, students, staff });
  }
  const f = (await rdb.doc("kickly/founding").get()).data() || {};
  const inv = (await rdb.collection("kickly/invites/list").orderBy("at", "desc").limit(100).get()).docs.map((x) => Object.assign({ code: x.id }, x.data()));
  return { schools: out.sort((a, b) => (b.home - a.home) || (b.at - a.at)), codes: f.codes || {}, invites: inv }; };
exports.kxList = onCall({ region: REGION, timeoutSeconds: 120 }, (req) => kxList_(req));
const kxSet_ = async (req) => { await kxNeed(req);
  const d = req.data || {}, sid = String(d.sid || ""); if (!okSid(sid) || !(await schoolExists(sid))) throw new HttpsError("invalid-argument", "No such school.");
  const up = {};
  if ("free" in d) up.free = !!d.free;
  if ("off" in d && sid !== HOME) up.off = !!d.off;
  if ("trialDays" in d) { const n = Math.round(+d.trialDays); if (!(n >= 1 && n <= 365)) throw new HttpsError("invalid-argument", "Trial must be 1–365 days."); up.trialDays = n; }
  if (d.flag && /^[a-z][a-z0-9_]{1,30}$/.test(d.flag)) up.flags = { [d.flag]: !!d.on };
  if (!Object.keys(up).length) return { ok: true };
  await rdb.doc(`schools/${sid}`).set(up, { merge: true }); return { ok: true }; };
exports.kxSet = onCall({ region: REGION }, (req) => kxSet_(req));
const kxCode_ = async (req) => { await kxNeed(req);
  const d = req.data || {}, c = String(d.code || "").trim().toUpperCase(); if (!/^[A-Z0-9-]{4,30}$/.test(c)) throw new HttpsError("invalid-argument", "Use 4–30 letters, numbers or dashes.");
  const F = rdb.doc("kickly/founding");
  if (d.del) { await F.set({ codes: { [c]: admin.firestore.FieldValue.delete() } }, { merge: true }); return { ok: true }; }
  const n = Math.max(1, Math.min(500, Math.round(+d.left || 1)));
  const cur = ((await F.get()).data() || {}).codes || {};
  await F.set({ codes: { [c]: { left: n, used: (cur[c] && cur[c].used) || [] } } }, { merge: true }); return { ok: true }; };
exports.kxCode = onCall({ region: REGION }, (req) => kxCode_(req));

/* ================= Kickly website (kickly.pro): "Request a demo" =================
   Public form on the marketing site. Saves the request in kickly/demos/list and emails the Kickly owner.
   A hidden "website" field catches bots; one request per email address per day. */
const DEMO_TO = "masterwoo@amatkdo.com";
exports.demoReq = onRequest({ region: REGION, cors: ["https://kickly.pro", "https://www.kickly.pro"], maxInstances: 2 }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  const b = req.body || {}; if (b.website) { res.json({ ok: true }); return; }
  const s = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
  const d = { name: s(b.name, 80), school: s(b.school, 120), email: s(b.email, 160).toLowerCase(), phone: s(b.phone, 40),
    students: s(b.students, 20), uses: s(b.uses, 200), note: s(b.note, 1000), at: Date.now() };
  if (!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { res.status(400).json({ error: "Please add your name and a valid email." }); return; }
  const day = new Date().toISOString().slice(0, 10), id = require("crypto").createHash("sha256").update(d.email + "|" + day).digest("hex").slice(0, 32);
  const ref = rdb.doc(`kickly/demos/list/${id}`);
  try { await ref.create(d); } catch (e) { res.json({ ok: true, dup: true }); return; }
  const row = (k, v) => v ? `<tr><td style="padding:4px 12px 4px 0;color:#646a78">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>` : "";
  /* sent from the same verified sender as every other Kickly email (a separate "from" address was not verified, so the mail was refused) */
  await rdb.collection("outbox").add({ to: DEMO_TO, replyTo: d.email, by: "system", at: Date.now(),
    message: { subject: `Kickly demo request: ${d.school || d.name}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#121318"><h2 style="margin:0 0 12px">New demo request from kickly.pro</h2><table>${row("Name", d.name)}${row("School", d.school)}${row("Email", d.email)}${row("Phone", d.phone)}${row("Students", d.students)}${row("Uses today", d.uses)}${row("Note", d.note)}</table><p style="color:#646a78">Reply to this email to answer them directly.</p></div>` } });
  res.json({ ok: true });
});

/* Kickly is invite-only: a new school can sign up only with a one-time invite link made here by a Kickly admin.
   kickly/invites/list/{code}: {note, by, at, used, usedBy, sid, usedAt}. The sign-up page marks it used (rules check it). */
const kxInvite_ = async (req) => { await kxNeed(req);
  const d = req.data || {};
  if (d.del) { const c = String(d.del); if (!/^[a-z0-9]{24}$/.test(c)) throw new HttpsError("invalid-argument", "Bad code.");
    const r = rdb.doc(`kickly/invites/list/${c}`), x = await r.get(); if (x.exists && x.data().used) throw new HttpsError("failed-precondition", "Already used.");
    await r.delete(); return { ok: true }; }
  const code = require("crypto").randomBytes(18).toString("base64").replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 24).padEnd(24, "k");
  const v = { note: String(d.note || "").trim().slice(0, 120), by: req.auth.uid, at: Date.now(), used: false };
  await rdb.doc(`kickly/invites/list/${code}`).set(v); return Object.assign({ code }, v); };
exports.kxInvite = onCall({ region: REGION }, (req) => kxInvite_(req));

/* Daily Event Report message. The app shows it as a card (gd) with a Done button per task;
   the text (x) is the short version for the phone notification and older app versions. */
const grDigest = (name, X, t, ev, evName, stepTxt) => {
  const G = GR_, short = (s) => String(s || "").replace(/\s*\((\d+ weeks? out|\d+ days? out|day of|day after)\)/i, "").replace(/^Plan B /, "");
  const what = (x) => { if (x.pb) return short(stepTxt(x)).replace(/^T\d+:\s*/, ""); const e = x.gev && ev(x.gev), raw = stepTxt(x), fo = (raw.match(/^\[for [^\]]+\]\s*/) || [""])[0];
    if (x.gt) return fo + short(x.gt); return e ? raw.replace(" — " + evName(e), "") : raw; };
  const it = X.slice(0, 30).map((x) => { const e = x.gev && ev(x.gev);
    return { id: x.id, ev: e ? e.id : "", n: x.pb ? `Plan B ${x.pb}` : e ? evName(e) : "Task", d: (e && e.date) || "", w: what(x).slice(0, 200), due: x.due, late: x.due < t ? G.ago(x.due, t) : 0 }; })
    .sort((a, b) => (b.late > 0) - (a.late > 0) || a.due.localeCompare(b.due));
  const n = X.length, late = X.filter((x) => x.due < t).length;
  const head = `☀️ Hi ${name}! ${n} Event Report task${n === 1 ? "" : "s"} today${late ? ` (${late} late)` : ""}`;
  const text = [head, ...it.slice(0, 15).map((i) => `${i.late ? "🔴" : "🟡"} ${i.n} · ${i.w}${i.late ? ` · ${i.late}d late` : ""}`), n > 15 ? `…and ${n - 15} more` : "", "Tap ✓ Done in the card, or Alpha One → Event Report → Checklist Timeline."].filter(Boolean).join("\n");
  return { text, gd: { d: t, it } };
};
/* ===== Growth alerts (Alpha only). Every hour; each alert is sent once (grlog/{key}). Sent as a Kickly DM, which also pushes to the phone.
   - at the alert hour (Settings, default 2 PM): each person gets their Growth tasks due today or overdue (Checklist Timeline + Plan B)
   - every new lead not called: the follow-up caller at 20h, then the caller + owner at 24h (CALL NOW)
   - owner: a Growth task overdue more than 24h, an event at its D-21 lock date that is not READY, day-15 checkpoint under 50%, Monday weekly summary at the same hour
   The math matches the app (Growth screen) and the planner workbook. ===== */
const GR_ = (() => {
  const pd = (s) => { const [y, m, d] = String(s).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const ago = (s, t) => Math.round((pd(t) - pd(s)) / 864e5);
  const eom = (y, m) => ymd(new Date(y, m, 0));
  const inR = (x, a, b) => !!x && x >= a && x <= b;
  const fmt = (s) => pd(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const gIn = (l) => String(l.created || "").slice(0, 10);
  const gBk = (l) => l.bk || (l.stAt && l.stAt["Trial Booked"]) || (l.trial ? gIn(l) : "");
  const gShw = (l) => l.shw || (((l.visits || []).length || (l.stAt && l.stAt["Trial Done"])) ? "Y" : "");
  const gEnr = (l) => l.status === "Enrolled";
  const gEnrD = (l) => (gEnr(l) ? ((l.stAt && l.stAt.Enrolled) || l.enrD || "") : "");
  const gIntro = (l) => String(l.trial || "").slice(0, 10);
  const gC1 = (l) => l.call1 || (l.status && !["New Lead", "Lost"].includes(l.status) ? ((l.stAt && Object.values(l.stAt).sort()[0]) || gIn(l)) : "");
  const gStat = (l, t) => { const a = gIn(l); if (!a) return ""; if (gEnr(l)) return "ENROLLED"; if (l.status === "Lost") return "Closed (lost)";
    if (!gC1(l)) return ago(a, t) > 1 ? "CALL NOW (24h missed)" : "CALL TODAY"; const fu = l.fu && l.fu <= t;
    if (!gBk(l)) return fu ? "FOLLOW-UP DUE" : "Called, not booked yet"; const s = gShw(l); if (s === "N") return "NO-SHOW: rebook in 24h";
    if (s === "Y") return fu ? "FOLLOW-UP DUE" : "Showed: close + set follow-up"; const k = gIntro(l); return k && k < t ? "Mark showed Y/N" : "Intro booked"; };
  const ROLES = [["cap", "captain"], ["bcap", "backup"], ["greet", "assistant leaders"], ["demo", "demo"], ["lc", "lead capture"], ["closer", "closer"], ["fu", "follow-up caller"]];
  const goal = (e) => (e.goal !== "" && e.goal != null ? +e.goal : 0);
  const internal = (e, c) => !!(((c.types || []).find((x) => x[0] === e.type) || [])[9]);
  const missing = (e, c) => { const m = [], I = internal(e, c); if (!e.title) m.push("title"); if (!e.date) m.push("date"); if (!e.loc) m.push("location"); ROLES.forEach(([k, l]) => { if (I && !["cap", "bcap"].includes(k)) return; { const x = (e.r || {})[k]; if (!x || (Array.isArray(x) && !x.length)) m.push(l); } }); if (I) return m;
    if (!e.msg) m.push("message"); if (!goal(e) && !internal(e, c)) m.push("lead goal"); return m; };
  const lt = (g, c) => Math.ceil(g / (c.rb * c.rs * c.rc) * (1 + c.buf) - 1e-9);
  const enr = (c) => Math.ceil((c.goal - c.now + c.drops * 12) / 12);
  /* this month's adjusted goals (with the carried shortfall) */
  const month = (c, L, t) => { const y = c.y, mo = +t.slice(5, 7); let sumD = 0, sumK = 0, out = null;
    for (let m = 1; m <= mo; m++) { const B = `${y}-${String(m).padStart(2, "0")}-01`, C = eom(y, m), E = m > 1 && t > eom(y, m - 1) ? Math.max(0, sumD - sumK) : 0, F = enr(c) + E, G = lt(F, c);
      const K = L.filter((l) => gEnr(l) && inR(gEnrD(l), B, C)).length, H = L.filter((l) => inR(gIn(l), B, C)).length, I = L.filter((l) => inR(gBk(l), B, C)).length, J = L.filter((l) => inR(gIntro(l), B, C) && gShw(l) === "Y").length;
      out = { m, B, C, E, F, G, H, I, J, K }; sumD += enr(c); sumK += K; }
    return out; };
  return { pd, ymd, add, ago, fmt, gIn, gStat, missing, goal, month };
})();
const grOnce = async (key, data) => { try { await db.doc(`grlog/${String(key).replace(/[^\w-]/g, "_").slice(0, 300)}`).create(Object.assign({ at: Date.now() }, data || {})); return true; } catch (e) { return false; } };
async function grDM(u, text, extra) { if (!u) return; const st = await db.doc(`staff/${u}`).get(); if (!st.exists || st.data().status !== "active") return;
  const cid = "ao_" + u, cref = db.doc(`dmconv/${cid}`), t = Date.now();
  if (!(await cref.get()).exists) await cref.set({ mm: { [u]: true, kickly: true }, ids: [u, "kickly"], by: "kickly", at: t, last: 0, name: "" });
  await cref.collection("msgs").doc("m" + t.toString(36) + Math.random().toString(36).slice(2, 6)).set({ u: "kickly", t, x: String(text).slice(0, 5000), a: [], mt: [u], r: {}, pin: 0, task: "", e: 0, del: 0, q: null, ...(extra || {}) });
  await cref.update({ last: t }); }
const growthRun_ = async () => { await sch(); const G = GR_;
  const all = await readCol("growth"), c = all.find((x) => x && x.kind === "cfg"); if (!c) return; /* Growth not opened yet */
  const t = dayKey(), parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", hour12: false, weekday: "short" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const hr = +parts.hour % 24, mon = parts.weekday === "Mon", from = c.from || "2026-12-08", ah = c.ah != null && c.ah !== "" && isFinite(+c.ah) ? +c.ah : 14;
  const staffQ = await db.collection("staff").get(), staff = {}; staffQ.forEach((d) => { staff[d.id] = d.data(); });
  const active = (u) => staff[u] && staff[u].status === "active", owner = Object.keys(staff).find((u) => staff[u].role === "owner" && active(u));
  const nm = (u) => (staff[u] && (staff[u].name || staff[u].email)) || "someone", first = (u) => String(nm(u)).replace(/^(Master|Mr\.?|Ms\.?|Mrs\.?)\s+/i, "").split(" ")[0];
  const evs = all.filter((x) => x && x.kind === "ev" && x.y === c.y), ev = (id) => evs.find((e) => e.id === id), evName = (e) => (e && (e.title || `${e.slot} · event`)) || "";
  const L = await readCol("leads"), T = (await readCol("stasks")).filter((x) => x && (x.gev || x.pb)), open = T.filter((x) => !(x.done && x.done[x.to]));
  const pbOwn = ((c.pb || []).find((p) => p[0] === "T11") || [])[3], caller = (l) => { const e = l.gev && ev(l.gev); if (e && e.r && active(e.r.fu)) return e.r.fu; if (active(pbOwn)) return pbOwn; return owner; };
  const stepTxt = (x) => String(x.t || "").replace(/^\(no name!\)\s*/, "");
  /* 1) leads not called: 20h → follow-up caller, 24h → caller + owner */
  for (const l of L) { if (!l || !l.id || G.gIn(l) < from || !G.gStat(l, t).startsWith("CALL")) continue;
    const seenRef = db.doc(`grlog/seen_${l.id}`); let seen = l.cat ? Date.parse(l.cat) : 0;
    if (!seen) { const s = await seenRef.get(); if (s.exists) seen = s.data().at; else { seen = Date.now(); await seenRef.set({ at: seen }); } }
    const h = (Date.now() - seen) / 36e5, who = caller(l), e = l.gev && ev(l.gev), line = `${l.parent || [l.first, l.last].filter(Boolean).join(" ")} · ${l.phone || ""}${e ? " · " + evName(e) : l.source ? " · " + l.source : ""}`;
    if (h >= 20 && await grOnce(`l20_${l.id}`)) await grDM(who, `📞 Hi ${first(who)}! A new lead hasn’t been called yet (20 hours in):\n${line}\nPlease call within the next 4 hours, then tap “Called today” in Alpha One → Event Report → Leads.`);
    if ((h >= 24 || G.gStat(l, t).startsWith("CALL NOW")) && await grOnce(`l24_${l.id}`)) { const msg = `🚨 CALL NOW (24h missed): ${line}\nCall today before anything else. (Plan B T11)`; await grDM(who, msg); if (owner && owner !== who) await grDM(owner, msg + `\nFollow-up caller: ${nm(who)}.`); } }
  /* 2) owner: a Growth task overdue more than 24h */
  for (const x of open) if (x.due && G.ago(x.due, t) >= 2 && await grOnce(`od_${x.id}`)) await grDM(owner, `⏱ Overdue more than 24h: ${stepTxt(x)}\nAssigned to ${nm(x.to)} · was due ${G.fmt(x.due)}. (Plan B T6: finish within 24h)`);
  if (hr >= ah) {
    /* 3) owner: event at its lock date (D-21) or later, still not READY */
    for (const e of evs) { if (!e.date || e.date < t || G.add(e.date, -21) > t) continue; const m = G.missing(e, c); if (!m.length) continue;
      if (await grOnce(`lock_${e.id}_${e.date}`)) await grDM(owner, `📅 ${evName(e)} (${G.fmt(e.date)}) is 21 days out or less and not READY.\nMissing: ${m.join(" · ")}\nDon’t announce until it’s locked. (Plan B T7)`); }
    /* 4) owner: day-15 checkpoint */
    if (+t.slice(0, 4) === c.y && +t.slice(8, 10) >= 15) { const M = G.month(c, L, t), need = Math.ceil(M.G / 2 - 1e-9);
      if (M.C >= from && M.H < need && await grOnce(`d15_${t.slice(0, 7)}`)) await grDM(owner, `📉 Day-15 checkpoint: ${M.H} leads so far this month — need ${need} (half of ${M.G}).\nStart Plan B T1 (Lead Blitz) today.`); }
    /* 5) each person: Growth tasks due today or overdue */
    const by = {}; open.filter((x) => x.due && x.due <= t).forEach((x) => { [x.to, ...(x.cc || [])].forEach((u) => { (by[u] = by[u] || []).push(x); }); });
    for (const u of Object.keys(by)) { if (!active(u) || !(await grOnce(`day_${u}_${t}`))) continue; const X = by[u].sort((a, b) => a.due.localeCompare(b.due));
      const D = grDigest(first(u), X, t, ev, evName, stepTxt); await grDM(u, D.text, { gd: D.gd }); }
  }
  /* 6) owner: Monday summary for the team meeting */
  if (mon && hr >= ah && owner && await grOnce(`wk_${t}`)) {
    const M = +t.slice(0, 4) === c.y ? G.month(c, L, t) : null, cnt = (k) => L.filter((l) => l && G.gIn(l) >= from && G.gStat(l, t).startsWith(k)).length, end = G.add(t, 6);
    const wk = open.filter((x) => x.due && x.due <= end), byP = {}; wk.forEach((x) => { (byP[x.to] = byP[x.to] || []).push(x); });
    const lines = [`📋 Monday Event Report summary (${G.fmt(t)})`];
    if (M) lines.push(`This month: enrolled ${M.K}/${M.F} · leads ${M.H}/${M.G} · booked ${M.I} · showed ${M.J}${M.E ? ` (goal includes ${M.E} carried from last month)` : ""}`);
    else lines.push(`The plan starts January ${c.y}. Make every month READY in Alpha One → Event Report → Annual Plan.`);
    lines.push(`Red flags: not called in 24h ${cnt("CALL NOW")} · no-shows ${cnt("NO-SHOW")} · follow-ups due ${cnt("FOLLOW-UP DUE")} · mark showed ${cnt("Mark showed")} · overdue tasks ${open.filter((x) => x.due && x.due < t).length} · no-name tasks ${open.filter((x) => x.nn).length}`);
    lines.push(wk.length ? "This week, by name:\n" + Object.keys(byP).map((u) => `• ${nm(u)}: ${byP[u].length} task${byP[u].length > 1 ? "s" : ""}${byP[u].some((x) => x.due < t) ? " (some overdue)" : ""}`).join("\n") : "No Event Report tasks due this week.");
    const pb = open.filter((x) => x.pb); if (pb.length) lines.push("Plan B running:\n" + pb.map((x) => `• ${x.t} — ${nm(x.to)}`).join("\n"));
    await grDM(owner, lines.join("\n\n")); }
};
exports.growthRun = onSchedule({ schedule: "every 1 hours", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 300 }, () => inTen(HOMET, () => growthRun_()));

/* ===== Owner's daily numbers (Alpha only): the 8 dashboard KPIs for yesterday, the day before and the month so far.
   Numbers only, no names. Runs hourly but mails once per day; the address is DAILY_TO in functions/.env (no address = off).
   The sums follow kpCalc() in app.js: keep the two in step. */
const kpiDay_ = (D, today) => {
  const staff = new Set((D.programs || []).filter((p) => p && p.staff).map((p) => p.name));
  const last = {}; (D.A || []).forEach((x) => { if (x.sid && x.ts && (!last[x.sid] || x.ts > last[x.sid])) last[x.sid] = x.ts; });
  const stat = (s) => s.status || "active";
  const off = (s) => { if (stat(s) === "active") return ""; if (s.offAt) return s.offAt;
    const g = (s.log || []).filter((x) => /Status changed to/.test(x.ev)).pop(); if (g) return g.at.slice(0, 10);
    const lv = [last[s.id] || "", s.lastSeen || ""].sort().pop(); return (lv || s.since || s.joined || "").slice(0, 10); };
  const S = D.S.filter((s) => !staff.has(s.prog));
  return (a, b) => { const inR = (x) => !!x && x >= a && x <= b;
    const tri = D.L.filter((l) => inR((l.trial || "").slice(0, 10))), past = tri.filter((l) => l.trial.slice(0, 10) <= today);
    const showed = past.filter((l) => ["Trial Done", "Enrolled"].includes(l.status) || (l.stAt && l.stAt["Trial Done"]) || (l.visits || []).length).length;
    return { active: S.filter((s) => (s.joined || "") <= b && (stat(s) === "active" || off(s) > b)).length, newStudents: S.filter((s) => inR(s.joined)).length,
      drops: D.S.filter((s) => stat(s) === "inactive" && inR(off(s))).length, leads: D.L.filter((l) => inR(l.created)).length,
      booked: tri.length, showed, rate: past.length ? Math.round(showed / past.length * 100) : null,
      revenue: Math.round(D.P.filter((p) => inR(p.date)).reduce((x, p) => x + (+p.amount || 0), 0) * 100) / 100 }; };
};
const kpiDaily_ = async () => {
  const to = String(process.env.DAILY_TO || "").trim(); if (!to) return;
  const today = ymdOf(laNow()), y = addD(today, -1), py = addD(today, -2), key = `kpid_${y}`;
  if ((await db.doc(`autolog/${key}`).get()).exists) return;
  await sch();
  const c = await cfgOf(), [S, L, P, A] = await Promise.all(["students", "leads", "payments", "attendance"].map(readCol)), ok = (x) => x.filter(Boolean);
  const K = kpiDay_({ S: ok(S), L: ok(L), P: ok(P), A: ok(A), programs: c.programs || (c.cfg && c.cfg.programs) || [] }, today);
  const d = K(y, y), p = K(py, py), m = K(y.slice(0, 8) + "01", y), usd = (n) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 }), pc = (n) => (n == null ? "-" : n + "%"), same = (n) => String(n);
  const rows = [["Active students", "active", same], ["New students", "newStudents", same], ["Cancels / drops", "drops", same], ["New leads", "leads", same], ["Trials booked", "booked", same], ["Trials showed", "showed", same], ["Show-up rate", "rate", pc], ["Revenue", "revenue", usd]];
  const td = 'style="padding:7px 10px;border-bottom:1px solid #e6e8ec;text-align:right"', tl = td.replace("right", "left");
  await mailOut(key, to, `Kickly Daily KPI ${y}`, `<p style="margin:0 0 10px"><b>Daily KPI for ${y}</b> (compared with ${py})</p><table style="border-collapse:collapse;width:100%;font-size:14px"><tr><th ${tl}>KPI</th><th ${td}>Day</th><th ${td}>Day before</th><th ${td}>Month so far</th></tr>${rows.map(([l, k, f]) => `<tr><td ${tl}>${l}</td><td ${td}><b>${f(d[k])}</b></td><td ${td}>${f(p[k])}</td><td ${td}>${f(m[k])}</td></tr>`).join("")}</table><p style="margin:12px 0 0;font-size:12px;color:#666">KPI-LINE date=${y}; ${rows.map(([, k]) => `${k}=${d[k] == null ? "-" : d[k]}|${p[k] == null ? "-" : p[k]}|${m[k] == null ? "-" : m[k]}`).join("; ")}</p>`);
  await once(key);
};
exports.kpiDaily = onSchedule({ schedule: "every 1 hours", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 120, memory: "512MiB" }, () => inTen(HOMET, () => kpiDaily_()));
