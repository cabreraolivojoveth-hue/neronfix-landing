#!/usr/bin/env python3
"""NERONFIX CAPACITACIONES (Joveth, 28/12/2026): www.neronfix.com/capacitaciones/

Un solo enlace para capacitar a un cliente y a su personal: los tutoriales de cada módulo, en orden y por etapas.
Este programa escribe capacitaciones/index.html con el temario de abajo. Los videos y sus capítulos NO van en git: el
servidor los entrega en /videos/capacitacion/ y lista.json dice cuáles están al día y en qué segundo empieza cada
capítulo, así que cambiar o agregar un video no obliga a publicar la página otra vez. docs/ no se sirve.

Uso: python3 docs/capacitaciones-generar.py
"""
import html, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# En qué plan viene cada función: la oferta de la portada («Comparar qué incluye cada plan») y decisiones/DECISIONES.md
# «Qué incluye cada plan». Si cambia allá, cambia aquí (Joveth, 28/12/2026: que cada video diga en qué plan viene).
PLANES = {'todos': 'Todos los planes', 'premium': 'Desde Premium', 'pro': 'Plan Pro'}
NOTAS = {'01-inicio': 'Los reportes de ganancia vienen desde Premium.',
         '15-usuarios': 'Los permisos a tu medida vienen desde Premium.',
         '21-revision-de-equipos': 'Las consultas por IMEI usan saldo, que se compra aparte.'}

# (id del video, nombre, para qué sirve, ¿lo necesita también el personal?, plan)
ETAPAS = [
    ('Conoce tu sistema', 'Lo primero: ubicarte y dejar tus datos listos.', [
        ('01-inicio', 'Inicio', 'Qué te dice la primera pantalla y cómo llegar a todo.', True, 'todos'),
        ('24-neri', 'Neri, tu asistente', 'Pregúntale cómo se hace algo y te guía en la pantalla.', False, 'pro'),
        ('19-mi-negocio', 'Mi negocio', 'Los datos de tu tienda, tu perfil y tu contraseña.', False, 'todos'),
        ('18-configuracion', 'Configuración', 'Tu ticket, tus catálogos y cómo trabaja tu tienda.', False, 'todos'),
        ('30-estilo-del-sistema', 'Tu estilo', 'Pon el programa claro, oscuro o con los colores de tu tienda.', False, 'todos'),
        ('27-impresion', 'Impresora, etiquetas y cajón', 'Conecta tu impresora y prueba que todo salga bien.', False, 'todos'),
        ('31-dictado-por-voz', 'Dictado por voz', 'Toca el micrófono, habla y el programa escribe por ti.', True, 'todos'),
        ('28-celular-y-sin-internet', 'En tu celular y sin internet', 'Ponlo en tu celular y qué hacer si se va el internet.', True, 'todos'),
    ]),
    ('Inventario y compras', 'Lo que tienes para vender y a quién se lo compraste.', [
        ('03-inventario', 'Mi inventario', 'Da de alta tus equipos con IMEI, edítalos y encuéntralos.', True, 'todos'),
        ('33-contar-inventario', 'Contar inventario', 'Escanea lo que hay y entérate qué falta y qué sobra.', True, 'todos'),
        ('04-compras', 'Compras', 'Registra lo que compras, recíbelo y controla lo que debes.', False, 'todos'),
        ('06-accesorios-de-entrega', 'Accesorios de entrega', 'Lo que regalas o entregas con cada equipo.', False, 'todos'),
        ('21-revision-de-equipos', 'Revisión de equipos', 'Revisa un IMEI y prueba el equipo antes de comprarlo.', True, 'todos'),
        ('34-historia-por-imei', 'Historia por IMEI', 'Todo lo que ha pasado con un equipo, desde que lo compraste.', False, 'todos'),
        ('29-traspasos', 'Traspasos', 'Manda equipos de una sucursal a otra.', False, 'pro'),
        ('35-pedir-a-otra-sucursal', 'Pedir a otra sucursal', 'Si no lo tienes, pídeselo a tu otra tienda desde la venta.', True, 'pro'),
    ]),
    ('Vende y cobra', 'El trabajo de todos los días en el mostrador.', [
        ('02-nueva-venta', 'Nueva venta', 'Una venta completa, desde escoger el equipo hasta el ticket.', True, 'todos'),
        ('25-equipo-a-cuenta', 'Equipo a cuenta', 'Recibe el equipo de tu cliente como parte del pago.', True, 'premium'),
        ('08-ventas', 'Ventas', 'Encuentra una venta, reimprime su ticket o corrígela.', True, 'todos'),
        ('05-apartados', 'Apartados', 'Aparta un equipo, recibe abonos y entrégalo.', True, 'premium'),
        ('09-creditos', 'Créditos', 'Quién te debe, cuánto y cómo registrar cada abono.', True, 'todos'),
        ('10-clientes', 'Clientes', 'La ficha de cada cliente, con sus compras y sus notas.', True, 'todos'),
        ('23-mis-catalogos', 'Mis catálogos', 'Tus equipos en un enlace, para mandarlo a tus clientes.', False, 'todos'),
    ]),
    ('Tu dinero', 'Lo que entra, lo que sale y lo que ganas.', [
        ('07-caja', 'Caja', 'Abre, registra entradas y salidas, y haz tu corte.', True, 'todos'),
        ('13-ingresos-y-gastos', 'Ingresos y gastos', 'La renta, la luz y todo lo que no es una venta.', False, 'todos'),
        ('17-reportes', 'Reportes', 'Tus números del mes, tus metas y tu análisis de ventas.', False, 'premium'),
    ]),
    ('Después de la venta', 'Cuando un equipo regresa o llega a reparación.', [
        ('12-garantias', 'Garantías e incidencias', 'Recibe una garantía y dale seguimiento hasta cerrarla.', True, 'todos'),
        ('32-regresar-a-proveedor', 'Regresar a tu proveedor', 'Mándale el equipo que falló y sigue en qué quedó.', False, 'todos'),
        ('11-reparaciones', 'Reparaciones', 'Desde que recibes el equipo hasta que lo entregas y cobras.', True, 'todos'),
    ]),
    ('Tu equipo de trabajo', 'Quién entra, qué puede hacer y qué hizo.', [
        ('15-usuarios', 'Usuarios', 'Invita a tu personal y decide qué ve cada quien.', False, 'todos'),
        ('20-mis-ventas-y-mis-equipos', 'Mis ventas', 'Lo que ve cada vendedor: sus ventas y sus comisiones.', True, 'premium'),
        ('26-comisiones', 'Comisiones', 'Cuánto gana cada vendedor y cómo llevar la cuenta.', False, 'premium'),
        ('16-auditoria', 'Auditoría', 'Quién hizo qué en tu tienda, con día y hora.', False, 'premium'),
        ('22-sucursales', 'Sucursales', 'Agrega otra tienda y mira todas juntas.', False, 'pro'),
    ]),
]

e = html.escape
total = sum(len(x[2]) for x in ETAPAS)
if len({v[0] for x in ETAPAS for v in x[2]}) != total:
    sys.exit('HAY UN VIDEO REPETIDO EN EL TEMARIO')
n = 0
secciones, camino = [], []
for k, (titulo, sub, lecciones) in enumerate(ETAPAS, 1):
    filas = []
    for d, (vid, nombre, para, personal, plan) in enumerate(lecciones):
        n += 1
        slug = vid.split('-', 1)[1].replace('mis-ventas-y-mis-equipos', 'mis-ventas')  # el archivo conserva su nombre de antes
        filas.append(f'''
        <li class="lec" data-video="{vid}" data-personal="{'si' if personal else 'no'}" data-plan="{plan}"{f' data-nota="{e(NOTAS[vid])}"' if vid in NOTAS else ''} data-r style="--d:{d % 3}">
          <a class="lec__a" href="#{slug}" aria-describedby="e-{slug}">
            <span class="lec__img"></span>
            <span class="lec__txt">
              <span class="lec__n">Lección {n} <span class="plan plan--{plan}">{PLANES[plan]}</span></span>
              <span class="lec__t">{e(nombre)}</span>
              <span class="lec__p">{e(para)}</span>
              <span class="lec__e" id="e-{slug}"></span>
            </span>
          </a>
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
