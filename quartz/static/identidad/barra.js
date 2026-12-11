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

/* ===== Rediseño 2026-12: identidad de elverchaparro.com =====
   Carga identidad/rediseno.css, marca única, color propio del laboratorio,
   contador al pie y revelado suave del texto. */
(function () {
 var LABS = [
  [/investigium\.github\.io|\/ruta-investigacion-ia|\/libro-prompts-matriz/, '#2fa8e0', 'Investigación apoyada con IA'],
  [/\/qualitative-analysis/, '#f4b400', 'Modelos de análisis cualitativo'],
  [/\/MOOC-analisis-fenomenologico/, '#ff9e8c', 'Análisis fenomenológico'],
  [/\/ruta-teoria-fundamentada/, '#c9d930', 'Teoría fundamentada'],
  [/\/static\/acd|\/acd\.html/, '#6fd5c0', 'Análisis crítico del discurso'],
  [/\/rizoma-e-investigacion/, '#b7a8f0', 'Investigación rizomática']
 ];
 var root = document.documentElement;
 var url = location.hostname + location.pathname, lab = null;
 for (var i = 0; i < LABS.length; i++) if (LABS[i][0].test(url)) { lab = LABS[i]; break; }
 if (!lab) {
  var ttl = (document.title || '').toLowerCase();
  if (/teor[ií]a fundamentada|codificaci[oó]n/.test(ttl)) lab = LABS[3];
  else if (/discurso|\bacd\b/.test(ttl)) lab = LABS[4];
  else if (/rizom/.test(ttl)) lab = LABS[5];
  else if (/fenomenol/.test(ttl)) lab = LABS[2];
  else if (/modelos de an[aá]lisis/.test(ttl)) lab = LABS[1];
  else if (/prompts|ruta de investigaci/.test(ttl)) lab = LABS[0];
 }
 if (!lab) return; /* solo en los laboratorios */
 var src = (document.currentScript && document.currentScript.src) || '';
 var base = src ? src.replace(/barra\.js.*$/, '') : '';
 if (base && !document.querySelector('link[href*="rediseno.css"]')) {
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'rediseno.css?v=20261210c';
  document.head.appendChild(l);
 }
 root.classList.add('ec-rediseno');
 root.style.setProperty('--lab', lab[1]);

 function ajustar() {
  var barra = document.querySelector('.ec-identidad');
  if (barra && !barra.dataset.rediseno) {
   barra.dataset.rediseno = '1';
   var marca = barra.querySelector('.ec-marca');
   if (marca) {
    marca.href = 'https://investigalab.com/';
    marca.setAttribute('aria-label', 'Investiga Lab · Elver Chaparro Cardozo');
    marca.innerHTML = '<svg class="ec-logo-vec" viewBox="0 0 228 32" width="194" height="27" role="img" aria-hidden="true"><g transform="translate(2,1) scale(0.32)"><path d="M46 12 A36 36 0 1 0 74 71" fill="none" stroke="#17181A" stroke-width="6.5" stroke-linecap="round"/><path d="M58 29 A21 21 0 1 0 36 67" fill="none" stroke="#4D5057" stroke-width="5.5" stroke-linecap="round"/><circle cx="48" cy="48" r="7.5" fill="#992B25"/></g><text x="36" y="23" font-family="Cormorant Garamond, Georgia, serif" font-size="22" font-weight="600" letter-spacing="-0.2" fill="#17181A">Investiga <tspan font-style="italic" font-weight="500" fill="#992B25">Lab</tspan></text></svg>';
   }
   var nav = barra.querySelector('nav');
   if (nav) nav.innerHTML = '<a href="https://elverchaparro.com/metodologias/">Laboratorios</a><a href="https://atlasiconoclash.org/">Atlas Icono<em>clash</em></a><a href="https://elverchaparro.com/">Sitio principal</a>';
   if (lab && !document.querySelector('.ec-lab-banda')) {
    var banda = document.createElement('div');
    banda.className = 'ec-lab-banda';
    banda.innerHTML = '<p class="ec-lab-titulo"><span class="ec-lab-kicker">Laboratorio</span><span class="ec-lab-nombre">' + lab[2] + '</span></p><div class="ec-contador-top" aria-label="Visitas de este laboratorio"></div>';
    barra.insertAdjacentElement('afterend', banda);
   }
  }
  /* Enlaces viejos al sitio */
  [].forEach.call(document.querySelectorAll('a[href^="https://elverchaparrolab.wordpress.com"]'), function (a) {
   a.href = a.href.replace('https://elverchaparrolab.wordpress.com', 'https://elverchaparro.com');
  });
  /* Contador arriba en la franja de color del laboratorio */
  var cont = document.querySelector('.ec-contador'), topBox = document.querySelector('.ec-contador-top');
  if (cont && topBox && cont.parentNode !== topBox) { topBox.appendChild(cont); }
  /* Si es la Ruta IA (tiene #visTotal propio en portada), enlazar sus cifras en la franja superior */
  var vt = document.getElementById('visTotal'), vh = document.getElementById('visHoy');
  if (!cont && topBox && vt && !topBox.dataset.ruta) {
   topBox.dataset.ruta = '1';
   var ojo = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
   var cal = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/></svg>';
   topBox.innerHTML = '<span class="ec-c">' + ojo + '<b data-r="t">' + (vt.textContent || '—') + '</b><small>Visitas</small></span><span class="ec-c">' + cal + '<b data-r="h">' + (vh ? vh.textContent : '—') + '</b><small>Hoy</small></span>';
   var sync = function () {
    var bt = topBox.querySelector('[data-r=t]'), bh = topBox.querySelector('[data-r=h]');
    if (bt && vt) bt.textContent = vt.textContent;
    if (bh && vh) bh.textContent = vh.textContent;
   };
   setTimeout(sync, 1200); setTimeout(sync, 3000);
  }
  /* Calendario desplegable en la franja superior (sin alterar la retícula de cada app) */
  var bandaEl = document.querySelector('.ec-lab-banda');
  if (bandaEl && !bandaEl.querySelector('.ec-cal-btn')) {
   var meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
   var mCorto = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
   var diasSem = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
   var hoy = new Date(), vY = hoy.getFullYear(), vM = hoy.getMonth();
   var calIco = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
   var btnCal = document.createElement('button');
   btnCal.type = 'button'; btnCal.className = 'ec-cal-btn'; btnCal.setAttribute('aria-expanded', 'false');
   btnCal.innerHTML = calIco + '<span>' + hoy.getDate() + ' ' + mCorto[hoy.getMonth()] + ' ' + hoy.getFullYear() + '</span>';
   var pop = document.createElement('div'); pop.className = 'ec-cal-pop'; pop.hidden = true;
   var box = document.createElement('section'); box.className = 'ec-cal-auto'; box.setAttribute('aria-label', 'Calendario');
   pop.appendChild(box);
   var topBox2 = bandaEl.querySelector('.ec-contador-top');
   if (topBox2) topBox2.insertAdjacentElement('beforebegin', btnCal); else bandaEl.appendChild(btnCal);
   bandaEl.appendChild(pop);
   var pintarCal = function () {
    var primero = new Date(vY, vM, 1), offset = (primero.getDay() + 6) % 7, total = new Date(vY, vM + 1, 0).getDate();
    var celdas = '';
    for (var k = 0; k < offset; k++) celdas += '<span></span>';
    for (var d = 1; d <= total; d++) {
     var esHoy = (vY === hoy.getFullYear() && vM === hoy.getMonth() && d === hoy.getDate());
     celdas += '<span' + (esHoy ? ' class="es-hoy"' : '') + '>' + d + '</span>';
    }
    box.innerHTML = '<div class="cal-hoy"><span class="cal-num">' + hoy.getDate() + '</span><div><span class="cal-dsem">' + diasSem[hoy.getDay()] + '</span><span class="cal-mes">' + meses[hoy.getMonth()] + ' de ' + hoy.getFullYear() + '</span></div></div>' +
     '<div class="cal-cab"><button type="button" data-cal="-1" aria-label="Mes anterior">‹</button><span>' + meses[vM] + ' de ' + vY + '</span><button type="button" data-cal="1" aria-label="Mes siguiente">›</button></div>' +
     '<div class="cal-sem" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>' +
     '<div class="cal-dias">' + celdas + '</div>';
    box.querySelector('[data-cal="-1"]').onclick = function (e) { e.stopPropagation(); vM--; if (vM < 0) { vM = 11; vY--; } pintarCal(); };
    box.querySelector('[data-cal="1"]').onclick = function (e) { e.stopPropagation(); vM++; if (vM > 11) { vM = 0; vY++; } pintarCal(); };
   };
   pintarCal();
   btnCal.addEventListener('click', function (e) {
    e.stopPropagation();
    pop.hidden = !pop.hidden;
    btnCal.setAttribute('aria-expanded', String(!pop.hidden));
   });
   document.addEventListener('click', function (e) {
    if (!pop.hidden && !pop.contains(e.target) && e.target !== btnCal) {
     pop.hidden = true; btnCal.setAttribute('aria-expanded', 'false');
    }
   });
  }
 }
 function revelar() {
  if (!('IntersectionObserver' in window)) return;
  var els = document.querySelectorAll('main h1, main h2, main .lead, main section > p, main .ficha-lab, main .notice, article h1, article h2, article > p');
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  [].forEach.call(els, function (el, i) { if (el.classList.contains('revelar')) return; el.classList.add('revelar'); el.style.transitionDelay = (i < 6 ? i * 90 : 0) + 'ms'; io.observe(el); });
 }
 function todo() { ajustar(); revelar(); }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', todo); else todo();
 window.addEventListener('load', ajustar);
 document.addEventListener('nav', todo);
})();

/* ===== Sello Investiga Lab (2026-12-04) ===== */
(function () {
 if (!document.documentElement.classList.contains('ec-rediseno') && !/investigium\.github\.io|ruta-investigacion-ia|libro-prompts-matriz|qualitative-analysis|MOOC-analisis-fenomenologico|ruta-teoria-fundamentada|static\/acd|rizoma-e-investigacion/.test(location.hostname + location.pathname)) return;
 var src = (document.currentScript && document.currentScript.src) || '';
 var base = src ? src.replace(/barra\.js.*$/, '') : 'identidad/';
 function sello() {
  if (document.querySelector('.ec-investigium')) return;
  var pies = [].filter.call(document.querySelectorAll('footer'), function (f) { return !f.closest('article,.excard,.card,details'); });
  var pie = pies[pies.length - 1] || document.querySelector('main') || document.body;
  var d = document.createElement('div'); d.className = 'ec-investigium';
  d.innerHTML = '<a href="https://investigalab.com/"><img src="' + base + 'logo-investiga-lab.svg" alt="Investiga Lab, consultoría en investigación cualitativa" width="230" height="57"></a>' +
   '<p><span style="font-family:monospace;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#3E4046">INVESTIGA LAB · <a href=\"https://elverchaparro.com\" style=\"color:inherit\">ELVER CHAPARRO</a> · INVESTIGACIÓN CUALITATIVA</span></p>';
  (pie.querySelector('.wrap,.container,.inner') || pie).appendChild(d);
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sello); else sello();
 document.addEventListener('nav', sello);
})();
