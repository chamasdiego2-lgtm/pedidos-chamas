// Carga los mínimos de los productos de Chui (min y, si toca Zona 3, min3).
// Solo toca esos dos campos. El registro es público: no imprimir datos.
import admin from "firebase-admin";
import fs from "node:fs";
if (!process.env.FIREBASE_SA) { console.log("Falta el secreto FIREBASE_SA."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
const db = admin.firestore();
const lista = JSON.parse(fs.readFileSync(new URL("./minimos.json", import.meta.url)));
const refs = Object.keys(lista).map((id) => db.collection("products").doc(id));
const snaps = await db.getAll(...refs);
const faltan = snaps.filter((s) => !s.exists).length;
if (faltan) { console.log("No encontré " + faltan + " productos: no cambio nada."); process.exit(1); }
const b = db.batch();
refs.forEach((r) => b.update(r, lista[r.id]));
await b.commit();
console.log("Mínimos cargados en " + refs.length + " productos.");
