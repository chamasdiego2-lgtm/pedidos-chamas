# Sistema de pedidos — Distribuidora San Benito

App de gestión de una distribuidora mayorista (pedidos, ventas, caja, stock, remitos,
cuentas corrientes, zonas/pueblos, catálogo, vehículo). La usa el dueño (Diego) desde
su iPhone (agregada a la pantalla de inicio) y también mucho desde la PC: pensar las pantallas para los dos.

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
- Corrida manual con coleccion=mphist (y dias, desde): guarda historial en `mphist`, que la app
  NO muestra ni suma a la caja; sirve solo para analizar (el informe lo exporta).
- **Conciliación apagada en la app (30/12/2026)** a pedido de Diego: marcaba entradas como salidas y reservas como gastos
  (`mp-sync.mjs` toma como salida todo lo que no tiene a Diego como cobrador). No volver a mostrarla sin arreglar eso.
  Los datos de `mp` se siguen guardando, sin uso en la app. En Configuración queda "Revisar lo cargado" con "Deshacer".
- Los gastos por Mercado Pago ahora se cargan a mano, con forma de pago Transferencia. El control se hace con el cierre de reparto.

## Informe semanal
- `.github/workflows/informe.yml` (solo manual) exporta toda la base de Firestore cifrada con el
  secreto `INFORME_CLAVE` y la guarda en la rama `datos` del repositorio PRIVADO `chamasdiego2-lgtm/Dsb-informes`
  (secreto `INFORME_TOKEN`; un solo commit que se reemplaza cada vez).
- Para leerla: clonar la rama `datos` de Dsb-informes y `INFORME_CLAVE=... node sync/descifrar.mjs datos.enc datos.json`.
- Nunca subir `datos.json` ni la clave al repositorio.

## Recorridos
- Sección "Recorridos": puntos a visitar (colección `puntos`: name, addr, phone, lat, lng, estado
  pendiente/visitado/interesado/no/cliente, nota, cid). Mapa con Leaflet (cdnjs) + OpenStreetMap,
  ubicación del celular, orden por cercanía y botón "Ir" a Google Maps.
- "Pegar lista" lee líneas "Nombre · Dirección · Teléfono" y ubica cada dirección con Nominatim (1 por segundo).
- Los clientes pueden guardar su ubicación (lat, lng) desde su ficha ("Guardar ubicación acá").

## Mínimos y pedido a Chui
- Solo los productos de Chui usan stock mínimo. `min` = semana normal; `min3` (opcional) = semana que toca Zona 3
  (cada 15 días). `z3Plan()` lo deduce de la última semana con ventas en Zona 3; en Proveedores se puede
  cambiar a mano para esa semana (`settings/zona3`).
- `sync/minimos.json` + `.github/workflows/minimos.yml` (solo manual) cargan los mínimos en Firestore.
- `sync/pedido.mjs datos.json Chui` arma el pedido con las mismas funciones de la app (lo usa el aviso de los viernes).

## Pegar pedido
- Botón "📋 Pegar pedido" en Pedidos (funciones `pp*`). Lee el mensaje de WhatsApp sin IA: compara palabras con los
  productos (errores de escritura, abreviaturas, plurales, números en letras, "caja" = `box` del producto).
- Seguro → verde; dudoso → opciones; no reconocido → buscar. No deja guardar con algo sin resolver.
- Precio = último precio que pagó ese cliente (ventas); si nunca lo compró, el normal.
- Nombres aprendidos en `settings/alias` (`m: {texto: pid}`); se ven y borran en "Nombres guardados".
- Si el cliente tiene pedido pendiente, pregunta si sumarlo o crear uno nuevo. Nada se guarda hasta tocar Guardar.

## Movimientos
- Es la primera pantalla al abrir la app (y adonde vuelve "atrás"); arriba tiene los botones "− Gasto" y "+ Ingreso".
- Sección "Movimientos" (en Mi plata, funciones `mv*`): planilla con pestañas Plata, Cuentas corrientes,
  Stock y Todo; filtros por período, forma de pago y tipo; botón "Descargar para Excel" (CSV con `;`).
- Plata usa las mismas reglas que `cajaAll()` (el saldo final de la planilla coincide con la caja).
- Stock: entradas por remitos y salidas por ventas (los cambios de stock a mano no se registran).

## Link de pedidos para clientes
- `pedir.html`: página pública (sin login) donde el cliente ve el catálogo con precios normales, elige cantidades,
  deja un comentario y envía. Lee `links/{código}` y `pub/catalogo`; escribe en `pedidosweb` (estado "nuevo").
- Link general (para listas de difusión): `settings/pedlink.t` → `links/{t}` con `general:true`; el cliente escribe
  el nombre del negocio y su teléfono. Link propio por cliente: `clients.lk` → `links/{t}` con `cid`.
- La app publica `pub/catalogo` sola (`pubSync`, solo productos visibles en el catálogo con precio).
- En Pedidos: "🔗 Pedidos por link" para revisar; busca el cliente por link, teléfono o nombre; "Pasar a Pedidos"
  crea el pedido (`src:"link"`), pregunta si sumarlo a uno pendiente.
- Reglas de Firestore en `firestore.rules` (se pegan a mano en la consola de Firebase).

## Mensajes a clientes (Pedidos → Mensajes)
- Mensaje semanal (`settings/wmsg`: flavors, limit, hour, tplOrd, tplRem) a los clientes marcados (`clients.wm`);
  seguimiento en `settings/wmsent`. Variables: {nombre} (solo el nombre de pila: `clients.saludo` o se deduce con `wmSal`; se revisa en "👋 Revisar cómo saludo"; nombres largos se acortan con `WMNICK`, ej. Carolina→Caro) {sabores} {hora} {firma} {link} (link propio del cliente,
  se crea solo si hace falta).
- "▶ Enviar en cadena" / "▶ Recordar en cadena" (`wmCh*`): abre WhatsApp cliente por cliente con el mensaje listo;
  Diego toca Enviar en WhatsApp y al volver lo espera el siguiente. No se manda nada automático (reglas de WhatsApp).

## Conciliar clientes con contactos
- En Clientes, chip "📇 Conciliar con mis contactos" (`ct*`): Diego elige un archivo .vcf exportado de sus contactos;
  se lee en el dispositivo (no se sube ni se guarda), sugiere el contacto de cada cliente y guarda solo los
  teléfonos que él confirma (`clients.phone`). Busca también por teléfono; a los clientes con nombre de negocio les guarda
  `clients.saludo` con el nombre de pila del contacto (el que ve en WhatsApp).

## ¿Qué cargo hoy?
- Sección "🚐 ¿Qué cargo hoy?" (menú y botón en Pedidos, funciones `kg*`): Diego elige una o varias zonas y ve qué productos
  secos cargar antes de salir a levantar pedidos.
- Cantidad por zona = "día bueno": el 2.º mejor día de ventas de ese producto en esa zona (o el único, si se vendió un solo día; sin contar hoy); varias zonas se suman;
  nunca menos que los pedidos pendientes de esas zonas. Los productos ocultos del catálogo (por ejemplo Quento) no aparecen.
- Marcas que necesitan frío (no se cargan): `settings/carga.frio` (por defecto FRULATTI y LA MANCHITA), se cambian en "Elegir qué marcas llevo yo".
- Las zonas elegidas y los tildes de "cargado" quedan en el dispositivo (localStorage) y los tildes se borran al día siguiente.

## Cierre de reparto
- En Caja, botón "🚐 Cierre de reparto" (funciones `cr*`): controla solo el efectivo del reparto (cambio + cobrado − pagado),
  separado del cierre de caja general, que compara contra TODO el efectivo del negocio (`cajaAll()`).
- Toma los movimientos del día elegido que no entraron en otro cierre de reparto; los destildados quedan para el próximo.
- Se guarda en `cierres` con `rep:true`, `ids` (movimientos incluidos), `cambio` y `zonas`. No mueve la plata de la caja.
- También controla Mercado Pago: `mpExp` (cobrado por transferencia en lo marcado), `mpCnt` (lo que él vio que entró) y `mpDiff`.

## Atajo del widget
- El widget de iPhone "Carga rápida" (artefacto de Claude) abre la app con `?cargar=ingreso` o `?cargar=gasto`: la función
  `atajo()` abre ese formulario cuando ya hay sesión. No cambiar esas direcciones sin cambiar el widget.
