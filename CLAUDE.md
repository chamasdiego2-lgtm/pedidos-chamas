# Sistema de pedidos — Distribuidora San Benito

App de gestión de una distribuidora mayorista (pedidos, ventas, caja, stock, remitos,
cuentas corrientes, zonas/pueblos, catálogo, vehículo). La usa el dueño (Diego) desde
su iPhone, agregada a la pantalla de inicio. No tiene PC.

## Cómo está armada
- `index.html`: toda la app (HTML + CSS + JS en un solo archivo). Viene del artefacto de
  Claude "Pedidos mayorista (nuevo)".
- `shim.js`: reemplaza `window.claude.use(...)` del artefacto. `db` → Firestore (Firebase),
  `downloads` → descarga normal. `sample` (IA de Claude: dictado, leer fotos) y `assets`
  todavía no tienen reemplazo fuera de Claude.
- `config.js`: configuración de Firebase (`window.FB_CONFIG`). Es pública por naturaleza;
  nunca poner acá claves secretas (por ejemplo, el token de Mercado Pago).
- `sw.js` + `manifest.webmanifest`: app instalable. Subir la versión del caché en `sw.js`
  cada vez que cambia `index.html`.
- `img/`: fotos de productos del catálogo.

## Reglas
- Hablarle en español, simple y paso a paso: no es programador.
- Nunca subir datos de clientes, saldos ni claves al repositorio.
- Cambios chicos y probados; cada cambio en su propio commit con un mensaje claro en español.

## Publicar cambios
- La app se publica con GitHub Pages desde la rama `main`:
  https://chamasdiego2-lgtm.github.io/pedidos-chamas/
- Trabajar en una rama nueva. Cuando Diego pida "publicalo" (o confirme que el cambio
  está bien), pasar los cambios a `main`. Avisarle que en 1 o 2 minutos se ve en la app.
- Los datos viven en Firebase (proyecto dsb-pedidos-c6871), no en el repositorio.
