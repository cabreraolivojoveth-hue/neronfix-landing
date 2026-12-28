#!/usr/bin/env python3
"""NERONFIX CAPACITACIONES (Joveth, 28/12/2026): www.neronfix.com/capacitaciones/

Un solo enlace para capacitar a un cliente y a su personal: los tutoriales de cada módulo, en orden y por etapas.
Este programa escribe capacitaciones/index.html con el temario de abajo (los capítulos salen de los guiones de los videos).
Los videos NO van en git: el servidor los entrega en /videos/capacitacion/ y lista.json dice cuáles están al día, así
que cambiar un video no obliga a publicar la página otra vez. docs/ no se sirve.

Uso: python3 docs/capacitaciones-generar.py <carpeta con los guiones de los videos>
"""
import html, json, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
GUIONES = Path(sys.argv[1])

# (id del video, para qué sirve, ¿lo necesita también el personal?)
ETAPAS = [
    ('Conoce tu sistema', 'Lo primero: ubicarte y dejar tus datos listos.', [
        ('01-inicio', 'Qué te dice la primera pantalla y cómo llegar a todo.', True),
        ('19-mi-negocio', 'Los datos de tu tienda, tu perfil y tu contraseña.', False),
        ('18-configuracion', 'Tu ticket, tus catálogos y cómo trabaja tu tienda.', False),
    ]),
    ('Inventario y compras', 'Lo que tienes para vender y a quién se lo compraste.', [
        ('03-inventario', 'Da de alta tus equipos con IMEI, edítalos y encuéntralos.', True),
        ('04-compras', 'Registra lo que compras, recíbelo y controla lo que debes.', False),
        ('06-accesorios-de-entrega', 'Lo que regalas o entregas con cada equipo.', False),
        ('21-revision-de-equipos', 'Revisa un IMEI y prueba el equipo antes de comprarlo.', True),
    ]),
    ('Vende y cobra', 'El trabajo de todos los días en el mostrador.', [
        ('02-nueva-venta', 'Una venta completa, desde escoger el equipo hasta el ticket.', True),
        ('08-ventas', 'Encuentra una venta, reimprime su ticket o corrígela.', True),
        ('05-apartados', 'Aparta un equipo, recibe abonos y entrégalo.', True),
        ('09-creditos', 'Quién te debe, cuánto y cómo registrar cada abono.', True),
        ('10-clientes', 'La ficha de cada cliente, con sus compras y sus notas.', True),
    ]),
    ('Tu dinero', 'Lo que entra, lo que sale y lo que ganas.', [
        ('07-caja', 'Abre, registra entradas y salidas, y haz tu corte.', True),
        ('13-ingresos-y-gastos', 'La renta, la luz y todo lo que no es una venta.', False),
        ('17-reportes', 'Tus números del mes, tus metas y tu análisis de ventas.', False),
    ]),
    ('Después de la venta', 'Cuando un equipo regresa o llega a reparación.', [
        ('12-garantias', 'Recibe una garantía y dale seguimiento hasta cerrarla.', True),
        ('11-reparaciones', 'Desde que recibes el equipo hasta que lo entregas y cobras.', True),
    ]),
    ('Tu equipo de trabajo', 'Quién entra, qué puede hacer y qué hizo.', [
        ('15-usuarios', 'Invita a tu personal y decide qué ve cada quien.', False),
        ('20-mis-ventas-y-mis-equipos', 'Lo que ve cada vendedor: sus ventas y sus comisiones.', True),
        ('14-liquidaciones', 'Cuánto le toca a cada colaborador y cómo pagarle.', False),
        ('16-auditoria', 'Quién hizo qué en tu tienda, con día y hora.', False),
        ('22-sucursales', 'Agrega otra tienda y mira todas juntas.', False),
    ]),
]

e = html.escape
guion = {}
for etapa in ETAPAS:
    for vid, _, _ in etapa[2]:
        guion[vid] = json.loads((GUIONES / f'{vid}.json').read_text(encoding='utf-8'))
faltan = {p.stem for p in GUIONES.glob('[0-9][0-9]-*.json')} - set(guion)
if faltan:
    sys.exit(f'HAY VIDEOS SIN LUGAR EN EL TEMARIO: {sorted(faltan)}')

total = len(guion)
n = 0
secciones, camino = [], []
for k, (titulo, sub, lecciones) in enumerate(ETAPAS, 1):
    filas = []
    for d, (vid, para, personal) in enumerate(lecciones):
        n += 1
        g = guion[vid]
        slug = vid.split('-', 1)[1]
        caps = [x['cap']['titulo'] for x in g['escenas'] if x.get('tipo') == 'capitulo']
        filas.append(f'''
        <li class="lec" data-video="{vid}" data-personal="{'si' if personal else 'no'}" data-r style="--d:{d % 3}">
          <a class="lec__a" href="#{slug}" aria-describedby="e-{slug}">
            <span class="lec__img"><img src="/videos/capacitacion/{vid}.jpg" alt="" width="640" height="360" loading="lazy" decoding="async"></span>
            <span class="lec__txt">
              <span class="lec__n">Lección {n}</span>
              <span class="lec__t">{e(g['modulo'])}</span>
              <span class="lec__p">{e(para)}</span>
              <span class="lec__e" id="e-{slug}"></span>
            </span>
          </a>
          <ol class="lec__caps" hidden>{''.join(f'<li>{e(c)}</li>' for c in caps)}</ol>
        </li>''')
    camino.append(f'''
      <li data-paso><a href="#etapa-{k}"><b aria-hidden="true">{k}</b>{e(titulo)}<small>{len(lecciones)} lecciones</small></a></li>''')
    secciones.append(f'''
    <section class="etapa" id="etapa-{k}" aria-labelledby="et{k}">
      <div class="etapa__cab" data-r><span class="etapa__n" aria-hidden="true">{k}</span><div><h2 id="et{k}">{e(titulo)}</h2><p>{e(sub)}</p></div></div>
      <ol class="lecs">{''.join(filas)}
      </ol>
    </section>''')

plantilla = (RAIZ / 'docs' / 'capacitaciones-plantilla.html').read_text(encoding='utf-8')
sale = plantilla.replace('{{ETAPAS}}', ''.join(secciones)).replace('{{TOTAL}}', str(total)).replace('{{NETAPAS}}', str(len(ETAPAS)))\
    .replace('{{CAMINO}}', ''.join(camino)).replace('{{PRIMERA}}', ETAPAS[0][2][0][0])
if '{{' in sale:
    sys.exit('QUEDÓ UN HUECO SIN LLENAR EN LA PLANTILLA')
destino = RAIZ / 'capacitaciones' / 'index.html'
destino.parent.mkdir(exist_ok=True)
destino.write_text(sale, encoding='utf-8')
print(f'BIEN: {total} lecciones en {len(ETAPAS)} etapas → {destino}')
