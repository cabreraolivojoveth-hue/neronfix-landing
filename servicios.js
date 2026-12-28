/* servicios.js: movimiento de las 3 páginas por servicio (26/12/2026).
   Sin este archivo, o con «reducir movimiento», todo se ve completo y quieto. */
(function () {
  'use strict'
  var raiz = document.documentElement
  raiz.classList.add('js')

  // El mensaje que se enseña al final es el mismo que lleva el botón (cambia si la visita viene de un anuncio)
  function mensaje() {
    try {
      var b = document.querySelector('[data-mensaje]'), a = document.querySelector('#cierre a[href*="wa.me/"]')
      var t = a && new URL(a.href).searchParams.get('text')
      if (b && t) b.textContent = t
    } catch (e) {}
  }
  if (document.readyState === 'complete') mensaje()
  else window.addEventListener('load', mensaje)

  if (!('IntersectionObserver' in window)) return

  // La barra solo se guarda mientras los botones del final (crear la cuenta y WhatsApp) están a la vista: siempre hay uno de cada uno a la mano
  var barra = document.querySelector('.barra')
  var finales = [].slice.call(document.querySelectorAll('#cierre a[href*="wa.me/"],#cierre a[href*="/registro"]'))
  if (barra && finales.length) {
    var vistos = finales.map(function () { return false })
    var ojo = new IntersectionObserver(function (l) {
      l.forEach(function (e) { vistos[finales.indexOf(e.target)] = e.intersectionRatio >= 0.6 })
      barra.classList.toggle('fuera', vistos.every(Boolean))
    }, { threshold: 0.6, rootMargin: '-60px 0px 0px 0px' })
    finales.forEach(function (f) { ojo.observe(f) })
  }

  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (quieto.matches) return
  raiz.classList.add('mov')

  // Aparecer al bajar, una sola vez
  var ver = new IntersectionObserver(function (l) {
    l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ya'); ver.unobserve(e.target) } })
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
  document.querySelectorAll('[data-r]').forEach(function (e) { ver.observe(e) })

  // Avance de 0 a 1 según lo que se ha bajado: data-v="inicio,fin" (en partes de pantalla), suavizado
  var piezas = [].map.call(document.querySelectorAll('[data-v]'), function (e) {
    var r = e.getAttribute('data-v').split(',').map(Number)
    return { e: e, a: r[0], b: r[1], alto: r[2] || 0, v: -1, pasos: e.querySelectorAll('[data-paso]') }
  })
  var corriendo = false, antes = 0
  function pinta(ahora) {
    var vh = window.innerHeight, sigue = false
    var k = 1 - Math.exp(-Math.min(200, antes ? ahora - antes : 16) / 105)
    antes = ahora
    piezas.forEach(function (p) {
      var c = p.e.getBoundingClientRect()
      if (p.v >= 0 && (c.bottom < -vh || c.top > vh * 2)) return
      var meta = (p.a * vh - c.top) / ((p.a - p.b) * vh + c.height * p.alto)
      meta = Math.max(0, Math.min(1, meta))
      var nuevo = p.v < 0 ? meta : p.v + (meta - p.v) * k
      if (Math.abs(meta - nuevo) < 0.001) nuevo = meta
      else sigue = true
      if (nuevo === p.v) return
      p.v = nuevo
      p.e.style.setProperty('--v', nuevo.toFixed(4))
      for (var i = 0; i < p.pasos.length; i++) p.pasos[i].classList.toggle('on', nuevo >= i / (p.pasos.length - 1) - 0.02)
    })
    if (sigue) requestAnimationFrame(pinta)
    else { corriendo = false; antes = 0 }
  }
  function pide() { if (!corriendo) { corriendo = true; requestAnimationFrame(pinta) } }
  if (piezas.length) {
    window.addEventListener('scroll', pide, { passive: true })
    window.addEventListener('resize', pide)
    pide()
  }
})()
