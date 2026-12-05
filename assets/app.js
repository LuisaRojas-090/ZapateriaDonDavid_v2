// Tema + datos de EJEMPLO + piezas compartidas (demo; en la versión funcional los datos vienen de MySQL)
tailwind.config = {
    theme: {
        extend: {
            colors: {
                don: { fondo: '#F5F1E8', claro: '#FAF8F2', borde: '#DDD5C2', input: '#CFC6B0', beige: '#E9E1CC' },
                amber: { 50: '#F5F1E8', 100: '#E9E1CC', 200: '#C5A365', 300: '#C5A365', 400: '#7FA7BD', 600: '#2E6A8A', 700: '#1F4F6B', 800: '#173B50', 900: '#0F2A3A', 950: '#0A1D29' }
            }
        }
    }
};
const SUC = ['Don David', 'El Inge', 'Her-Vaz'];
const ANTICIPO_PCT = 15, ANTICIPO_MIN_PCT = 10; // anticipo sugerido 15%, mínimo aceptado 10%
const PLAZO = 30, PLAZO_MAX = 60; // días: 1 mes, máximo 2
const WHATSAPP = '';       // pendiente: número de la sucursal
// s = tallas con existencia en [Don David, El Inge, Her-Vaz]
const P = [
    { sku: 'DD-1045', n: 'Mocasín Piel Clásico', c: 'Casual', g: 'Caballero', p: 899, m: 'Piel vacuno', t: [25, 26, 27, 28, 29], s: [[25, 26, 27, 28], [26, 27], [25, 28]], top: 1 },
    { sku: 'DD-1067', n: 'Bota Industrial Piel Nubuck', c: 'Trabajo', g: 'Caballero', p: 1199, m: 'Piel nubuck', t: [25, 26, 27, 28, 29, 30], s: [[26, 27, 28, 29], [25, 27], []], top: 1 },
    { sku: 'DD-1110', n: 'Bota Roper Piel Miel', c: 'Vaquera', g: 'Caballero', p: 1299, m: 'Piel vacuno', t: [25, 26, 27, 28, 29, 30], s: [[27, 28], [26, 27, 28, 29], [28, 30]], top: 1 },
    { sku: 'DD-1120', n: 'Bota Cincelada con Girasoles', c: 'Vaquera', g: 'Dama', p: 1450, m: 'Piel labrada', t: [22, 23, 24, 25, 26], s: [[23, 24], [22, 25], [24, 26]] },
    { sku: 'DD-1130', n: 'Bota Vaquera Grabado Avestruz', c: 'Vaquera', g: 'Dama', p: 1399, m: 'Piel labrada', t: [22, 23, 24, 25, 26], s: [[], [], []] },
    { sku: 'DD-1140', n: 'Botín Rodeo Punta Cuadrada', c: 'Vaquera', g: 'Dama', p: 1250, m: 'Piel graso', t: [22, 23, 24, 25, 26, 27], s: [[23, 24, 25], [26, 27], []] },
    { sku: 'DD-1201', n: 'Guarache Tradicional Bordado', c: 'Guarache', g: 'Dama', p: 650, m: 'Piel natural', t: [22, 23, 24, 25, 26], s: [[22, 23, 24], [25], [23, 24, 25, 26]] },
    { sku: 'DD-1202', n: 'Guarache Clásico Tiras Cruzadas', c: 'Guarache', g: 'Dama', p: 749, m: 'Piel natural', t: [22, 23, 24, 25, 26, 27], s: [[23, 24], [], [25, 26, 27]] },
    { sku: 'DD-1301', n: 'Tenis de Fútbol Rápido', c: 'Fútbol', g: 'Unisex', p: 749, m: 'Sintético', t: [23, 24, 25, 26, 27, 28], s: [[24, 26], [], [25]] }];
const $ = id => document.getElementById(id), $$ = n => '$' + n.toLocaleString('es-MX'), hay = p => p.s.some((a, i) => act(i) && a.length > 0);
const ant = (p, c = 1) => Math.round(p * c * ANTICIPO_PCT / 100), DIA = 864e5;
const imgS = sku => { try { const a = JSON.parse(localStorage.getItem('imgs') || '{}')[sku] || []; return [0, 1, 2, 3].map(i => a[i] || '') } catch (e) { return ['', '', '', ''] } }; // 4 ranuras: principal + 3 miniaturas (se suben en Inventario, solo admin)
const imgs = sku => imgS(sku).filter(Boolean);
const ls = () => JSON.parse(localStorage.getItem('apartados') || '[]'), gd = a => localStorage.setItem('apartados', JSON.stringify(a));
const est = a => (['Registrada', 'WhatsApp abierto', 'Confirmada', 'Apartado'].includes(a.estado) && Date.now() > a.lim) ? 'Vencido' : a.estado;
const COL = { Registrada: 'bg-stone-200 text-stone-900', 'WhatsApp abierto': 'bg-stone-200 text-stone-900', Confirmada: 'bg-sky-100 text-sky-900', Apartado: 'bg-emerald-100 text-emerald-900', Recogido: 'bg-emerald-200 text-emerald-950', Cancelado: 'bg-red-100 text-red-900', Vencido: 'bg-red-100 text-red-900' };
const pill = e => `<span class="text-xs font-semibold px-2.5 py-1 rounded-full ${COL[e]}">${e}</span>`;
// Tarjeta: en computadora la info extra aparece al pasar el cursor; en táctil con el botón ⓘ
const card = p => {
    const ok = hay(p), d = SUC.filter((s, i) => act(i) && p.s[i].length).join(', ') || 'Sin existencia';
    return `<article class="group bg-white rounded-2xl border border-don-borde overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col min-w-0">
    <div class="relative h-40 bg-don-claro flex items-center justify-center text-xs text-stone-600 overflow-hidden">${imgs(p.sku)[0] ? `<img src="${imgs(p.sku)[0]}" alt="" class="absolute inset-0 w-full h-full object-cover">` : 'Sin imagen'}${p.top ? '<span class="absolute top-2 left-2 bg-amber-200 text-amber-950 text-[11px] font-bold px-2 py-0.5 rounded-full">Más vendido</span>' : ''}
        <button type="button" aria-label="Más información" onclick="this.nextElementSibling.classList.toggle('opacity-100')" class="absolute top-2 right-2 z-10 w-9 h-9 rounded-full bg-white/95 text-amber-900 font-bold shadow">ⓘ</button>
        <div class="pointer-events-none absolute inset-0 bg-amber-900/95 text-white p-3 text-xs space-y-1 opacity-0 group-hover:opacity-100 transition"><p class="font-bold">${p.n}</p><p>Material: ${p.m}</p><p>Disponible en: ${d}</p></div></div>
    <a href="detalle.html?sku=${p.sku}" class="p-4 flex-1 block"><p class="text-xs font-semibold text-amber-800 uppercase">${p.b} · ${p.c} · ${p.g}</p><h3 class="font-bold text-sm mt-0.5">${p.n}</h3><p class="font-bold text-amber-900 mt-1">${$$(p.p)}</p>
    <span class="inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded ${ok ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}">${ok ? '● Disponible' : '● Agotado'}</span></a></article>`
};
// Estructura pública: barra superior + barra inferior en móvil
function shell(a) {
    const L = (h, t, k) => `<a href="${h}" class="${k == a ? 'text-amber-200 border-b-2 border-amber-200' : 'text-amber-50 hover:text-amber-200'} py-1">${t}</a>`;
    $('cab').className = 'bg-amber-800 border-b-2 border-amber-200 sticky top-0 z-40';
    $('cab').innerHTML = `<div class="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between gap-3"><a href="inicio.html"><img src="assets/logo.png" alt="Zapatería Don David" class="h-10 w-auto"></a>
    <nav class="hidden md:flex items-center gap-6 text-sm font-medium">${L('inicio.html', 'Inicio', 'i')}${L('catalogo.html', 'Catálogo', 'c')}${L('mis-apartados.html', 'Mis apartados', 'm')}</nav>
    ${sesion()}</div>`;
    const T = (h, i, t, k) => `<a href="${h}" class="flex-1 flex flex-col items-center py-2 text-[11px] ${k == a ? 'text-amber-800 font-bold' : 'text-stone-600'}"><span class="text-lg">${i}</span>${t}</a>`;
    document.body.insertAdjacentHTML('beforeend', `<nav class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-don-borde flex">${T('inicio.html', '🏠', 'Inicio', 'i')}${T('catalogo.html', '👢', 'Catálogo', 'c')}${T('mis-apartados.html', '📋', 'Apartados', 'm')}${T('inicio_sesion.html', '👤', 'Cuenta', 'u')}</nav>`);
}

// ================= DEMO: marcas, sucursales, roles, clientes =================
const JL = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const MARCAS = ['Yukon', 'Duran', 'Cheyenne', 'El Cubilete']; // la empresa maneja más; solo estas en la demo
const MARCA = { 'DD-1110': 'Yukon', 'DD-1120': 'Yukon', 'DD-1130': 'Yukon', 'DD-1067': 'Duran', 'DD-1140': 'Duran', 'DD-1045': 'Duran', 'DD-1201': 'Cheyenne', 'DD-1202': 'Cheyenne', 'DD-1301': 'El Cubilete' }; // asignación de EJEMPLO
P.forEach(p => p.b = MARCA[p.sku] || 'Don David');
JL('sucs_extra', []).forEach(n => { if (!SUC.includes(n)) SUC.push(n) });
// Productos agregados desde Inventario y cambios de datos (precio, categoría, etc.)
JL('prod_extra', []).forEach(x => { if (!P.some(p => p.sku == x.sku)) P.push({ ...x, s: [] }) });
const OV = JL('ov', {}); P.forEach(p => Object.assign(p, OV[p.sku] || {}));
// Existencias por talla: STK[sku][sucursal][talla]=pares. Cantidades iniciales = EJEMPLO inventado para la demo.
const STK = JL('stk', {});
P.forEach(p => { const o = STK[p.sku] = STK[p.sku] || {}; SUC.forEach((n, i) => { if (!o[n]) { o[n] = {}; (p.s[i] || []).forEach(t => o[n][t] = 2 + (+p.sku.slice(3) + t + i) % 7) } }) });
const qty = (sku, n, t) => ((STK[sku] || {})[n] || {})[t] || 0;
function sync() { P.forEach(p => { p.s = SUC.map(n => Object.entries((STK[p.sku] || {})[n] || {}).filter(([t, q]) => q > 0).map(([t]) => +t).sort((a, b) => a - b)) }) }
function gstk() { localStorage.setItem('stk', JSON.stringify(STK)); sync() }
function ajusta(sku, n, t, d) { STK[sku] = STK[sku] || {}; STK[sku][n] = STK[sku][n] || {}; STK[sku][n][t] = Math.max(0, qty(sku, n, t) + d); gstk() }
sync();
const pares = (p, n) => Object.values((STK[p.sku] || {})[n] || {}).reduce((a, b) => a + b, 0);
// Bitácora: cada registro guarda quién lo hizo (usuario, nombre, rol, sucursal base), dónde y, si aplica, destino/receptor
function reg(o) { const u = sessionStorage.getItem('usuario') || '—', us = USERS[u] || {}, m = JL('movs', []); m.push({ f: Date.now(), u, nombre: us.nombre || u, rol: sessionStorage.getItem('rol') || '', base: sessionStorage.getItem('rol') == 'admin' ? 'Todas' : (sucDe(u) || ''), ...o }); localStorage.setItem('movs', JSON.stringify(m)) }
function mov(p, n, t, tipo, motivo, cant, extra) { reg({ sku: p.sku, n: p.n, suc: n, talla: t, tipo, motivo, cant: cant || 0, ...(extra || {}) }) }
const VT = () => JL('ventas', []);
function venta(n, items, pago, u) { const V = VT(), total = items.reduce((a, i) => a + i.pu * i.cant, 0), v = { id: 'V-' + String(V.length + 1).padStart(3, '0'), f: Date.now(), u: u || sessionStorage.getItem('usuario'), suc: n, items, pago, total }; V.push(v); localStorage.setItem('ventas', JSON.stringify(V)); return v }
const hoy = f => new Date(f).toDateString() == new Date().toDateString();
const OFF = () => JL('suc_off', []), act = i => !OFF().includes(SUC[i]), tiene = (p, t) => p.s.some((a, i) => act(i) && a.includes(t));
// Usuarios de demostración (sin contraseña real). Los clientes se registran en registro.html
const USERS = { admin: { rol: 'admin' }, encargado: { rol: 'enc', suc: 'Don David' }, vendedor: { rol: 'ven', suc: 'El Inge' } };
Object.assign(USERS, JL('staff', {})); // empleados creados por el administrador en Empleados
const ROLN = { admin: 'Administrador', enc: 'Encargado', ven: 'Vendedor', cliente: 'Cliente' };
const sucDe = u => JL('asig', {})[u] || (USERS[u] || {}).suc || '';
const CL = () => JL('clientes', {}), gcl = o => localStorage.setItem('clientes', JSON.stringify(o));
const bloq = u => { const c = CL()[u]; return c && c.bloq ? c : null };
// Incumplimiento = apartado Confirmado/Apartado cuya fecha límite pasó. Se cuenta una sola vez por folio (idempotente).
// Cancelado a tiempo, Recogido o solicitudes que la sucursal nunca confirmó NO cuentan.
function revisa() {
    const A = ls(), C = CL(); let ch = 0;
    A.forEach(a => { if (['Confirmada', 'Apartado'].includes(a.estado) && Date.now() > a.lim) { a.estado = 'Vencido'; a.inc = 1; if (a.res) { a.res = 0; ajusta(a.sku, a.suc, a.talla, +a.cant) } const c = C[a.u] = C[a.u] || { nombre: a.u, tel: '', inc: [], base: 0, bloq: false }; if (!c.inc.includes(a.id)) c.inc.push(a.id); ch = 1 } });
    Object.values(C).forEach(c => { if (!c.bloq && c.inc.length - c.base >= 2) { c.bloq = true; c.desde = Date.now(); c.motivo = '2 apartados vencidos sin recoger (' + c.inc.slice(-2).join(', ') + ')'; ch = 1 } });
    if (ch) { gd(A); gcl(C) }
}
// Sesión y tamaño de texto
function txt(d) { const s = Math.min(130, Math.max(90, (+localStorage.getItem('tx') || 100) + d)); localStorage.setItem('tx', s); document.documentElement.style.fontSize = s + '%' }
if (+localStorage.getItem('tx')) document.documentElement.style.fontSize = localStorage.getItem('tx') + '%';
function salir() { sessionStorage.clear(); location.href = 'inicio.html' }
function sesion() {
    const u = sessionStorage.getItem('usuario'), r = sessionStorage.getItem('rol');
    const tx = '<span class="flex gap-1"><button onclick="txt(-10)" aria-label="Reducir texto" class="text-xs font-bold text-amber-50 border border-amber-200 rounded px-1.5 py-1">A-</button><button onclick="txt(10)" aria-label="Aumentar texto" class="text-xs font-bold text-amber-50 border border-amber-200 rounded px-1.5 py-1">A+</button></span>';
    return `<span class="flex items-center gap-2">${tx}` + (u ? `<span class="hidden sm:inline text-xs text-amber-50">${u}</span>${r && r != 'cliente' ? `<a href="${r == 'ven' ? 'ventas.html' : 'informes.html'}" class="text-xs font-semibold text-amber-50 underline">Panel</a>` : ''}<button onclick="salir()" class="text-xs font-semibold bg-amber-200 text-amber-950 px-3 py-2 rounded-lg">Salir</button>` : '<a href="inicio_sesion.html" class="text-xs font-semibold bg-amber-200 text-amber-950 px-3 py-2 rounded-lg">Entrar</a>') + '</span>'
}

// ================= PANEL DEL PERSONAL (barra superior, igual para todas las pantallas) =================
const PAG = { informes: ['Informes', ['admin', 'enc']], inventario: ['Inventario', ['admin', 'enc']], ventas: ['Ventas', ['admin', 'enc', 'ven']], apartados: ['Apartados', ['admin', 'enc', 'ven']], movimientos: ['Movimientos', ['admin', 'enc', 'ven']], traspasos: ['Traspasos', ['admin', 'enc', 'ven']], clientes: ['Clientes', ['admin']], empleados: ['Empleados', ['admin']], sucursales: ['Sucursales', ['admin']] };
const rolU = () => sessionStorage.getItem('rol'), usrU = () => sessionStorage.getItem('usuario');
const fijo = () => ['enc', 'ven'].includes(rolU()), sucU = () => fijo() ? (sessionStorage.getItem('trabajo') || sucDe(usrU())) : '';  // sucursal donde se trabaja hoy; '' = todas (admin)
function trabajaEn(n) { sessionStorage.setItem('trabajo', n); location.reload() }
const nomU = u => (USERS[u] || {}).nombre || u;
const enSuc = n => !sucU() || n == sucU();
function cerrarSesion() { if (confirm('¿Estás seguro de cerrar sesión?')) salir() }
function panel(pag) {
    const r = rolU(), u = usrU();
    const bloqueo = (t, m, l, h) => { document.body.className = 'bg-don-fondo text-stone-800 font-sans min-h-screen flex items-center justify-center p-4'; document.body.innerHTML = `<div class="bg-white border border-don-borde rounded-2xl p-8 max-w-sm text-center space-y-3 shadow"><p class="text-4xl">⛔</p><h1 class="font-bold text-amber-900 text-lg">${t}</h1><p class="text-sm text-stone-600">${m}</p><a href="${h}" class="block bg-amber-800 text-white font-semibold py-3 rounded-xl">${l}</a></div>`; return false };
    if (!['admin', 'enc', 'ven'].includes(r)) return bloqueo('Acceso denegado', 'Esta zona es solo para el personal. Inicia sesión con una cuenta autorizada.', 'Iniciar sesión', 'inicio_sesion.html');
    if (!PAG[pag][1].includes(r)) return bloqueo('Acceso denegado', `Tu rol (${ROLN[r]}) no tiene permiso para ver ${PAG[pag][0]}.`, 'Ir a mi pantalla', r == 'ven' ? 'ventas.html' : 'informes.html');
    const links = Object.keys(PAG).filter(k => PAG[k][1].includes(r)).map(k => `<a href="${k}.html" class="${k == pag ? 'font-semibold border-b-2 border-amber-200' : 'hover:text-amber-200'} pb-1 transition whitespace-nowrap">${PAG[k][0]}</a>`).join('');
    const h = $('cab'); h.className = 'bg-amber-900 text-amber-50 shadow sticky top-0 z-40';
    h.innerHTML = `<div class="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3"><a href="inicio.html"><img src="assets/logo.png" alt="Zapatería Don David" class="h-9 w-auto"></a>
    <nav class="flex gap-5 text-sm order-3 sm:order-none w-full sm:w-auto overflow-x-auto items-center">${links}</nav>
    <div class="flex items-center gap-3"><span class="text-xs bg-amber-800 px-3 py-1 rounded-full text-amber-200">${nomU(u)} · ${ROLN[r]}</span>${fijo() ? `<label class="text-xs text-amber-100">Trabajando en <select onchange="trabajaEn(this.value)" class="ml-1 rounded-lg bg-amber-100 text-amber-950 px-2 py-1 text-xs font-semibold">${SUC.map((n, i) => act(i) || n == sucU() ? `<option ${n == sucU() ? 'selected' : ''}>${n}</option>` : '').join('')}</select></label>` : '<span class="text-xs text-amber-200">Todas las sucursales</span>'}<button onclick="cerrarSesion()" class="rounded-lg bg-amber-100 px-3 py-1.5 text-xs text-amber-950 font-medium hover:bg-amber-200 transition">Cerrar sesión</button></div></div>`;
    revisa(); return true
}
