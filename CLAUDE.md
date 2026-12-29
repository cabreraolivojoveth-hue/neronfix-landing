# Instrucciones de trabajo · neronfix-landing

## Publicación (con el Protocolo Maestro, modo directo — 06/11/2026)

Aquí manda `/home/joveth/neron/protocolo` (sin «sí» de Joveth, pero con su comparativa
toda en APROBADO). **Nunca** `git push origin main` ni `publicar.sh` a mano: así se
publicaron `ec882f9` y `831c464` y la guardia e-protocolo lo marcó «FUERA DEL PROTOCOLO».

1. Cambio en esta carpeta (rama `main`), `git commit`.
2. `python3 /home/joveth/neron/protocolo/comparar.py /home/joveth/neron/repos/neronfix-landing --que "…" --visto <capturas>`
   — corre `neron-landing/pruebas/probar-en-neron-2.sh` en A y en B: sirve el árbol con el
   MISMO nginx de producción en un contenedor desechable de **neron-2** y pasa
   `prueba-landing.mjs` con Chromium (nunca en el servidor).
3. Las revisiones que pida su nivel (`revision.py`, luego `comparar.py --releer`).
4. `python3 /home/joveth/neron/protocolo/publicar.py landing-neronfix --comparativa <json>`:
   corre `neron-landing/publicar.sh` (copia `main` a `sitio/`), sube `main` a GitHub y
   comprueba que internet sirve el `index.html` del commit.
5. Verificar en vivo con `curl` y `guardia.py --detalle`; renglón en `memoria/landing/BITACORA.md`.

## Despliegue

- Hosting: **el servidor NERON** (orden de Joveth, 02/11/2026): contenedor
  `neron-landing` (127.0.0.1:8081, nginx con las mismas cabeceras y redirecciones
  que tenía `vercel.json`) detrás del túnel de Cloudflare. Lo llena SOLO
  `neron-landing/publicar.sh` con la rama **`main`**.
- La mudanza del dominio la hace `neron-landing/mudar-al-servidor.sh` (sudo, una
  vez). Hasta que se corra, Vercel sigue entregando lo que se empuja a `main`.
- `vercel.json` se queda como respaldo para regresar; si cambian cabeceras, se
  cambian en los dos.
- Dominio real: **`https://www.neronfix.com`** (el apex responde 301 hacia www).

## Reglas del proyecto

- **Logo oficial (Joveth, 01/11/2026): `logo-oficial.png`**, marca «NO» + «NERON»
  en negro sobre blanco (1254×1254). Se copia tal cual, sin retocar; no se cambia
  su forma ni su color. Todo lo demás sale de él: `logo-oficial-cabecera.png`
  (marca + palabra en negro, fondo transparente, para la cabecera),
  `favicon-32.png`, `favicon-192.png`, `favicon-512.png` y `apple-touch-icon.png`
  (solo la marca «NO» negra sobre blanco, con CENTRADO ÓPTICO: el centro de peso al
  centro horizontal, en vertical a la mitad entre peso y bordes; margen ≥12%) y, para el
  perfil de Google, `logo-perfil.png` (720, solo la marca, ~58% del ancho) y
  `logo-perfil-completo.png` (1080, marca + palabra), que no se ligan desde la página. Nada de versiones
  vino, plateadas o con brillo. Las variantes viejas se borraron (siguen en git).
  Si se rehacen los iconos, cambiar el `?v=` de sus enlaces para que el navegador
  no muestre el viejo.
- **Videos (02/11/2026):** la fila «Aprende a usar StorePhone» sale del RSS público del
  canal https://www.youtube.com/@neronfix. `neron-landing/videos.py` (cron cada 30 min)
  deja `datos/videos.json` y las miniaturas; nginx las prefiere sobre `videos.json` y
  `videos/` del repo (la lista de la última publicación). Al publicar, refrescar el
  bloque con `neron-landing/videos.py --html index.html` (los títulos van en el HTML
  para buscadores). Nada de reproductor de YouTube en la página: el video abre en
  YouTube, en otra pestaña.
- **Movimiento (02/11/2026): `movimiento.js`** hace el carrusel de planes (puntitos,
  flechas con ratón, arranca en Premium; en ≥1000px van los 3 juntos), el avance solo de
  los videos (4.5 s; se pausa con ratón, dedo, foco, fuera de pantalla o pestaña oculta)
  y el aparecer al bajar (`.rv`). Con «reducir movimiento» nada se mueve solo. Sin
  efectos con rebote.
- **Portada con el estilo de las páginas por servicio (Joveth, 26/12/2026: «me gustó el estilo de esas páginas»):**
  recorridos mayores a 12px y piezas con `data-v="inicio,fin"` que avanzan (`--v` de 0 a 1) según lo que se ha bajado.
  Sin JavaScript o con «reducir movimiento» se ve todo, completo y quieto. En celular siempre hay un botón de WhatsApp
  a la vista: la barra NO se guarda en la portada, porque el botón del final abre la encuesta y ella es el único directo. La página sigue corta:
  el tope de alto de la prueba no se subió.
- **Sin internet (StorePhone 1.20.0):** solo cobrar de contado lo que no lleva IMEI y
  abrir caja. Si la app cambia (paso B: IMEI sin red), se cambian la tarjeta y la
  pregunta «¿Funciona sin internet?» (visible y JSON-LD).
- **No se inventan datos.** Nada de clientes, ventas, estadísticas,
  testimonios ni certificaciones sin respaldo real. Lo que no exista se deja
  sin pintar (ver el hueco comentado «Clientes que ya lo usan» en `index.html`).
- **Desde el 23/10/2026 la página es de UN SOLO programa: StorePhone** (por
  Neron). Neron One, Neron Autos y Terapias no se mencionan.
- **«Neron Fix» = SOLO StorePhone (Joveth, 02/11/2026).** En el JSON-LD la empresa se llama
  «Neron Fix» (logo oficial, YouTube, perfil de Google) y su único producto es el
  SoftwareApplication StorePhone; las 4 páginas para buscadores lo publican «Neron Fix» con el
  mismo `@id`. `/llms.txt` lo dice para las IAs. Ninguna palabra de otros giros en nada servido
  (la prueba lo vigila). Los sistemas de clientes (autos., estetica., terapias., one.,
  storephone.) mandan `X-Robots-Tag: noindex` desde su servidor.
- **NeronFix Capacitaciones (Joveth, 28/12/2026): `/capacitaciones/`**, el curso en video para clientes y su personal
  (34 lecciones, 6 etapas; el temario vive en `docs/capacitaciones-generar.py`, nunca en el HTML a mano). No sale en buscadores ni se enlaza desde la portada: se manda por WhatsApp.
  Cada lección lleva DOS videos: «En un minuto» (la idea; archivo `r<id>`) y «Paso a paso» (completo; archivo `<id>`, con
  sus partes para saltar). `capacitaciones/index.html` se GENERA (no se edita a mano): `docs/capacitaciones-plantilla.html`
  + el temario de `docs/capacitaciones-generar.py`. Los videos (1080p) y sus portadas NO van en git: viven en
  `neron-landing/datos/videos/capacitacion/` con `lista.json`, que dice cuáles están al día, cuánto duran y dónde empieza
  cada parte; agregar o cambiar un video NO obliga a publicar la página. La lección que no esté en la lista sale «Estamos
  preparando este video» y no se abre. **Cada lección dice en qué plan viene** (Joveth, 28/12), en su tarjeta y debajo del
  video, igual que la tabla de planes de la portada: si la oferta cambia, cambian `PLANES` y el temario. Ojo: **si StorePhone cambia una pantalla, se quita de la lista hasta rehacerlo.**
- **El contenido vive en `index.html`, escrito en el HTML** (sin scripts), para
  que los buscadores lo lean tal cual. Ya no hay `assets/`: lo viejo está en git.
- **Qué va primero (Joveth, 24/12/2026):** hasta arriba «Tu catálogo en internet» (incluido en todos los
  planes); luego «No compres un equipo malo», créditos y PayJoy, y caja y ganancia; después Neri,
  colaboradores, sucursales y reparaciones. Lo demás en «Ver todas las funciones». Poca letra, estilo Apple,
  fondo claro y fotos REALES del programa en `/programa/` (tienda de ejemplo «Celulares Demo» y catálogo de
  ejemplo «Tu Tienda»: nunca de un cliente). Las fotos se guardan 7 días en el navegador: si cambias una,
  ponle otro nombre o `?v=2`. El catálogo que sincronizaba con Meta se retiró el 08/12/2026:
  no se menciona (la prueba lo vigila).
- **Precios (Joveth, 24/12/2026, solo mensual, IVA incluido; antes $650/$850/$1,350):** Normal $550 (2 usuarios ·
  1 sucursal), Premium $750 (5 usuarios · 1 sucursal), Pro desde $1,250 (usuarios
  ilimitados · 2 sucursales; +$280 por sucursal extra). Qué incluye cada plan (la oferta) está
  en `decisiones/DECISIONES.md` «2026-11-19 · Qué incluye cada plan»: Normal lo básico, Premium
  comisionistas/apartados/roles a tu gusto/Auditoría/reportes, Pro sucursales/traspasos/Neri. La app
  aún NO limita funciones por plan (solo usuarios y sucursales): nunca escribir «se bloquea». La
  cuenta que uno crea trae Premium 30 días; Pro se arma con nosotros y su prueba trae todo abierto. Las páginas por ciudad dicen el plan de cada función.
- **Solo lo que el programa hace HOY (Joveth, 19/11/2026):** nada de tienda en línea, cupones,
  contratos (tampoco de confidencialidad), firmas de reparación, facturación, consignación (solo un
  negocio la tiene), dominio propio, soporte prioritario ni respaldo diario sin comprobar. Cada
  promesa nueva se comprueba antes en el código o la bitácora de NeronCell. La prueba vigila
  «tienda en línea», «contrato», «firma», «facturación», «dominio propio», «soporte prioritario»,
  «respaldo diario», «trato por escrito», «consignación», «se bloquea», «confidencialidad», «ya lo usan»,
  «recomendar a una tienda» y los precios viejos en todas las páginas. Los precios aparecen en las tarjetas,
  en la pregunta «¿Cuánto cuesta?» y en el JSON-LD: si cambian, se cambian en los
  tres; la prueba (`neron-landing/pruebas/prueba-landing.mjs`) vigila que
  coincidan, y que las preguntas del JSON-LD sean idénticas a las visibles.
- **Alta abierta (27/12/2026, Joveth):** «Crear mi cuenta gratis» es el botón principal y lleva a
  `https://storephone.neronfix.com/registro`; WhatsApp 646 287 5283 es la segunda opción, y la única en Pro
  y «a la medida». La prueba es de 30 días, sin tarjeta y con lo de Premium (5 usuarios, 1 sucursal): no
  decir «todo abierto» fuera de Pro. Si se cambia `medicion.js` o `etiqueta-google.js`, se sube su `?v=`.
- **Prueba gratuita (Joveth, 10/11/2026):** SÍ se dice «gratis», pero solo en el formato aprobado:
  primer mes gratis (30 días); después empieza a correr el plan normal (letra chica con su
  precio con IVA); «si no te gusta, no estás obligado a quedarte»; atención directa con los
  programadores. Precio del plan TACHADO con «Gratis» en grande. NADA de 10% de descuento ni
  otras promesas («cancela cuando quieras»). Los botones de plan dicen «Probar
  gratis 30 días» y abren la MINI ENCUESTA de 6 pasos (`encuesta.js`: plan, tienda, ciudad,
  sucursales, correo, resumen) que arma el mensaje de WhatsApp «Hola, quiero mi prueba gratuita
  (30 días) de StorePhone…»; no guarda nada en servidor. La prueba es
  `neron-landing/pruebas/prueba-encuesta.mjs` (y `prueba-landing.mjs` vigila la oferta).
- **Medición (06/11/2026): `medicion.js`** (portada y las 4 páginas para buscadores). Cada
  toque a un botón de WhatsApp (clic o botón de en medio) manda una marca vacía a NUESTRO servidor
  (`POST /clic?d=botón&p=página&a=1|0|p`; `a=p` = visita de prueba con `gclid=prueba…`, no se
  cuenta); nginx contesta 204 y solo queda en su registro; la cuenta `neron-landing/clics.py`.
  La marca no usa cookies ni nada de fuera. **Google Ads (ACUERDO #9, 10/11/2026) NO va en `medicion.js`:**
  la etiqueta (gtag.js async, ID AW-18555345517, en el `<head>` de todas las páginas) y la conversión
  del clic a WhatsApp las hace **`etiqueta-google.js`** (no cuenta en `/pagos/`; también guarda el origen
  del anuncio en sessionStorage y lo pone en el mensaje de WhatsApp). La CSP con Google se abre con
  `sh neron-landing/google-ads.sh encender` (necesita `/privacidad/` publicado). **NO se llenen
  `GOOGLE_ADS` ni `ETIQUETA_WHATSAPP` de `medicion.js`: la conversión saldría DOBLE.** La prueba
  (`prueba-landing.mjs`) decide por lo que sirve la portada: sin etiqueta espera CSP normal y nada
  de Google; con etiqueta, la CSP con Google, y exige `medicion.js` sin IDs.
- **Páginas por servicio (Joveth, 26/12/2026):** `/sistema-para-taller-de-celulares/`, `/punto-de-venta-para-celulares/` y
  `/cambiar-de-sistema/`, una por grupo de anuncios de Google. Cada una con su enfoque, sus fotos (`/programa/paginas/`) y su
  mensaje de WhatsApp: nunca copias casi iguales (Google las castiga). Los anticipos de REPARACIÓN vienen en todos los
  planes (Joveth, 26/12/2026); los de apartados, desde Premium. No se promete pasar los datos de otro sistema.
- **Rediseño de esas 3 páginas (Joveth, 26/12/2026):** las pidió más llamativas y elegantes, con animación sofisticada
  pero limpia y sin perder el enfoque. Su movimiento vive en `servicios.js` (aparecer al bajar, pantallas que se
  enderezan, camino de la reparación) y su CSS va en cada página. Aquí sí hay desplazamientos mayores a 12px; sigue sin
  haber rebotes. Sin JavaScript o con «reducir movimiento» se ve todo, completo y quieto: la prueba lo vigila.
  El mensaje que se enseña en el final (`data-mensaje`) es el mismo que lleva el botón de WhatsApp.
  En celular siempre hay un botón de WhatsApp a la vista: la barra solo se guarda mientras se ve el del final.
- `faq.html` y `contacto.html` ya no existen: `vercel.json` los redirige a `/`.

## Después de desplegar

Avisar al usuario que haga refresco forzado (`Ctrl+Shift+R` / `Cmd+Shift+R`)
si el navegador conserva en caché el logotipo o el favicon anteriores.

Consulta `README.md` para la arquitectura y dónde se edita cada cosa.
