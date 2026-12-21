// Uso: INFORME_CLAVE=... node sync/cifrar.mjs entrada.json salida.enc
import crypto from "node:crypto";
import fs from "node:fs";
const [, , ent, sal] = process.argv;
const key = crypto.createHash("sha256").update(process.env.INFORME_CLAVE || "").digest();
const iv = crypto.randomBytes(12);
const c = crypto.createCipheriv("aes-256-gcm", key, iv);
const enc = Buffer.concat([c.update(fs.readFileSync(ent)), c.final()]);
fs.writeFileSync(sal, Buffer.concat([iv, c.getAuthTag(), enc]));
console.log("Listo");
