'use strict';
/* =========================================================
   Club Deportivo Zúñiga · CDZ Academy — Sistema de gestión
   Hecho por Olivion (olivionperu.com)

   API_URL vacío  -> modo DEMO: datos de ejemplo guardados en este navegador.
   API_URL lleno  -> usa Google Sheets como base de datos vía Apps Script
                     (pegar aquí la URL /exec de la implementación web).
   ========================================================= */
const API_URL = '';
const DEMO = !API_URL;

const CLUBS = {
  zuniga: { id: 'zuniga', nombre: 'Club Deportivo Zúñiga', corto: 'Zúñiga', logo: 'img/logo-zuniga.png', pref: 'Z', av: 'z' },
  cdz:    { id: 'cdz',    nombre: 'CDZ Academy',           corto: 'CDZ Academy', logo: 'img/logo-cdz.png', pref: 'C', av: 'c' }
};
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DOCS = [['dni','DNI del jugador'],['ficha','Ficha médica'],['autorizacion','Autorización del apoderado']];
const MEDIOS = ['Yape','Plin','Efectivo','Transferencia'];
const CAT_ING = ['Sponsor','Entradas','Inscripción','Venta de uniformes','Otros ingresos'];
const CAT_EGR = ['Alquiler de cancha','Árbitros','Implementos','Transporte','Uniformes','Otros gastos'];

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const fechaISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hoy = () => fechaISO(new Date());
const mesActual = () => hoy().slice(0, 7);
const mesDe = f => String(f || '').slice(0, 7);
const mesNombre = m => { const [y, mm] = m.split('-'); return MESES[+mm - 1] + ' ' + y; };
const sumarMes = (m, n) => { const [y, mm] = m.split('-').map(Number); const d = new Date(y, mm - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const fechaBonita = f => { if (!f) return ''; const [y, m, d] = String(f).slice(0, 10).split('-'); return `${+d} ${MESES[+m - 1].slice(0, 3).toLowerCase()} ${y}`; };
const soles = n => 'S/ ' + Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iniciales = n => String(n).split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const sum = (a, f) => a.reduce((t, x) => t + Number(f(x) || 0), 0);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6c2 .6 3.2 2.3 3.6 5.4"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  cash: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  report: '<path d="M14 3H6.5A2.5 2.5 0 0 0 4 5.5v13A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.6A8.4 8.4 0 1 1 21 11.5z"/>',
  receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  check: '<path d="M5 12l5 5 9-10"/>', clip: '<path d="M21 11l-8.6 8.6a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.3-2.3L16 7"/>'
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- estado ---------- */
let DB = { jugadores: [], pagos: [], movimientos: [], config: {} };
const S = {
  club: store.get('cdz-club') || 'zuniga',
  view: 'inicio', mes: mesActual(),
  q: '', cat: '', filtro: 'todos', caja: 'todos'
};
if (!['zuniga', 'cdz', 'todos'].includes(S.club)) S.club = 'zuniga';

/* ---------- API (demo local o Apps Script) ---------- */
const LS_DB = 'cdz-demo-db-v1', LS_SES = 'cdz-session';
const session = { get: () => store.get(LS_SES), set: v => store.set(LS_SES, v), clear: () => store.del(LS_SES) };

async function call(action, payload = {}) {
  const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ action, token: (session.get() || {}).token, ...payload }) });
  const j = await res.json();
  if (!j.ok) {
    if (j.error === 'auth') { session.clear(); showLogin('Su sesión expiró. Ingrese de nuevo.'); }
    throw new Error(j.error || 'Error del servidor');
  }
  return j.data;
}
const toB64 = file => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = ko; r.readAsDataURL(file); });
const persistLocal = () => store.set(LS_DB, DB);

const api = DEMO ? {
  login: async (u, c) => { await new Promise(r => setTimeout(r, 350)); if (u.trim().toLowerCase() !== 'admin' || c.trim() !== 'demo2026') throw new Error('Usuario o clave incorrectos'); return { token: 'demo' }; },
  getAll: async () => { let d = store.get(LS_DB); if (!d || !d.jugadores) { d = seed(); store.set(LS_DB, d); } return d; },
  upsert: async () => persistLocal(),
  remove: async () => persistLocal(),
  setConfig: async () => persistLocal(),
  upload: async (jid, tipo, file) => ({ nombre: file.name, url: '', fecha: hoy() })
} : {
  login: (u, c) => call('login', { usuario: u, clave: c }),
  getAll: () => call('getAll'),
  upsert: (table, row) => call('upsert', { table, row }),
  remove: (table, id) => call('remove', { table, id }),
  setConfig: (clave, valor) => call('setConfig', { clave, valor }),
  upload: async (jid, tipo, file) => call('upload', { jugadorId: jid, tipo, nombre: file.name, mime: file.type, data: await toB64(file) })
};

async function guardar(fn, msg = 'Guardado') {
  try { await fn(); toast(msg); }
  catch (e) { toast('No se pudo guardar: ' + e.message, true); await cargar(); }
  render();
}

/* ---------- consultas ---------- */
const enClub = (x, club = S.club) => club === 'todos' || x.club === club;
const jugadoresDe = (club = S.club) => DB.jugadores.filter(j => enClub(j, club));
const activos = (club = S.club) => jugadoresDe(club).filter(j => j.estado !== 'baja');
const pagoDe = (jid, mes) => DB.pagos.find(p => p.jugadorId === jid && p.mes === mes);
const cuota = club => Number(DB.config['cuota_' + club] || 0);
const jugador = id => DB.jugadores.find(j => j.id === id);
const categoria = j => j.nacimiento ? 'Cat. ' + String(j.nacimiento).slice(0, 4) : 'Sin categoría';
const docsOk = j => DOCS.filter(([k]) => j.docs && j.docs[k]).length;

function resumen(club, mes) {
  const js = activos(club);
  const deudores = js.filter(j => !pagoDe(j.id, mes));
  const pagos = DB.pagos.filter(p => p.mes === mes && enClub(p, club));
  const movs = DB.movimientos.filter(m => mesDe(m.fecha) === mes && enClub(m, club));
  const cobrado = sum(pagos, p => p.monto);
  const otros = sum(movs.filter(m => m.tipo === 'ingreso'), m => m.monto);
  const egresos = sum(movs.filter(m => m.tipo === 'egreso'), m => m.monto);
  return {
    jugadores: js.length, pagaron: js.length - deudores.length, deudores, pagos, movs,
    cobrado, otros, egresos, ingresos: cobrado + otros, saldo: cobrado + otros - egresos,
    porCobrar: sum(deudores, j => cuota(j.club))
  };
}

/* ---------- WhatsApp ---------- */
function waLink(tel, msg) {
  const t = String(tel || '').replace(/\D/g, '');
  const num = DEMO ? '' : (t.length === 9 ? '51' + t : t);   // en la demo no se usa el número para no escribir a nadie real
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}
const msgRecordatorio = (j, mes) => `Hola ${j.apoderado ? j.apoderado.split(' ')[0] : ''}, le saluda ${CLUBS[j.club].nombre} ⚽\nLe recordamos que la cuota de *${mesNombre(mes)}* de ${j.nombre} (${soles(cuota(j.club))}) está pendiente.\nPuede pagar por Yape, Plin o en efectivo. ¡Gracias!`;
const msgRecibo = (p, j) => `*${CLUBS[p.club].nombre}*\nRecibo N.° ${p.recibo}\n\nJugador: ${j ? j.nombre : ''}\nConcepto: Cuota ${mesNombre(p.mes)}\nMonto: ${soles(p.monto)}\nMedio: ${p.medio}\nFecha: ${fechaBonita(p.fecha)}\n\n¡Gracias por su pago! ⚽`;

/* ---------- UI base ---------- */
let toastT;
function toast(t, err) { const el = $('#toast'); el.textContent = t; el.className = 'toast show' + (err ? ' err' : ''); clearTimeout(toastT); toastT = setTimeout(() => el.className = 'toast', 2600); }

function openModal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; const f = m.querySelector('input:not([type=hidden]):not([type=radio]),select'); if (f && window.innerWidth > 700) f.focus(); }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; document.body.classList.remove('print-recibo'); document.body.dataset.club = S.club; }
const sheetHead = t => `<div class="sheet-h"><h2>${t}</h2><button class="icon-btn" data-act="close" aria-label="Cerrar">${ic('x')}</button></div>`;

const NAV = [['inicio', 'Inicio', 'home'], ['jugadores', 'Jugadores', 'users'], ['cuotas', 'Cuotas', 'card'], ['caja', 'Caja', 'cash'], ['reportes', 'Reportes', 'report']];

function monthPicker() {
  return `<div class="month no-print"><button data-act="mes" data-v="-1" aria-label="Mes anterior">${ic('left')}</button><b>${mesNombre(S.mes)}</b><button data-act="mes" data-v="1" aria-label="Mes siguiente">${ic('right')}</button></div>`;
}
const clubChip = x => S.club === 'todos' ? ` <span class="chip club">${CLUBS[x.club].corto}</span>` : '';
const avatar = j => `<div class="av ${CLUBS[j.club].av}">${esc(iniciales(j.nombre))}</div>`;

/* ---------- Login ---------- */
function showLogin(err = '') {
  document.body.dataset.club = 'zuniga';
  $('#root').innerHTML = `
  <div class="login"><form class="login-card" id="fLogin" autocomplete="on">
    <div class="login-logos"><img src="img/logo-zuniga.png" alt="Club Deportivo Zúñiga"><img src="img/logo-cdz.png" alt="CDZ Academy"></div>
    <h1>Sistema de gestión</h1>
    <p class="sub">Club Deportivo Zúñiga · CDZ Academy</p>
    ${DEMO ? '<div class="demo-hint"><b>Demo:</b> usuario <b>admin</b> · clave <b>demo2026</b>. Los datos son de ejemplo.</div>' : ''}
    <div class="f"><label for="u">Usuario</label><input id="u" name="u" autocomplete="username" required value="${DEMO ? 'admin' : ''}"></div>
    <div class="f"><label for="c">Clave</label><input id="c" name="c" type="password" autocomplete="current-password" required value="${DEMO ? 'demo2026' : ''}"></div>
    <button class="btn" type="submit">Ingresar</button>
    <div class="login-err" id="lErr">${esc(err)}</div>
    <div class="login-foot">Desarrollado por Olivion</div>
  </form></div>`;
}

/* ---------- Shell ---------- */
function render() {
  if (!session.get()) return showLogin();
  document.body.dataset.club = S.club;
  const club = S.club;
  const brandLogo = club === 'todos'
    ? `<div class="brand-logo duo"><img src="img/logo-zuniga.png" alt=""><img src="img/logo-cdz.png" alt=""></div>`
    : `<div class="brand-logo"><img src="${CLUBS[club].logo}" alt=""></div>`;
  const brandName = club === 'todos' ? 'Vista general' : CLUBS[club].nombre;
  const tab = (id, label, logo) => `<button class="club-tab" data-act="club" data-v="${id}" aria-pressed="${S.club === id}">${logo ? `<img src="${logo}" alt="">` : '<span class="dot"></span>'}${label}</button>`;
  const navBtns = NAV.map(([id, l, i]) => `<button data-act="view" data-v="${id}" ${S.view === id ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></button>`).join('');
  $('#root').innerHTML = `
  <header class="top"><div class="top-in">
    <div class="brand">${brandLogo}<div style="min-width:0"><b>${brandName}</b><small>${club === 'todos' ? 'Zúñiga + CDZ Academy' : 'Sistema de gestión'}</small></div></div>
    <nav class="clubs" aria-label="Elegir club">${tab('zuniga', 'Zúñiga', CLUBS.zuniga.logo)}${tab('cdz', 'CDZ Academy', CLUBS.cdz.logo)}${tab('todos', 'Ambos', '')}</nav>
    <button class="icon-btn" data-act="ajustes" aria-label="Ajustes" title="Ajustes">${ic('gear')}</button>
    <button class="icon-btn" data-act="logout" aria-label="Salir" title="Salir">${ic('out')}</button>
  </div></header>
  <div class="wrap"><nav class="side" aria-label="Secciones">${navBtns}</nav><main id="main">${view()}</main></div>
  <nav class="bnav" aria-label="Secciones">${navBtns}</nav>`;
}

function view() {
  const bar = DEMO ? `<div class="demo-bar">Demo con datos de ejemplo. Lo que cambie se guarda solo en este dispositivo. <button data-act="reset">Reiniciar demo</button></div>` : '';
  const v = { inicio: vInicio, jugadores: vJugadores, cuotas: vCuotas, caja: vCaja, reportes: vReportes }[S.view] || vInicio;
  return bar + v();
}

/* ---------- Inicio ---------- */
function vInicio() {
  const r = resumen(S.club, S.mes);
  const pct = r.jugadores ? Math.round(r.pagaron / r.jugadores * 100) : 0;
  const cmp = S.club === 'todos' ? `<div class="clubcmp">${Object.values(CLUBS).map(c => {
    const x = resumen(c.id, S.mes);
    return `<div class="card cc" data-act="club" data-v="${c.id}" role="button" tabindex="0"><img src="${c.logo}" alt=""><div class="meta"><h3>${c.nombre}</h3>
      <div><span class="sub">Cuotas</span><br><b>${x.pagaron}/${x.jugadores}</b></div><div><span class="sub">Por cobrar</span><br><b>${soles(x.porCobrar)}</b></div>
      <div><span class="sub">Ingresos</span><br><b>${soles(x.ingresos)}</b></div><div><span class="sub">Saldo</span><br><b>${soles(x.saldo)}</b></div></div></div>`;
  }).join('')}</div>` : '';
  const deud = r.deudores.slice(0, 6).map(j => `<div class="row">${avatar(j)}<div class="who"><div class="nm">${esc(j.nombre)}</div><div class="sub">${categoria(j)} · debe ${soles(cuota(j.club))}${clubChip(j)}</div></div>
      <div class="right"><a class="btn wa sm" target="_blank" rel="noopener" href="${waLink(j.telefono, msgRecordatorio(j, S.mes))}">${ic('chat')}Recordar</a></div></div>`).join('');
  const movs = ultimosMovs(r, 5);
  return `
  <div class="phead"><h1>Inicio</h1>${monthPicker()}</div>
  <div class="kpis">
    <div class="kpi main"><span>Cuotas pagadas</span><b>${r.pagaron} de ${r.jugadores}</b><div class="bar"><i style="width:${pct}%"></i></div><small>${pct}% del mes</small></div>
    <div class="kpi"><span>Por cobrar</span><b style="color:var(--bad)">${soles(r.porCobrar)}</b><small>${r.deudores.length} jugadores deben</small></div>
    <div class="kpi"><span>Ingresos del mes</span><b>${soles(r.ingresos)}</b><small>Egresos ${soles(r.egresos)}</small></div>
    <div class="kpi"><span>Saldo del mes</span><b style="color:${r.saldo >= 0 ? 'var(--ok)' : 'var(--bad)'}">${soles(r.saldo)}</b><small>Ingresos − egresos</small></div>
  </div>
  ${cmp}
  <div class="two">
    <div class="card"><h2>Deben este mes <a data-act="goDeben">Ver todos (${r.deudores.length})</a></h2>
      <div class="list">${deud || '<div class="empty">¡Todos están al día! 🎉</div>'}</div></div>
    <div class="card"><h2>Últimos movimientos <a data-act="view" data-v="caja">Ver caja</a></h2>
      <div class="list">${movs || '<div class="empty">Sin movimientos este mes.</div>'}</div></div>
  </div>`;
}

function ultimosMovs(r, n) {
  const items = [
    ...r.pagos.map(p => ({ fecha: p.fecha, tipo: 'ingreso', titulo: 'Cuota · ' + (jugador(p.jugadorId) || {}).nombre, sub: p.medio + ' · Recibo ' + p.recibo, monto: p.monto, club: p.club, pago: p.id })),
    ...r.movs.map(m => ({ fecha: m.fecha, tipo: m.tipo, titulo: m.categoria, sub: m.descripcion, monto: m.monto, club: m.club, mov: m.id }))
  ].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  return items.slice(0, n).map(movRow).join('');
}
function movRow(x) {
  const act = x.pago ? `data-act="recibo" data-id="${x.pago}"` : `data-act="editMov" data-id="${x.mov}"`;
  return `<div class="row tap" ${act} role="button" tabindex="0"><div class="av" style="background:${x.tipo === 'ingreso' ? 'var(--ok-bg)' : 'var(--bad-bg)'};color:${x.tipo === 'ingreso' ? 'var(--ok)' : 'var(--bad)'}">${x.tipo === 'ingreso' ? '+' : '−'}</div>
    <div class="who"><div class="nm">${esc(x.titulo)}</div><div class="sub">${fechaBonita(x.fecha)}${x.sub ? ' · ' + esc(x.sub) : ''}${clubChip(x)}</div></div>
    <div class="amt ${x.tipo === 'ingreso' ? 'in' : 'out'}">${x.tipo === 'ingreso' ? '+' : '−'}${soles(x.monto)}</div></div>`;
}

/* ---------- Jugadores ---------- */
function vJugadores() {
  const todos = jugadoresDe();
  const cats = [...new Set(todos.map(categoria))].sort();
  const q = S.q.trim().toLowerCase();
  const lista = todos
    .filter(j => !q || (j.nombre + ' ' + j.dni + ' ' + j.apoderado).toLowerCase().includes(q))
    .filter(j => !S.cat || categoria(j) === S.cat)
    .sort((a, b) => (a.estado === 'baja') - (b.estado === 'baja') || a.nombre.localeCompare(b.nombre));
  const rows = lista.map(j => {
    const p = pagoDe(j.id, mesActual());
    const est = j.estado === 'baja' ? '<span class="chip gray">De baja</span>' : p ? '<span class="chip ok">Al día</span>' : '<span class="chip bad">Debe</span>';
    return `<div class="row tap" data-act="verJug" data-id="${j.id}" role="button" tabindex="0">${avatar(j)}
      <div class="who"><div class="nm">${esc(j.nombre)}</div><div class="sub">${categoria(j)} · Docs ${docsOk(j)}/${DOCS.length}${clubChip(j)}</div></div>
      <div class="right">${est}</div></div>`;
  }).join('');
  return `
  <div class="phead"><h1>Jugadores <span class="sub" style="font-size:15px">(${activos().length} activos)</span></h1>
    <button class="btn" data-act="nuevoJug">${ic('plus')}Nuevo jugador</button></div>
  <div class="toolbar">
    <div class="search">${ic('search')}<input id="q" type="search" placeholder="Buscar por nombre, DNI o apoderado" value="${esc(S.q)}" aria-label="Buscar"></div>
    <select id="cat" aria-label="Categoría"><option value="">Todas las categorías</option>${cats.map(c => `<option ${c === S.cat ? 'selected' : ''}>${c}</option>`).join('')}</select>
  </div>
  <div class="card"><div class="list" id="jugList">${rows || '<div class="empty">No hay jugadores con ese filtro.</div>'}</div></div>`;
}

function formJugador(j) {
  const nuevo = !j;
  j = j || { club: S.club === 'todos' ? 'zuniga' : S.club, estado: 'activo' };
  openModal(`${sheetHead(nuevo ? 'Nuevo jugador' : 'Editar jugador')}
  <form id="fJug" data-id="${j.id || ''}">
    <div class="f"><label>Club</label><div class="seg">${Object.values(CLUBS).map(c => `<label><input type="radio" name="club" value="${c.id}" ${j.club === c.id ? 'checked' : ''}><span>${c.corto}</span></label>`).join('')}</div></div>
    <div class="f"><label for="jn">Nombre completo</label><input id="jn" name="nombre" required value="${esc(j.nombre)}"></div>
    <div class="f2">
      <div class="f"><label for="jd">DNI</label><input id="jd" name="dni" inputmode="numeric" maxlength="8" value="${esc(j.dni)}"></div>
      <div class="f"><label for="jf">Fecha de nacimiento</label><input id="jf" name="nacimiento" type="date" required value="${esc(j.nacimiento)}"></div>
    </div>
    <div class="f"><label for="ja">Apoderado</label><input id="ja" name="apoderado" value="${esc(j.apoderado)}"></div>
    <div class="f"><label for="jt">WhatsApp del apoderado</label><input id="jt" name="telefono" type="tel" inputmode="tel" placeholder="9XX XXX XXX" value="${esc(j.telefono)}"></div>
    ${nuevo ? '' : `<div class="f"><label>Estado</label><div class="seg"><label><input type="radio" name="estado" value="activo" ${j.estado !== 'baja' ? 'checked' : ''}><span>Activo</span></label><label><input type="radio" name="estado" value="baja" ${j.estado === 'baja' ? 'checked' : ''}><span>De baja</span></label></div></div>`}
    <div class="actions"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn" type="submit">Guardar</button></div>
  </form>`);
}

function verJugador(id) {
  const j = jugador(id); if (!j) return;
  const meses = Array.from({ length: 6 }, (_, i) => sumarMes(mesActual(), i - 5));
  const hist = meses.map(m => { const p = pagoDe(j.id, m); if (!p && m < mesDe(j.creado)) return `<span class="chip gray" title="Aún no inscrito">${MESES[+m.slice(5) - 1].slice(0, 3)} —</span>`; return `<span class="${p ? 'chip ok' : 'chip bad'}" title="${mesNombre(m)}">${MESES[+m.slice(5) - 1].slice(0, 3)} ${p ? '✓' : '✗'}</span>`; }).join('');
  const docs = DOCS.map(([k, l]) => {
    const d = j.docs && j.docs[k];
    return `<div class="doc"><div class="who"><div class="nm" style="font-size:14px">${l}</div><div class="sub">${d ? (d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.nombre)}</a>` : esc(d.nombre)) + ' · ' + fechaBonita(d.fecha) : 'Pendiente'}</div></div>
      ${d ? '<span class="chip ok">' + ic('check').replace('<svg', '<svg width="14" height="14"') + ' Entregado</span>' : ''}
      <label class="btn ghost sm">${ic('clip')}${d ? 'Cambiar' : 'Adjuntar'}<input type="file" hidden accept="image/*,application/pdf" data-up="${k}" data-id="${j.id}"></label></div>`;
  }).join('');
  const p = pagoDe(j.id, mesActual());
  openModal(`${sheetHead(esc(j.nombre))}
    <dl class="kv"><dt>Club</dt><dd>${CLUBS[j.club].nombre}</dd><dt>Categoría</dt><dd>${categoria(j)}</dd><dt>DNI</dt><dd>${esc(j.dni) || '—'}</dd>
    <dt>Nacimiento</dt><dd>${fechaBonita(j.nacimiento) || '—'}</dd><dt>Apoderado</dt><dd>${esc(j.apoderado) || '—'}</dd><dt>WhatsApp</dt><dd>${esc(j.telefono) || '—'}</dd>
    <dt>Estado</dt><dd>${j.estado === 'baja' ? 'De baja' : 'Activo'}</dd></dl>
    <div class="sec">Cuotas (últimos 6 meses)</div><div class="hist">${hist}</div>
    <div class="sec">Documentos</div><div class="docs">${docs}</div>
    <div class="actions" style="flex-wrap:wrap;margin-top:16px">
      ${p ? `<button class="btn ghost" data-act="recibo" data-id="${p.id}">${ic('receipt')}Ver recibo</button>` : (j.estado !== 'baja' ? `<button class="btn" data-act="cobrar" data-id="${j.id}">${ic('card')}Cobrar ${MESES[+mesActual().slice(5) - 1]}</button>` : '')}
      <button class="btn ghost" data-act="editJug" data-id="${j.id}">Editar datos</button>
    </div>`);
}

/* ---------- Cuotas ---------- */
function vCuotas() {
  const js = activos().slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
  const pag = js.filter(j => pagoDe(j.id, S.mes)), deb = js.filter(j => !pagoDe(j.id, S.mes));
  const q = S.q.trim().toLowerCase();
  const lista = (S.filtro === 'deben' ? deb : S.filtro === 'pagaron' ? pag : js).filter(j => !q || j.nombre.toLowerCase().includes(q));
  const rows = lista.map(j => {
    const p = pagoDe(j.id, S.mes);
    const right = p
      ? `<span class="chip ok">Pagó · ${esc(p.medio)}</span><button class="btn ghost sm" data-act="recibo" data-id="${p.id}" aria-label="Ver recibo">${ic('receipt')}<span class="hide-xs">Recibo</span></button>`
      : `<a class="btn wa sm" target="_blank" rel="noopener" href="${waLink(j.telefono, msgRecordatorio(j, S.mes))}" aria-label="Recordar por WhatsApp">${ic('chat')}</a><button class="btn sm" data-act="cobrar" data-id="${j.id}">Cobrar</button>`;
    return `<div class="row">${avatar(j)}<div class="who"><div class="nm">${esc(j.nombre)}</div><div class="sub">${categoria(j)} · ${p ? soles(p.monto) + ' el ' + fechaBonita(p.fecha) : 'debe ' + soles(cuota(j.club))}${clubChip(j)}</div></div><div class="right">${right}</div></div>`;
  }).join('');
  const r = resumen(S.club, S.mes);
  return `
  <div class="phead"><h1>Cuotas</h1>${monthPicker()}</div>
  <div class="kpis">
    <div class="kpi"><span>Pagaron</span><b style="color:var(--ok)">${pag.length}</b><small>${soles(r.cobrado)} cobrado</small></div>
    <div class="kpi"><span>Deben</span><b style="color:var(--bad)">${deb.length}</b><small>${soles(r.porCobrar)} por cobrar</small></div>
  </div>
  <div class="tabs" role="group" aria-label="Filtro">
    <button data-act="filtro" data-v="todos" aria-pressed="${S.filtro === 'todos'}">Todos (${js.length})</button>
    <button data-act="filtro" data-v="deben" aria-pressed="${S.filtro === 'deben'}">Deben (${deb.length})</button>
    <button data-act="filtro" data-v="pagaron" aria-pressed="${S.filtro === 'pagaron'}">Pagaron (${pag.length})</button>
  </div>
  <div class="toolbar">
    <div class="search">${ic('search')}<input id="q" type="search" placeholder="Buscar jugador" value="${esc(S.q)}" aria-label="Buscar"></div>
    ${deb.length ? `<button class="btn wa" data-act="recordarTodos">${ic('chat')}Recordar a los ${deb.length}</button>` : ''}
  </div>
  <div class="card"><div class="list">${rows || '<div class="empty">Nadie en esta lista.</div>'}</div></div>`;
}

function formPago(jid) {
  const j = jugador(jid);
  const mes = S.view === 'cuotas' ? S.mes : mesActual();
  openModal(`${sheetHead('Registrar pago')}
  <p class="sub" style="margin:-6px 0 14px">${esc(j.nombre)} · Cuota de <b>${mesNombre(mes)}</b></p>
  <form id="fPago" data-id="${jid}" data-mes="${mes}">
    <div class="f2">
      <div class="f"><label for="pm">Monto (S/)</label><input id="pm" name="monto" type="number" min="0" step="0.5" required value="${cuota(j.club)}"></div>
      <div class="f"><label for="pf">Fecha</label><input id="pf" name="fecha" type="date" required value="${hoy()}"></div>
    </div>
    <div class="f"><label>Medio de pago</label><div class="seg">${MEDIOS.map((m, i) => `<label><input type="radio" name="medio" value="${m}" ${i === 0 ? 'checked' : ''}><span>${m}</span></label>`).join('')}</div></div>
    <div class="actions"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn" type="submit">Registrar y ver recibo</button></div>
  </form>`);
}

function verRecibo(pid) {
  const p = DB.pagos.find(x => x.id === pid); if (!p) return;
  const j = jugador(p.jugadorId) || {}; const c = CLUBS[p.club];
  document.body.dataset.club = p.club;
  openModal(`${sheetHead('Recibo de pago')}
  <div class="recibo">
    <div class="rh"><img src="${c.logo}" alt=""><div><b>${c.nombre}</b><small>Recibo N.° ${esc(p.recibo)}</small></div></div>
    <dl class="kv" style="margin:0"><dt>Jugador</dt><dd>${esc(j.nombre)}</dd><dt>Categoría</dt><dd>${categoria(j)}</dd><dt>Concepto</dt><dd>Cuota ${mesNombre(p.mes)}</dd>
    <dt>Medio</dt><dd>${esc(p.medio)}</dd><dt>Fecha</dt><dd>${fechaBonita(p.fecha)}</dd></dl>
    <div class="monto"><span>MONTO PAGADO</span><b>${soles(p.monto)}</b></div>
    <div class="gracias">¡Gracias por su pago! ⚽</div>
  </div>
  <div class="actions" style="flex-wrap:wrap">
    <a class="btn wa" target="_blank" rel="noopener" href="${waLink(j.telefono, msgRecibo(p, j))}">${ic('chat')}Enviar por WhatsApp</a>
    <button class="btn ghost" data-act="printRecibo">${ic('print')}Imprimir / PDF</button>
    <button class="btn danger sm" data-act="anularPago" data-id="${p.id}" style="flex:none">Anular</button>
  </div>`);
}

function recordarTodos() {
  const deb = activos().filter(j => !pagoDe(j.id, S.mes));
  openModal(`${sheetHead('Recordar por WhatsApp')}
  <p class="sub" style="margin:-6px 0 10px">Toque cada botón: se abre WhatsApp con el mensaje listo para enviar.</p>
  <div class="list">${deb.map(j => `<div class="row">${avatar(j)}<div class="who"><div class="nm">${esc(j.nombre)}</div><div class="sub">${esc(j.apoderado || '')} · ${esc(j.telefono || '')}</div></div>
    <a class="btn wa sm" target="_blank" rel="noopener" href="${waLink(j.telefono, msgRecordatorio(j, S.mes))}" data-act="marcado">${ic('chat')}Enviar</a></div>`).join('')}</div>`);
}

/* ---------- Caja ---------- */
function vCaja() {
  const r = resumen(S.club, S.mes);
  const items = [];
  if (r.pagos.length && S.caja !== 'egreso') {
    const porClub = S.club === 'todos' ? Object.keys(CLUBS) : [S.club];
    porClub.forEach(c => { const ps = r.pagos.filter(p => p.club === c); if (ps.length) items.push({ fecha: S.mes + '-99', tipo: 'ingreso', titulo: `Cuotas de ${MESES[+S.mes.slice(5) - 1]}`, sub: `${ps.length} pagos`, monto: sum(ps, p => p.monto), club: c, cuotas: true }); });
  }
  r.movs.filter(m => S.caja === 'todos' || m.tipo === S.caja).forEach(m => items.push({ fecha: m.fecha, tipo: m.tipo, titulo: m.categoria, sub: m.descripcion, monto: m.monto, club: m.club, mov: m.id }));
  items.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const rows = items.map(x => x.cuotas
    ? `<div class="row tap" data-act="filtroCuotas" role="button" tabindex="0"><div class="av" style="background:var(--ok-bg);color:var(--ok)">+</div><div class="who"><div class="nm">${x.titulo}</div><div class="sub">${x.sub} · automático${clubChip(x)}</div></div><div class="amt in">+${soles(x.monto)}</div></div>`
    : movRow(x)).join('');
  const egr = r.movs.filter(m => m.tipo === 'egreso');
  const porCat = CAT_EGR.map(c => [c, sum(egr.filter(m => m.categoria === c), m => m.monto)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...porCat.map(x => x[1]));
  return `
  <div class="phead"><h1>Ingresos y egresos</h1>${monthPicker()}</div>
  <div class="kpis">
    <div class="kpi"><span>Ingresos</span><b style="color:var(--ok)">${soles(r.ingresos)}</b><small>Cuotas ${soles(r.cobrado)} + otros ${soles(r.otros)}</small></div>
    <div class="kpi"><span>Egresos</span><b style="color:var(--bad)">${soles(r.egresos)}</b><small>${egr.length} gastos</small></div>
    <div class="kpi main"><span>Saldo del mes</span><b>${soles(r.saldo)}</b><small>Ingresos − egresos</small></div>
    <div class="kpi"><span>Por cobrar aún</span><b>${soles(r.porCobrar)}</b><small>${r.deudores.length} cuotas</small></div>
  </div>
  <div class="toolbar" style="justify-content:space-between">
    <div class="tabs" style="margin:0" role="group" aria-label="Filtro">
      <button data-act="caja" data-v="todos" aria-pressed="${S.caja === 'todos'}">Todo</button>
      <button data-act="caja" data-v="ingreso" aria-pressed="${S.caja === 'ingreso'}">Ingresos</button>
      <button data-act="caja" data-v="egreso" aria-pressed="${S.caja === 'egreso'}">Egresos</button>
    </div>
    <div class="btns"><button class="btn" style="background:var(--ok)" data-act="nuevoMov" data-v="ingreso">${ic('plus')}Ingreso</button><button class="btn" style="background:var(--bad)" data-act="nuevoMov" data-v="egreso">${ic('plus')}Egreso</button></div>
  </div>
  <div class="two">
    <div class="card"><h2>Movimientos</h2><div class="list">${rows || '<div class="empty">Sin movimientos.</div>'}</div></div>
    <div class="card"><h2>¿En qué se gastó?</h2><div class="catbars">${porCat.map(([c, v]) => `<div class="cb"><span>${c}</span><span><i style="width:${v / max * 100}%"></i></span><b>${soles(v)}</b></div>`).join('') || '<div class="empty">Sin egresos este mes.</div>'}</div></div>
  </div>`;
}

function formMov(tipo, m) {
  const nuevo = !m;
  m = m || { tipo, club: S.club === 'todos' ? 'zuniga' : S.club, fecha: S.mes === mesActual() ? hoy() : S.mes + '-01' };
  const cats = m.tipo === 'ingreso' ? CAT_ING : CAT_EGR;
  openModal(`${sheetHead((nuevo ? 'Nuevo ' : 'Editar ') + (m.tipo === 'ingreso' ? 'ingreso' : 'egreso'))}
  <form id="fMov" data-id="${m.id || ''}" data-tipo="${m.tipo}">
    <div class="f"><label>Club</label><div class="seg">${Object.values(CLUBS).map(c => `<label><input type="radio" name="club" value="${c.id}" ${m.club === c.id ? 'checked' : ''}><span>${c.corto}</span></label>`).join('')}</div></div>
    <div class="f"><label for="mc">Categoría</label><select id="mc" name="categoria">${cats.map(c => `<option ${c === m.categoria ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="f"><label for="md">Descripción</label><input id="md" name="descripcion" placeholder="${m.tipo === 'ingreso' ? 'Ej. Sponsor Bodega Don Lucho' : 'Ej. Árbitro partido vs. Alianza Chorrillos'}" value="${esc(m.descripcion)}"></div>
    <div class="f2">
      <div class="f"><label for="mm">Monto (S/)</label><input id="mm" name="monto" type="number" min="0" step="0.5" required value="${esc(m.monto)}"></div>
      <div class="f"><label for="mf">Fecha</label><input id="mf" name="fecha" type="date" required value="${esc(m.fecha)}"></div>
    </div>
    <div class="actions">${nuevo ? '<button type="button" class="btn ghost" data-act="close">Cancelar</button>' : `<button type="button" class="btn danger" data-act="borrarMov" data-id="${m.id}">Eliminar</button>`}<button class="btn" type="submit">Guardar</button></div>
  </form>`);
}

/* ---------- Reportes ---------- */
function vReportes() {
  const clubes = S.club === 'todos' ? ['zuniga', 'cdz'] : [S.club];
  const filas = clubes.map(c => [CLUBS[c].nombre, resumen(c, S.mes)]);
  if (clubes.length > 1) filas.push(['Total', resumen('todos', S.mes)]);
  const tr = ([n, r], i) => `<tr class="${n === 'Total' ? 'tot' : ''}"><td>${n}</td><td>${r.pagaron}/${r.jugadores}</td><td>${soles(r.cobrado)}</td><td>${soles(r.porCobrar)}</td><td>${soles(r.otros)}</td><td>${soles(r.egresos)}</td><td><b>${soles(r.saldo)}</b></td></tr>`;
  const r = resumen(S.club, S.mes);
  const deud = r.deudores.map(j => `<tr><td>${esc(j.nombre)}${clubChip(j)}</td><td>${categoria(j)}</td><td>${esc(j.apoderado || '')}</td><td>${soles(cuota(j.club))}</td></tr>`).join('');
  const logos = S.club === 'todos' ? '<img src="img/logo-zuniga.png" alt=""><img src="img/logo-cdz.png" alt="">' : `<img src="${CLUBS[S.club].logo}" alt="">`;
  return `
  <div class="phead"><h1>Reportes</h1>${monthPicker()}</div>
  <div class="btns no-print" style="margin-bottom:14px">
    <button class="btn" data-act="excel">${ic('down')}Descargar Excel</button>
    <button class="btn ghost" data-act="pdf">${ic('print')}Imprimir / PDF</button>
  </div>
  <div class="rep-head">${logos}<div><b style="font-size:18px">Reporte mensual · ${mesNombre(S.mes)}</b><div class="sub">${S.club === 'todos' ? 'Club Deportivo Zúñiga y CDZ Academy' : CLUBS[S.club].nombre} · generado el ${fechaBonita(hoy())}</div></div></div>
  <div class="card" style="margin-bottom:14px"><h2>Resumen del mes</h2><div class="tablewrap"><table class="rep">
    <thead><tr><th>Club</th><th>Cuotas</th><th>Cobrado</th><th>Por cobrar</th><th>Otros ingresos</th><th>Egresos</th><th>Saldo</th></tr></thead>
    <tbody>${filas.map(tr).join('')}</tbody></table></div></div>
  <div class="card"><h2>Cuotas pendientes (${r.deudores.length})</h2><div class="tablewrap"><table class="rep">
    <thead><tr><th>Jugador</th><th>Categoría</th><th>Apoderado</th><th>Monto</th></tr></thead>
    <tbody>${deud || '<tr><td colspan="4" class="empty">Sin deudas este mes.</td></tr>'}</tbody></table></div></div>`;
}

function exportarExcel() {
  if (!window.XLSX) return toast('El generador de Excel aún está cargando, intente de nuevo.', true);
  const clubes = S.club === 'todos' ? ['zuniga', 'cdz'] : [S.club];
  const wb = XLSX.utils.book_new();
  const res = clubes.map(c => { const r = resumen(c, S.mes); return { Club: CLUBS[c].nombre, Jugadores: r.jugadores, Pagaron: r.pagaron, Deben: r.deudores.length, 'Cobrado (S/)': r.cobrado, 'Por cobrar (S/)': r.porCobrar, 'Otros ingresos (S/)': r.otros, 'Egresos (S/)': r.egresos, 'Saldo (S/)': r.saldo }; });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(res), 'Resumen');
  const cuotas = activos().map(j => { const p = pagoDe(j.id, S.mes); return { Club: CLUBS[j.club].nombre, Jugador: j.nombre, Categoría: categoria(j), Apoderado: j.apoderado, WhatsApp: j.telefono, Estado: p ? 'Pagó' : 'Debe', 'Monto (S/)': p ? Number(p.monto) : cuota(j.club), Fecha: p ? p.fecha : '', Medio: p ? p.medio : '', Recibo: p ? p.recibo : '' }; });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cuotas), 'Cuotas');
  const movs = DB.movimientos.filter(m => mesDe(m.fecha) === S.mes && enClub(m)).sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map(m => ({ Club: CLUBS[m.club].nombre, Fecha: m.fecha, Tipo: m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', Categoría: m.categoria, Descripción: m.descripcion, 'Monto (S/)': Number(m.monto) }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(movs.length ? movs : [{ Nota: 'Sin movimientos' }]), 'Ingresos y egresos');
  const nombre = (S.club === 'todos' ? 'Zuniga-CDZ' : S.club === 'cdz' ? 'CDZ-Academy' : 'Club-Zuniga') + '-reporte-' + S.mes + '.xlsx';
  XLSX.writeFile(wb, nombre);
  toast('Excel descargado');
}

function ajustes() {
  openModal(`${sheetHead('Ajustes')}
  <form id="fAjustes">
    <div class="sec" style="margin-top:0">Cuota mensual</div>
    <div class="f2">${Object.values(CLUBS).map(c => `<div class="f"><label for="cu_${c.id}">${c.corto} (S/)</label><input id="cu_${c.id}" name="cuota_${c.id}" type="number" min="0" step="0.5" value="${cuota(c.id)}"></div>`).join('')}</div>
    <p class="sub" style="margin-bottom:12px">${DEMO ? 'En la versión final, los datos se guardan en una hoja de Google Sheets del club, con copia de seguridad.' : 'Los datos se guardan en la hoja de Google Sheets del club.'}</p>
    <div class="actions"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn" type="submit">Guardar</button></div>
  </form>`);
}

/* ---------- Eventos ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el) { if (e.target.id === 'modal') closeModal(); return; }
  const { act, v, id } = el.dataset;
  switch (act) {
    case 'close': closeModal(); render(); break;
    case 'view': S.view = v; S.q = ''; window.scrollTo(0, 0); render(); break;
    case 'club': S.club = v; store.set('cdz-club', v); S.cat = ''; render(); break;
    case 'mes': S.mes = sumarMes(S.mes, +v); render(); break;
    case 'filtro': S.filtro = v; render(); break;
    case 'caja': S.caja = v; render(); break;
    case 'goDeben': S.view = 'cuotas'; S.filtro = 'deben'; render(); break;
    case 'filtroCuotas': S.view = 'cuotas'; S.filtro = 'pagaron'; render(); break;
    case 'nuevoJug': formJugador(); break;
    case 'editJug': formJugador(jugador(id)); break;
    case 'verJug': verJugador(id); break;
    case 'cobrar': formPago(id); break;
    case 'recibo': verRecibo(id); break;
    case 'printRecibo': document.body.classList.add('print-recibo'); window.print(); setTimeout(() => document.body.classList.remove('print-recibo'), 500); break;
    case 'recordarTodos': recordarTodos(); break;
    case 'marcado': el.textContent = 'Abierto ✓'; el.classList.remove('wa'); el.classList.add('ghost'); break;
    case 'nuevoMov': formMov(v); break;
    case 'editMov': formMov(null, DB.movimientos.find(m => m.id === id)); break;
    case 'borrarMov':
      if (!confirm('¿Eliminar este movimiento?')) return;
      DB.movimientos = DB.movimientos.filter(m => m.id !== id); closeModal();
      guardar(() => api.remove('movimientos', id), 'Movimiento eliminado'); break;
    case 'anularPago':
      if (!confirm('¿Anular este pago? La cuota volverá a figurar como pendiente.')) return;
      DB.pagos = DB.pagos.filter(p => p.id !== id); closeModal();
      guardar(() => api.remove('pagos', id), 'Pago anulado'); break;
    case 'excel': exportarExcel(); break;
    case 'pdf': window.print(); break;
    case 'ajustes': ajustes(); break;
    case 'logout': session.clear(); showLogin(); break;
    case 'reset':
      if (!confirm('¿Volver a los datos de ejemplo? Se perderán los cambios hechos en la demo.')) return;
      store.del(LS_DB); await cargar(); render(); toast('Demo reiniciada'); break;
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) { closeModal(); render(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') {
    S.q = e.target.value; const pos = e.target.selectionStart;
    $('#main').innerHTML = view(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos);
  }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'cat') { S.cat = e.target.value; render(); }
  if (e.target.dataset.up) {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) return toast('El archivo pesa más de 5 MB', true);
    const j = jugador(e.target.dataset.id); toast('Subiendo…');
    try {
      const doc = await api.upload(j.id, e.target.dataset.up, f);
      j.docs = { ...(j.docs || {}), [e.target.dataset.up]: doc };
      await api.upsert('jugadores', j); toast('Documento guardado'); verJugador(j.id); render();
    } catch (err) { toast('No se pudo subir: ' + err.message, true); }
  }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  if (f.id === 'fLogin') {
    const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Ingresando…';
    try { const r = await api.login(d.u, d.c); session.set({ token: r.token }); await cargar(); render(); }
    catch (err) { $('#lErr').textContent = err.message; btn.disabled = false; btn.textContent = 'Ingresar'; }
    return;
  }
  if (f.id === 'fJug') {
    let j = jugador(f.dataset.id);
    const datos = { club: d.club, nombre: d.nombre.trim(), dni: d.dni.trim(), nacimiento: d.nacimiento, apoderado: d.apoderado.trim(), telefono: d.telefono.replace(/\s/g, ''), estado: d.estado || (j ? j.estado : 'activo') };
    datos.categoria = categoria(datos);
    if (j) Object.assign(j, datos); else { j = { id: uid(), docs: {}, creado: hoy(), ...datos }; DB.jugadores.push(j); }
    closeModal(); await guardar(() => api.upsert('jugadores', j), 'Jugador guardado');
    return;
  }
  if (f.id === 'fPago') {
    const j = jugador(f.dataset.id);
    const n = Math.max(0, ...DB.pagos.filter(p => p.club === j.club).map(p => +String(p.recibo).split('-')[1] || 0)) + 1;
    const p = { id: uid(), club: j.club, jugadorId: j.id, mes: f.dataset.mes, monto: Number(d.monto), fecha: d.fecha, medio: d.medio, recibo: CLUBS[j.club].pref + '-' + String(n).padStart(4, '0'), creado: hoy() };
    DB.pagos.push(p);
    await guardar(() => api.upsert('pagos', p), 'Pago registrado');
    verRecibo(p.id);
    return;
  }
  if (f.id === 'fMov') {
    let m = DB.movimientos.find(x => x.id === f.dataset.id);
    const datos = { club: d.club, tipo: f.dataset.tipo, categoria: d.categoria, descripcion: d.descripcion.trim(), monto: Number(d.monto), fecha: d.fecha };
    if (m) Object.assign(m, datos); else { m = { id: uid(), creado: hoy(), ...datos }; DB.movimientos.push(m); }
    closeModal(); await guardar(() => api.upsert('movimientos', m), 'Movimiento guardado');
    return;
  }
  if (f.id === 'fAjustes') {
    for (const c of Object.keys(CLUBS)) DB.config['cuota_' + c] = Number(d['cuota_' + c]);
    closeModal();
    await guardar(async () => { for (const c of Object.keys(CLUBS)) await api.setConfig('cuota_' + c, DB.config['cuota_' + c]); }, 'Ajustes guardados');
  }
});

/* ---------- Datos de ejemplo ---------- */
function seed() {
  let s = 20261130; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const NOM = ['Mateo', 'Thiago', 'Santiago', 'Sebastián', 'Gael', 'Liam', 'Dylan', 'Adrián', 'Joaquín', 'Fabricio', 'Diego', 'Leonardo', 'Alessandro', 'Matías', 'Valentino', 'Rodrigo', 'Piero', 'André', 'Jhair', 'Luciano', 'Bruno', 'Gabriel', 'Ian', 'Facundo', 'Renato', 'Josué'];
  const APE = ['Quispe', 'Flores', 'Huamán', 'Rojas', 'Mendoza', 'García', 'Chávez', 'Ramos', 'Vargas', 'Torres', 'Castillo', 'Salazar', 'Paredes', 'Cárdenas', 'Ríos', 'Gutiérrez', 'Espinoza', 'Reyes', 'Medina', 'Alvarado', 'Ccori', 'Mamani'];
  const APO = ['Rosa', 'Carmen', 'Luis', 'Jorge', 'María', 'Ana', 'Carlos', 'Julia', 'Pedro', 'Silvia', 'Miguel', 'Patricia', 'Elena', 'Víctor'];
  const db = { jugadores: [], pagos: [], movimientos: [], config: { cuota_zuniga: 80, cuota_cdz: 100 } };
  const cur = mesActual(), meses = [-3, -2, -1, 0].map(n => sumarMes(cur, n));
  const yearNow = +cur.slice(0, 4);
  const plan = { zuniga: { n: 18, desde: yearNow - 14, hasta: yearNow - 10 }, cdz: { n: 14, desde: yearNow - 10, hasta: yearNow - 6 } };
  const usados = new Set();
  for (const [club, cfg] of Object.entries(plan)) {
    for (let i = 0; i < cfg.n; i++) {
      let nombre; do { nombre = `${pick(NOM)} ${pick(APE)} ${pick(APE)}`; } while (usados.has(nombre)); usados.add(nombre);
      const ap = nombre.split(' ')[1];
      const anio = cfg.desde + Math.floor(rnd() * (cfg.hasta - cfg.desde + 1));
      const docs = {}; DOCS.forEach(([k, l]) => { if (rnd() < .72) docs[k] = { nombre: `${k}-${ap.toLowerCase()}.pdf`, url: '', fecha: sumarMes(cur, -3) + '-0' + (1 + Math.floor(rnd() * 8)) }; });
      const j = { id: club + '-' + (i + 1), club, nombre, dni: String(70000000 + Math.floor(rnd() * 9999999)), nacimiento: `${anio}-${pad(1 + Math.floor(rnd() * 12))}-${pad(1 + Math.floor(rnd() * 28))}`, apoderado: `${pick(APO)} ${ap}`, telefono: '9' + String(Math.floor(rnd() * 1e8)).padStart(8, '0'), estado: i === cfg.n - 1 ? 'baja' : 'activo', docs, creado: meses[0] + '-01' };
      j.categoria = categoria(j);
      db.jugadores.push(j);
    }
  }
  const hoyD = +hoy().slice(8, 10);
  const rec = { zuniga: 0, cdz: 0 };
  meses.forEach(m => {
    const actual = m === cur;
    db.jugadores.filter(j => j.estado !== 'baja').forEach(j => {
      if (rnd() < (actual ? .55 : .9)) {
        const dia = actual ? 1 + Math.floor(rnd() * Math.max(1, hoyD)) : 1 + Math.floor(rnd() * 15);
        rec[j.club]++;
        db.pagos.push({ id: 'p-' + j.id + '-' + m, club: j.club, jugadorId: j.id, mes: m, monto: db.config['cuota_' + j.club], fecha: `${m}-${pad(dia)}`, medio: pick(['Yape', 'Yape', 'Yape', 'Plin', 'Efectivo', 'Transferencia']), recibo: CLUBS[j.club].pref + '-' + String(rec[j.club]).padStart(4, '0'), creado: `${m}-${pad(dia)}` });
      }
    });
    const lim = actual ? Math.max(1, hoyD) : 28;
    const dd = () => `${m}-${pad(1 + Math.floor(rnd() * lim))}`;
    const mov = (club, tipo, categoria, descripcion, monto) => db.movimientos.push({ id: uid() + Math.floor(rnd() * 1e6), club, tipo, categoria, descripcion, monto, fecha: dd(), creado: m + '-01' });
    mov('zuniga', 'egreso', 'Alquiler de cancha', 'Cancha sintética · 8 turnos', 480);
    mov('zuniga', 'egreso', 'Árbitros', 'Partidos de liga distrital', 150);
    mov('zuniga', 'ingreso', 'Sponsor', 'Ferretería El Progreso', 300);
    mov('cdz', 'egreso', 'Alquiler de cancha', 'Cancha municipal · 6 turnos', 360);
    mov('cdz', 'ingreso', 'Sponsor', 'Panadería Santa Rosa', 200);
    if (rnd() < .7) mov('zuniga', 'egreso', 'Implementos', 'Pelotas N.° 5 y conos', 220);
    if (rnd() < .6) mov('cdz', 'egreso', 'Implementos', 'Petos y pelotas N.° 4', 160);
    if (rnd() < .6) mov('zuniga', 'ingreso', 'Entradas', 'Partido amistoso', 180);
    if (rnd() < .5) mov('zuniga', 'egreso', 'Transporte', 'Movilidad a torneo', 120);
    if (rnd() < .5) mov('cdz', 'ingreso', 'Inscripción', 'Nuevos alumnos', 150);
    if (rnd() < .4) mov('cdz', 'egreso', 'Árbitros', 'Festival de menores', 80);
  });
  return db;
}

/* ---------- Arranque ---------- */
async function cargar() {
  const d = await api.getAll();
  DB = { jugadores: d.jugadores || [], pagos: d.pagos || [], movimientos: d.movimientos || [], config: d.config || {} };
  DB.jugadores.forEach(j => { if (typeof j.docs === 'string') { try { j.docs = JSON.parse(j.docs || '{}'); } catch (e) { j.docs = {}; } } j.docs = j.docs || {}; });
}
(async function boot() {
  if (!session.get()) return showLogin();
  try { await cargar(); render(); }
  catch (e) { session.clear(); showLogin('No se pudo cargar: ' + e.message); }
})();
