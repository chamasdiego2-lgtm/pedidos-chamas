// Borra movimientos de cuenta corriente (colección movs) por id, separados por coma.
// El registro de Actions es público: no imprimir datos.
import admin from "firebase-admin";
const { FIREBASE_SA, IDS } = process.env;
const ids = String(IDS || "").split(",").map(s => s.trim()).filter(Boolean);
if (!FIREBASE_SA || !ids.length) { console.log("Faltan datos."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(FIREBASE_SA)) });
const db = admin.firestore(); let n = 0;
for (const id of ids) { const r = db.collection("movs").doc(id); if ((await r.get()).exists) { await r.delete(); n++; } }
console.log("Movimientos borrados: " + n + " de " + ids.length);
