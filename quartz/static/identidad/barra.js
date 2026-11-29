/* Barra común del ecosistema: contador de visitas y selector de idioma.
   No guarda datos personales: solo suma una visita por sesión en abacus.jasoncameron.dev. */
(function () {
 function montar() {
  var barra = document.querySelector('.ec-identidad');
  if (!barra || barra.querySelector('.ec-extra')) return;
  var nav = barra.querySelector('nav');
  var extra = document.createElement('div');
  extra.className = 'ec-extra';
  barra.appendChild(extra);

  var ojo = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var cal = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/></svg>';
  var mundo = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';

  /* Selector de idioma, solo si la página no trae uno propio. */
  if (!document.querySelector('.idioma')) {
    var host = location.hostname, enProxy = /\.translate\.goog$/.test(host);
    var original = enProxy ? host.replace(/\.translate\.goog$/, '').replace(/--/g, '\u0000').replace(/-/g, '.').replace(/\u0000/g, '-') : host;
    var proxy = original.replace(/-/g, '--').replace(/\./g, '-') + '.translate.goog';
    var actual = (new URLSearchParams(location.search).get('_x_tr_tl')) || 'es';
    var enlace = function (l) {
      if (l === 'es') return 'https://' + original + location.pathname;
      return 'https://' + proxy + location.pathname + '?_x_tr_sl=es&_x_tr_tl=' + l + '&_x_tr_hl=es';
    };
    var idi = document.createElement('div');
    idi.className = 'ec-idioma notranslate'; idi.setAttribute('translate', 'no');
    idi.setAttribute('role', 'group'); idi.setAttribute('aria-label', 'Idioma');
    idi.innerHTML = mundo + [['es', 'Español'], ['en', 'English (traducción automática)'], ['pt', 'Português (tradução automática)']].map(function (x) {
      return '<a href="' + enlace(x[0]) + '" title="' + x[1] + '"' + (x[0] === actual ? ' aria-current="true"' : '') + '>' + x[0].toUpperCase() + '</a>';
    }).join('');
    extra.appendChild(idi);
  }

  /* Contador, salvo en la Ruta, que ya tiene el suyo en la portada. */
  if (document.getElementById('visTotal')) return;
  var seg = location.pathname.split('/').filter(Boolean);
  /* Un contador por laboratorio: en el jardín, las páginas de static/ cuentan aparte. */
  var partes = seg[1] === 'static' ? seg.slice(0, 3) : seg.slice(0, 1);
  var ns = 'ec-' + (partes.join('-').replace(/\.html$/, '') || 'inicio').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  var cont = document.createElement('div');
  cont.className = 'ec-contador'; cont.setAttribute('aria-label', 'Visitas de este laboratorio');
  cont.innerHTML = '<span class="ec-c" title="Visitas desde que se publicó">' + ojo + '<b data-k="t">—</b><small>Visitas</small></span>' +
    '<span class="ec-c" title="Visitas registradas hoy">' + cal + '<b data-k="h">—</b><small>Hoy</small></span>';
  extra.appendChild(cont);
  var API = 'https://abacus.jasoncameron.dev/';
  var d = new Date(), dia = 'dia-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  var nueva = true; try { nueva = !sessionStorage.getItem(ns) } catch (e) {}
  var pedir = function (k) {
    return fetch(API + (nueva ? 'hit' : 'get') + '/' + ns + '/' + k).then(function (r) {
      if (r.status === 404) return 0; return r.ok ? r.json().then(function (j) { return j.value }) : null;
    }).catch(function () { return null });
  };
  Promise.all([pedir('visitas'), pedir(dia)]).then(function (v) {
    if (v[0] != null) { try { sessionStorage.setItem(ns, '1') } catch (e) {} }
    var f = function (n) { return n == null ? '—' : Number(n).toLocaleString('es-CO') };
    cont.querySelector('[data-k=t]').textContent = f(v[0]);
    cont.querySelector('[data-k=h]').textContent = f(v[1]);
    cont.setAttribute('aria-label', 'Visitas: ' + f(v[0]) + '; hoy: ' + f(v[1]));
  });
 }
 montar();
 /* Quartz cambia de página sin recargar: volver a montar tras cada navegación. */
 document.addEventListener('nav', montar);
})();
