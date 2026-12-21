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

## Mercado Pago
- `.github/workflows/mercadopago.yml` corre cada 5 minutos `sync/mp-sync.mjs`, que lee los pagos
  de Mercado Pago y los guarda en Firestore (colección `mp`; estado en `mpsync/estado`).
- Usa los secretos de GitHub `MP_ACCESS_TOKEN` y `FIREBASE_SA` (cuenta de servicio de Firebase).
- El repositorio y los registros de Actions son públicos: el script nunca imprime montos,
  nombres ni respuestas de Mercado Pago.
- En la app, la sección "Mercado Pago" deja clasificar cada movimiento y "Deshacer" borra lo cargado.

## Informe semanal
- `.github/workflows/informe.yml` (solo manual) exporta toda la base de Firestore cifrada con el
  secreto `INFORME_CLAVE` y la guarda en la rama `datos` del repositorio PRIVADO `chamasdiego2-lgtm/Dsb-informes`
  (secreto `INFORME_TOKEN`; un solo commit que se reemplaza cada vez).
- Para leerla: clonar la rama `datos` de Dsb-informes y `INFORME_CLAVE=... node sync/descifrar.mjs datos.enc datos.json`.
- Nunca subir `datos.json` ni la clave al repositorio.

## Cargar datos (Claude)
- Para cargar registros en la base sin pedirle archivos a Diego: armar un JSON
  `{colecciones:{nombre:[{id,...}]}, borrar:["coleccion/id"]}`, cifrarlo con
  `INFORME_CLAVE=... node sync/cifrar.mjs x.json importar.enc`, subirlo (un solo commit) a la rama
  `importar` del repositorio PRIVADO Dsb-informes y disparar `.github/workflows/importar.yml`.
- Usar ids propios y descriptivos, así una segunda carga reemplaza y no duplica.
