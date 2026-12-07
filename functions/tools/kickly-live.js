/* Before Kickly switches from Stripe test mode to live: forget the test-mode Stripe IDs
   (test schools' connected accounts and Kickly plans, and the test billing-portal setup).
   Alpha is never touched (it uses its own Stripe account).
   Run in Cloud Shell:  cd ~/ama-hub/functions && node tools/kickly-live.js        (shows what would change)
                        cd ~/ama-hub/functions && node tools/kickly-live.js go     (does it) */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "ama-hub-6f6fc" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, GO = process.argv[2] === "go";
(async () => {
  let n = 0;
  for (const s of (await db.collection("schools").get()).docs) {
    if (s.id === "alpha") continue;
    const p = db.doc(`schools/${s.id}/paycfg/stripe`), pc = await p.get();
    if (pc.exists && pc.data().acct) { n++; console.log(`${s.id}: forget test Stripe account ${pc.data().acct}`); if (GO) await p.delete(); }
    const kb = s.data().kb;
    if (kb && (kb.cus || kb.id)) { n++; console.log(`${s.id}: forget test Kickly plan (back to free trial)`); if (GO) await s.ref.update({ kb: FV.delete() }); }
  }
  for (const a of (await db.collection("stripeacct").get()).docs) { n++; console.log(`stripeacct/${a.id}: remove`); if (GO) await a.ref.delete(); }
  const K = db.doc("kickly/config"), k = await K.get();
  if (k.exists && k.data().portal) { n++; console.log("kickly/config: forget test billing-portal setup"); if (GO) await K.update({ portal: FV.delete() }); }
  console.log(n ? (GO ? `Done — ${n} change(s).` : `${n} change(s) to make. Run again with: node tools/kickly-live.js go`) : "Nothing to change.");
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
