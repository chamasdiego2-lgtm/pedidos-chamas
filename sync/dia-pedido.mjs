// Cambia el día de pedido de un proveedor (0 = domingo … 6 = sábado). El registro es público: no imprimir datos.
import admin from "firebase-admin";
const { FIREBASE_SA, PROVEEDOR, DIA } = process.env;
if (!FIREBASE_SA || !PROVEEDOR || !/^[0-6]$/.test(DIA || "")) { console.log("Faltan datos."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(FIREBASE_SA)) });
const q = await admin.firestore().collection("suppliers").where("name", "==", PROVEEDOR).get();
if (q.size !== 1) { console.log("No encontré un único proveedor: no cambio nada."); process.exit(1); }
await q.docs[0].ref.update({ orderDay: +DIA });
console.log("Día de pedido actualizado.");
