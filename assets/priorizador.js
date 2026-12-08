/* Priorizador de automatización · Oberon. Todo se calcula en el navegador. */
(function () {
'use strict';

/* ---------- Preguntas ---------- */
var Q = [
  { id: 'p3', g: 'v', q: '¿Qué tan seguido hay que corregir o rehacer el trabajo?', s: 'correcciones', o: [['Casi nunca (menos de 5%)', 0.03], ['A veces (5 a 20%)', 0.12], ['Seguido (más de 20%)', 0.30]] },
  { id: 'p4', g: 'v', q: '¿Qué pasa si sale mal?', s: 'consecuencia de un error', o: [['Poca cosa', 0], ['Molestia o retraso', 50], ['Multa, pérdida de dinero o de un cliente', 100]] },
  { id: 'p5', g: 'e', q: '¿Está documentado paso a paso?', s: 'documentación', o: [['No', 0], ['En parte', 50], ['Sí y al día', 100]] },
  { id: 'p6', g: 'e', q: '¿Cuántas decisiones requieren criterio de una persona?', s: 'decisiones que requieren criterio', o: [['Muchas', 0], ['Algunas', 50], ['Casi ninguna, hay reglas claras', 100]] },
  { id: 'p7', g: 'e', q: '¿Qué tanto varía el tiempo entre personas?', s: 'variación entre personas', o: [['Mucho (más de 20%)', 0], ['Algo (10 a 20%)', 50], ['Poco (menos de 10%)', 100]] },
  { id: 'p8', g: 'e', q: '¿Qué tan seguido hay excepciones?', s: 'excepciones', o: [['Más de 1 de cada 5', 0], ['Cerca de 1 de cada 10', 50], ['Casi nunca', 100]] },
  { id: 'p9', g: 'e', q: '¿Qué tan seguido cambia la forma de hacerlo?', s: 'cambios en la forma de hacerlo', o: [['Cada mes', 0], ['Una o dos veces al año', 50], ['Casi nunca', 100]] },
  { id: 'p10', g: 't', q: '¿Cómo llega la información?', s: 'formato de la información', o: [['Papel, fotos o llamadas', 0], ['Correos y PDF con formatos distintos', 50], ['Datos digitales con formato fijo (Excel, sistema, formulario)', 100]] },
  { id: 'p11', g: 't', q: '¿Cuántos sistemas o archivos se usan?', s: 'número de sistemas o archivos', o: [['5 o más', 0], ['3 o 4', 50], ['1 o 2', 100]] },
  { id: 'p12', g: 't', q: '¿Hay datos sensibles o restricciones de acceso?', s: 'datos sensibles o restricciones', o: [['Muchas', 0], ['Algunas', 50], ['Ninguna', 100]] }
];
var PREP = ['p5', 'p6', 'p7', 'p8', 'p9'], TEC = ['p10', 'p11', 'p12'];
var CURVA = [[2, 0], [8, 25], [20, 50], [40, 75], [80, 100]];
var QUAD = {
  ya: { n: 'Automatiza ya', t: 'Mucho valor y fácil de automatizar.' },
  est: { n: 'Estandariza primero', t: 'Mucho valor, pero hay que ordenarlo antes.' },
  gana: { n: 'Gana rápido', t: 'Poco valor, pero fácil de automatizar.' },
  no: { n: 'Por ahora no', t: 'Poco valor y poco preparado.' }
};
var RANK = { ya: 0, est: 1, gana: 2, no: 3 };

/* ---------- Lógica ---------- */
function num(x) { x = parseFloat(x); return isFinite(x) && x > 0 ? x : 0; }
function puntajeHoras(h) {
  if (h <= CURVA[0][0]) return 0;
  if (h >= CURVA[CURVA.length - 1][0]) return 100;
  for (var i = 1; i < CURVA.length; i++) {
    if (h <= CURVA[i][0]) {
      var a = CURVA[i - 1], b = CURVA[i];
      return a[1] + (h - a[0]) / (b[0] - a[0]) * (b[1] - a[1]);
    }
  }
  return 100;
}
function prom(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
function cuadrante(valor, fac) {
  if (valor >= 50) return fac >= 60 ? 'ya' : 'est';
  return fac >= 60 ? 'gana' : 'no';
}
/* p: {veces, minutos, p3 (retrabajo), p4 (impacto), p5..p12 (puntos)} */
function calcular(p, costo) {
  var horas = num(p.veces) * num(p.minutos) / 60 * (1 + p.p3);
  var pesos = horas * costo;
  var sh = Math.max(0, Math.min(100, puntajeHoras(horas)));
  var valor = 0.7 * sh + 0.3 * p.p4;
  var estand = prom(PREP.map(function (k) { return p[k]; }));
  var tecn = prom(TEC.map(function (k) { return p[k]; }));
  var fac = 0.6 * estand + 0.4 * tecn;
  var c = cuadrante(valor, fac);
  return { horas: horas, pesos: pesos, puntajeHoras: sh, valor: valor, estand: estand, tecn: tecn, facilidad: fac, cuadrante: c,
    ahorroH: [horas * 0.5, horas * 0.8], ahorroP: [pesos * 0.5, pesos * 0.8] };
}
/* a: respuestas como índices 0..2 -> puntos; devuelve las 2 más bajas de P5-P12 */
function masBajas(a) {
  var l = [];
  Q.forEach(function (q, i) {
    if (q.g === 'v') return;
    var idx = a[q.id];
    l.push({ q: q, i: i, pts: q.o[idx][1], txt: q.o[idx][0] });
  });
  l.sort(function (x, y) { return x.pts - y.pts || x.i - y.i; });
  return l.slice(0, 2);
}
var core = { Q: Q, puntajeHoras: puntajeHoras, calcular: calcular, cuadrante: cuadrante, masBajas: masBajas, QUAD: QUAD, RANK: RANK };
if (typeof module !== 'undefined' && module.exports) { module.exports = core; }
if (typeof document === 'undefined') { return; }
window.PRIO_CORE = core;

/* ---------- Interfaz ---------- */
var KEY = 'oberon-priorizador-v1', MAX = 5;
var AGENDA = 'https://outlook.office.com/book/OberonConsultoresenTransformacinDigital1@oberontd.com/?ismsaljsauthenabled';
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var nf = function (n, d) { return Number(n).toLocaleString('es-MX', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
var mx = function (n) { return '$' + nf(n, 0); };
var blank = function () { return { name: '', veces: '', minutos: '', a: {} }; };
var S = { costo: 150, procs: [blank()] };
try {
  var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (sv && Array.isArray(sv.procs) && sv.procs.length) { S.costo = sv.costo > 0 ? sv.costo : 150; S.procs = sv.procs.slice(0, MAX); }
} catch (e) {}
var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

function qField(pi, q) {
  var cur = S.procs[pi].a[q.id];
  return '<fieldset class="pz-q"><legend>' + esc(q.q) + '</legend><div class="pz-opts">' +
    q.o.map(function (o, oi) {
      var id = 'pz' + pi + q.id + '-' + oi;
      return '<span class="pz-opt"><input type="radio" id="' + id + '" name="pz' + pi + q.id + '" value="' + oi + '" data-p="' + pi + '" data-q="' + q.id + '"' + (cur === oi ? ' checked' : '') + '><label for="' + id + '">' + esc(o[0]) + '</label></span>';
    }).join('') + '</div></fieldset>';
}
function group(pi, g, title) {
  return '<div class="pz-grp"><h4>' + title + '</h4>' + Q.filter(function (q) { return q.g === g; }).map(function (q) { return qField(pi, q); }).join('') + liveBox(pi, g) + '</div>';
}
function liveBox(pi, g) { return '<div class="pz-live" id="lv' + g + pi + '"></div>'; }
/* Cálculo en vivo: muestra cada paso conforme se responde */
function pts(p, id) { var q = Q.filter(function (x) { return x.id === id; })[0]; return typeof p.a[id] === 'number' ? q.o[p.a[id]][1] : null; }
function promLive(p, ids) {
  var v = ids.map(function (id) { return pts(p, id); });
  var ok = v.filter(function (x) { return x !== null; });
  return { txt: v.map(function (x) { return x === null ? '?' : nf(x); }).join(', '), val: ok.length === v.length ? prom(ok) : null, n: ok.length, t: v.length };
}
var R = function (s) { return '<b>' + s + '</b>'; };
var FALTA = '<span class="pz-falta">falta responder</span>';
function liveUpdate(pi) {
  var p = S.procs[pi]; if (!p) return;
  var costo = num(S.costo) || 0;
  var ve = num(p.veces), mi = num(p.minutos), rt = pts(p, 'p3'), cs = pts(p, 'p4');
  var h = null, sh = null, val = null, L = [];
  if (ve && mi) {
    var f = rt === null ? 1 : 1 + rt;
    h = ve * mi / 60 * f;
    L.push('Horas al mes = ' + nf(ve, 0) + ' × ' + nf(mi, 0) + ' min ÷ 60' + (rt === null ? ' × (1 + correcciones: ' + FALTA + ')' : ' × ' + nf(f, 2)) + ' = ' + R(nf(h, 1) + ' h') + (costo ? ' · ' + mx(h * costo) + ' al mes' : ''));
    sh = Math.max(0, Math.min(100, puntajeHoras(h)));
    L.push('Puntaje de horas (escala 2 h = 0 … 80 h = 100): ' + R(nf(sh)));
  } else { L.push('Horas al mes = veces × minutos ÷ 60 × (1 + correcciones): ' + FALTA); }
  L.push('Consecuencia de un error: ' + (cs === null ? FALTA : R(nf(cs))));
  if (sh !== null && cs !== null && rt !== null) { val = 0.7 * sh + 0.3 * cs; L.push('Valor = 0.7 × ' + nf(sh) + ' + 0.3 × ' + nf(cs) + ' = ' + R(nf(val)) + ' de 100'); }
  else { L.push('Valor = 0.7 × horas + 0.3 × consecuencia: ' + FALTA); }
  var bv = $('lvv' + pi); if (bv) bv.innerHTML = L.map(function (x) { return '<p>' + x + '</p>'; }).join('');
  var e = promLive(p, PREP), tc = promLive(p, TEC);
  var be = $('lve' + pi); if (be) be.innerHTML = '<p>Preparación = promedio de (' + e.txt + ') = ' + (e.val === null ? FALTA + ' (' + e.n + ' de ' + e.t + ')' : R(nf(e.val))) + '</p>';
  var fac = (e.val !== null && tc.val !== null) ? 0.6 * e.val + 0.4 * tc.val : null;
  var T = ['<p>Facilidad técnica = promedio de (' + tc.txt + ') = ' + (tc.val === null ? FALTA + ' (' + tc.n + ' de ' + tc.t + ')' : R(nf(tc.val))) + '</p>'];
  T.push('<p>Facilidad = 0.6 × preparación + 0.4 × técnica = ' + (fac === null ? FALTA : '0.6 × ' + nf(e.val) + ' + 0.4 × ' + nf(tc.val) + ' = ' + R(nf(fac)) + ' de 100') + '</p>');
  if (val !== null && fac !== null) {
    var c = cuadrante(val, fac);
    T.push('<p class="pz-live-q">Valor ' + nf(val) + ' y facilidad ' + nf(fac) + ' → <span class="pz-q-' + c + '">' + QUAD[c].n + '</span>. ' + QUAD[c].t + '</p>');
  }
  var bt = $('lvt' + pi); if (bt) bt.innerHTML = T.join('');
}
function liveAll() { S.procs.forEach(function (p, i) { liveUpdate(i); }); }
function procHtml(p, pi) {
  var n = pi + 1;
  return '<fieldset class="pz-proc" id="proc' + pi + '"><legend><span class="pz-num">' + n + '</span> Proceso ' + n + '</legend>' +
    (S.procs.length > 1 ? '<button type="button" class="btn btn-ghost pz-del" data-del="' + pi + '" aria-label="Quitar el proceso ' + n + '">Quitar</button>' : '') +
    '<div class="pz-f pz-name"><label for="pn' + pi + '">Nombre del proceso</label><input class="pz-in" id="pn' + pi + '" type="text" maxlength="60" placeholder="Ejemplo: Captura de facturas" data-p="' + pi + '" data-f="name" value="' + esc(p.name) + '"></div>' +
    '<div class="pz-grp"><h4>Valor: cuánto cuesta hoy</h4><div class="pz-two">' +
    '<div class="pz-f"><label for="pv' + pi + '">¿Cuántas veces al mes se hace?</label><input class="pz-in" id="pv' + pi + '" type="number" min="0" step="any" inputmode="decimal" data-p="' + pi + '" data-f="veces" value="' + esc(p.veces) + '"></div>' +
    '<div class="pz-f"><label for="pm' + pi + '">¿Cuántos minutos toma cada vez?</label><input class="pz-in" id="pm' + pi + '" type="number" min="0" step="any" inputmode="decimal" data-p="' + pi + '" data-f="minutos" value="' + esc(p.minutos) + '"><a class="pz-link" href="/blog/medir-tiempos-principio-rr" target="_blank" rel="noopener">¿Cómo medirlo bien?</a></div></div>' +
    Q.filter(function (q) { return q.g === 'v'; }).map(function (q) { return qField(pi, q); }).join('') + liveBox(pi, 'v') + '</div>' +
    group(pi, 'e', 'Preparación: qué tan ordenado está') + group(pi, 't', 'Facilidad técnica') + '</fieldset>';
}
function renderProcs() {
  $('pz-procs').innerHTML = S.procs.map(procHtml).join('');
  $('pz-add').disabled = S.procs.length >= MAX;
  $('pz-add').setAttribute('aria-disabled', S.procs.length >= MAX ? 'true' : 'false');
  liveAll();
}

function completo(p) {
  return num(p.veces) > 0 && num(p.minutos) > 0 && Q.every(function (q) { return typeof p.a[q.id] === 'number'; });
}
function datos(p) {
  var d = { veces: p.veces, minutos: p.minutos };
  Q.forEach(function (q) { d[q.id] = q.o[p.a[q.id]][1]; });
  return d;
}
function recomendacion(r, bajas) {
  var lista = bajas.map(function (b) { return b.q.s + ' («' + b.txt.replace(/\s*\(.*\)$/, '') + '»)'; });
  var cola = lista.join(' y ');
  var base = {
    ya: 'Es buen candidato para empezar. Antes, cuida ',
    est: 'Estandarízalo antes de automatizar. Empieza por ',
    gana: 'Puede darte un triunfo rápido. Revisa ',
    no: 'Por ahora no lo automatices. Primero mejora '
  }[r.cuadrante];
  return base + cola + '.';
}

function pt(x, y) { return { x: 64 + x / 100 * 440, y: 20 + (100 - y) / 100 * 380 }; }
function matriz(items) {
  var X60 = pt(60, 0).x, Y50 = pt(0, 50).y, L = 64, R = 504, T = 20, B = 400;
  var s = '<svg class="pz-svg" viewBox="0 0 540 470" role="img" aria-labelledby="pz-svg-t pz-svg-d"><title id="pz-svg-t">Matriz de prioridad</title><desc id="pz-svg-d">Eje horizontal: facilidad. Eje vertical: valor. ' +
    items.map(function (it) { return 'Proceso ' + it.n + ': ' + QUAD[it.r.cuadrante].n; }).join('. ') + '.</desc>';
  s += '<rect class="q-ya" x="' + X60 + '" y="' + T + '" width="' + (R - X60) + '" height="' + (Y50 - T) + '"/>';
  s += '<rect class="q-est" x="' + L + '" y="' + T + '" width="' + (X60 - L) + '" height="' + (Y50 - T) + '"/>';
  s += '<rect class="q-gana" x="' + X60 + '" y="' + Y50 + '" width="' + (R - X60) + '" height="' + (B - Y50) + '"/>';
  s += '<rect class="q-no" x="' + L + '" y="' + Y50 + '" width="' + (X60 - L) + '" height="' + (B - Y50) + '"/>';
  s += '<rect class="frame" x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '"/>';
  s += '<line class="cut" x1="' + X60 + '" y1="' + T + '" x2="' + X60 + '" y2="' + B + '"/><line class="cut" x1="' + L + '" y1="' + Y50 + '" x2="' + R + '" y2="' + Y50 + '"/>';
  s += '<text class="ql" x="' + (X60 + 8) + '" y="' + (T + 18) + '">Automatiza ya</text><text class="ql" x="' + (L + 8) + '" y="' + (T + 18) + '">Estandariza primero</text>';
  s += '<text class="ql" x="' + (X60 + 8) + '" y="' + (B - 10) + '">Gana rápido</text><text class="ql" x="' + (L + 8) + '" y="' + (B - 10) + '">Por ahora no</text>';
  [0, 50, 100].forEach(function (v) {
    s += '<text class="tk" x="' + pt(v, 0).x + '" y="' + (B + 18) + '" text-anchor="middle">' + v + '</text><text class="tk" x="' + (L - 8) + '" y="' + (pt(0, v).y + 4) + '" text-anchor="end">' + v + '</text>';
  });
  s += '<text class="ax" x="' + ((L + R) / 2) + '" y="' + (B + 42) + '" text-anchor="middle">Facilidad de automatizar (0 a 100)</text>';
  s += '<text class="ax" transform="translate(16 ' + ((T + B) / 2) + ') rotate(-90)" text-anchor="middle">Valor (0 a 100)</text>';
  items.forEach(function (it) {
    var c = pt(it.r.facilidad, it.r.valor);
    s += '<g class="dot"><circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="13"/><text x="' + c.x.toFixed(1) + '" y="' + (c.y + 4.5).toFixed(1) + '" text-anchor="middle">' + it.n + '</text></g>';
  });
  return s + '</svg>';
}

function renderResults() {
  var box = $('pz-result'); $('pz-vacio').hidden = true;
  var ok = [], falta = [];
  S.procs.forEach(function (p, i) { (completo(p) ? ok : falta).push({ p: p, n: i + 1 }); });
  var costo = num(S.costo);
  var msgs = '';
  if (!costo) { msgs += '<p class="pz-warn" role="alert">Escribe el costo por hora del equipo (arriba) para calcular los pesos.</p>'; }
  if (falta.length) {
    msgs += '<p class="pz-warn" role="alert">Faltan respuestas en: ' + falta.map(function (f) { return esc(f.p.name || 'Proceso ' + f.n) + ' (proceso ' + f.n + ')'; }).join(', ') + '. Responde todas las preguntas para incluirlos.</p>';
  }
  if (!ok.length) { box.innerHTML = msgs; box.hidden = false; return; }
  var items = ok.map(function (o) {
    var d = datos(o.p), r = calcular(d, costo);
    var a = {}; Q.forEach(function (q) { a[q.id] = o.p.a[q.id]; });
    return { n: o.n, name: o.p.name || 'Proceso ' + o.n, r: r, bajas: masBajas(a) };
  });
  items.sort(function (x, y) { return RANK[x.r.cuadrante] - RANK[y.r.cuadrante] || y.r.valor - x.r.valor || y.r.facilidad - x.r.facilidad; });
  var rows = items.map(function (it, k) {
    var r = it.r;
    return '<tr><td>' + (k + 1) + '</td><th scope="row"><span class="pz-badge">' + it.n + '</span> ' + esc(it.name) + '</th><td>' + nf(r.horas, 1) + '</td><td>' + mx(r.pesos) + '</td><td>' + nf(r.valor) + '</td><td>' + nf(r.facilidad) + '</td><td><span class="pz-q-' + r.cuadrante + '">' + QUAD[r.cuadrante].n + '</span></td>' +
      '<td>' + nf(r.ahorroH[0], 1) + ' a ' + nf(r.ahorroH[1], 1) + ' h/mes<br>' + mx(r.ahorroP[0]) + ' a ' + mx(r.ahorroP[1]) + '/mes<br>' + mx(r.ahorroP[0] * 12) + ' a ' + mx(r.ahorroP[1] * 12) + '/año<br>' + nf(r.ahorroH[0] * 12) + ' a ' + nf(r.ahorroH[1] * 12) + ' h/año</td></tr>';
  }).join('');
  var recs = items.map(function (it, k) {
    return '<li><b>' + (k + 1) + '. ' + esc(it.name) + ' (' + QUAD[it.r.cuadrante].n + '):</b> ' + esc(recomendacion(it.r, it.bajas)) + '</li>';
  }).join('');
  box.innerHTML = msgs +
    '<h3>Matriz de prioridad</h3><div class="pz-matrix">' + matriz(items) + '</div>' +
    '<h3>Tabla por proceso, de mayor a menor prioridad</h3><p class="pz-swipe">Desliza la tabla hacia los lados para ver todas las columnas →</p>'+'<div class="pz-tablewrap" tabindex="0" role="region" aria-label="Tabla de resultados, se desplaza horizontalmente"><table class="pz-table"><thead><tr><th scope="col">Prioridad</th><th scope="col">Proceso</th><th scope="col">Horas/mes</th><th scope="col">Pesos/mes</th><th scope="col">Valor</th><th scope="col">Facilidad</th><th scope="col">Cuadrante</th><th scope="col">Ahorro estimado (50% a 80%)</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<h3>Qué hacer con cada uno</h3><ul class="pz-recs">' + recs + '</ul>' +
    '<p class="pz-note">Es una estimación para comparar procesos entre sí, no una cotización. Los pesos usan un costo de ' + mx(costo) + ' por hora y los ahorros suponen que se automatiza entre 50% y 80% del trabajo.</p>';
  box.hidden = false;
}

document.addEventListener('DOMContentLoaded', function () {
  $('pz-costo').value = S.costo;
  renderProcs();
  $('pz-costo').addEventListener('input', function (e) { S.costo = e.target.value; save(); liveAll(); });
  $('pz-procs').addEventListener('input', function (e) {
    var t = e.target, p = S.procs[+t.getAttribute('data-p')];
    if (!p) return;
    if (t.type === 'radio') { p.a[t.getAttribute('data-q')] = +t.value; }
    else { p[t.getAttribute('data-f')] = t.value; }
    save(); liveUpdate(+t.getAttribute('data-p'));
  });
  $('pz-procs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]');
    if (!b) return;
    S.procs.splice(+b.getAttribute('data-del'), 1);
    if (!S.procs.length) S.procs.push(blank());
    save(); renderProcs(); $('pz-add').focus();
  });
  $('pz-add').addEventListener('click', function () {
    if (S.procs.length >= MAX) return;
    S.procs.push(blank()); save(); renderProcs();
    var n = $('pn' + (S.procs.length - 1)); if (n) n.focus();
  });
  $('pz-calc').addEventListener('click', function () {
    renderResults();
    $('pz-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    var h = $('pz-result-h'); if (h) h.focus({ preventScroll: true });
  });
  $('pz-print').addEventListener('click', function () { renderResults(); window.print(); });
  $('pz-reset').addEventListener('click', function () {
    if (!window.confirm('Esto borra todos los procesos y respuestas de este navegador. ¿Continuar?')) return;
    S = { costo: 150, procs: [blank()] }; save(); $('pz-costo').value = 150; renderProcs(); $('pz-result').hidden = true;
  });
  document.querySelectorAll('.pz-agenda').forEach(function (a) { a.href = AGENDA; });
});
})();
