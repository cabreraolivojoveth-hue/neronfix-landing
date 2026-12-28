/* NeronFix Capacitaciones (28/12/2026). El temario viene en el HTML; aquí se abre cada lección y se recuerda, solo en
   este aparato, cuáles ya se vieron. /videos/capacitacion/lista.json (lo deja el servidor) dice qué videos están al día:
   el que falta sale «Estamos actualizando este video» y no se abre, para que nadie aprenda algo que ya cambió. */
(function () {
  'use strict';
  var BASE = '/videos/capacitacion/', LLAVE = 'neron-capacitacion-vistas';
  var $ = function (id) { return document.getElementById(id); };
  var lecciones = [].map.call(document.querySelectorAll('.lec'), function (li, i) {
    var a = li.querySelector('.lec__a');
    return { li: li, a: a, n: i + 1, video: li.getAttribute('data-video'), slug: a.getAttribute('href').slice(1),
      titulo: li.querySelector('.lec__t').textContent, estado: li.querySelector('.lec__e'),
      personal: li.getAttribute('data-personal') === 'si', dato: null };
  });
  var video = $('video'), sala = $('sala'), filtro = 'todo', abierta = null;

  function leeVistas() { try { var v = JSON.parse(localStorage.getItem(LLAVE) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  var vistas = leeVistas();
  function esVista(l) { return vistas.indexOf(l.slug) >= 0; }
  function marca(l, si) {
    vistas = vistas.filter(function (s) { return s !== l.slug; });
    if (si) vistas.push(l.slug);
    try { localStorage.setItem(LLAVE, JSON.stringify(vistas)); } catch (e) { /* modo privado: solo dura esta visita */ }
    pinta();
  }
  function delCurso() { return lecciones.filter(function (l) { return l.dato && (filtro === 'todo' || l.personal); }); }
  function siguienteDe(l) { return delCurso().filter(function (x) { return x.n > l.n; })[0] || null; }

  function pinta() {
    var curso = delCurso(), hechas = curso.filter(esVista).length;
    lecciones.forEach(function (l) {
      l.li.hidden = filtro === 'personal' && !l.personal;
      l.li.classList.toggle('lec--vista', !!l.dato && esVista(l));
      l.li.classList.toggle('lec--abierta', l === abierta);
      l.li.classList.toggle('lec--espera', !l.dato);
      if (l.dato) { l.a.removeAttribute('aria-disabled'); l.estado.textContent = esVista(l) ? 'Vista · ' + l.dato.dur + ' min' : l.dato.dur + ' min'; }
      else { l.a.setAttribute('aria-disabled', 'true'); l.estado.textContent = 'Estamos actualizando este video'; }
    });
    [].forEach.call(document.querySelectorAll('.etapa'), function (s) { s.hidden = !s.querySelector('.lec:not([hidden])'); });
    $('avance-txt').textContent = hechas + ' de ' + curso.length + ' lecciones vistas';
    $('avance-barra').style.transform = 'scaleX(' + (curso.length ? hechas / curso.length : 0) + ')';
    var toca = curso.filter(function (l) { return !esVista(l); })[0] || curso[0];
    if (toca) {
      $('seguir').href = $('portada').href = '#' + toca.slug;
      $('portada').setAttribute('aria-label', 'Ver la lección ' + toca.n + ': ' + toca.titulo);
      var img = $('portada').querySelector('img'), foto = BASE + toca.video + '.jpg?v=' + toca.dato.v;
      if (img.getAttribute('src') !== foto) img.src = foto;
      $('seguir').textContent = !hechas ? 'Empezar' : hechas === curso.length ? 'Volver a empezar' : 'Continuar: ' + toca.titulo;
    }
    if (abierta) {
      var sig = siguienteDe(abierta);
      $('vista').textContent = esVista(abierta) ? 'Quitar de vistas' : 'Ya la vi';
      $('siguiente').hidden = !sig;
      if (sig) $('siguiente').href = '#' + sig.slug;
    }
  }

  function abre(l, tocar) {
    abierta = l;
    $('sala-aviso').hidden = true;
    $('sala-n').textContent = 'Lección ' + l.n + ' · ' + l.dato.dur + ' min';
    $('sala-t').textContent = l.titulo;
    $('sala-caps').innerHTML = l.li.querySelector('.lec__caps').innerHTML;
    video.poster = BASE + l.video + '.jpg?v=' + l.dato.v;
    video.src = BASE + l.video + '.mp4?v=' + l.dato.v;
    sala.hidden = false;
    document.title = l.titulo + ' — NeronFix Capacitaciones';
    pinta();
    sala.scrollIntoView({ block: 'start' });
    $('sala-t').focus({ preventScroll: true });
    if (tocar) { var p = video.play(); if (p && p.catch) p.catch(function () { /* el navegador pide que lo toque la persona */ }); }
  }
  function cierra() {
    if (!abierta) return;
    abierta = null; video.pause(); video.removeAttribute('src'); video.load(); sala.hidden = true;
    document.title = 'NeronFix Capacitaciones — aprende StorePhone paso a paso';
    pinta();
  }
  function porLaLiga(tocar) {
    var s = decodeURIComponent(location.hash.slice(1));
    var l = lecciones.filter(function (x) { return x.slug === s; })[0];
    if (!l) return; // «Temario» o una etapa: la lección abierta se queda como está
    if (l.dato) { if (l !== abierta) abre(l, tocar); else sala.scrollIntoView({ block: 'start' }); }
    else { cierra(); l.li.scrollIntoView({ block: 'center' }); }
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    if (a.getAttribute('aria-disabled') === 'true') { ev.preventDefault(); return; }
    // La misma lección otra vez: la dirección no cambia y el navegador no avisa.
    if (a.getAttribute('href') === location.hash) { ev.preventDefault(); porLaLiga(true); }
  });
  window.addEventListener('hashchange', function () { porLaLiga(true); });
  $('vista').addEventListener('click', function () { if (abierta) marca(abierta, !esVista(abierta)); });
  video.addEventListener('ended', function () { if (abierta && !esVista(abierta)) marca(abierta, true); });
  video.addEventListener('error', function () {
    if (!abierta || !video.getAttribute('src')) return;
    var p = $('sala-aviso'); p.textContent = 'El video no cargó. Revisa tu internet y vuelve a tocar la lección.'; p.hidden = false;
  });
  $('filtro').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    filtro = b.getAttribute('data-filtro');
    [].forEach.call(this.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    pinta();
  });

  /* Mandarla al personal: la hoja de compartir del celular; en computadora se copia. */
  var boton = $('compartir'), enlace = 'https://www.neronfix.com/capacitaciones/';
  if (navigator.share || (navigator.clipboard && navigator.clipboard.writeText)) {
    boton.hidden = false;
    if (!navigator.share) boton.textContent = 'Copiar el enlace';
    boton.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: 'NeronFix Capacitaciones', url: enlace }).catch(function () { /* la cerró sin mandarla */ }); return; }
      navigator.clipboard.writeText(enlace).then(function () {
        boton.textContent = 'Enlace copiado'; setTimeout(function () { boton.textContent = 'Copiar el enlace'; }, 2500);
      }, function () { boton.textContent = 'No se pudo copiar'; });
    });
  }

  function sinVideos() {
    $('lead').textContent = 'Los videos no cargaron. Revisa tu internet y vuelve a abrir esta página.';
  }
  fetch(BASE + 'lista.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    var hay = 0;
    lecciones.forEach(function (l) {
      var x = d && d.videos && d.videos[l.video];
      if (x && /^\d+$/.test(String(x.v)) && /^\d+:\d\d$/.test(x.dur)) {
        l.dato = { v: String(x.v), dur: x.dur }; hay++;
        l.li.querySelector('img').src = BASE + l.video + '.jpg?v=' + x.v;
      }
    });
    if (!hay) { sinVideos(); return; }
    $('avance').hidden = false; $('filtro').hidden = false;
    var min = lecciones.reduce(function (s, l) { var t = l.dato ? l.dato.dur.split(':') : [0, 0]; return s + Number(t[0]) * 60 + Number(t[1]); }, 0) / 60;
    $('cuanto').textContent += ' · ' + (min >= 90 ? 'unas ' + Math.round(min / 60) + ' horas' : Math.round(min) + ' minutos') + ' en total';
    pinta(); porLaLiga(false);
  }).catch(sinVideos);
})();
