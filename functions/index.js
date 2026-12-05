/* AMA Hub server: AMA AI (Claude) + phone notifications for Team Chat.
   The Claude API key lives only in Google Secret Manager (ANTHROPIC_API_KEY). */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
admin.initializeApp();
const db = admin.firestore();
const KEY = defineSecret("ANTHROPIC_API_KEY");
const REGION = "us-central1";
const MODEL = "claude-sonnet-5-5";
// USD per million tokens (Sonnet 5.5): input, output, cache read, cache write (approx. 1.25x input)
const PRICE = { in: 2, out: 10, cread: 0.1, cwrite: 2.5 };

const dayKey = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const monthKey = () => "m-" + dayKey().slice(0, 7);
const dayOfMonth = () => +dayKey().slice(8, 10);
const prettyDay = () => new Date().toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", weekday: "long", month: "long", day: "numeric", year: "numeric" });

const TOOLS = [
  { name: "quick_list", description: "Get an exact list from AMA Hub. kinds: mia (absent alert students), ends (memberships ending in 30 days), test (students close to / ready for the next belt test), bday (birthdays in the next 7 days), today (today's classes, trials, my tasks).",
    input_schema: { type: "object", properties: { kind: { type: "string", enum: ["mia", "ends", "test", "bday", "today"] } }, required: ["kind"] } },
  { name: "find_students", description: "Look up students by name, parent name, or program. Returns status, program, belt, classes since last test, last class, membership end, and (if allowed) parent contact.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "search_meetings", description: "Search Alpha One meeting notes (Today's Round, Weekly Report, notes) by keyword. Empty query returns the latest notes.",
    input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "channel_messages", description: "Read recent messages from a Team Chat channel (not private DMs).",
    input_schema: { type: "object", properties: { channel: { type: "string", description: "channel name without #" }, days: { type: "number", description: "how many days back, 1-31" } }, required: ["channel"] } },
  { name: "make_task", description: "Create an Alpha One task for a staff member (or 'everyone'). Only do this when the user asks for a task.",
    input_schema: { type: "object", properties: { title: { type: "string" }, to: { type: "string", description: "staff member's name, or 'everyone'" }, due: { type: "string", description: "YYYY-MM-DD, default today" } }, required: ["title", "to"] } },
];

function system(staff) {
  return `You are AMA AI, the assistant inside AMA Hub, the staff app of Alpha Martial Arts (a taekwondo school at 1919 2nd St, Livermore, CA; phone (925) 895-9337; email info@amatkdo.com).
You are talking with ${staff.name || "a staff member"} (role: ${staff.role}). Today is ${prettyDay()} (Pacific time).
Rules:
- Answer in the language the person writes in (Korean or English). Be short and clear, like a helpful coworker.
- For anything about students, attendance, memberships, belts, birthdays, classes, meeting notes or chat, use the tools. Never guess names or numbers; only use what the tools return.
- Show lists as compact markdown tables. Offer one useful next step when it fits (draft an email, make a task).
- Email or text drafts to families: warm, professional, brief, signed "Alpha Martial Arts". Staff send them themselves; you never send anything.
- Only create tasks when asked. You can't read private DMs, payment card data, or staff private info.
- You are not a lawyer, doctor or financial advisor; for injuries or medical questions, suggest the family talk to their doctor.`;
}

exports.aiAsk = onCall({ region: REGION, secrets: [KEY], timeoutSeconds: 120, memory: "256MiB" }, async (req) => {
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
  const [ds, ms] = await Promise.all([dref.get(), mref.get()]);
  const used = ds.data() || { c: 0, n: 0 }, mused = ms.data() || { c: 0, n: 0 };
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
  await Promise.all([dref.set({ c: inc(cost), n: inc(1) }, { merge: true }), mref.set({ c: inc(cost), n: inc(1) }, { merge: true }), db.doc("aiuse/total").set({ c: inc(cost), n: inc(1) }, { merge: true })]);
  return { content: out.content, stop_reason: out.stop_reason, cost, day: { c: (used.c || 0) + cost, n: (used.n || 0) + 1 }, month: { c: (mused.c || 0) + cost, n: (mused.n || 0) + 1 }, perDay, perMonth };
});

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
const nameOf = async (u) => { const d = await db.doc(`staff/${u}`).get(); return d.exists ? d.data().name || "Someone" : "Someone"; };
const body = (m) => (m.x || ((m.a || []).length ? "📎 " + m.a.map((f) => f.n).join(", ") : "")).slice(0, 180);

exports.pushChannel = onDocumentCreated({ document: "chatch/{c}/msgs/{m}", region: REGION }, async (ev) => {
  const m = ev.data && ev.data.data(); if (!m || m.del) return;
  const who = new Set([...(m.mt || []), ...(m.q && m.q.u ? [m.q.u] : [])]); who.delete(m.u);
  if (!who.size) return;
  let ch = ev.params.c; try { const c = await db.doc(`chatch/${ev.params.c}`).get(); if (c.exists) ch = JSON.parse(c.data().j).name || ch; } catch (e) {}
  await pushTo([...who], { title: `${await nameOf(m.u)} in #${ch}`, body: body(m), k: "c_" + ev.params.c });
});

exports.pushDM = onDocumentCreated({ document: "dmconv/{c}/msgs/{m}", region: REGION }, async (ev) => {
  const m = ev.data && ev.data.data(); if (!m || m.del) return;
  const c = await db.doc(`dmconv/${ev.params.c}`).get(); if (!c.exists) return;
  const who = Object.keys(c.data().mm || {}).filter((u) => u !== m.u);
  await pushTo(who, { title: await nameOf(m.u), body: body(m), k: "d_" + ev.params.c });
});

exports.pushTask = onDocumentWritten({ document: "stasks/{id}", region: REGION }, async (ev) => {
  const a = ev.data && ev.data.after && ev.data.after.exists ? ev.data.after.data() : null; if (!a) return;
  const b = ev.data.before && ev.data.before.exists ? ev.data.before.data() : null;
  let t, pt = null; try { t = JSON.parse(a.j); if (b) pt = JSON.parse(b.j); } catch (e) { return; }
  if (!t || !t.to || (pt && pt.to === t.to)) return;
  let who = [t.to];
  if (t.to === "all") { const q = await db.collection("staff").where("status", "==", "active").get(); who = q.docs.map((d) => d.id); }
  who = who.filter((u) => u && u !== a.by); if (!who.length) return;
  const due = t.due ? " · due " + new Date(t.due + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  await pushTo(who, { title: `New task from ${a.by ? await nameOf(a.by) : "AMA Hub"}`, body: (t.t || "").slice(0, 160) + due, k: "h:aone" });
});

exports.pushTest = onCall({ region: REGION }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in.");
  const d = await db.doc(`pushtok/${req.auth.uid}`).get();
  const n = d.exists ? (d.data().tokens || []).length : 0;
  if (!n) return { ok: false, devices: 0 };
  await pushTo([req.auth.uid], { title: "AMA Hub 🔔", body: "Test alert — phone notifications are working!", k: "h:chat" });
  return { ok: true, devices: n };
});

/* ---- Booking links: emails + staff alerts ---- */
const SITE = "https://alphamartialarts.github.io/ama-hub/";
const t12 = (hm) => { const [h, m] = String(hm).split(":").map(Number); return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " AM" : " PM"); };
const dLong = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const esc = (x) => String(x || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shell = (inner) => `<div style="background:#f4f5f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden"><div style="background:#0d0d0f;padding:16px 24px;text-align:center"><img src="${SITE}logo.png" alt="Alpha Martial Arts" width="56" height="56" style="border-radius:50%;background:#fff"></div><div style="padding:24px;color:#121318;font-size:15px;line-height:1.6">${inner}</div><div style="padding:16px 24px;border-top:1px solid #e4e6eb;color:#646a78;font-size:12px;text-align:center">Alpha Martial Arts · 1919 2nd St, Livermore, CA · (925) 895-9337 · info@amatkdo.com</div></div></div>`;
const btn = (url, label) => `<p style="text-align:center;margin:22px 0"><a href="${url}" style="background:#121318;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">${label}</a></p>`;
const when = (b) => `<p style="font-size:17px"><b>${dLong(b.date)}</b><br>${t12(b.start)} – ${t12(b.end)}<br><span style="color:#646a78">Alpha Martial Arts · 1919 2nd St, Livermore</span></p>`;
async function mailOut(id, to, subject, inner) { if (!to) return; await db.doc(`outbox/${id}`).set({ to, replyTo: "info@amatkdo.com", message: { subject, html: shell(inner) }, by: "system", at: new Date().toISOString() }); }
async function deskStaff() { const q = await db.collection("staff").where("status", "==", "active").get(); return q.docs.filter((d) => ["owner", "manager", "desk"].includes(d.data().role)).map((d) => d.id); }
const first = (n) => esc(String(n || "").trim().split(/\s+/)[0] || "there");


/* ---- Automations (settings in "autos", written by AMA Hub) ---- */
const fillT = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? esc(v[k]) : m));
const bodyHTML = (b, v) => fillT(b, v).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
const subT = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
async function getAuto(k) { try { const d = await db.doc(`autos/${k}`).get(); return d.exists ? JSON.parse(d.data().j) : null; } catch (e) { return null; } }
async function readCol(c) { const q = await db.collection(c).get(); const out = []; q.forEach((d) => { try { out.push(JSON.parse(d.data().j)); } catch (e) {} }); return out; }
async function once(key) { try { await db.doc(`autolog/${key}`).create({ at: new Date().toISOString() }); return true; } catch (e) { return false; } }
const laNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
const ymdOf = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addD = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymdOf(d); };
const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";


/* per booking type notifications (set in Booking → type → Notifications) */
const BN_DEF = {
  conf: (tr) => ({ sub: "Booked: {event_name} on {event_date} at {event_time}", body: "<p>Hi {parent_name},</p><p>You’re all set! {student_first}’s <b>{event_name}</b> is on <b>{event_date}</b> at <b>{event_time}</b>.</p><p>📍 {location}</p><p>{event_description}</p><p>See you soon!<br>Alpha Martial Arts</p>" }),
  cancel: (tr) => ({ sub: "Cancelled: {event_name} on {event_date}", body: "<p>Hi {parent_name},</p><p>{student_first}’s <b>{event_name}</b> on {event_date} at {event_time} was cancelled.</p><p>Want a new time? Use the button below, or reply to this email.</p><p>Alpha Martial Arts</p>" }),
  rem: (tr) => ({ on: true, hours: [24, 3], sub: "Reminder: {event_name} on {event_date} at {event_time}", body: "<p>Hi {parent_name},</p><p>This is a friendly reminder that {student_first}’s <b>{event_name}</b> is at <b>{event_time}</b> on <b>{event_date}</b>.</p><p>📍 {location}</p><p>See you soon!<br>Alpha Martial Arts</p>" }),
  follow: (tr) => ({ on: tr, hours: 1, sub: tr ? "How did {student_first} like class?" : "Thanks for coming, {student_first}!", body: tr ? "<p>Hi {parent_name},</p><p>Thank you for bringing {student_first} to Alpha today! We hope {student_first} had a great time.</p><p>Ready to keep going? Just reply to this email or call us at (925) 895-9337 and we’ll help you pick the right program.</p><p>Alpha Martial Arts</p>" : "<p>Hi {parent_name},</p><p>Thanks for coming to {event_name} today! Keep practicing at home — see you in class.</p><p>Alpha Martial Arts</p>" }),
};
async function bkTypes() { try { const c = await db.doc("bookcfg/main").get(); return c.exists ? JSON.parse(c.data().j).types || [] : []; } catch (e) { return []; } }
function bnOf(types, b, k) { const t = types.find((x) => x.id === b.type) || { lead: b.type === "trial" }; return { t, n: Object.assign({}, BN_DEF[k](!!t.lead), (t.notif || {})[k] || {}) }; }
function bnVars(b, t) { return { student_name: b.kid, student_first: firstName(b.kid), parent_name: firstName(b.parent) || "there", event_name: b.tname, event_date: dLong(b.date), event_time: t12(b.start) + " – " + t12(b.end), location: "Alpha Martial Arts, 1919 2nd St, Livermore", event_description: (t && t.desc) || "" }; }
const fillH = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? esc(v[k]) : m));
async function bnSend(key, b, id, k, types) { const { t, n } = bnOf(types, b, k); if ((k === "rem" || k === "follow") && !n.on) return; const v = bnVars(b, t);
  const foot = k === "cancel" ? btn(SITE + "#bk-" + b.type, "Book a new time") : btn(SITE + "#bm-" + id, "Change or cancel");
  await mailOut(key, b.email, subT(n.sub, v), fillH(n.body, v) + foot); }

exports.bookingNew = onDocumentCreated({ document: "bookings/{id}", region: REGION }, async (ev) => {
  const b = ev.data && ev.data.data(); if (!b || b.status !== "booked") return; const id = ev.params.id;
  await bnSend(`bk_${id}`, b, id, "conf", await bkTypes());
  await pushTo(await deskStaff(), { title: `📅 New booking · ${b.tname}`, body: `${b.kid} · ${new Date(b.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} ${t12(b.start)}`, k: "h:booking" });
});

exports.bookingChange = onDocumentWritten({ document: "bookings/{id}", region: REGION }, async (ev) => {
  const a = ev.data.after.exists ? ev.data.after.data() : null, b = ev.data.before.exists ? ev.data.before.data() : null;
  if (!a || !b || b.status !== "booked" || a.status !== "cancelled") return; const id = ev.params.id;
  const moved = a.cBy === "family (rescheduled)", byFam = String(a.cBy || "").startsWith("family");
  if (!moved) await bnSend(`bkx_${id}`, a, id, "cancel", await bkTypes());
  if (byFam) await pushTo(await deskStaff(), { title: moved ? `📅 Booking moved · ${a.tname}` : `📅 Booking cancelled · ${a.tname}`, body: `${a.kid} · was ${t12(a.start)} on ${new Date(a.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, k: "h:booking" });
});

const { onSchedule } = require("firebase-functions/v2/scheduler");
exports.bookingRemind = onSchedule({ schedule: "every 15 minutes", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 120 }, async () => {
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
});

exports.autoInquiry = onDocumentCreated({ document: "submissions/{id}", region: REGION }, async (ev) => {
  let sub; try { sub = JSON.parse(ev.data.data().j); } catch (e) { return; }
  const a = await getAuto("inquiry"); if (!a || !a.on) return;
  let f; try { f = JSON.parse((await db.doc(`forms/${sub.formId}`).get()).data().j); } catch (e) { return; }
  if (!f || !f.toLead || f.kind === "fam") return;
  const val = (pred) => { const q = (f.fields || []).find(pred); return q ? (sub.vals || {})[q.id] || "" : ""; };
  const email = val((q) => q.type === "email"); if (!email) return;
  const v = { first_name: firstName(val((q) => q.type === "name")), parent_name: firstName(val((q) => /parent|guardian/i.test(q.label))) || "there", trial_link: SITE + "#bk-trial" };
  if (await once(`inq_${ev.params.id}`)) await mailOut(`inq_${ev.params.id}`, email, subT(a.sub, v), bodyHTML(a.body, v));
});

exports.autoRun = onSchedule({ schedule: "every 1 hours", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 300 }, async () => {
  const now = laNow(), hour = now.getHours(), today = ymdOf(now), yest = addD(today, -1);
  const autos = {}; (await readCol("autos")).forEach((a) => { if (a && a.id) autos[a.id] = a; });
  const due = (k) => autos[k] && autos[k].on && +autos[k].hour === hour;
  if (!["birthday", "welcome", "promoted", "absent", "trial_after"].some(due)) return;
  const send = async (k, key, to, v) => { if (!to) return; if (await once(key)) await mailOut(key, to, subT(autos[k].sub, v), bodyHTML(autos[k].body, v)); };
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
});

/* Family Portal: link a signed-in parent to their family using the invite code (server checks everything) */
exports.portalClaim = onCall({ region: REGION }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  const tk = String((req.data || {}).tk || ""); if (!/^[\w-]{10,80}$/.test(tk)) throw new HttpsError("invalid-argument", "Bad invite.");
  const ref = db.doc(`pinv/${tk}`), s = await ref.get(); if (!s.exists) throw new HttpsError("not-found", "This invite link is not valid.");
  const v = s.data(), email = String(req.auth.token.email || "").toLowerCase();
  if (v.used && v.usedBy !== req.auth.uid) throw new HttpsError("failed-precondition", "This invite was already used. Please sign in, or ask Alpha for a new invite.");
  if (v.exp < Date.now()) throw new HttpsError("deadline-exceeded", "This invite expired. Please ask Alpha for a new one.");
  if (email !== v.email) throw new HttpsError("permission-denied", `Please use ${v.email} — that’s the email Alpha invited.`);
  await db.doc(`plink/${req.auth.uid}`).set({ fam: v.fam, email, tok: tk, at: Date.now(), last: Date.now() });
  await ref.update({ used: true, usedBy: req.auth.uid });
  return { ok: true, fam: v.fam };
});


/* ================= Online payments (Stripe) =================
   Card and bank numbers never touch AMA Hub: families enter them on Stripe's own page.
   Secrets (set once in Cloud Shell): STRIPE_SECRET (sk_...), STRIPE_WHSEC (whsec_...). */
const { onRequest } = require("firebase-functions/v2/https");
const STRIPE_SECRET = defineSecret("STRIPE_SECRET");
const STRIPE_WHSEC = defineSecret("STRIPE_WHSEC");
const stripeOf = () => require("stripe")(STRIPE_SECRET.value());
const FN = "https://us-central1-ama-hub-6f6fc.cloudfunctions.net/";
const fkOf = (email) => "e_" + Buffer.from(String(email || "").trim().toLowerCase()).toString("base64url");
const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
async function cfgOf() { try { return JSON.parse((await db.doc("config/main").get()).data().j) || {}; } catch (e) { return {}; } }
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
async function pcGet(fk) { const d = await db.doc(`paycust/${fk}`).get(); return d.exists ? JSON.parse(d.data().j) : null; }
async function pcSet(fk, patch) { const cur = (await pcGet(fk)) || { id: fk }; const nx = Object.assign(cur, patch, { id: fk, at: Date.now() }); await db.doc(`paycust/${fk}`).set({ j: JSON.stringify(nx), by: "stripe", at: Date.now() }); return nx; }
async function payWrite(p) { await db.doc(`payments/${p.id}`).set({ j: JSON.stringify(p), by: "stripe", at: Date.now() }); }
const pmLabel = (pm) => !pm ? "" : pm.type === "us_bank_account" ? `Bank ••${pm.last4}` : `${(pm.brand || "Card").replace(/^\w/, (c) => c.toUpperCase())} ••${pm.last4}`;
const todayLA = () => dayKey();

async function familyOf(email) { const e = String(email || "").trim().toLowerCase(); return (await readCol("students")).filter((s) => s && String(s.email || "").trim().toLowerCase() === e && s.status !== "inactive"); }
function priceLines(kids, P) { return kids.filter((k) => P.base(k)).map((k) => P.d.on ? `${k.first}: ${money(P.base(k))}/mo with bank autopay (ACH) · ${money(P.cardP(P.base(k)))}/mo by card` : `${k.first}: ${money(P.base(k))}/mo`); }

/* staff: make (and optionally email) a secure setup link for a family */
exports.payLinkMake = onCall({ region: REGION }, async (req) => {
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "Only staff with billing access can do this.");
  const email = String((req.data || {}).email || "").trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpsError("invalid-argument", "This family has no email.");
  const tk = require("crypto").randomBytes(18).toString("base64url");
  await db.doc(`paylink/${tk}`).set({ fk: fkOf(email), email, exp: Date.now() + 14 * 864e5, by: req.auth.uid, at: Date.now() });
  const url = FN + "payLink?t=" + tk;
  if ((req.data || {}).send) {
    const kids = await familyOf(email), P = priceFns(await cfgOf()), lines = priceLines(kids, P), due = String((req.data || {}).due || "");
    await mailOut("paylink_" + tk, email, "Action needed: set up your payment method for Alpha Martial Arts",
      `<p>Hi ${first((kids[0] || {}).parent)},</p><p>We’re moving to a new, more secure payment system. Please set up your payment method${due ? ` by <b>${esc(due)}</b>` : ""} so ${kids.length ? esc(kids.map((k) => k.first).join(" & ")) + "’s" : "your"} classes continue without interruption. It takes about 2 minutes.</p>` +
      btn(url, "Set up my payment method") +
      (lines.length ? `<p style="background:#f4f5f7;border-radius:10px;padding:12px 14px">${lines.map(esc).join("<br>")}</p>` : "") +
      (P.d.on ? `<p>You can choose <b>bank autopay (ACH)</b> or a <b>credit/debit card</b>. The price you see is the price you pay — no surprise fees at checkout.</p>` : "") +
      `<p style="color:#646a78;font-size:13px">Your card or bank details go directly to our payment partner, Stripe. Alpha never sees or stores your full card or account number. This link works for 14 days.</p><p>Questions? Reply to this email or call (925) 895-9337.</p><p>Thank you!<br>Alpha Martial Arts</p>`);
  }
  return { url };
});

/* family taps the link → Stripe's secure page (card or bank) */
exports.payLink = onRequest({ region: REGION, secrets: [STRIPE_SECRET] }, async (req, res) => {
  try {
    const tk = String(req.query.t || ""); const L = tk && (await db.doc(`paylink/${tk}`).get());
    if (!L || !L.exists || L.data().exp < Date.now()) { res.status(410).send(`<meta name=viewport content="width=device-width"><div style="font-family:Arial;max-width:420px;margin:60px auto;text-align:center"><h2>This link has expired</h2><p>Please ask Alpha Martial Arts for a new one: (925) 895-9337</p></div>`); return; }
    const { fk, email } = L.data(), st = stripeOf(); let pc = await pcGet(fk);
    const kids = await familyOf(email);
    if (!pc || !pc.cus) { const c = await st.customers.create({ email, name: (kids[0] && kids[0].parent) || email, metadata: { fk } }); pc = await pcSet(fk, { cus: c.id, email }); }
    const P = priceFns(await cfgOf()), lines = priceLines(kids, P);
    const ses = await st.checkout.sessions.create({ mode: "setup", customer: pc.cus, currency: "usd", payment_method_types: ["card", "us_bank_account"],
      payment_method_options: { us_bank_account: { verification_method: "instant" } },
      success_url: SITE + "paydone.html?ok=1", cancel_url: SITE + "paydone.html?c=1", metadata: { fk },
      custom_text: lines.length ? { submit: { message: lines.join("\n").slice(0, 1150) } } : undefined });
    res.redirect(303, ses.url);
  } catch (e) { console.error(e); res.status(500).send("Something went wrong. Please call Alpha Martial Arts at (925) 895-9337."); }
});

/* Stripe tells us what happened */
exports.stripeHook = onRequest({ region: REGION, secrets: [STRIPE_SECRET, STRIPE_WHSEC] }, async (req, res) => {
  let ev; const st = stripeOf();
  try { ev = st.webhooks.constructEvent(req.rawBody, req.headers["stripe-signature"], STRIPE_WHSEC.value()); } catch (e) { res.status(400).send("bad signature"); return; }
  try {
    const o = ev.data.object;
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
      await mailOut("payfail_" + o.id, "info@amatkdo.com", `Payment failed · ${m.name || m.sid}`, `<p><b>${esc(m.name || "")}</b>’s payment of <b>${money(o.amount / 100)}</b> failed.</p><p>${esc(why)}</p><p>They’re on the Alert student list in AMA Hub. You can send them a new payment link from their profile.</p>`);
    }
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).send("error"); }
});

/* one-time charge to the card / bank on file (staff with billing access) */
exports.payCharge = onCall({ region: REGION, secrets: [STRIPE_SECRET] }, async (req) => {
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "Only staff with billing access can do this.");
  const d = req.data || {}, amt = Math.round((+d.amount || 0) * 100), email = String(d.email || "").trim().toLowerCase();
  if (amt < 50) throw new HttpsError("invalid-argument", "The amount is too small.");
  const fk = fkOf(email), pc = await pcGet(fk); if (!pc || !pc.cus || !pc.pm) throw new HttpsError("failed-precondition", "This family hasn’t set up a payment method yet.");
  const st = stripeOf();
  try {
    const pi = await st.paymentIntents.create({ amount: amt, currency: "usd", customer: pc.cus, payment_method: pc.pm.id, payment_method_types: [pc.pm.type === "us_bank_account" ? "us_bank_account" : "card"], off_session: true, confirm: true,
      description: String(d.note || "Alpha Martial Arts").slice(0, 200), metadata: { sid: String(d.sid || ""), fk, inv: String(d.inv || ""), note: String(d.note || "").slice(0, 200), name: String(d.name || "").slice(0, 80), label: pmLabel(pc.pm) } }, { idempotencyKey: "one_" + String(d.key || "") });
    return { status: pi.status };
  } catch (e) { throw new HttpsError("aborted", (e && e.message) || "The payment didn’t go through."); }
});

/* monthly tuition autopay (only students with Autopay on, from the start month, on the billing day) */
exports.payRun = onSchedule({ schedule: "every day 07:00", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 540, secrets: [STRIPE_SECRET] }, async () => {
  const cfg = await cfgOf(), pay = cfg.pay || {}; if (!pay.on) return;
  const today = todayLA(), month = today.slice(0, 7), day = +today.slice(8, 10);
  if (pay.start && month < pay.start) return; if (day < (+pay.day || 1)) return;
  const P = priceFns(cfg), st = stripeOf();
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
});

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
exports.recRun = onSchedule({ schedule: "every day 06:30", timeZone: "America/Los_Angeles", region: REGION, timeoutSeconds: 540, secrets: [STRIPE_SECRET] }, async () => {
  const cfg = await cfgOf(); if (!(cfg.rec && cfg.rec.on)) return;
  const today = todayLA(), from = ymdAdd(today, -6), P = priceFns(cfg); let st = null;
  const S = (await readCol("students")).filter((s) => s && s.status === "active" && (s.rec || []).length);
  for (const s of S) for (const r of s.rec) {
    if (r.paused || !r.start || !(+r.amt > 0)) continue;
    for (let k = 0; k < 600; k++) { const d = recOcc(r, k); if (d > today) break; if (d < from) continue; if (!recLive(r, d, k)) continue;
      const key = `${s.id}_${r.id}_${d}`.replace(/[^\w-]/g, "-"), run = db.doc(`recrun/${key}`);
      try { await run.create({ at: Date.now(), status: "start" }); } catch (e) { continue; }
      try {
        const fk = s.email ? fkOf(s.email) : "", pc = fk ? await pcGet(fk) : null, pm = pc && pc.pm;
        const auto = r.how === "auto" && pm, type = pm ? pm.type : (s.payBy === "card" ? "card" : "us_bank_account");
        const amt = type === "us_bank_account" ? +r.amt : P.cardP(+r.amt), no = await nextInvNo(), id = "rv_" + key;
        const per = r.every === "month" ? new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) : "week of " + new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
        const inv = { id, no, sid: s.id, date: d, due: auto ? d : ymdAdd(d, +r.dueIn >= 0 ? +r.dueIn : 7), items: [Object.assign({ n: `${r.n || "Tuition"} · ${r.every === "year" ? d.slice(0, 4) : per}`, q: 1, p: amt }, r.every === "month" ? { mo: d.slice(0, 7) } : {})], disc: 0, note: r.note || "", by: "Recurring billing", at: today + "T07:00", rec: r.id };
        await db.doc(`invoices/${id}`).set({ j: JSON.stringify(inv), by: "recurring", at: Date.now() });
        const nm = `${s.first} ${s.last || ""}`.trim();
        if (auto) {
          st = st || stripeOf();
          const pi = await st.paymentIntents.create({ amount: Math.round(amt * 100), currency: "usd", customer: pc.cus, payment_method: pm.id, payment_method_types: [pm.type === "us_bank_account" ? "us_bank_account" : "card"], off_session: true, confirm: true,
            description: `${r.n || "Tuition"} · ${nm} · Invoice #${no}`, metadata: { sid: s.id, inv: id, fk, name: nm, label: pmLabel(pm), note: `Invoice #${no}` } }, { idempotencyKey: "rec_" + key });
          await run.set({ status: pi.status, pi: pi.id, inv: id }, { merge: true });
        } else {
          if (s.email) await mailOut("recinv_" + key, s.email, `Invoice #${no} · ${r.n || "Tuition"} for ${s.first}`,
            `<p>Hi ${esc(((s.parent || "").trim().split(" ")[0]) || "there")},</p><p>Here’s ${esc(s.first)}’s invoice from Alpha Martial Arts.</p>
            <table style="width:100%;border-collapse:collapse;margin:12px 0"><tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(inv.items[0].n)}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right"><b>${money(amt)}</b></td></tr>
            <tr><td style="padding:8px 0">Due</td><td style="padding:8px 0;text-align:right"><b>${new Date(inv.due + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</b></td></tr></table>
            ${r.note ? `<p>${esc(r.note)}</p>` : ""}<p>You can pay at the front desk. Questions? Reply to this email or call (925) 895-9337.</p><p>Thank you!<br>Alpha Martial Arts</p>`);
          await run.set({ status: "invoiced", inv: id }, { merge: true });
        }
      } catch (e) { console.error(e); await run.set({ status: "failed", why: e.message }, { merge: true }); }
    }
  }
});

/* is Stripe connected? (owner/manager sees this in Memberships) */
exports.payStatus = onCall({ region: REGION, secrets: [STRIPE_SECRET] }, async (req) => {
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No access.");
  try { const a = await stripeOf().accounts.retrieve(); return { ok: true, live: !String(STRIPE_SECRET.value()).startsWith("sk_test"), name: (a.settings && a.settings.dashboard && a.settings.dashboard.display_name) || a.business_profile && a.business_profile.name || "" }; }
  catch (e) { return { ok: false, why: e.message }; }
});

/* staff removes a saved card or bank (detached in Stripe too) */
exports.payRemove = onCall({ region: REGION, secrets: [STRIPE_SECRET] }, async (req) => {
  if (!(await canBill(req.auth && req.auth.uid))) throw new HttpsError("permission-denied", "No access.");
  const email = String((req.data && req.data.email) || "").trim().toLowerCase(); if (!email) throw new HttpsError("invalid-argument", "No email.");
  const fk = fkOf(email), pc = await pcGet(fk); if (!pc) return { ok: true };
  const st = stripeOf();
  for (const x of [pc.pm, pc.pend]) if (x && x.id) { try { await st.paymentMethods.detach(x.id); } catch (e) { console.warn(e.message); } }
  if (pc.cus) { try { await st.customers.update(pc.cus, { invoice_settings: { default_payment_method: "" } }); } catch (e) {} }
  await pcSet(fk, { pm: null, pend: null, status: "", fail: "" });
  return { ok: true };
});

/* family portal: signed-in parent gets their own setup link */
exports.portalPayLink = onCall({ region: REGION }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  const pl = await db.doc(`plink/${req.auth.uid}`).get(); if (!pl.exists) throw new HttpsError("permission-denied", "No family linked.");
  const fam = await db.doc(`fam/${pl.data().fam}`).get(); if (!fam.exists) throw new HttpsError("not-found", "Family not found.");
  const email = String(req.auth.token.email || "").toLowerCase(), emails = (fam.data().emails || []).map((x) => String(x).toLowerCase());
  const use = emails.includes(email) ? email : emails[0]; if (!use) throw new HttpsError("failed-precondition", "No email on file.");
  const tk = require("crypto").randomBytes(18).toString("base64url");
  await db.doc(`paylink/${tk}`).set({ fk: fkOf(use), email: use, exp: Date.now() + 864e5, by: "portal:" + req.auth.uid, at: Date.now() });
  return { url: FN + "payLink?t=" + tk };
});
