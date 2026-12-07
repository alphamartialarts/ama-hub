/* One-time move of the owner's own agenda items and to-dos into Kickly.
   Reads a JSON list [{k:"agenda"|"task", id, t, due, at}] from a file you make in Cloud Shell
   (the list is never kept in the repo). Everything comes in as 🔒 only-me for the school's owner.
   Run in Cloud Shell:  cd ~/ama-hub/functions && node tools/import-agenda.js /tmp/move.json        (shows what it would add)
                        cd ~/ama-hub/functions && node tools/import-agenda.js /tmp/move.json go     (adds it) */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "ama-hub-6f6fc" });
const db = admin.firestore(), [file, go, sid = "alpha"] = process.argv.slice(2), GO = go === "go";
(async () => {
  const L = JSON.parse(require("fs").readFileSync(file, "utf8"));
  const uid = ((await db.doc(`schools/${sid}/meta/owner`).get()).data() || {}).uid;
  if (!uid) throw new Error("No owner found for " + sid);
  const name = ((await db.doc(`schools/${sid}/staff/${uid}`).get()).data() || {}).name || "Owner";
  for (const x of L) {
    const at = x.at || new Date().toISOString().slice(0, 16);
    if (x.k === "task") {
      const t = { id: x.id, t: x.t, to: uid, due: x.due || "", note: "", by: name, at, done: {}, priv: true };
      if (GO) await db.doc(`schools/${sid}/stasks/${x.id}`).set({ j: JSON.stringify(t), by: uid, at: Date.now() });
    } else {
      const a = { id: x.id, t: x.t, n: "", mf: "workbook", by: name, bu: uid, at, mid: "", md: "" };
      if (GO) await db.doc(`schools/${sid}/myag/${uid}/items/${x.id}`).set({ j: JSON.stringify(a), by: uid, at: Date.now() });
    }
    console.log(`${GO ? "✓ added" : "would add"} ${x.k === "task" ? "🔒 task  " : "🔒 agenda"}  ${x.t}`);
  }
  console.log(GO ? `Done — ${L.length} items for ${name}.` : `\nLooks right? Run again with  go  at the end.`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
