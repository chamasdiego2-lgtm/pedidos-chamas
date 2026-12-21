// Carga en Firestore los registros que deja Claude (cifrados) en el repositorio PRIVADO Dsb-informes.
// Uso: node sync/importar.mjs importar.enc   (formato: {colecciones:{nombre:[{id,...}]}, borrar:["col/id"]})
// El repositorio es público: solo se imprimen cantidades, nunca datos.
import admin from "firebase-admin";
import crypto from "node:crypto";
import fs from "node:fs";

const SA = process.env.FIREBASE_SA, CLAVE = process.env.INFORME_CLAVE;
if (!SA || !CLAVE) { console.log("Faltan los secretos FIREBASE_SA o INFORME_CLAVE."); process.exit(1); }
const b = fs.readFileSync(process.argv[2]);
const key = crypto.createHash("sha256").update(CLAVE).digest();
const d = crypto.createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
d.setAuthTag(b.subarray(12, 28));
const data = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"));

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(SA)) });
const db = admin.firestore();
const PERMITIDAS = ["products", "clients", "orders", "suppliers", "movs", "sales", "zones", "visits", "settings",
  "expenses", "remitos", "cierres", "budget", "incomes", "loans", "vehicle", "stockchecks", "mp"];
let n = 0;
for (const [col, docs] of Object.entries(data.colecciones || {})) {
  if (!PERMITIDAS.includes(col)) { console.log("Colección no permitida, se saltea."); continue; }
  for (const doc of docs) {
    if (!doc || !doc.id) continue;
    const { id, ...resto } = doc;
    await db.collection(col).doc(String(id)).set(resto);
    n++;
  }
}
for (const r of data.borrar || []) {
  const [col, id] = String(r).split("/");
  if (PERMITIDAS.includes(col) && id) { await db.collection(col).doc(id).delete(); n++; }
}
console.log("Listo: " + n + " registros cargados o borrados.");
