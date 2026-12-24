// Arma el pedido a un proveedor con los datos ya descifrados, usando las mismas funciones de la app.
// Uso: node sync/pedido.mjs datos.json Chui [fecha ISO opcional]
import fs from "node:fs";
const [, , ent, sup, cuando] = process.argv;
const col = JSON.parse(fs.readFileSync(ent)).colecciones;
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const L = html.split("\n");
// Cada función empieza al principio de una línea; se suman líneas hasta que el código cierra.
const fn = (n) => { const i = L.findIndex((l) => l.startsWith("function " + n + "(")); for (let j = i + 1; i >= 0 && j < i + 40; j++) { const t = L.slice(i, j).join("\n"); try { new Function(t); return t; } catch (e) {} } throw new Error("No encontré " + n); };
const noms = ["supConf","supOf","brandOf","bsMap","wkMon","z3Plan","minOf","repo","repoCfg","boxSize","boxTxt","repoUnits","repoTotal","repoText","waNum","waLink","money"];
const extra = (process.env.EXTRA || "").split(",").filter(Boolean);
if (cuando) { const t = Date.parse(cuando), R = Date; globalThis.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }; }
const f = new Function("P","O","S","C","V","ST", noms.concat(extra).map(fn).join("\n") + "\nreturn {z:z3Plan(),r:repo(),repoText,waLink,repoTotal};");
const x = f(col.products, col.orders, col.suppliers, col.clients, col.sales, col.settings);
const r = x.r.find((q) => q.sup === sup);
console.log("Semana del " + x.z.lun + ": " + (x.z.on ? "con Zona 3" : "sin Zona 3"));
const neg = col.products.filter((p) => p.stock < 0 && /NACHMIL|LA FRANCIA|Chalitas/i.test(p.name)).map((p) => p.name + " " + p.stock);
console.log("Stock en negativo: " + (neg.join(", ") || "ninguno"));
if (!r) { console.log("No hay nada para pedirle a " + sup + "."); process.exit(0); }
r.lines.forEach((l) => console.log([l.name, "pedir " + l.pedir, "pedidos " + l.pend, "stock " + l.stock, "mín " + l.min].join(" | ")));
console.log("TOTAL " + x.repoTotal(r) + "\n--- MENSAJE\n" + x.repoText(r) + "\n--- LINK\n" + x.waLink(r));
