// Trae los movimientos de Mercado Pago y los guarda en Firestore (colección "mp").
// Corre en GitHub Actions. OJO: el repositorio es público y los registros de Actions
// también: no imprimir montos, nombres ni ninguna respuesta de Mercado Pago.
import admin from "firebase-admin";

const TOKEN = process.env.MP_ACCESS_TOKEN;
const SA = process.env.FIREBASE_SA;
if (!TOKEN || !SA) {
  console.log("Faltan los secretos MP_ACCESS_TOKEN o FIREBASE_SA: no hago nada.");
  process.exit(0);
}
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(SA)) });
const db = admin.firestore();
const DESDE = Date.parse(process.env.MP_DESDE || "2026-12-21T00:00:00-03:00");
const SOLO_CONTAR = process.env.MP_SOLO_CONTAR === "si";
const COL = process.env.MP_COLECCION === "mphist" ? "mphist" : "mp";
const DIAS = Math.min(30, Math.max(1, parseInt(process.env.MP_DIAS || "3", 10)));

async function mp(path) {
  const r = await fetch("https://api.mercadopago.com" + path, {
    headers: { Authorization: "Bearer " + TOKEN },
  });
  if (!r.ok) throw new Error("Mercado Pago respondió " + r.status);
  return r.json();
}

async function buscar(extra) {
  const out = [];
  for (let off = 0; off < 1000; ) {
    const q = new URLSearchParams({
      sort: "date_last_updated", criteria: "desc", range: "date_last_updated",
      begin_date: `NOW-${DIAS}DAYS`, end_date: "NOW", limit: "100", offset: String(off), ...extra,
    });
    const j = await mp("/v1/payments/search?" + q);
    const res = j.results || [];
    out.push(...res);
    off += res.length;
    if (!res.length || off >= ((j.paging && j.paging.total) || 0)) break;
  }
  return out;
}

const nombre = (p) => [p && p.first_name, p && p.last_name].filter(Boolean).join(" ").trim();

async function main() {
  const est = db.collection("mpsync").doc("estado");
  try {
    const yo = await mp("/users/me");
    const todos = new Map();
    for (const p of await buscar({})) todos.set(p.id, p);
    for (const p of await buscar({ "payer.id": String(yo.id) })) todos.set(p.id, p);

    let n = 0, ni = 0, no = 0;
    const batch = db.batch();
    for (const p of todos.values()) {
      const ts = Date.parse(p.date_approved || p.date_created);
      if (!(ts >= DESDE)) continue;
      const entra = String(p.collector_id) === String(yo.id);
      const fee = (p.fee_details || []).reduce((s, f) => s + (+f.amount || 0), 0);
      const quien = entra
        ? nombre(p.payer) || (p.payer && p.payer.email) || ""
        : nombre(p.collector) || p.statement_descriptor || "";
      if (SOLO_CONTAR) { n++; if (entra) ni++; else no++; continue; }
      batch.set(db.collection(COL).doc(String(p.id)), {
        dir: entra ? "in" : "out",
        amount: +p.transaction_amount || 0,
        net: +(p.transaction_details && p.transaction_details.net_received_amount) || 0,
        fee: entra ? fee : 0,
        status: p.status || "",
        who: quien,
        desc: p.description || "",
        method: p.payment_method_id || p.payment_type_id || "",
        to: entra ? "" : String(p.collector_id || ""),
        ptype: p.payment_type_id || "",
        op: p.operation_type || "",
        sdesc: p.statement_descriptor || "",
        ts,
      }, { merge: true });
      n++; if (entra) ni++; else no++;
    }
    if (!SOLO_CONTAR) {
      if (COL === "mp") batch.set(est, { last: Date.now(), n, ni, no, error: "" }, { merge: true });
      await batch.commit();
    }
    console.log((SOLO_CONTAR ? "Prueba (no se guardó nada): " : "Listo: ") + ni + " entradas y " + no + " salidas revisadas.");
  } catch (e) {
    const msg = String((e && e.message) || "Error").slice(0, 120);
    if (COL === "mp") await est.set({ lastTry: Date.now(), error: msg }, { merge: true });
    console.log("No se pudo sincronizar: " + msg);
    process.exit(1);
  }
}
main();
