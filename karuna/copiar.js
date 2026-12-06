/* Copiar con un toque (página /karuna/, 05/12/2026). Igual que /pagos/copiar.js, pero el
   aviso cambia solo el renglón «Toca para copiar» para que el número siga a la vista. */
(function () {
  function copiarViejo(texto) {
    var t = document.createElement('textarea');
    t.value = texto;
    t.setAttribute('readonly', '');
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    t.setSelectionRange(0, texto.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    return ok;
  }
  function avisar(boton, ok) {
    var aviso = boton.querySelector('[data-aviso]');
    if (!aviso) return;
    aviso.textContent = ok ? '✓ Copiado' : 'No se pudo copiar, anótalo a mano';
    boton.classList.toggle('listo', ok);
    clearTimeout(boton._t);
    boton._t = setTimeout(function () { aviso.textContent = 'Toca para copiar'; boton.classList.remove('listo'); }, 2200);
  }
  document.addEventListener('click', function (ev) {
    var boton = ev.target.closest('[data-copiar]');
    if (!boton) return;
    var texto = boton.getAttribute('data-copiar');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(function () { avisar(boton, true); }, function () { avisar(boton, copiarViejo(texto)); });
    } else {
      avisar(boton, copiarViejo(texto));
    }
  });
})();
