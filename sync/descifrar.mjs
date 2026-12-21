// Uso: INFORME_CLAVE=... node sync/descifrar.mjs datos.enc salida.json
import crypto from "node:crypto";
import fs from "node:fs";
const [, , ent, sal] = process.argv;
const b = fs.readFileSync(ent);
const key = crypto.createHash("sha256").update(process.env.INFORME_CLAVE || "").digest();
const d = crypto.createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
d.setAuthTag(b.subarray(12, 28));
fs.writeFileSync(sal, Buffer.concat([d.update(b.subarray(28)), d.final()]));
console.log("Listo");
