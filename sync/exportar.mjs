// Exporta toda la base de datos CIFRADA para el informe semanal de Claude.
// El repositorio es público: nunca imprimir datos. El archivo sale cifrado (AES-256-GCM)
// con la clave del secreto INFORME_CLAVE; sin esa clave no se puede leer.
import admin from "firebase-admin";
import crypto from "node:crypto";
import fs from "node:fs";

const SA = process.env.FIREBASE_SA, CLAVE = process.env.INFORME_CLAVE;
if (!SA || !CLAVE) { console.log("Faltan los secretos FIREBASE_SA o INFORME_CLAVE."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(SA)) });
const db = admin.firestore();
const COLS = ["products","clients","orders","suppliers","movs","sales","zones","visits","settings",
  "expenses","remitos","cierres","budget","incomes","loans","vehicle","stockchecks","mp","mpsync","mphist","puntos"];

const out = { fecha: new Date().toISOString(), colecciones: {} };
let n = 0;
for (const c of COLS) {
  const snap = await db.collection(c).get();
  out.colecciones[c] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  n += snap.size;
}
const key = crypto.createHash("sha256").update(CLAVE).digest();
const iv = crypto.randomBytes(12);
const ci = crypto.createCipheriv("aes-256-gcm", key, iv);
const enc = Buffer.concat([ci.update(JSON.stringify(out)), ci.final()]);
fs.writeFileSync("datos.enc", Buffer.concat([iv, ci.getAuthTag(), enc]));
console.log("Exportados " + n + " registros (cifrados).");
