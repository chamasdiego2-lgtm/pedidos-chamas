// Borra un proveedor por nombre (solo si no tiene movimientos de cuenta) y saca las marcas asignadas a él.
// El registro de Actions es público: no imprimir datos.
import admin from "firebase-admin";
const { FIREBASE_SA, PROVEEDOR } = process.env;
if (!FIREBASE_SA || !PROVEEDOR) { console.log("Faltan datos."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(FIREBASE_SA)) });
const db = admin.firestore(), N = PROVEEDOR.trim().toLowerCase();
const all = await db.collection("suppliers").get();
const hit = all.docs.filter(d => String(d.data().name || "").trim().toLowerCase() === N);
if (hit.length !== 1) { console.log("No encontré un único proveedor con ese nombre: no borro nada."); process.exit(1); }
const id = hit[0].id;
const mv = await db.collection("movs").where("pid", "==", id).limit(1).get();
if (!mv.empty) { console.log("El proveedor tiene movimientos de cuenta: no lo borro."); process.exit(1); }
const bs = db.collection("settings").doc("brandsup"), b = await bs.get();
if (b.exists) {
  const up = {};
  for (const [k, v] of Object.entries(b.data())) if (typeof v === "string" && v.trim().toLowerCase() === N) up[k] = admin.firestore.FieldValue.delete();
  if (Object.keys(up).length) await bs.update(up);
  console.log("Marcas desasignadas: " + Object.keys(up).length);
}
await hit[0].ref.delete();
console.log("Proveedor borrado.");
