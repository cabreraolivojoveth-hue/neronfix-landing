/* Movimiento de la portada. 26/12/2026 (Joveth): con el estilo de las páginas por servicio, sin rebotes.
   1. Aparecer al bajar: SOLO lo de abajo de la pantalla al cargar se esconde y entra escalonado.
   1b. Piezas con data-v: avanzan de 0 a 1 según lo que se ha bajado.
   2. Carruseles: planes (arranca en el Recomendado) y videos (avanza solo cada 4.5 s; se detiene con dedo,
      ratón, foco, fuera de pantalla o pestaña oculta; sigue 4 s después de soltar).
   Con «reducir movimiento» nada se mueve solo. Sin este archivo la página se ve completa. */
(function () {
  var mm = function (q) { return window.matchMedia ? matchMedia(q) : { matches: false } };
  var reduce = mm('(prefers-reduced-motion: reduce)');
  var raton = mm('(hover: hover) and (pointer: fine)').matches;
  var suave = function () { return reduce.matches ? 'auto' : 'smooth' };

  /* ── 1. Aparecer al bajar ── */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    var abajo = [].filter.call(document.querySelectorAll('.rv'), function (e) {
      var r = e.getBoundingClientRect(); return r.height > 0 && r.top > innerHeight;
    });
    var io = new IntersectionObserver(function (es) {
      var llegan = es.filter(function (x) { return x.isIntersecting }).map(function (x) { return x.target });
      llegan.sort(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left) });
      llegan.forEach(function (e, i) {
        io.unobserve(e);
        e.style.transitionDelay = Math.min(i, 4) * 70 + 'ms';
        e.classList.add('rv-entra'); e.classList.remove('rv-espera');
        setTimeout(function () { e.classList.remove('rv-entra'); e.style.transitionDelay = '' }, 650 + Math.min(i, 4) * 70 + 100);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    abajo.forEach(function (e) { e.classList.add('rv-espera'); io.observe(e) });
  }

  /* ── 1b. Avance de 0 a 1 según lo que se ha bajado: data-v="inicio,fin" en partes de pantalla ── */
  var piezas = reduce.matches ? [] : [].map.call(document.querySelectorAll('[data-v]'), function (e) {
    var r = e.getAttribute('data-v').split(',').map(Number); return { e: e, a: r[0], b: r[1], v: -1 };
  });
  var corriendo = false, antes = 0;
  function pinta(ahora) {
    var vh = window.innerHeight, sigue = false, k = 1 - Math.exp(-Math.min(200, antes ? ahora - antes : 16) / 105);
    antes = ahora;
    var fondo = window.scrollY + vh > document.documentElement.scrollHeight - 4; // hasta abajo ya no se puede bajar más: se completa
    piezas.map(function (p) { return p.e.getBoundingClientRect() }).forEach(function (c, i) {
      var p = piezas[i]; if (p.v >= 0 && (c.bottom < -vh || c.top > vh * 2)) return;
      var meta = fondo && c.top < vh ? 1 : Math.max(0, Math.min(1, (p.a * vh - c.top) / ((p.a - p.b) * vh)));
      var nuevo = p.v < 0 ? meta : p.v + (meta - p.v) * k;
      if (Math.abs(meta - nuevo) < 0.001) nuevo = meta; else sigue = true;
      if (nuevo !== p.v) { p.v = nuevo; p.e.style.setProperty('--v', nuevo.toFixed(4)) }
    });
    if (sigue) requestAnimationFrame(pinta); else { corriendo = false; antes = 0 }
  }
  function pide() { if (!corriendo) { corriendo = true; requestAnimationFrame(pinta) } }
  if (piezas.length) { window.addEventListener('scroll', pide, { passive: true }); window.addEventListener('resize', pide); corriendo = true; pinta(performance.now()) }

  /* ── 1c. La barra de WhatsApp solo se guarda mientras se ve el botón del final: siempre hay uno a la mano ── */
  var barra = document.querySelector('.barra'), final = document.querySelector('#empezar .cta a');
  if (barra && final && 'IntersectionObserver' in window) new IntersectionObserver(function (l) {
    barra.classList.toggle('fuera', l[l.length - 1].intersectionRatio >= 0.6);
  }, { threshold: 0.6, rootMargin: '-62px 0px 0px 0px' }).observe(final);

  /* ── 2. Carruseles ── */
  function carrusel(pista, o) {
    if (!pista) return null;
    var cosas = function () { return [].slice.call(pista.children).filter(function (e) { return e.offsetWidth > 0 }) };
    var pad = function () { return parseFloat(getComputedStyle(pista).scrollPaddingLeft) || 0 };
    // Dónde queda cada tarjeta según cómo se acomoda (al centro o al inicio)
    var lugar = function (e) {
      var x = o.centro ? e.offsetLeft + e.offsetWidth / 2 - pista.clientWidth / 2 : e.offsetLeft - pad();
      return Math.max(0, Math.min(x, pista.scrollWidth - pista.clientWidth));
    };
    var cual = function () {
      var c = cosas(), m = 0, d = Infinity;
      c.forEach(function (e, i) { var k = Math.abs(lugar(e) - pista.scrollLeft); if (k < d) { d = k; m = i } });
      return m;
    };
    var ir = function (i, como) { var c = cosas(); if (!c.length) return; i = Math.max(0, Math.min(i, c.length - 1)); pista.scrollTo({ left: lugar(c[i]), behavior: como || suave() }) };
    var puntos = o.puntos ? [] : null;
    function pintarPuntos() {
      if (!o.puntos) return;
      o.puntos.textContent = ''; puntos = [];
      cosas().forEach(function (e, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'punto';
        var n = e.querySelector('h3'); b.setAttribute('aria-label', 'Ver ' + (n ? 'plan ' + n.textContent.trim() : 'tarjeta ' + (i + 1)));
        b.addEventListener('click', function () { ir(i) });
        o.puntos.appendChild(b); puntos.push(b);
      });
    }
    function estado() {
      var fin = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 2;
      if (o.antes) { o.antes.disabled = pista.scrollLeft <= 2; o.despues.disabled = fin }
      if (puntos) { var a = cual(); puntos.forEach(function (b, i) { b.setAttribute('aria-current', i === a ? 'true' : 'false') }) }
    }
    var pendiente = false;
    pista.addEventListener('scroll', function () { if (pendiente) return; pendiente = true; requestAnimationFrame(function () { pendiente = false; estado() }) }, { passive: true });
    window.addEventListener('resize', estado, { passive: true });
    if (o.antes && raton) {
      o.caja.classList.add('flechas--si');
      o.antes.addEventListener('click', function () { o.pagina ? pista.scrollBy({ left: -pista.clientWidth * 0.85, behavior: suave() }) : ir(cual() - 1) });
      o.despues.addEventListener('click', function () { o.pagina ? pista.scrollBy({ left: pista.clientWidth * 0.85, behavior: suave() }) : ir(cual() + 1) });
    }
    pintarPuntos();
    pista.addEventListener('carrusel:cambio', function () { pintarPuntos(); estado() });
    estado();
    return { ir: ir, cual: cual, cosas: cosas, lugar: lugar, estado: estado };
  }

  // Planes: arranca con el Recomendado a la vista (sin mover la página hacia abajo)
  var planes = carrusel(document.getElementById('planes-pista'), {
    centro: true, caja: document.getElementById('planes-ctrl'), puntos: document.getElementById('planes-puntos'),
    antes: document.getElementById('planes-antes'), despues: document.getElementById('planes-despues')
  });
  if (planes) {
    var p = document.getElementById('planes-pista'), rec = p.querySelector('.plan--rec');
    if (rec && p.scrollWidth > p.clientWidth) { p.scrollLeft = planes.lugar(rec); planes.estado() }
  }

  // Videos: flechas como antes (una «página» por clic) y avance solo
  var vp = document.getElementById('videos-pista');
  var videos = carrusel(vp, {
    pagina: true, caja: document.getElementById('videos-flechas'),
    antes: document.getElementById('videos-antes'), despues: document.getElementById('videos-despues')
  });
  if (!videos) return;
  var INTERVALO = 4500, ESPERA = 4000;
  var zona = [vp.parentNode, document.getElementById('videos-flechas')].filter(Boolean);
  var pausa = { raton: 0, dedo: 0, foco: 0 }, visible = false, prox = 0, reloj = 0;
  var marca = function (t) { vp.setAttribute('data-auto', t) };
  var libre = function () { return visible && !document.hidden && !pausa.raton && !pausa.dedo && !pausa.foco };
  var esperar = function (ms) { prox = Math.max(prox, Date.now() + ms) };
  function paso() {
    if (reduce.matches) { marca('quieto'); return parar() }
    if (vp.scrollWidth <= vp.clientWidth + 2) { marca('cabe'); return }
    if (!libre()) { marca('pausa'); prox = Math.max(prox, Date.now() + ESPERA); return }
    marca('corre');
    if (Date.now() < prox) return;
    prox = Date.now() + INTERVALO;
    var c = videos.cosas(), i = videos.cual();
    if (vp.scrollLeft + vp.clientWidth >= vp.scrollWidth - 2 || i >= c.length - 1) vp.scrollTo({ left: 0, behavior: 'smooth' });
    else videos.ir(i + 1, 'smooth');
  }
  function arrancar() { if (!reloj && !reduce.matches) { reloj = setInterval(paso, 250); paso() } }
  function parar() { if (reloj) { clearInterval(reloj); reloj = 0 } }
  zona.forEach(function (z) {
    z.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pausa.raton++ });
    z.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { pausa.raton = Math.max(0, pausa.raton - 1); esperar(ESPERA) } });
    z.addEventListener('focusin', function (e) { var t = e.target; try { if (t.matches(':focus-visible')) pausa.foco = 1 } catch (x) { pausa.foco = 1 } });
    z.addEventListener('focusout', function (e) { if (!zona.some(function (k) { return k.contains(e.relatedTarget) })) { pausa.foco = 0; esperar(ESPERA) } });
  });
  vp.addEventListener('touchstart', function () { pausa.dedo = 1 }, { passive: true });
  var soltar = function () { pausa.dedo = 0; esperar(ESPERA) };
  vp.addEventListener('touchend', soltar, { passive: true }); vp.addEventListener('touchcancel', soltar, { passive: true });
  vp.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') pausa.dedo = 1 });
  vp.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') soltar() });
  vp.addEventListener('wheel', function () { esperar(ESPERA) }, { passive: true });
  vp.addEventListener('keydown', function () { esperar(ESPERA) });
  document.addEventListener('visibilitychange', function () { esperar(ESPERA) });
  if (reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) { parar(); marca('quieto') } else if (visible) arrancar() });
  if (reduce.matches) { marca('quieto'); return }
  marca('pausa');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (visible) { prox = Date.now() + INTERVALO; arrancar() } else { parar(); marca('pausa') }
    }, { threshold: 0.4 }).observe(vp);
  } else { visible = true; prox = Date.now() + INTERVALO; arrancar() }
})();
