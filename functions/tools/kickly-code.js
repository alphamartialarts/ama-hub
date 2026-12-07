/* Make a Founding School code ($49/month for life, any size).
   Run in Cloud Shell:  cd ~/ama-hub/functions && node tools/kickly-code.js FOUNDING-TIGER 1
   (code, how many schools can use it). Run with no arguments to list codes. */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "ama-hub-6f6fc" });
const db = admin.firestore(), F = db.doc("kickly/founding");
(async () => {
  const [code, n] = process.argv.slice(2);
  if (code) {
    const c = code.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,30}$/.test(c)) throw new Error("Use 4-30 letters, numbers or dashes.");
    await F.set({ codes: { [c]: { left: Math.max(1, +n || 1), used: [] } } }, { merge: true });
    console.log(`Code ${c} is ready for ${Math.max(1, +n || 1)} school(s).`);
  }
  const d = (await F.get()).data() || {};
  for (const [k, v] of Object.entries(d.codes || {})) console.log(`${k.padEnd(24)} left ${v.left}   used by ${(v.used || []).join(", ") || "-"}`);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
