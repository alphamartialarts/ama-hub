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
