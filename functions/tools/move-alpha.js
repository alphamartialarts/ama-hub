/* Copy Alpha's data from the root of Firestore into schools/alpha/ (Kickly's per-school layout).
   Nothing at the root is changed or deleted — the original stays as a backup.

   Run in Cloud Shell:
     cd ~/ama-hub/functions && node tools/move-alpha.js copy     # copy everything
     cd ~/ama-hub/functions && node tools/move-alpha.js check    # compare counts (source vs copy)
*/
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "ama-hub-6f6fc" });
const db = admin.firestore();

const SID = "alpha";
const DEST = `schools/${SID}`;
const SKIP = new Set(["users", "schools", "outbox", "smsnum"]); // global collections stay at the root
const NESTED = new Set(["aichat", "chatch", "dmconv", "sms"]);  // collections whose docs have a msgs subcollection

async function rootCollections() {
  return (await db.listCollections()).filter((c) => !SKIP.has(c.id));
}

// Walk a collection (and every subcollection under its docs), calling fn(docSnap, relPath)
async function walk(col, rel, fn) {
  let last = null;
  for (;;) {
    let q = col.orderBy(admin.firestore.FieldPath.documentId()).limit(500);
    if (last) q = q.startAfter(last);
    const snap = await q.get();
    if (snap.empty) break;
    for (const d of snap.docs) {
      await fn(d, `${rel}/${d.id}`);
      if (NESTED.has(col.id)) for (const sub of await d.ref.listCollections()) await walk(sub, `${rel}/${d.id}/${sub.id}`, fn);
    }
    last = snap.docs[snap.docs.length - 1];
    if (snap.size < 500) break;
  }
  // docs that only hold subcollections (no fields) don't show up above; walk their subcollections too
  if (NESTED.has(col.id)) for (const ref of await col.listDocuments()) {
    const s = await ref.get();
    if (!s.exists) for (const sub of await ref.listCollections()) await walk(sub, `${rel}/${ref.id}/${sub.id}`, fn);
  }
}

async function count(col) {
  // plain collections: let Firestore count (fast); chat-style collections: walk them to include the messages inside
  if (!NESTED.has(col.id)) return (await col.count().get()).data().count;
  let n = 0;
  await walk(col, col.id, async () => { n++; });
  return n;
}

async function copy() {
  const bw = db.bulkWriter();
  bw.onWriteError((e) => { console.error("retry", e.documentRef.path, e.message); return e.failedAttempts < 5; });
  const cols = await rootCollections();
  let total = 0;
  for (const c of cols) {
    let n = 0;
    await walk(c, c.id, async (d, rel) => { bw.set(db.doc(`${DEST}/${rel}`), d.data()); n++; total++; });
    console.log(`${c.id.padEnd(14)} ${n}`);
  }
  await bw.flush();

  // the school itself, and who belongs to it
  const owner = await db.doc("meta/owner").get();
  const ownerUid = owner.exists ? owner.data().uid : "";
  await db.doc(DEST).set({ owner: ownerUid, at: Date.now() }, { merge: true });
  let u = 0;
  const link = async (uid) => { if (!uid) return; const r = db.doc(`users/${uid}`); const s = await r.get(); if (!s.exists) { await r.set({ sid: SID, at: Date.now() }); u++; } };
  for (const d of (await db.collection("staff").get()).docs) await link(d.id);
  for (const d of (await db.collection("plink").get()).docs) await link(d.id);
  await bw.close();
  console.log(`\nCopied ${total} documents into ${DEST}/ and linked ${u} accounts to "${SID}".`);
}

async function check() {
  let bad = 0;
  for (const c of await rootCollections()) {
    const a = await count(c), b = await count(db.collection(`${DEST}/${c.id}`));
    const ok = a === b;
    if (!ok) bad++;
    console.log(`${ok ? "OK " : "!! "} ${c.id.padEnd(14)} root ${String(a).padStart(6)}   copy ${String(b).padStart(6)}`);
  }
  console.log(bad ? `\n${bad} collection(s) don't match. Run "copy" again, then "check".` : "\nEverything matches.");
}

const cmd = process.argv[2];
(cmd === "copy" ? copy() : cmd === "check" ? check() : Promise.reject(new Error('Use "copy" or "check".')))
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
