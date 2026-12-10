import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { explicar } from './glosario.js';

const sb = createClient(window.CONFIG.SUPABASE_URL, window.CONFIG.SUPABASE_KEY);
const $ = (s, r = document) => r.querySelector(s);
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtDate = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return `${d} ${MES[m - 1]} ${y}`; };
const fmtNum = (v) => String(Math.round(v * 1000) / 1000).replace('.', ',');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const limpiaUnidad = (u) => (u && (/^10\^\d/.test(u) || /^[a-zA-Zµ%]/.test(u)) && !/^(Negativo|Enzimo)/i.test(u) ? u : '');
const GRUPOS = ['Azúcar', 'Colesterol', 'Hígado', 'Riñón', 'Sangre', 'Inflamación', 'Tiroides', 'Vitaminas y minerales', 'Otros'];

let PACIENTE = null;
let DATA = { indicadores: [], informes: [], remedios: [], ia: null };
let TAB = 'resumen';
let SELFECHA = '';

/* ---------- análisis de valores ---------- */
function status(ind, v) {
  if (ind.hi != null && v > ind.hi) return 'alto';
  if (ind.lo != null && v < ind.lo) return 'bajo';
  return 'normal';
}
const label = { alto: 'Alto', bajo: 'Bajo', normal: 'Normal' };
const cls = { alto: 'warn', bajo: 'warn', normal: 'ok' };
const last = (ind) => ind.points[ind.points.length - 1];
const prev = (ind) => ind.points[ind.points.length - 2];
const refText = (ind) => ind.lo != null && ind.hi != null ? `${fmtNum(ind.lo)} – ${fmtNum(ind.hi)}` : ind.hi != null ? `hasta ${fmtNum(ind.hi)}` : ind.lo != null ? `desde ${fmtNum(ind.lo)}` : 'sin rango';
function desv(ind) {
  const v = last(ind)[1];
  if (ind.hi != null && v > ind.hi) return (v - ind.hi) / ind.hi;
  if (ind.lo != null && v < ind.lo) return (ind.lo - v) / ind.lo;
  return 0;
}
function trend(ind, i = ind.points.length - 1) {
  const p = ind.points[i - 1]; if (!p) return '';
  const d = ind.points[i][1] - p[1];
  if (Math.abs(d) < 1e-9) return '= igual que antes';
  return (d > 0 ? '↑ subió' : '↓ bajó') + ` (antes ${fmtNum(p[1])})`;
}

function construir(resultados, informes) {
  const m = new Map();
  for (const r of resultados) {
    if (r.valor == null) continue;
    let d = m.get(r.examen);
    if (!d) { d = { name: r.examen, unit: '', lo: null, hi: null, points: [], group: r.seccion || 'Otros' }; m.set(r.examen, d); }
    d.points.push([r.fecha, Number(r.valor)]);
    if (r.unidad) d.unit = limpiaUnidad(r.unidad);
    if (r.ref_min != null || r.ref_max != null) { d.lo = r.ref_min != null ? Number(r.ref_min) : null; d.hi = r.ref_max != null ? Number(r.ref_max) : null; }
  }
  return [...m.values()];
}

/* ---------- gráfico ---------- */
function chart(ind, fecha) {
  const W = 340, H = 190, P = { l: 40, r: 12, t: 12, b: 28 };
  const pts = ind.points.map(([d, v]) => [new Date(d).getTime(), v]);
  const ts = pts.map((p) => p[0]), vs = pts.map((p) => p[1]);
  let lo = Math.min(...vs, ind.lo ?? Infinity), hi = Math.max(...vs, ind.hi ?? -Infinity);
  const pad = (hi - lo || 1) * 0.15; lo -= pad; hi += pad;
  const t0 = Math.min(...ts), t1 = Math.max(...ts) || t0 + 1;
  const x = (t) => P.l + ((t - t0) / (t1 - t0 || 1)) * (W - P.l - P.r);
  const y = (v) => H - P.b - ((v - lo) / (hi - lo)) * (H - P.t - P.b);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución de ${esc(ind.name)}">`;
  const bandTop = ind.hi != null ? y(ind.hi) : P.t, bandBot = ind.lo != null ? y(ind.lo) : H - P.b;
  s += `<rect x="${P.l}" y="${bandTop}" width="${W - P.l - P.r}" height="${Math.max(bandBot - bandTop, 0)}" fill="var(--okbg)"/>`;
  for (const v of [lo + pad, (lo + hi) / 2, hi - pad]) s += `<text x="4" y="${y(v) + 4}" font-size="11" fill="var(--soft)">${fmtNum(+v.toFixed(1))}</text><line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/>`;
  s += `<polyline fill="none" stroke="var(--main)" stroke-width="2.5" points="${pts.map((p) => `${x(p[0])},${y(p[1])}`).join(' ')}"/>`;
  for (const [t, v] of pts) {
    const out = status(ind, v) !== 'normal';
    s += `<circle cx="${x(t)}" cy="${y(v)}" r="5.5" fill="${out ? 'var(--warn)' : 'var(--ok)'}" stroke="var(--card)" stroke-width="2"/>`;
    s += `<text x="${x(t)}" y="${H - 8}" font-size="10.5" text-anchor="middle" fill="var(--soft)">${fmtDate(new Date(t).toISOString().slice(0, 10)).slice(0, -5)}</text>`;
  }
  if (fecha) { const f = pts.find((p) => new Date(p[0]).toISOString().slice(0, 10) === fecha); if (f) s += `<circle cx="${x(f[0])}" cy="${y(f[1])}" r="10" fill="none" stroke="var(--main)" stroke-width="3"/>`; }
  return s + '</svg>';
}

function explicacion(ind, st, cuando = 'tu último valor') {
  const e = explicar(ind.name, ind.group, st);
  const C = cuando.charAt(0).toUpperCase() + cuando.slice(1);
  const tuValor = st === 'normal' ? `${C} está dentro del rango normal.` : e.estado ? `${C} está ${st}. ${e.estado}` : `${C} está ${st}. Comenta este resultado con tu médico.`;
  return `<div class="card" style="margin-top:12px"><div class="name">¿Qué mide este examen?</div><p style="margin:4px 0 10px">${esc(e.que)}</p><div class="name">Tu resultado</div><p style="margin:4px 0 6px">${esc(tuValor)}</p><p class="meta" style="margin:0">Es información general: solo tu médico puede decir qué significa para ti.</p></div>`;
}

function openDetail(ind, fecha) {
  const d = $('#detail');
  const i = fecha ? ind.points.findIndex((p) => p[0] === fecha) : ind.points.length - 1;
  const l = ind.points[i < 0 ? ind.points.length - 1 : i];
  const ii = i < 0 ? ind.points.length - 1 : i;
  d.innerHTML = `<button class="close" id="x">← Volver</button><h2>${esc(ind.name)}</h2>
    <p class="meta">Rango de referencia del laboratorio: ${refText(ind)} ${esc(ind.unit)}</p>
    <div class="card">${chart(ind, l[0])}</div>
    <p><span class="pill ${cls[status(ind, l[1])]}">${label[status(ind, l[1])]}</span> <b>${fmtNum(l[1])} ${esc(ind.unit)}</b> el ${fmtDate(l[0])}. ${trend(ind, ii)}</p>
    ${explicacion(ind, status(ind, l[1]), fecha ? 'el ' + fmtDate(l[0]) : 'tu último valor')}
    <table><tr><th>Fecha</th><th>Valor</th><th></th></tr>${[...ind.points].reverse().map(([dt, v]) => `<tr${dt === l[0] ? ' style="font-weight:700"' : ''}><td>${fmtDate(dt)}</td><td>${fmtNum(v)} ${esc(ind.unit)}</td><td><span class="pill ${cls[status(ind, v)]}">${label[status(ind, v)]}</span></td></tr>`).join('')}</table>`;
  d.hidden = false; $('#x').onclick = () => (d.hidden = true);
}

/* ---------- vistas ---------- */
const views = {
  resumen() {
    const all = DATA.indicadores.filter((i) => i.lo != null || i.hi != null);
    let h = '';
    if (DATA.ia) h += `<div class="card ia"><h3>🤖 Lo último que revisó la IA · ${fmtDate(DATA.ia.creado)}</h3>${esc(DATA.ia.texto)}</div>`;
    if (all.length) {
      const latest = all.reduce((a, i) => (last(i)[0] > a ? last(i)[0] : a), '');
      const del = all.filter((i) => last(i)[0] === latest);
      const out = del.filter((i) => status(i, last(i)[1]) !== 'normal').sort((a, b) => desv(b) - desv(a));
      h += `<h2>Último examen de sangre: ${fmtDate(latest)}</h2><div class="card alert ok"><b>${del.length - out.length}</b> valores dentro del rango normal.</div>`;
      h += `<div class="grp">Para comentar con tu médico (${out.length})</div>`;
      h += out.map((i) => `<button class="card alert" data-k="${DATA.indicadores.indexOf(i)}"><span class="row"><span><span class="name">${esc(i.name)}</span> ${desv(i) < 0.05 ? '<span class="pill ok">apenas fuera</span>' : ''}<br><span class="meta">${trend(i)}</span></span><span class="val">${fmtNum(last(i)[1])} <small>${esc(i.unit)}</small></span></span></button>`).join('');
    }
    const att = DATA.informes.filter((r) => r.nivel === 'atencion').slice(0, 4);
    if (att.length) h += `<div class="grp">Informes recientes con hallazgos</div>` + att.map(cardInforme).join('');
    h += `<button class="up" data-up>＋ Subir un examen nuevo (PDF)</button>`;
    return h;
  },
  indicadores() {
    const fechas = {};
    for (const i of DATA.indicadores) for (const [f] of i.points) fechas[f] = (fechas[f] || 0) + 1;
    const lista = Object.keys(fechas).sort().reverse();
    const sel = `<label style="display:grid;gap:4px;font-weight:600">Ver exámenes de la fecha<select id="sf"><option value="">Último valor de cada examen</option>${lista.map((f) => `<option value="${f}"${f === SELFECHA ? ' selected' : ''}>${fmtDate(f)} · ${fechas[f]} valores</option>`).join('')}</select></label>`;
    if (SELFECHA) {
      const g = {};
      DATA.indicadores.forEach((i, n) => { const p = i.points.find((q) => q[0] === SELFECHA); if (p) (g[i.group] ??= []).push([i, n, p]); });
      return sel + Object.entries(g).sort(([a], [b]) => (a === 'Otros') - (b === 'Otros')).map(([gr, list]) => `<div class="grp">${esc(gr)}</div>` + list.map(([i, n, p]) => {
        const st = status(i, p[1]);
        return `<button class="card" data-k="${n}" data-f="${SELFECHA}"><span class="row"><span class="name">${esc(i.name)}</span><span style="text-align:right"><span class="val">${fmtNum(p[1])}</span> <small>${esc(i.unit)}</small><br><span class="pill ${cls[st]}">${label[st]}</span></span></span></button>`;
      }).join('')).join('');
    }
    const groups = {};
    DATA.indicadores.forEach((i, n) => (groups[i.group] ??= []).push([i, n]));
    return sel + Object.entries(groups).sort(([a], [b]) => (a === 'Otros') - (b === 'Otros')).map(([g, list]) => `<div class="grp">${esc(g)}</div>` + list.map(([i, n]) => {
      const s = status(i, last(i)[1]);
      return `<button class="card" data-k="${n}"><span class="row"><span><span class="name">${esc(i.name)}</span><br><span class="meta">${fmtDate(last(i)[0])}</span></span><span style="text-align:right"><span class="val">${fmtNum(last(i)[1])}</span> <small>${esc(i.unit)}</small><br><span class="pill ${cls[s]}">${label[s]}</span></span></span></button>`;
    }).join('')).join('') || '<div class="card">Aún no hay valores. Sube un examen desde Resumen.</div>';
  },
  informes() {
    return DATA.informes.map(cardInforme).join('') || '<div class="card">Aún no hay informes.</div>';
  },
  remedios() {
    return `<h2>Remedios que tomo</h2>` +
      (DATA.remedios.map((r) => `<div class="card"><span class="row"><span><span class="name">${esc(r.nombre)}</span><br><span class="meta">${esc([r.dosis, r.notas].filter(Boolean).join(' · '))}</span></span><button class="btn sec" data-del="${r.id}" style="min-height:44px">Quitar</button></span></div>`).join('') || '<div class="card meta">Aún no hay remedios anotados.</div>') +
      `<form class="form card" id="fr" style="width:100%;max-width:none"><b>Agregar remedio</b>
        <label>Nombre<input name="nombre" required></label>
        <label>Dosis y horario<input name="dosis" placeholder="Ej: 1 comprimido en la mañana"></label>
        <label>Notas<input name="notas" placeholder="Para qué es, desde cuándo…"></label>
        <button class="btn">Guardar</button></form>
      <button class="btn sec" id="out">Cerrar sesión</button>`;
  },
};
const cardInforme = (r) => `<button class="card ${r.nivel === 'atencion' ? 'alert' : 'alert ok'}" data-inf="${esc(r.id)}"><div class="name">${esc(r.titulo)}</div><div class="meta">${fmtDate(r.fecha)}</div><div>${esc(r.resumen)}</div><div class="meta" style="margin-top:6px;color:var(--main);font-weight:600">Toca para ver la explicación completa ›</div></button>`;

async function abrirInforme(r) {
  const d = $('#detail');
  d.hidden = false;
  const cab = `<button class="close" id="x">← Volver</button><h2>${esc(r.titulo)}</h2><p class="meta">${fmtDate(r.fecha)} · <span class="pill ${r.nivel === 'atencion' ? 'warn' : 'ok'}">${r.nivel === 'atencion' ? 'Para comentar con tu médico' : 'Sin hallazgos importantes'}</span></p><div class="card alert ${r.nivel === 'atencion' ? '' : 'ok'}"><div class="meta">Conclusión del informe</div>${esc(r.resumen)}</div>`;
  const cierre = () => { $('#x').onclick = () => (d.hidden = true); };
  if (!r.explicacion) {
    d.innerHTML = cab + '<div class="spin">⏳ Preparando una explicación en palabras simples…</div>';
    cierre();
    const res = await sb.functions.invoke('analizar', { body: { informe_id: r.id } });
    if (res.error) {
      let det = res.error.message;
      try { det = (await res.error.context.json()).error || det; } catch { /* sin detalle */ }
      d.innerHTML = cab + `<p class="err">No se pudo preparar la explicación: ${esc(det)}</p>`;
      return cierre();
    }
    r.explicacion = res.data.explicacion;
  }
  d.innerHTML = cab + `<div class="card ia" style="margin-top:12px"><h3>🤖 Explicación completa</h3>${esc(r.explicacion)}</div><p class="meta">Explicación general generada por IA a partir del informe. Solo tu médico puede decir qué significa para ti.</p>`;
  cierre();
}

function show(tab = TAB) {
  TAB = tab;
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
  const app = $('#app');
  app.innerHTML = views[tab]();
  app.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => openDetail(DATA.indicadores[+b.dataset.k], b.dataset.f)));
  const sf = $('#sf'); if (sf) sf.onchange = () => { SELFECHA = sf.value; show('indicadores'); };
  app.querySelectorAll('[data-inf]').forEach((b) => (b.onclick = () => abrirInforme(DATA.informes.find((r) => r.id === b.dataset.inf))));
  app.querySelectorAll('[data-up]').forEach((b) => (b.onclick = () => $('#pdf').click()));
  app.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    if (!confirm('¿Quitar este remedio de la lista?')) return;
    await sb.from('medicamentos').delete().eq('id', b.dataset.del); await cargar(); show();
  }));
  const fr = $('#fr');
  if (fr) fr.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(fr));
    const { error } = await sb.from('medicamentos').insert({ paciente_id: PACIENTE, nombre: f.nombre.trim(), dosis: f.dosis.trim() || null, notas: f.notas.trim() || null });
    if (error) return alert('No se pudo guardar: ' + error.message);
    await cargar(); show();
  };
  const out = $('#out'); if (out) out.onclick = () => sb.auth.signOut();
  window.scrollTo(0, 0);
}

/* ---------- login ---------- */
function mostrarLogin(msg = '') {
  $('#tabs').hidden = true; $('#sub').textContent = '';
  $('#app').innerHTML = `<form class="form card" id="fl" style="width:100%"><b style="font-size:1.2rem">Entrar</b>
    <label>Correo<input name="email" type="email" autocomplete="username" required></label>
    <label>Contraseña<input name="pass" type="password" autocomplete="current-password" required></label>
    <div class="err" id="le">${esc(msg)}</div><button class="btn">Entrar</button></form>`;
  $('#fl').onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const { error } = await sb.auth.signInWithPassword({ email: f.email.trim(), password: f.pass });
    if (error) $('#le').textContent = 'Correo o contraseña incorrectos.';
  };
}

/* ---------- datos ---------- */
async function cargar() {
  const m = await sb.from('miembros').select('paciente_id').limit(1);
  PACIENTE = m.data?.[0]?.paciente_id;
  if (!PACIENTE) throw new Error('Tu cuenta aún no está vinculada a una persona. Avísale a Esteban.');
  const q = (t) => sb.from(t).select('*').eq('paciente_id', PACIENTE);
  const [r, i, md, ia] = await Promise.all([
    q('resultados').order('fecha').range(0, 4999),
    q('informes').order('fecha', { ascending: false }),
    q('medicamentos').order('nombre'),
    q('interpretaciones').order('creado', { ascending: false }).limit(1),
  ]);
  const err = r.error || i.error || md.error || ia.error;
  if (err) throw new Error(err.message);
  DATA = { indicadores: construir(r.data, i.data), informes: i.data, remedios: md.data, ia: ia.data[0] || null };
}

async function arrancar(session) {
  if (!session) return mostrarLogin();
  $('#app').innerHTML = '<div class="spin">Cargando…</div>';
  try {
    await cargar();
    $('#tabs').hidden = false; $('#sub').textContent = 'Tus resultados al día';
    show('resumen');
  } catch (e) {
    $('#app').innerHTML = `<div class="card err">${esc(e.message)}</div><button class="btn sec" id="out">Cerrar sesión</button>`;
    $('#out').onclick = () => sb.auth.signOut();
  }
}

/* ---------- subir un examen ---------- */
async function subir(file) {
  const d = $('#detail');
  d.hidden = false;
  d.innerHTML = '<div class="spin">⏳ Subiendo y leyendo el examen…<br>Puede tardar hasta un minuto.</div>';
  try {
    const ruta = `${PACIENTE}/${crypto.randomUUID()}.pdf`;
    const up = await sb.storage.from('pdfs').upload(ruta, file, { contentType: 'application/pdf' });
    if (up.error) throw new Error('No se pudo subir el archivo: ' + up.error.message);
    const doc = await sb.from('documentos').insert({ paciente_id: PACIENTE, ruta, nombre: file.name }).select().single();
    if (doc.error) throw new Error(doc.error.message);
    const res = await sb.functions.invoke('analizar', { body: { path: ruta } });
    if (res.error) {
      let det = res.error.message;
      try { det = (await res.error.context.json()).error || det; } catch { /* sin detalle */ }
      throw new Error(det);
    }
    revisar(doc.data, res.data);
  } catch (e) {
    d.innerHTML = `<button class="close" id="x">← Volver</button><h2>No se pudo leer</h2><p class="err">${esc(e.message)}</p>`;
    $('#x').onclick = () => (d.hidden = true);
  }
}

function revisar(doc, ex) {
  const d = $('#detail');
  const rs = ex.resultados || [];
  d.innerHTML = `<button class="close" id="x">✕ Cancelar</button><h2>Revisa lo que leí</h2>
    <p class="meta">Confirma que los valores coinciden con el PDF. Desmarca o corrige los que estén mal.</p>
    ${ex.legibilidad === 'baja' ? '<div class="warnbox">⚠️ El documento es difícil de leer (escaneado o a mano). Revisa todo con cuidado.</div>' : ''}
    <label style="display:grid;gap:4px;font-weight:600;margin-top:10px">Fecha del examen<input type="date" id="rf" value="${esc(ex.fecha || '')}"></label>
    ${rs.length ? `<div class="grp" style="margin-top:14px">Valores (${rs.length})</div>` + rs.map((r, n) => `<div class="rev"><input type="checkbox" checked data-n="${n}"><span><span class="name">${esc(r.examen)}</span><br><span class="meta">${esc(r.unidad || '')} ${r.ref_texto ? '· ref ' + esc(r.ref_texto) : ''}</span></span><input type="number" step="any" value="${r.valor ?? ''}" data-v="${n}"></div>`).join('') : ''}
    ${ex.informe ? `<div class="card alert ${ex.informe.nivel === 'atencion' ? '' : 'ok'}" style="margin-top:14px"><div class="name">${esc(ex.informe.titulo)}</div><div>${esc(ex.informe.resumen)}</div></div>` : ''}
    <div class="card ia" style="margin-top:14px"><h3>🤖 Interpretación</h3>${esc(ex.interpretacion)}</div>
    <div class="actions"><button class="btn sec" id="c">Cancelar</button><button class="btn" id="g">Guardar</button></div>`;
  const cerrar = () => (d.hidden = true);
  $('#x').onclick = $('#c').onclick = cerrar;
  $('#g').onclick = async () => {
    const fecha = $('#rf').value;
    if (!fecha) return alert('Falta la fecha del examen.');
    $('#g').disabled = true;
    const filas = rs.map((r, n) => ({ r, n })).filter(({ n }) => d.querySelector(`[data-n="${n}"]`).checked).map(({ r, n }) => {
      const valor = parseFloat(d.querySelector(`[data-v="${n}"]`).value);
      const flag = r.ref_max != null && valor > r.ref_max ? 'alto' : r.ref_min != null && valor < r.ref_min ? 'bajo' : null;
      return { paciente_id: PACIENTE, documento_id: doc.id, fecha, seccion: GRUPOS.includes(r.seccion) ? r.seccion : 'Otros', examen: r.examen, valor, unidad: r.unidad || null, ref_min: r.ref_min ?? null, ref_max: r.ref_max ?? null, ref_texto: r.ref_texto || null, flag };
    }).filter((f) => Number.isFinite(f.valor));
    const ops = [];
    if (filas.length) ops.push(sb.from('resultados').insert(filas));
    if (ex.informe) ops.push(sb.from('informes').insert({ paciente_id: PACIENTE, documento_id: doc.id, fecha, tipo: ex.informe.tipo || null, titulo: ex.informe.titulo, resumen: ex.informe.resumen, explicacion: ex.informe.explicacion || null, nivel: ex.informe.nivel === 'atencion' ? 'atencion' : 'ok' }));
    ops.push(sb.from('interpretaciones').insert({ paciente_id: PACIENTE, documento_id: doc.id, texto: ex.interpretacion }));
    ops.push(sb.from('documentos').update({ estado: 'confirmado', extraido: ex }).eq('id', doc.id));
    const out = await Promise.all(ops);
    const e = out.find((o) => o.error);
    if (e) { $('#g').disabled = false; return alert('No se pudo guardar: ' + e.error.message); }
    await cargar(); cerrar(); show('resumen');
  };
}

/* ---------- inicio ---------- */
document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => show(b.dataset.tab)));
$('#pdf').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) subir(f); };
let UID;
sb.auth.onAuthStateChange((ev, session) => {
  const id = session?.user?.id || null;
  if (ev === 'TOKEN_REFRESHED' || (ev !== 'INITIAL_SESSION' && id === UID)) return; // evita recargar al volver a la pestaña
  UID = id; $('#detail').hidden = true; arrancar(session);
});
