// Oculta (o muestra) del catálogo todos los productos de una marca. El registro de Actions es público: no imprimir datos.
import admin from "firebase-admin";
const { FIREBASE_SA, MARCA, MOSTRAR } = process.env;
if (!FIREBASE_SA || !MARCA) { console.log("Faltan datos."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(FIREBASE_SA)) });
const db = admin.firestore(), M = MARCA.trim().toUpperCase(), hide = MOSTRAR !== "si";
const brand = p => (p.sup ? String(p.sup) : (String(p.name || "").includes(" - ") ? String(p.name).split(" - ")[0].replace(/^YOGUR /, "") : "")).trim().toUpperCase();
const all = await db.collection("products").get(); let n = 0;
for (const d of all.docs) if (brand(d.data()) === M) { await d.ref.update({ hideCat: hide }); n++; }
console.log((hide ? "Ocultos: " : "Visibles: ") + n);
