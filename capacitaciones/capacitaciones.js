/* NeronFix Capacitaciones (28/12/2026). El temario viene en el HTML; aquí se abre cada lección y se recuerda, solo en
   este aparato, cuáles ya se vieron. /videos/capacitacion/lista.json (lo deja el servidor) dice qué videos están al día:
   el que falta sale «Estamos preparando este video» y no se abre, para que nadie aprenda algo que ya cambió.
   Cada lección tiene dos videos: «En un minuto» (la idea; archivo r<id>) y «Paso a paso» (todo el módulo; archivo <id>,
   con sus capítulos: se toca uno y el video salta a esa parte). */
(function () {
  'use strict';
  var BASE = '/videos/capacitacion/', LLAVE = 'neron-capacitacion-vistas';
  var $ = function (id) { return document.getElementById(id); };
  var lecciones = [].map.call(document.querySelectorAll('.lec'), function (li, i) {
    var a = li.querySelector('.lec__a');
    return { li: li, a: a, n: i + 1, video: li.getAttribute('data-video'), slug: a.getAttribute('href').slice(1),
      titulo: li.querySelector('.lec__t').textContent, estado: li.querySelector('.lec__e'),
      personal: li.getAttribute('data-personal') === 'si', dato: null, rapido: null, completo: null };
  });
  var video = $('video'), sala = $('sala'), modo = $('modo'), filtro = 'todo', abierta = null, viendo = '', salto = null, toque = false, noCargo = false;

  // «Mis ventas» se llamaba «Mis ventas y mis equipos»: quien ya la vio la conserva vista y su enlace guardado sigue abriendo.
  function deHoy(s) { return String(s).replace(/^mis-ventas-y-mis-equipos(?=$|:)/, 'mis-ventas'); }
  function leeVistas() { try { var v = JSON.parse(localStorage.getItem(LLAVE) || '[]'); return Array.isArray(v) ? v.map(deHoy) : []; } catch (e) { return []; } }
  var vistas = leeVistas();
  // Si solo está el de un minuto, se apunta aparte: cuando suba el paso a paso, la lección vuelve a quedar por ver.
  function soloRapido(l) { return l.slug + ':r'; }
  function esVista(l) { return vistas.indexOf(l.slug) >= 0 || (!l.completo && vistas.indexOf(soloRapido(l)) >= 0); }
  function marca(l, si) {
    vistas = vistas.filter(function (s) { return s !== l.slug && s !== soloRapido(l); });
    if (si) vistas.push(l.completo ? l.slug : soloRapido(l));
    try { localStorage.setItem(LLAVE, JSON.stringify(vistas)); } catch (e) { /* modo privado: solo dura esta visita */ }
    pinta();
  }
  function delCurso() { return lecciones.filter(function (l) { return l.dato && (filtro === 'todo' || l.personal); }); }
  function foto(l) { return BASE + (l.completo ? '' : 'r') + l.video + '.jpg?v=' + l.dato.v; }
  function duran(l) { return l.rapido && l.completo ? l.rapido.dur + ' y ' + l.completo.dur + ' min' : (l.rapido || l.completo).dur + ' min'; }
  function siguienteDe(l) { return delCurso().filter(function (x) { return x.n > l.n; })[0] || null; }

  function pinta() {
    var curso = delCurso(), hechas = curso.filter(esVista).length;
    lecciones.forEach(function (l) {
      l.li.hidden = filtro === 'personal' && !l.personal;
      l.li.classList.toggle('lec--vista', !!l.dato && esVista(l));
      l.li.classList.toggle('lec--abierta', l === abierta);
      l.li.classList.toggle('lec--espera', !l.dato);
      if (l.dato) { l.a.removeAttribute('aria-disabled'); l.estado.textContent = (esVista(l) ? 'Vista · ' : '') + duran(l); }
      else { l.a.setAttribute('aria-disabled', 'true'); l.estado.textContent = noCargo ? 'Este video no cargó' : 'Estamos preparando este video'; }
    });
    [].forEach.call(document.querySelectorAll('.etapa'), function (s) { s.hidden = !s.querySelector('.lec:not([hidden])'); });
    $('avance-txt').textContent = hechas + ' de ' + curso.length + ' lecciones vistas';
    $('avance-barra').style.transform = 'scaleX(' + (curso.length ? hechas / curso.length : 0) + ')';
    var toca = curso.filter(function (l) { return !esVista(l); })[0] || curso[0];
    if (toca) {
      $('seguir').href = $('portada').href = '#' + toca.slug;
      $('portada').setAttribute('aria-label', 'Ver la lección ' + toca.n + ': ' + toca.titulo);
      var img = $('portada').querySelector('img');
      if (img.getAttribute('src') !== foto(toca)) img.src = foto(toca);
      $('seguir').textContent = !hechas ? 'Empezar' : hechas === curso.length ? 'Volver a empezar' : 'Continuar: ' + toca.titulo;
    }
    if (abierta) {
      var sig = siguienteDe(abierta);
      $('vista').textContent = esVista(abierta) ? 'Quitar de vistas' : 'Ya la vi';
      $('siguiente').hidden = !sig;
      if (sig) $('siguiente').href = '#' + sig.slug;
    }
  }

  /* Las partes del paso a paso: al tocar una, el video salta ahí. */
  function capitulos(caps) {
    var ol = $('sala-caps'); ol.textContent = ''; ol.hidden = !caps.length;
    caps.forEach(function (c) {
      var li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('span');
      b.type = 'button'; b.setAttribute('data-s', c[1]);
      t.textContent = Math.floor(c[1] / 60) + ':' + ('0' + c[1] % 60).slice(-2);
      b.appendChild(t); b.appendChild(document.createTextNode(c[0])); li.appendChild(b); ol.appendChild(li);
    });
  }
  function reproduce() { var p = video.play(); if (p && p.catch) p.catch(function () { /* el navegador pide que lo toque la persona */ }); }

  /* Pone uno de los dos videos de la lección abierta. */
  function pon(cual, tocar) {
    var l = abierta, d = l[cual], archivo = (cual === 'rapido' ? 'r' : '') + l.video;
    viendo = cual; salto = null;
    $('sala-aviso').hidden = true;
    $('sala-n').textContent = 'Lección ' + l.n + ' · ' + (cual === 'rapido' ? 'En un minuto' : 'Paso a paso') + ' · ' + d.dur + ' min';
    capitulos(cual === 'completo' ? d.caps : []);
    [].forEach.call(modo.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-modo') === cual)); b.classList.remove('toca');
    });
    video.poster = BASE + archivo + '.jpg?v=' + d.v;
    video.src = BASE + archivo + '.mp4?v=' + d.v;
    if (tocar) reproduce();
  }
  /* En qué plan viene la función, debajo del video: por eso puede no salirle a alguien (Joveth, 28/12/2026). */
  var PLANES = { todos: ['Viene en todos los planes.', 'los permisos de tu cuenta'], premium: ['Viene en los planes Premium y Pro.', 'tu plan en Configuración, o los permisos de tu cuenta'], pro: ['Viene en el plan Pro.', 'tu plan en Configuración, o los permisos de tu cuenta'] };
  function planDe(l) {
    var clave = l.li.getAttribute('data-plan'), p = PLANES[clave], nota = l.li.getAttribute('data-nota');
    $('sala-plan').className = 'plan plan--' + clave;
    $('sala-plan').textContent = l.li.querySelector('.plan').textContent;
    $('sala-plan-txt').textContent = p[0] + (nota ? ' ' + nota : '') + ' ¿No te aparece? Revisa ' + p[1] + '.';
  }
  function abre(l, tocar) {
    abierta = l;
    $('sala-t').textContent = l.titulo;
    planDe(l);
    modo.hidden = !(l.rapido && l.completo);
    pon(l.rapido ? 'rapido' : 'completo', tocar);
    sala.hidden = false;
    document.title = l.titulo + ' — NeronFix Capacitaciones';
    pinta();
    sala.scrollIntoView({ block: 'start' });
    $('sala-t').focus({ preventScroll: true });
  }
  function cierra() {
    if (!abierta) return;
    abierta = null; video.pause(); video.removeAttribute('src'); video.load(); sala.hidden = true;
    document.title = 'NeronFix Capacitaciones — aprende StorePhone paso a paso';
    pinta();
  }
  function leccionDe(ancla) {
    var s = ''; try { s = deHoy(decodeURIComponent(ancla.slice(1))); } catch (e) { /* enlace mal copiado */ }
    return lecciones.filter(function (x) { return x.slug === s; })[0];
  }
  function porLaLiga(tocar) {
    var l = leccionDe(location.hash);
    if (!location.hash) { cierra(); return; } // «Atrás» hasta la entrada: se cierra la lección y calla el video
    if (!l) { if (!tocar) video.pause(); return; } // «Temario» o una etapa: la lección abierta se queda como está; con «Atrás» se calla
    if (l.dato && l === abierta) { if (!$('sala-aviso').hidden) pon(viendo, tocar); else if (tocar) reproduce(); sala.scrollIntoView({ block: 'start' }); } // si había fallado, se intenta otra vez
    else if (l.dato) abre(l, tocar);
    else { cierra(); l.li.scrollIntoView({ block: 'center' }); }
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    if (a.getAttribute('aria-disabled') === 'true') { ev.preventDefault(); return; }
    // La misma lección otra vez: la dirección no cambia y el navegador no avisa.
    if (a.getAttribute('href') !== location.hash) toque = true;
    else if (leccionDe(location.hash)) { ev.preventDefault(); porLaLiga(true); }
  });
  // Con «Atrás» la dirección cambia sin que nadie toque un enlace: se muestra la lección, pero no se pone a sonar sola.
  window.addEventListener('hashchange', function () { var t = toque; toque = false; porLaLiga(t); });
  $('vista').addEventListener('click', function () { if (abierta) marca(abierta, !esVista(abierta)); });
  modo.addEventListener('click', function (ev) { var b = ev.target.closest('button'), cual = b && b.getAttribute('data-modo');
    if (!cual || !abierta) return;
    if (cual === viendo && $('sala-aviso').hidden) reproduce(); else pon(cual, true); // si había fallado, se carga otra vez
  });
  $('sala-caps').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var s = Number(b.getAttribute('data-s'));
    if (video.readyState) video.currentTime = s; else salto = s; // todavía carga: salta en cuanto se pueda
    reproduce();
    sala.scrollIntoView({ block: 'start' });
  });
  video.addEventListener('loadedmetadata', function () { if (salto !== null) { video.currentTime = salto; salto = null; } });
  video.addEventListener('timeupdate', function () {
    var ya = null, t = video.currentTime + .3;
    [].forEach.call($('sala-caps').querySelectorAll('button'), function (b) { if (Number(b.getAttribute('data-s')) <= t) ya = b; b.removeAttribute('aria-current'); });
    if (ya) ya.setAttribute('aria-current', 'true');
  });
  video.addEventListener('ended', function () {
    if (!abierta) return;
    // Al acabar el de un minuto se señala el paso a paso; la lección cuenta como vista con el completo.
    if (viendo === 'rapido' && abierta.completo) { modo.querySelector('[data-modo="completo"]').classList.add('toca'); return; }
    if (!esVista(abierta)) marca(abierta, true);
  });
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

  function partes(c) { return Array.isArray(c) ? c.filter(function (x) { return Array.isArray(x) && typeof x[0] === 'string' && x[1] >= 0 && x[1] % 1 === 0; }) : []; }
  function sinVideos(porque, falla) { noCargo = !!falla; $('lead').textContent = porque; pinta(); }
  fetch(BASE + 'lista.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    var hay = 0;
    lecciones.forEach(function (l) {
      var de = function (id) { var x = d && d.videos && d.videos[id]; return x && /^\d+$/.test(String(x.v)) && /^\d+:\d\d$/.test(x.dur) ? { v: String(x.v), dur: x.dur, caps: partes(x.caps) } : null; };
      l.completo = de(l.video); l.rapido = de('r' + l.video); l.dato = l.completo || l.rapido;
      if (!l.dato) return;
      hay++;
      var img = document.createElement('img');
      img.alt = ''; img.width = 640; img.height = 360; img.loading = 'lazy'; img.decoding = 'async';
      img.src = foto(l); l.li.querySelector('.lec__img').appendChild(img);
    });
    if (!hay) { sinVideos('Estamos preparando los videos. Vuelve a abrir esta página más tarde.'); return; }
    $('avance').hidden = false; $('filtro').hidden = false;
    var min = lecciones.reduce(function (s, l) { [l.completo, l.rapido].forEach(function (x) { if (x) { var t = x.dur.split(':'); s += Number(t[0]) * 60 + Number(t[1]); } }); return s; }, 0) / 60;
    $('cuanto').textContent += ' · ' + (min >= 90 ? 'unas ' + Math.round(min / 60) + ' horas' : Math.round(min) + ' minutos') + ' en total';
    pinta(); porLaLiga(false);
  }).catch(function () { sinVideos('Los videos no cargaron. Revisa tu internet y vuelve a abrir esta página.', true); });
})();
