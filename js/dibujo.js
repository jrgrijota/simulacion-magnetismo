'use strict';
// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA «MAGNETISMO»
//  Pasados del boceto aprobado (capturas/escena-magnetismo/boceto.html) al
//  lienzo de p5, con las mismas coordenadas: mundo de 880 × 540.
//  Una sola perspectiva en los cuatro modos: una mesa de física vista desde
//  arriba (encimera grafito, cartulina crema, limaduras, latón y cobre).
//   · Polos: N rojo y S azul, siempre con su letra (nunca + ni −).
//   · Campo magnético: morado. Corriente: ámbar. Fuerzas: amarillo.
//  Usa forma(), R(), E(), T() y anchoT() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════
const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a', claro: '#efe4d2',
    B: '#c3a6ff', Bp: '#6a3fd0', I: '#ffb35c', F: '#ffd84a', NR: '#e2513f', SB: '#3f72c0', CU: '#c87533',
    LIM: '#2b2621', cart: '#f2ecdf', pilBg: '#140f0c', verde: '#7dffb0', haz: '#6dff9a',
};
const INK = CO.ink;
const SW = 880, SH = 540;
const RAD = Math.PI / 180;
let KT = 1;                                             // factor de letra en el mundo (en el móvil se dibuja reducido)

Object.assign(GR, {
    mesa:    ['r', [0.38, 0.28, 0.95], [[0, '#3a3632'], [0.55, '#2a2724'], [1, '#191715']]],
    vineta:  ['r', [0.5, 0.5, 0.75], [[0, 'rgba(5,3,2,0)'], [0.62, 'rgba(5,3,2,0)'], [1, 'rgba(5,3,2,.5)']]],
    cart:    ['l', [0, 0, 1, 1], [[0, '#fbf7ee'], [0.6, '#f0e9da'], [1, '#e2d9c6']]],
    nG:      ['l', [0, 0, 0, 1], [[0, '#f27a66'], [0.45, '#d9463a'], [1, '#9c2a20']]],
    sG:      ['l', [0, 0, 0, 1], [[0, '#7aa5e6'], [0.45, '#3f72c0'], [1, '#244a86']]],
    laton:   ['l', [0, 0, 1, 1], [[0, '#f6dc8a'], [0.45, '#c9a24a'], [1, '#7d5f1f']]],
    esfera:  ['r', [0.42, 0.38, 0.7], [[0, '#ffffff'], [0.8, '#f1ecdf'], [1, '#d6ccb6']]],
    cobre:   ['l', [0, 0, 0, 1], [[0, '#f0b07a'], [0.5, '#c87533'], [1, '#7a3f16']]],
    cobreH:  ['l', [0, 0, 1, 0], [[0, '#7a3f16'], [0.5, '#f0b07a'], [1, '#7a3f16']]],
    cobreR:  ['r', [0.4, 0.38, 0.65], [[0, '#ffd2a6'], [0.55, '#c87533'], [1, '#6e3813']]],
    tubo:    ['l', [0, 0, 0, 1], [[0, '#8a6a45'], [0.5, '#c89f6c'], [1, '#6b4f30']]],
    caja:    ['l', [0, 0, 0, 1], [[0, '#4a5560'], [1, '#262d34']]],
    modBg:   ['r', [0.45, 0.4, 0.7], [[0, '#3b2f2a'], [1, '#1b1513']]],
    acero:   ['l', [0, 0, 0, 1], [[0, '#c9d2da'], [0.45, '#8995a1'], [1, '#4b5560']]],
    aceroV:  ['l', [0, 0, 1, 0], [[0, '#4b5560'], [0.4, '#c9d2da'], [1, '#56616c']]],
    madera:  ['l', [0, 0, 1, 1], [[0, '#d9a866'], [0.5, '#b37f3e'], [1, '#7d5426']]],
    vidrio:  ['r', [0.42, 0.36, 0.62], [[0, 'rgba(225,245,255,.20)'], [0.75, 'rgba(160,210,240,.07)'], [1, 'rgba(200,235,255,.28)']]],
    oceano:  ['r', [0.4, 0.35, 0.7], [[0, '#3c8fd6'], [0.7, '#1f5f9e'], [1, '#0d2f57']]],
    hierro:  ['l', [0, 0, 0, 1], [[0, '#8c949b'], [0.5, '#5d656c'], [1, '#353b41']]],
    plastico:['l', [0, 0, 0, 1], [[0, '#7fe0a8'], [1, '#2d9a5f']]],
    alum:    ['r', [0.4, 0.35, 0.7], [[0, '#ffffff'], [0.6, '#c7cdd2'], [1, '#7d868e']]],
    niquel:  ['r', [0.4, 0.35, 0.7], [[0, '#f4f6f7'], [0.6, '#b9c0c6'], [1, '#6b737a']]],
    bombilla:['r', [0.5, 0.45, 0.6], [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(220,235,245,.10)']]],
    halo:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,224,120,.85)'], [0.45, 'rgba(255,190,70,.35)'], [1, 'rgba(255,170,40,0)']]],
    hazG:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(120,255,160,.55)'], [1, 'rgba(120,255,160,0)']]],
    pila:    ['l', [0, 0, 1, 0], [[0, '#2a2f35'], [0.4, '#5a636c'], [1, '#22272c']]],
    nucleo:  ['l', [0, 0, 0, 1], [[0, '#9aa3ab'], [0.35, '#6b747c'], [1, '#3b4248']]],
});

// ═════════ ATAJOS ═════════
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const elip_ = (cx, cy, rx, ry, o) => forma(E(cx, cy, rx, ry), Object.assign({ bb: [cx - rx, cy - ry, 2 * rx, 2 * ry] }, o));
const f1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ',');
const fS = (v, d = 1) => (v > 0.5 * Math.pow(10, -d) ? '+' : '') + f1(v, d);
const miles = (v) => { const s = String(Math.round(v)); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; };
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
function gen(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function disco(x, y, r, fill, op = 1, stroke, sw) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, 2 * Math.PI);
    ctx.globalAlpha = a0 * op;
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 1; ctx.setLineDash([]); ctx.stroke(); }
    ctx.globalAlpha = a0;
}
// Sombra difusa bajo un objeto (sin filtros: shadowBlur del lienzo)
function sombra(d, dx = 6, dy = 9, blur = 10, op = 0.5) {
    const ctx = cx2();
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${op})`; ctx.shadowBlur = blur * (ctx.getTransform().a || 1); ctx.shadowOffsetX = dx * (ctx.getTransform().a || 1); ctx.shadowOffsetY = dy * (ctx.getTransform().a || 1);
    ctx.fillStyle = '#000'; ctx.globalAlpha *= 1;
    ctx.fill(typeof d === 'string' ? _trazadoSvg(d) : d);
    ctx.restore();
}
// Capas que no cambian en cada fotograma, guardadas en un lienzo aparte
const CAPAS = new Map();
function capa(id, clave0, w, h, pinta, x = 0, y = 0) {
    const pd = Math.max(1, pixelDensity()), clave = [clave0, pd].join('|');
    let c = CAPAS.get(id);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil(w * pd); cv.height = Math.ceil(h * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, -x * pd, -y * pd);
        CTX_FUERA = ctx;
        try { pinta(ctx); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS.set(id, c);
    }
    return c.cv;
}
const ponerCapa = (cv, x, y, w, h, op = 1) => { const ctx = cx2(), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * op; ctx.drawImage(cv, x, y, w, h); ctx.globalAlpha = a0; };

// ═════════ RÓTULOS ═════════
function llamada(x, y, t, col, an = 'start', op = 1) {
    if (op <= 0.01 || (typeof LAY !== 'undefined' && LAY && LAY.movil)) return 0;   // en el móvil no caben: lo dicen el panel y la frase
    const fs = 15 * KT, w = ancho(t, fs, 600) + 22 * KT, h = 28 * KT, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    grupo({ op }, () => {
        forma(R(x0, y - h / 2, w, h, h / 2), { f: CO.pilBg, fo: 0.84, s: col, sw: 1.5 });
        T(x0 + w / 2, y + letraLegible(fs) * 0.35, t, { fs, w: 600, a: 'middle', c: col });
    });
    return w;
}
function rotuloEsc(x, y, t, an = 'start', op = 1) {
    const fs = 15 * KT, w = ancho(t, fs, 400, true) + 26 * KT, h = 30 * KT, x0 = an === 'end' ? x - w : an === 'middle' ? x - w / 2 : x;
    grupo({ op }, () => {
        forma(R(x0, y, w, h, h / 2), { f: '#0d0a08', op: 0.74 });
        T(x0 + 13 * KT, y + h * 0.68, t, { fs, c: CO.claro, sys: true });
    });
    return w;
}
function etiqueta(x, y, t, col, an = 'middle', fs = 16, fondo = '#1a1410') {
    fs *= KT;
    const w = ancho(t, fs) + 20 * KT, h = letraLegible(fs) + 11 * KT, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    forma(R(x0 + 2, y - h / 2 + 3, w, h, h / 2), { f: '#000', op: 0.6 });
    forma(R(x0, y - h / 2, w, h, h / 2), { f: fondo, s: col, sw: 2 });
    T(x0 + w / 2, y + letraLegible(fs) * 0.36, t, { fs, w: 700, a: 'middle', c: col });
    return w;
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => `${x2 - hd * Math.cos(a + t)} ${y2 - hd * Math.sin(a + t)}`;
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a), punta = `M${x2} ${y2}L${p(0.45)}L${p(-0.45)}Z`, palo = `M${x1} ${y1}L${ex} ${ey}`;
    if (borde) { forma(palo, { s: INK, sw: w + 3.5, lc: 'round' }); forma(punta, { f: INK, s: INK, sw: 3.5, lj: 'round' }); }
    forma(palo, { s: col, sw: w, lc: 'round' }); forma(punta, { f: col, s: col, sw: 1, lj: 'round' });
}
// Flecha de fuerza (amarilla, con borde): desde (x, y) con largo L en el ángulo a
const flechaF = (x, y, a, L, w = 4) => { if (L < 6) return; flecha(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, CO.F, w, 12, true); };
// Sello de papel del momento clave
function selloPapel(x, y, t, sub, t0) {
    const fsT = 23 * KT, fsS = 15.5 * KT;
    const w = Math.max(250 * KT, ancho(t, fsT) + 50 * KT, ancho(sub, fsS, 600) + 40 * KT), h = 82 * KT;
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * RAD, s: salto(t0) }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: '#000', op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + 38 * KT, t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + 63 * KT, sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}
const anchoSello = (t, sub) => Math.max(250 * KT, ancho(t, 23 * KT) + 50 * KT, ancho(sub, 15.5 * KT, 600) + 40 * KT);
// Lupa del modelo: cono desde el punto ampliado, círculo y título
function lupa(cx, cy, r, fx, fy, tit, dentro) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    if (fx != null) {
        const a = Math.atan2(fy - cy, fx - cx), n = [-Math.sin(a), Math.cos(a)], b = [cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5];
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(b[0] + n[0] * r * 0.84, b[1] + n[1] * r * 0.84); ctx.lineTo(b[0] - n[0] * r * 0.84, b[1] - n[1] * r * 0.84); ctx.closePath();
        ctx.globalAlpha = a0 * 0.1; ctx.fillStyle = '#fff1dc'; ctx.fill(); ctx.globalAlpha = a0;
        disco(fx, fy, 6, null, 1, CO.cyan, 2);
    }
    circ_(cx + 5, cy + 7, r, { f: '#000', op: 0.5 });
    circ_(cx, cy, r, { f: 'g:modBg' });
    recortar(E(cx, cy, r - 4, r - 4), dentro);
    circ_(cx, cy, r, { s: '#0d0a08', sw: 9 });
    forma(E(cx, cy, r - 1, r - 1), { s: CO.cyan, sw: 2.2, dash: [10, 7] });
    const fs = 15 * KT, tw = ancho(tit, fs) + 28;
    rect_(cx - tw / 2 + 3, cy + r - 5, tw, 30, 15, { f: '#000' });
    rect_(cx - tw / 2, cy + r - 8, tw, 30, 15, { f: '#241a15', s: CO.cyan, sw: 2 });
    T(cx, cy + r + 12.5, tit, { fs, w: 700, a: 'middle', c: CO.txt });
}
function numeroPiensa(x, y, n) {
    disco(x, y, 10, THEME.piensaTit, 1, THEME.fun ? INK : null, 2);
    T(x, y + 4.6, String(n), { fs: 13, w: 700, a: 'middle', c: THEME.piensaNum, fija: true });
}

// ═════════ MESA Y CARTULINA ═════════
const GRANO = (() => { const k = gen(7), out = []; for (let i = 0; i < 420; i++) out.push([k() * SW, k() * SH, k() * 1.1 + 0.3, k() * 0.05 + 0.015]); return out; })();
function mesa() {
    ponerCapa(capa('mesa', 'm', SW, SH, () => {
        rect_(0, 0, SW, SH, 0, { f: 'g:mesa' });
        GRANO.forEach(([x, y, r, o]) => disco(x, y, r, '#fff', o));
        forma('M70 505C230 498 380 512 610 502M650 30C720 34 790 28 860 36M20 300C40 240 30 160 46 90', { s: '#fff', sw: 1, op: 0.05 });
    }), 0, 0, SW, SH);
}
// Cartulina sobre la mesa, algo girada (rot en grados). Devuelve el trazado para recortar.
function trazoCartulina(c) {
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2, a = c.rot * RAD, co = Math.cos(a), si = Math.sin(a);
    const p = (x, y) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co];
    return P(p(c.x, c.y), p(c.x + c.w, c.y), p(c.x + c.w, c.y + c.h), p(c.x, c.y + c.h));
}
function cartulina(c) {
    const d = trazoCartulina(c);
    sombra(d, 7, 10, 14, 0.5);
    grupo({ x: c.x + c.w / 2, y: c.y + c.h / 2, rot: c.rot * RAD }, () => {
        rect_(-c.w / 2, -c.h / 2, c.w, c.h, 3, { f: 'g:cart' });
        rect_(-c.w / 2, -c.h / 2, c.w, c.h, 3, { s: '#fff', sw: 1.2, op: 0.6 });
        forma(`M${-c.w / 2 + 6} ${c.h / 2 - 3}H${c.w / 2 - 4}`, { s: '#bfae8e', sw: 1.4, op: 0.5 });
    });
    return d;
}
function dentroCart(c, x, y) {
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2, a = -c.rot * RAD;
    const u = (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), v = (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a);
    return Math.abs(u) < c.w / 2 - 3 && Math.abs(v) < c.h / 2 - 3;
}

// ═════════ LIMADURAS DE HIERRO ═════════
// Puntos fijos (semilla) para que el dibujo no «baile»; cada limadura guarda su ángulo.
// modo 'densidad': se ven más donde el campo es fuerte (se amontonan); modo 'orientar': todas, giradas o no.
function nubeLimaduras(n, caja, seed) {
    const k = gen(seed), out = [];
    for (let i = 0; i < n; i++) out.push({ x: caja[0] + k() * caja[2], y: caja[1] + k() * caja[3], u: k(), u2: k(), a: k() * Math.PI });
    return out;
}
function pintarLimaduras(ctx, pts, campo, o) {
    // o = { ref, dens, fuera(x, y), recorte, sinDensidad }
    ctx.save();
    if (o.recorte) ctx.clip(_trazadoSvg(o.recorte));
    const trazos = new Float32Array(pts.length * 4); let n = 0;
    for (const p of pts) {
        if (o.fuera && o.fuera(p.x, p.y)) continue;
        let a = p.a;
        if (campo) {
            const [bx, by] = campo(p.x, p.y), m = Math.hypot(bx, by);
            if (!o.sinDensidad) { const f = Math.min(1, Math.pow(m / o.ref, o.dens || 0.55)); if (p.u > f * 0.97 + 0.03) continue; }
            if (m > 0) a = Math.atan2(by, bx) + (p.u2 - 0.5) * 0.22;
        }
        const L = 3.4 + p.u2 * 4.2, cx = Math.cos(a) * L / 2, cy = Math.sin(a) * L / 2;
        trazos[n++] = p.x - cx; trazos[n++] = p.y - cy; trazos[n++] = p.x + cx; trazos[n++] = p.y + cy;
    }
    const camino = (dx, dy) => { ctx.beginPath(); for (let i = 0; i < n; i += 4) { ctx.moveTo(trazos[i] + dx, trazos[i + 1] + dy); ctx.lineTo(trazos[i + 2] + dx, trazos[i + 3] + dy); } };
    ctx.lineCap = 'round';
    camino(0.8, 1.2); ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2.3; ctx.stroke();
    camino(0, 0); ctx.strokeStyle = CO.LIM; ctx.globalAlpha = 0.88; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.restore();
}
// Líneas de campo: desde un punto, siguiendo B (sgn = +1 hacia donde va) con pasos de 3 px
function trazarLinea(campo, x, y, sgn, pasos, dentro, parar) {
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`, n = 0;
    for (let i = 0; i < pasos; i++) {
        const [bx, by] = campo(x, y), m = Math.hypot(bx, by) || 1;
        x += sgn * bx / m * 3; y += sgn * by / m * 3;
        if ((dentro && !dentro(x, y)) || (parar && parar(x, y))) { d += `L${x.toFixed(1)} ${y.toFixed(1)}`; break; }
        d += `L${x.toFixed(1)} ${y.toFixed(1)}`; n++;
    }
    return { d, n, x, y };
}
// Flechita del sentido sobre una línea de campo
function flechitaB(x, y, a, col = CO.B, s = 1) {
    const L = 7 * s;
    forma(`M${x + Math.cos(a) * L} ${y + Math.sin(a) * L}L${x + Math.cos(a + 2.5) * L} ${y + Math.sin(a + 2.5) * L}L${x + Math.cos(a - 2.5) * L} ${y + Math.sin(a - 2.5) * L}Z`, { f: col, s: '#1b0f2b', sw: 1 });
}

// ═════════ IMANES ═════════
// Imán de barra centrado en (0, 0) del grupo, con el N hacia +x. w: largo; h: ancho.
function imanBarra(w, h, o = {}) {
    const x = -w / 2, y = -h / 2, m = w / 2;
    if (!o.sinSombra) sombra(R(x, y, w, h, 7), 6, 10, 10, 0.5);
    rect_(x, y, m, h, 7, { f: 'g:sG' }); rect_(x + m - 8, y, 8, h, 0, { f: 'g:sG' });
    rect_(x + m, y, m, h, 7, { f: 'g:nG' }); rect_(x + m, y, 8, h, 0, { f: 'g:nG' });
    forma(`M${x + m} ${y + 1}V${y + h - 1}`, { s: '#1a0f0c', sw: 1.6, op: 0.55 });
    rect_(x, y, w, h, 7, { s: INK, sw: 2.6 });
    rect_(x + 7, y + 5, w - 14, h * 0.17, h * 0.08, { f: '#fff', op: 0.32 });
    forma(`M${x + 10} ${y + h - 6}H${x + w - 10}`, { s: '#000', sw: 2, op: 0.18, lc: 'round' });
    if (o.desgaste) forma(`M${x + w * 0.18} ${y + h * 0.62}l9 3M${x + w * 0.7} ${y + h * 0.3}l7 -2`, { s: '#fff', sw: 1.2, op: 0.35, lc: 'round' });
    if (o.corteIzq) forma(`M${x + 1.5} ${y + 2}V${y + h - 2}`, { s: '#ffd9c9', sw: 1.6, op: 0.75 });
    if (o.corteDer) forma(`M${x + w - 1.5} ${y + 2}V${y + h - 2}`, { s: '#ffd9c9', sw: 1.6, op: 0.75 });
    const fs = Math.min(26, h * 0.55, m * 0.6);
    // la letra queda derecha aunque el imán gire
    [[x + m * 0.5, 'S'], [x + m * 1.5, 'N']].forEach(([lx, l]) => grupo({ x: lx, y: 0, rot: -(o.ang || 0) }, () => T(0, fs * 0.36, l, { fs, w: 700, a: 'middle', c: '#fff', fija: true })));
}
// Herradura: las dos puntas miran hacia +x; N arriba (−y) y S abajo
function imanHerradura(L, sep, g, o = {}) {
    const x0 = -L / 2, x1 = L / 2, ro = sep / 2 + g / 2, ri = sep / 2 - g / 2, xc = x0 + ro;
    const d = `M${x1} ${-ro}H${xc}A${ro} ${ro} 0 0 0 ${xc} ${ro}H${x1}V${ri}H${xc}A${ri} ${ri} 0 0 1 ${xc} ${-ri}H${x1}Z`;
    sombra(d, 6, 10, 10, 0.5);
    forma(d, { f: 'g:acero', bb: [x0, -ro, L, 2 * ro] });
    const pT = 0.34 * L;
    rect_(x1 - pT, -ro, pT, g, 3, { f: 'g:nG' }); rect_(x1 - pT, ri, pT, g, 3, { f: 'g:sG' });
    forma(d, { s: INK, sw: 2.6, lj: 'round' });
    forma(`M${x1 - pT} ${-ro + 1}V${-ri - 1}M${x1 - pT} ${ri + 1}V${ro - 1}`, { s: INK, sw: 1.6 });
    forma(`M${x1 - 6} ${-ro + 5}H${xc}A${ro - 5} ${ro - 5} 0 0 0 ${xc - ro * 0.55} ${-ro * 0.45}`, { s: '#fff', sw: 3, op: 0.35, lc: 'round' });
    const fs = Math.min(22, g * 0.6);
    [[-sep / 2, 'N'], [sep / 2, 'S']].forEach(([ly, l]) => grupo({ x: x1 - pT / 2, y: ly, rot: -(o.ang || 0) }, () => T(0, fs * 0.36, l, { fs, w: 700, a: 'middle', c: '#fff', fija: true })));
}
// Imán de nevera: lámina flexible con la cara impresa arriba; debajo, franjas N y S alternas
function imanNevera(w, h, o = {}) {
    const x = -w / 2, y = -h / 2;
    sombra(R(x, y, w, h, 10), 5, 8, 8, 0.45);
    rect_(x, y, w, h, 10, { f: '#3a2f2a' });
    recortar(R(x, y, w, h, 10), () => {
        const n = Math.round(w / 12);
        for (let i = 0; i < n; i++) rect_(x + i * w / n, y, w / n, h, 0, { f: i % 2 ? CO.SB : CO.NR, op: 0.28 });
        rect_(x + 8, y + 8, w - 16, h - 16, 8, { f: '#fff7e0', op: 0.94 });
        // dibujo impreso: un limón
        grupo({ x: 0, y: 2, rot: -(o.ang || 0) * 0 }, () => {
            elip_(0, 0, h * 0.26, h * 0.2, { f: '#ffd84a', s: '#9a7a00', sw: 2 });
            forma(`M${h * 0.2} ${-h * 0.12}q${h * 0.12} ${-h * 0.06} ${h * 0.14} ${-h * 0.16}q${-h * 0.14} 0 ${-h * 0.18} ${h * 0.1}`, { f: '#3fae5a', s: '#1f6b33', sw: 1.4 });
            elip_(-h * 0.08, -h * 0.07, h * 0.08, h * 0.04, { f: '#fff', op: 0.6 });
        });
    });
    rect_(x, y, w, h, 10, { s: INK, sw: 2.4 });
}
// Brújula de latón: ang = dirección de la punta roja (rad, ejes de pantalla)
function brujula(x, y, r, ang, o = {}) {
    if (r > 12) circ_(x + 3, y + 5, r + 1, { f: '#000', op: 0.42 });
    circ_(x, y, r, { f: 'g:laton', s: INK, sw: r > 20 ? 2.4 : 1.6 });
    circ_(x, y, r * 0.8, { f: 'g:esfera', s: '#6b5221', sw: 1.2 });
    if (r > 20) {
        let d = '', dg = '';
        for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, l = i % 9 === 0 ? 7 : i % 3 === 0 ? 4.5 : 2.5, s = `M${x + Math.cos(a) * r * 0.78} ${y + Math.sin(a) * r * 0.78}L${x + Math.cos(a) * (r * 0.78 - l)} ${y + Math.sin(a) * (r * 0.78 - l)}`; if (i % 9) d += s; else dg += s; }
        forma(d, { s: '#4a3d2a', sw: 1 }); forma(dg, { s: '#4a3d2a', sw: 1.8 });
    }
    const L = r * 0.72, w = r * 0.2, ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca;
    forma(`M${x + ca * L} ${y + sa * L}L${x + nx * w} ${y + ny * w}L${x - nx * w} ${y - ny * w}Z`, { f: '#d8392b', s: '#5a120c', sw: 1 });
    forma(`M${x - ca * L} ${y - sa * L}L${x + nx * w} ${y + ny * w}L${x - nx * w} ${y - ny * w}Z`, { f: '#eef0f2', s: '#4d565e', sw: 1 });
    circ_(x, y, Math.max(2, r * 0.09), { f: 'g:laton', s: INK, sw: 1 });
    forma(`M${x - r * 0.55} ${y - r * 0.35}A${r * 0.7} ${r * 0.7} 0 0 1 ${x + r * 0.1} ${y - r * 0.68}`, { s: '#fff', sw: r > 20 ? 3 : 1.6, op: 0.7, lc: 'round' });
    if (o.toca) forma(E(x, y, r + 6, r + 6), { s: CO.cyan, sw: 2.4, dash: [6, 5] });
}
// Rosa del norte geográfico
function rosa(x, y, txt) {
    circ_(x, y, 24, { f: '#120e0b', fo: 0.7, s: '#8a7a62', sw: 1.4 });
    forma(`M${x} ${y - 18}L${x + 6} ${y + 2}L${x} ${y - 3}L${x - 6} ${y + 2}Z`, { f: '#efe4d2' });
    forma(`M${x} ${y + 16}L${x + 5} ${y}L${x} ${y + 3}L${x - 5} ${y}Z`, { f: '#6f6250' });
    T(x, y + 44, txt || i18n.t('norte'), { fs: 15 * KT, w: 600, a: 'middle', c: '#efe4d2', sys: true });
}
// Tope de madera que sujeta un trozo de imán a la cartulina
function tope(x, y, ang) {
    grupo({ x, y, rot: ang }, () => {
        sombra(R(-7, -6, 14, 12, 2), 2, 3, 3, 0.45);
        rect_(-7, -6, 14, 12, 2, { f: 'g:madera', s: '#3b2410', sw: 1.5 });
        forma('M-5 -2h10M-5 2h8', { s: '#6b4419', sw: 0.8, op: 0.6 });
    });
}
// La Tierra vista desde encima del polo norte… no: vista de lado, como un globo sobre la mesa
const CONTINENTES = [
    'M-38 -88C-10 -98 30 -92 44 -74C52 -60 30 -52 34 -40C40 -26 20 -18 6 -24C-6 -30 -14 -46 -30 -48C-48 -50 -60 -66 -38 -88Z',
    'M-70 -30C-52 -38 -40 -20 -44 0C-48 20 -40 34 -50 52C-58 66 -74 50 -78 30C-84 8 -86 -22 -70 -30Z',
    'M14 -6C34 -14 58 -2 62 18C66 38 50 52 40 72C32 86 18 78 16 60C14 44 0 34 2 18C3 8 6 -2 14 -6Z',
    'M58 -48C72 -56 92 -44 94 -26C96 -10 84 -6 76 -14C68 -22 52 -38 58 -48Z',
];
function tierra(r) {
    sombra(E(0, 0, r, r), 6, 10, 14, 0.5);
    circ_(0, 0, r, { f: 'g:oceano' });
    grupo({ s: r / 100 }, () => CONTINENTES.forEach(d => forma(d, { f: '#4f9a52', s: '#2c6a33', sw: 1.6 })));
    grupo({ s: r / 100 }, () => { elip_(0, -92, 46, 12, { f: '#f4fbff', op: 0.92 }); elip_(0, 94, 52, 10, { f: '#f4fbff', op: 0.92 }); });
    circ_(0, 0, r, { f: 'g:vidrio' });
    circ_(0, 0, r, { s: INK, sw: 2.6 });
}

// ═════════ LA CORRIENTE IMANTA ═════════
function cable(d, col = '#c8342a', osc = '#5e130e', sombraSi = true) {
    if (sombraSi) forma(d, { s: '#000', sw: 9, op: 0.3 });
    forma(d, { s: osc, sw: 10, lc: 'round', lj: 'round' });
    forma(d, { s: col, sw: 7, lc: 'round', lj: 'round' });
    grupo({ x: -1, y: -2 }, () => forma(d, { s: '#fff', sw: 1.6, op: 0.28, lc: 'round', lj: 'round' }));
}
// Hilo que atraviesa la cartulina: ⊙ si la corriente sube hacia quien mira, ⊗ si baja
function hiloCruce(x, y, I, r = 11.5) {
    circ_(x, y, r + 4.5, { f: '#3a2f25', op: 0.85 });
    circ_(x + 4, y + 6, r, { f: '#000', op: 0.35 });
    circ_(x, y, r, { f: 'g:cobreR', s: INK, sw: 2.2 });
    if (Math.abs(I) < 1e-9) return;
    if (I > 0) { circ_(x, y, r * 0.48, { s: '#fff', sw: 1.8 }); disco(x, y, r * 0.2, '#fff'); }
    else { const k = r * 0.42; forma(`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`, { s: '#fff', sw: 2.2, lc: 'round' }); circ_(x, y, r * 0.62, { s: '#fff', sw: 1.4 }); }
}
// Fuente de alimentación: dos pantallas (V y A) y dos bornes
function fuente(x, y, V, I, encendida) {
    sombra(R(x, y, 210, 124, 12), 6, 8, 12, 0.5);
    rect_(x, y, 210, 124, 12, { f: 'g:caja', s: INK, sw: 2.4 });
    rect_(x + 6, y + 4, 198, 10, 5, { f: '#fff', op: 0.08 });
    const pant = (px, py, w, txt, col) => { rect_(px, py, w, 40, 6, { f: '#0b1a10', s: '#000', sw: 2 }); T(px + w - 8, py + 30, txt, { fs: 24, w: 700, a: 'end', c: encendida ? col : '#28402f', fija: true }); };
    pant(x + 12, y + 18, 90, f1(V, 1) + ' V', '#ffe08a');
    pant(x + 108, y + 18, 90, f1(Math.abs(I), 1) + ' A', CO.verde);
    T(x + 14, y + 80, i18n.t('fuente'), { fs: 15, w: 600, c: '#cfd8e0', sys: true });
    circ_(x + 150, y + 96, 8, { f: '#c8342a', s: '#000', sw: 2 }); circ_(x + 184, y + 96, 8, { f: '#22262b', s: '#000', sw: 2 });
    disco(x + 150, y + 96, 3, '#ffd2c8'); disco(x + 184, y + 96, 3, '#9aa3ab');
}
// Interruptor de cuchilla (visto desde arriba): abierto o cerrado
function interruptorCuchilla(x, y, cerrado) {
    sombra(R(x - 4, y - 16, 70, 32, 6), 4, 6, 6, 0.45);
    rect_(x - 4, y - 16, 70, 32, 6, { f: '#2b2724', s: INK, sw: 2 });
    circ_(x + 8, y, 6, { f: 'g:laton', s: INK, sw: 1.5 }); circ_(x + 54, y, 6, { f: 'g:laton', s: INK, sw: 1.5 });
    const a = cerrado ? 0 : -0.62;
    grupo({ x: x + 8, y, rot: a }, () => { rect_(0, -3.5, 48, 7, 3, { f: 'g:laton', s: INK, sw: 1.5 }); circ_(48, 0, 5, { f: '#1d1d1d', s: INK, sw: 1.5 }); });
}
// Regla de la mano derecha vista desde arriba: el pulgar hacia quien mira (o hacia la mesa) y los dedos rodeando
function manoDerecha(x, y, s, I) {
    grupo({ x, y, s }, () => {
        circ_(0, 0, 44, { f: '#120e0b', fo: 0.72, s: '#8a7a62', sw: 1.4 });
        const giro = I >= 0 ? 1 : -1;
        // dedos curvados (vista desde la punta del pulgar)
        grupo({ sx: giro, sy: 1 }, () => {
            forma('M-26 6C-30 -18 -10 -32 10 -28C26 -24 32 -8 26 6', { s: '#f1c9a5', sw: 13, lc: 'round' });
            forma('M-26 6C-30 -18 -10 -32 10 -28C26 -24 32 -8 26 6', { s: '#b07a52', sw: 13, lc: 'round', op: 0.25 });
            forma('M-20 -6C-18 -20 -4 -26 8 -23M-24 4C-24 -2 -22 -6 -20 -8', { s: '#8a5a38', sw: 1.4, op: 0.7 });
            flecha(14, -26, 30, -8, CO.B, 3, 9, true);
        });
        // pulgar visto de frente (uña) o la muñeca
        if (I >= 0) { circ_(0, 6, 11, { f: '#f1c9a5', s: '#8a5a38', sw: 1.6 }); elip_(0, 4, 6, 5, { f: '#fbe3d0', s: '#b07a52', sw: 1 }); }
        else { circ_(0, 6, 12, { f: '#c99772', s: '#8a5a38', sw: 1.6 }); forma('M-6 6h12', { s: '#8a5a38', sw: 1.4 }); }
    });
    T(x, y + 44 * s + 20, I >= 0 ? i18n.t('pulgar: la corriente') : i18n.t('pulgar hacia la mesa'), { fs: 15 * KT, w: 600, a: 'middle', c: '#efe4d2', sys: true });
}

// ═════════ CARGAS EN MOVIMIENTO ═════════
// Par de bobinas de Helmholtz tumbadas en la mesa (se ven como un aro grueso de cobre)
function bobinasHelmholtz(cx, cy, r, sentido) {
    sombra(E(cx, cy, r + 26, r + 26), 8, 12, 16, 0.5);
    circ_(cx, cy, r + 26, { f: '#1c1714' });
    forma(E(cx, cy, r + 13, r + 13), { s: '#4a2208', sw: 28 });
    forma(E(cx, cy, r + 13, r + 13), { s: '#c87533', sw: 24 });
    // vueltas de hilo del bobinado
    let d = ''; for (let i = 0; i < 180; i++) { const a = i * Math.PI / 90, x1 = cx + Math.cos(a) * (r + 2), y1 = cy + Math.sin(a) * (r + 2), x2 = cx + Math.cos(a + 0.02) * (r + 24), y2 = cy + Math.sin(a + 0.02) * (r + 24); d += `M${x1} ${y1}L${x2} ${y2}`; }
    forma(d, { s: '#7a3f16', sw: 1, op: 0.55 });
    forma(E(cx, cy, r + 13, r + 13), { s: '#ffd2a6', sw: 2, op: 0.35, dash: [2, 9] });
    forma(E(cx, cy, r, r), { s: INK, sw: 2 }); forma(E(cx, cy, r + 26, r + 26), { s: INK, sw: 2 });
    // soportes de madera
    [[-1, 0], [1, 0]].forEach(([sx]) => rect_(cx + sx * (r + 26) - (sx > 0 ? 0 : 26), cy - 18, 26, 36, 4, { f: 'g:madera', s: '#3b2410', sw: 1.5 }));
    // sentido de la corriente en las bobinas (ámbar)
    const a0 = -2.2, a1 = -1.2, rr = r + 13, s = sentido;
    for (let k = 0; k < 4; k++) {
        const b0 = a0 + k * Math.PI / 2, ax = s > 0 ? b0 : b0 + 0.6, bx = s > 0 ? b0 + 0.6 : b0;
        flecha(cx + Math.cos(ax) * rr, cy + Math.sin(ax) * rr, cx + Math.cos(bx) * rr, cy + Math.sin(bx) * rr, CO.I, 2.6, 9, true);
    }
}
function ampolla(cx, cy, r) {
    circ_(cx, cy, r, { f: '#07120d', fo: 0.55 });
    circ_(cx, cy, r, { f: 'g:vidrio' });
    circ_(cx, cy, r, { s: '#cfeeff', sw: 2.2, op: 0.65 });
    forma(`M${cx - r * 0.62} ${cy - r * 0.42}A${r * 0.78} ${r * 0.78} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.76}`, { s: '#fff', sw: 4, op: 0.35, lc: 'round' });
    disco(cx + r * 0.42, cy + r * 0.5, 6, '#fff', 0.2);
}
// Cañón de electrones: tubito con rejilla, apuntando en el ángulo a
function canon(x, y, a, encendido) {
    grupo({ x, y, rot: a, s: 1.3 }, () => {
        // patillas, cuello de vidrio, filamento (cátodo) y ánodo cónico con agujero
        forma('M-78 -7H-66M-78 7H-66', { s: '#c9a24a', sw: 3, lc: 'round' });
        rect_(-68, -13, 62, 26, 7, { f: '#9fd6ff', op: 0.16, s: '#bfe8ff', sw: 1.4 });
        rect_(-64, -9, 12, 18, 3, { f: '#2a2f35', s: INK, sw: 1.5 });
        if (encendido) circ_(-46, 0, 13, { f: '#ff9a4a', op: 0.35 });
        forma('M-52 -6C-44 -6 -48 0 -42 0C-48 0 -44 6 -52 6', { s: encendido ? '#ffd08a' : '#6b6f73', sw: 2.2, lc: 'round', lj: 'round' });
        forma('M-34 -11L-10 -4V4L-34 11Z', { f: 'g:acero', s: INK, sw: 1.6, bb: [-34, -11, 24, 22] });
        rect_(-10, -6, 8, 12, 2, { f: 'g:acero', s: INK, sw: 1.4 });
        rect_(-3, -2.5, 4, 5, 1, { f: encendido ? '#baffd0' : '#111' });
    });
}
// Placa (de detector o del condensador)
function placa(x, y, w, h, col, sig) {
    sombra(R(x, y, w, h, 3), 3, 5, 6, 0.45);
    rect_(x, y, w, h, 3, { f: col || 'g:aceroV', s: INK, sw: 1.8 });
    if (sig) T(x + w / 2, y + h / 2 + 7, sig, { fs: 20, w: 700, a: 'middle', c: '#fff', borde: INK, bw: 3, fija: true });
}
// Símbolo ⊙ / ⊗ del campo (morado), pequeño
function simboloB(x, y, s, r = 8) {
    forma(E(x, y, r, r), { s: CO.B, sw: 1.6, op: 0.7 });
    if (s > 0) disco(x, y, 2.2, CO.B, 0.8);
    else { const k = r * 0.55; forma(`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`, { s: CO.B, sw: 1.6, op: 0.7 }); }
}
// Haz luminoso (trazo con brillo)
function haz(d, col = CO.haz, w = 3.2, op = 1) {
    forma(d, { s: col, sw: w + 9, op: 0.12 * op, lc: 'round', lj: 'round' });
    forma(d, { s: col, sw: w + 4, op: 0.22 * op, lc: 'round', lj: 'round' });
    forma(d, { s: col, sw: w, op: 0.95 * op, lc: 'round', lj: 'round' });
    forma(d, { s: '#f2fff5', sw: w * 0.35, op: 0.8 * op, lc: 'round', lj: 'round' });
}
// Velocímetro fijo (la fuerza magnética no cambia la rapidez)
function velocimetro(x, y, txt, sub) {
    // ancho según lo que mide el texto con la letra real; crece hacia la izquierda (borde derecho fijo)
    const lab = i18n.t('rapidez'), w = Math.max(230, 40 + anchoT(lab, { fs: 15, w: 600, sys: true }) + anchoT(txt, { fs: 19, w: 700 }), 28 + anchoT(sub, { fs: 15, w: 600, sys: true }));
    x += 230 - w;
    sombra(R(x, y, w, 64, 12), 5, 7, 8, 0.5);
    rect_(x, y, w, 64, 12, { f: '#141c22', s: '#9fb9cc', sw: 2 });
    T(x + 14, y + 26, lab, { fs: 15, w: 600, c: '#9fb9cc', sys: true });
    T(x + w - 14, y + 27, txt, { fs: 19, w: 700, a: 'end', c: '#fff' });
    T(x + 14, y + 52, sub, { fs: 15, w: 600, c: CO.verde, sys: true });
}

// ═════════ INDUCCIÓN ═════════
// Bobina: tubo de cartón y espiras de cobre, de x1 a x2, alto h, centrada en y
function bobinaTubo(x1, x2, yc, h, paso = 8.6, o = {}) {
    const y1 = yc - h / 2, y2 = yc + h / 2;
    sombra(R(x1, y1, x2 - x1, h, 8), 6, 12, 12, 0.5);
    rect_(x1, y1, x2 - x1, h, 6, { f: o.nucleo ? 'g:nucleo' : 'g:tubo', s: INK, sw: 2.4 });
    if (o.dentro) recortar(R(x1, y1, x2 - x1, h, 0), o.dentro);
    let d1 = '', d2 = '', d3 = '';
    for (let x = x1 + 10; x < x2 - 6; x += paso) { d1 += `M${x} ${y1 - 3}L${x + 5} ${y2 + 3}`; d3 += `M${x - 1} ${y1 + 4}L${x + 1.5} ${y1 + 30}`; }
    forma(d1, { s: '#4a2208', sw: 7, lc: 'round' });
    const ctx = cx2(); // degradado vertical del cobre en las espiras
    const g = ctx.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#f0b07a'); g.addColorStop(0.5, '#c87533'); g.addColorStop(1, '#7a3f16');
    ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(_trazadoSvg(d1)); ctx.restore();
    forma(d3, { s: '#ffe0c0', sw: 1.3, op: 0.75 });
    return { y1, y2 };
}
// Galvanómetro de cero central (mA): v en mA, esc = fondo de escala
function galvanometro(x, y, w, h, v, esc, unidad = 'mA') {
    const gc = [x + w / 2, y + h - 36];
    sombra(R(x, y, w, h, 14), 6, 8, 12, 0.5);
    rect_(x, y, w, h, 14, { f: 'g:caja', s: INK, sw: 2.4 });
    rect_(x + 12, y + 10, w - 24, h - 40, 9, { f: '#f4eedf', s: '#000', sw: 1.6 });
    let d1 = '', d2 = '';
    for (let k = -10; k <= 10; k++) { const a = Math.PI * (1.5 + k / 10 * 0.36), Rr = 86, l = k % 5 ? 7 : 13, s = `M${gc[0] + Math.cos(a) * Rr} ${gc[1] + Math.sin(a) * Rr}L${gc[0] + Math.cos(a) * (Rr - l)} ${gc[1] + Math.sin(a) * (Rr - l)}`; if (k % 5) d1 += s; else d2 += s; }
    forma(d1, { s: '#3a3226', sw: 1.2 }); forma(d2, { s: '#3a3226', sw: 2 });
    [-1, 0, 1].forEach(k => { const a = Math.PI * (1.5 + k * 0.36); T(gc[0] + Math.cos(a) * 62, gc[1] + Math.sin(a) * 62 + 5, (k > 0 ? '+' : k < 0 ? '−' : '') + (k ? esc : 0), { fs: 15, w: 700, a: 'middle', c: '#3a3226', sys: true, fija: true }); });
    T(gc[0], y + h - 10, i18n.t('{u} · cero central', { u: unidad }), { fs: 15, w: 600, a: 'middle', c: '#dfe6ec', sys: true });
    const an = Math.PI * (1.5 + limita(v / esc, -1.12, 1.12) * 0.36);
    forma(`M${gc[0]} ${gc[1]}L${gc[0] + Math.cos(an) * 88} ${gc[1] + Math.sin(an) * 88}`, { s: '#c22a1d', sw: 2.6, lc: 'round' });
    circ_(gc[0], gc[1], 6, { f: '#222', s: '#000', sw: 1 });
    recortar(R(x + 12, y + 10, w - 24, h - 40, 9), () => forma(`M${x + 14} ${y + 14}L${x + w * 0.55} ${y + 12}L${x + 14} ${y + h * 0.45}Z`, { f: '#fff', op: 0.18 }));
}
// Bombilla vista desde arriba: brillo 0–1 (y fundida)
function bombilla(x, y, brillo, fundida) {
    if (brillo > 0.02 && !fundida) circ_(x, y, 30 + 80 * brillo, { f: 'g:halo', op: Math.min(1, brillo * 1.2) });
    rect_(x - 16, y + 18, 32, 22, 4, { f: 'g:aceroV', s: INK, sw: 1.8 });
    forma(`M${x - 16} ${y + 25}h32M${x - 16} ${y + 32}h32`, { s: '#4b5560', sw: 1.2 });
    circ_(x, y, 26, { f: fundida ? '#4a4a4a' : brillo > 0.02 ? `rgba(255,${Math.round(225 + 30 * brillo)},${Math.round(150 + 80 * brillo)},${0.25 + 0.7 * brillo})` : 'g:bombilla', s: '#cfdbe4', sw: 2 });
    forma(`M${x - 8} ${y + 12}L${x - 6} ${y - 4}Q${x} ${y - 12} ${x + 6} ${y - 4}L${x + 8} ${y + 12}`, { s: fundida ? '#222' : brillo > 0.05 ? '#fff6c8' : '#8a7a62', sw: brillo > 0.05 ? 2.4 : 1.4 });
    if (fundida) forma(`M${x - 4} ${y - 6}l3 -4M${x + 3} ${y - 9}l2 3`, { s: '#ff5533', sw: 1.6 });
    forma(`M${x - 15} ${y - 10}A18 18 0 0 1 ${x - 2} ${y - 22}`, { s: '#fff', sw: 3, op: 0.6, lc: 'round' });
}
function pilaD(x, y, w, h, txt) {
    sombra(R(x, y, w, h, 8), 5, 8, 8, 0.5);
    rect_(x, y, w, h, h * 0.22, { f: 'g:pila', s: INK, sw: 2 });
    rect_(x + w - 1, y + h / 2 - 7, 8, 14, 3, { f: 'g:laton', s: INK, sw: 1.5 });        // borne +
    rect_(x, y, w * 0.2, h, h * 0.22, { f: 'g:acero', s: INK, sw: 2 });                 // tapa −
    rect_(x + w * 0.2, y + 1.5, w * 0.16, h - 3, 0, { f: '#ffb35c' });
    forma(`M${x + 6} ${y + 6}H${x + w - 6}`, { s: '#fff', sw: 2, op: 0.25, lc: 'round' });
    T(x + w * 0.66, y + h / 2 + 6, txt, { fs: 17, w: 700, a: 'middle', c: '#fff', fija: true });
    T(x + w - 9, y + 15, '+', { fs: 15, w: 700, a: 'middle', c: '#ffb35c', fija: true });
    T(x + w * 0.1, y + h / 2 + 5, '−', { fs: 15, w: 700, a: 'middle', c: '#1a1410', fija: true });
}
