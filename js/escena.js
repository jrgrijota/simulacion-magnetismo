'use strict';
// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «MAGNETISMO» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física y datos (con su fuente): js/fisica.js. Dibujos del boceto: js/dibujo.js.
//  Cada modo está en su archivo (js/m-imanes.js, m-corriente.js, m-cargas.js,
//  m-induccion.js) y declara lo mismo: avanzar, dibujar, estado del panel,
//  gráfica, preguntas, ratón, teclas, interfaz y parámetros de la dirección.
//
//  Retícula «escena grande»: tarjeta de 880 × 680 a la izquierda (mesa de
//  540 arriba y mandos debajo) y columna de 434 a la derecha con el panel de
//  estado, una gráfica ampliable (o «Cómo leer») y «Piensa y comprueba».
//  Móvil: una columna de 370 (mesa → mandos → panel → gráfica → preguntas).
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;
let ESC_MOVIL = null;
let LAY = null;
const MODOS = ['imanes', 'corriente', 'cargas', 'induccion'];
const MOD = {};                       // los rellenan los archivos m-*.js

const S = {
    modo: 'imanes', zoom: null, tag: '', tagT0: 0, t: 0, formulas: true,
    selloK: '', selloT0: 0, selloHasta: 0, selloTxt: null, vistos: {},
    arr: null,                        // lo que se arrastra ahora: { tipo, … }
};

const TEMA_PROPIO = {
    pizarra:   { gSerie: '#6a3fd0', gMedia: '#3d6f9c', gRoja: '#c2410c', ejePapel: '#6f8aa1', cursor: '#00c8ff', mut: '#b5d3ec', linea: '#2d6996', gPunto: '#ffd84a', piensaBg: '#0e2b45', piensaTit: '#ffd84a', piensaNum: '#071a2b', nota: '#8a5a00', hist: '#c2410c', hist2: '#8a6a00' },
    dia:       { gSerie: '#6a3fd0', gMedia: '#3d6f9c', gRoja: '#c2410c', ejePapel: '#6f8aa1', cursor: '#0369a1', mut: '#3f5f7a', linea: '#a9c6de', gPunto: '#ffd84a', piensaBg: '#f7fbff', piensaTit: '#9a4708', piensaNum: '#ffffff', nota: '#8a5a00', hist: '#c2410c', hist2: '#8a6a00' },
    marca:     { gSerie: '#6d28d9', gMedia: '#475569', gRoja: '#c2410c', ejePapel: '#94a3b8', cursor: '#0369a1', mut: '#475569', linea: '#cbd5e1', gPunto: '#facc15', piensaBg: '#ffffff', piensaTit: '#6d28d9', piensaNum: '#ffffff', nota: '#a16207', hist: '#c2410c', hist2: '#a16207' },
    contraste: { gSerie: '#ff8fff', gMedia: '#ffffff', gRoja: '#ffaa00', ejePapel: '#ffffff', cursor: '#00ffff', mut: '#dddddd', linea: '#ffff00', gPunto: '#ffff00', piensaBg: '#000000', piensaTit: '#ffff00', piensaNum: '#000000', nota: '#ffff00', hist: '#ffaa00', hist2: '#ffff00' },
};
const M = () => MOD[S.modo];

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: 262 }, graf: { x: 896, y: 274, w: 434, h: 246 }, piensa: { x: 896, y: 532, w: 434, h: 148 } };
}
const MOV = { s: 370 / 880 };
function retMovil() {
    const HE = Math.round(SH * MOV.s), hM = 330, hP = 300, hG = 250, hQ = 190;
    const y2 = HE + 14, y3 = y2 + hM + 14, y4 = y3 + hP + 14, y5 = y4 + hG + 14;
    return { W: 370, H: y5 + hQ + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y2, w: 370, h: hM }, panel: { x: 0, y: y3, w: 370, h: hP }, graf: { x: 0, y: y4, w: 370, h: hG }, piensa: { x: 0, y: y5, w: 370, h: hQ } };
}
function colocarMandos() {
    if (!LAY) return;
    const Mm = LAY.mandos, m = LAY.movil;
    MODOS.forEach(k => colocarSobreLienzo($('mandos-' + k), m ? { x: Mm.x + 16, y: Mm.y + 12, w: Mm.w - 32 } : { x: 24, y: Mm.y + 9, w: Mm.w - 48 }, CV_W, CV_H));
    colocarZoom();
}

// ═════════ TARJETAS, PAPEL Y SELLO ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papel(x, y, w, h) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
}
// Sello del momento clave: sale una vez por clave (hasta que se reinicia el modo)
function ponerSello(k, t, sub, seg = 4.5) {
    if (S.vistos[k]) return;
    S.vistos[k] = true; S.selloK = k; S.selloT0 = millis(); S.selloHasta = S.t + seg; S.selloTxt = [t, sub];
    anunciar({ tag: 'sello-' + k + Date.now(), txt: t + ' ' + sub });
}
const haySello = () => S.selloK && S.t < S.selloHasta;
function dibujarSello(x, y) {
    if (!haySello() || LAY.movil) return;          // en el móvil lo dibuja hudMovil, a tamaño legible
    const k = Math.min(1, (S.selloHasta - S.t) / 0.4);
    x = Math.min(x, SW - anchoSello(S.selloTxt[0], S.selloTxt[1]) - 22);
    grupo({ op: k }, () => selloPapel(x, y, S.selloTxt[0], S.selloTxt[1], S.selloT0));
}
function olvidarSellos() { S.vistos = {}; S.selloK = ''; }

// ═════════ AVANCE ═════════
function avanzar() {
    const dtR = Math.min(deltaTime || 16.7, 50) / 1000;
    S.t += dtR;
    M().avanzar(dtR);
}
function reiniciar() {
    M().reiniciar();
    S.zoom = null; colocarZoom(); olvidarSellos(); S.arr = null;
    actualizarUI();
    anunciar({ tag: 'reinicio-' + Date.now(), txt: i18n.t('Vuelta al principio.') });
}

// ═════════ PANEL DE ESTADO ═════════
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}
function dibujarPanel() {
    const Pn = LAY.panel, m = LAY.movil, e = M().estado();
    if (e.k !== S.tag) { S.tag = e.k; S.tagT0 = millis(); anunciar({ tag: S.modo + e.k, txt: e.tag + '. ' + e.msg }); }
    tarjetaE(Pn.x, Pn.y, Pn.w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const px = Pn.x + (m ? 18 : 24), ancho_ = Pn.w - (m ? 36 : 48);
    let fsT = m ? 16 : 17; if (anchoT(e.tag, { fs: fsT, w: 700 }) + 34 > ancho_) fsT = m ? 13.5 : 15.5;
    const tw = anchoT(e.tag, { fs: fsT, w: 700 }) + 34, sal = salto(S.tagT0);
    grupo({ x: px + tw / 2, y: Pn.y + 37, s: sal }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: e.col || CO.cam, s: INK, sw: 2.5 });
        T(0, 6, e.tag, { fs: fsT, w: 700, a: 'middle', c: INK, fija: fsT < 15 });
    });
    if (e.tag2 && anchoT(e.tag2, { fs: 15, w: 600, sys: true }) < ancho_ - tw - 12) T(Pn.x + Pn.w - (m ? 18 : 24), Pn.y + 43, e.tag2, { fs: 15, w: 600, c: THEME.mut, a: 'end', sys: true });
    const eq = S.formulas ? (e.eq || []) : (e.eqSin || []);
    const lineasMax = eq.length ? 4 : 6;
    const fs = m ? 16.5 : 18.5, lead = m ? 23 : 26;
    let lin = partir(e.msg, ancho_, { fs, w: 500 }), fsM = fs, leadM = lead;
    if (lin.length > lineasMax) { fsM = fs - 1.5; lin = partir(e.msg, ancho_, { fs: fsM, w: 500 }); leadM = Math.min(lead - 3.5, (lineasMax * lead + 4) / lin.length); }
    lin.forEach((l, i) => T(px, Pn.y + 88 + i * leadM, l, { fs: fsM, w: 500, c: THEME.text }));
    if (!eq.length) return;
    const ly = Math.max(Pn.y + 88 + lin.length * leadM - 8, Pn.y + 88 + 4 * lead - 8);
    forma(`M${px} ${ly}H${Pn.x + Pn.w - (m ? 18 : 24)}`, { s: THEME.linea, sw: 1.4 });
    eq.forEach((q, i) => {
        let f = m ? 15.5 : 17; if (anchoT(q, { fs: f, w: 600 }) > ancho_) f = m ? 13.5 : 15.2;
        // con la letra a 15 px reales puede seguir sin caber: se juntan los productos
        if (anchoT(q, { fs: f, w: 600 }) > ancho_) q = q.replace(/ · /g, '·').replace(/ \/ /g, '/');
        // y si aún no cabe, se quita el resultado final (ya está arriba, junto a la etiqueta)
        if (anchoT(q, { fs: f, w: 600 }) > ancho_ && (q.match(/ = /g) || []).length > 1) q = q.slice(0, q.lastIndexOf(' = '));
        T(px, ly + 31 + i * 29, q, { fs: f, w: 600, c: THEME.text, fija: f < 15 });
    });
}
function dibujarPiensa() {
    const Q = LAY.piensa, qs = M().piensa();
    tarjetaE(Q.x, Q.y, Q.w, Q.h, 20, THEME.piensaBg);
    T(Q.x + 22, Q.y + 29, i18n.t('Piensa y comprueba'), { fs: 17, w: 700, c: THEME.piensaTit });
    // letra a 15 px reales: si no caben, se aprieta el interlineado y, en último caso, se enseñan solo las preguntas que caben enteras
    let bloques = qs.map(q => partir(i18n.t(q), Q.w - 62, { fs: 15.5, sys: true }));
    const cabeN = (bs, p) => Q.y + 54 + (bs.reduce((a, b) => a + b.length, 0) - 1) * p + 2 * (bs.length - 1) <= Q.y + Q.h - 8;
    while (bloques.length > 1 && !cabeN(bloques, 17)) bloques = bloques.slice(0, -1);
    const nl = bloques.reduce((a, b) => a + b.length, 0);
    const paso = Math.max(17, Math.min(21, (Q.h - 62 - 2 * (bloques.length - 1)) / Math.max(1, nl - 1)));
    let yy = Q.y + 54;
    bloques.forEach((ls, i) => {
        numeroPiensa(Q.x + 32, yy - 5, i + 1);
        ls.forEach(l => { T(Q.x + 50, yy, l, { fs: 15.5, w: 500, c: THEME.text, sys: true }); yy += paso; });
        yy += 2;
    });
}

// ═════════ GRÁFICAS (en papel, ampliables) ═════════
const CAPAS_GRAF = new Map();
function capaGrafica(x, y, w, h, clave0, pinta) {
    const pd = pixelDensity(), Mg = 8, clave = [clave0, w, h, temaActual(), pd, ESC_MOVIL].join('|');
    let c = CAPAS_GRAF.get(x + '|' + y);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil((w + 2 * Mg) * pd); cv.height = Math.ceil((h + 2 * Mg) * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, (Mg - x) * pd, (Mg - y) * pd);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS_GRAF.set(x + '|' + y, c);
        if (CAPAS_GRAF.size > 12) CAPAS_GRAF.delete(CAPAS_GRAF.keys().next().value);
    }
    drawingContext.drawImage(c.cv, x - Mg, y - Mg, w + 2 * Mg, h + 2 * Mg);
}
const numEje = (v) => { const a = Math.abs(v); return f1(+v.toFixed(3), a > 0 && a < 1 && Math.abs(v * 10 - Math.round(v * 10)) > 1e-6 ? 2 : a > 0 && a < 10 && Math.abs(v - Math.round(v)) > 1e-6 ? 1 : 0); };
// Ejes y rejilla comunes. Devuelve las funciones X(t), Y(v) y los bordes.
function ejes(x, y, w, h, o, G, caja) {
    const L = caja.L, Rr = caja.R, Tp = caja.T, B = caja.B;
    const X = (t) => L + (t - (o.t0 || 0)) / (o.t1 - (o.t0 || 0)) * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const fsE = G ? 15 : 13;
    let rej = '';
    for (let t = o.t0 || 0; t <= o.t1 + 1e-9; t += o.dt) rej += `M${X(t)} ${Tp}V${B}`;
    for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) rej += `M${L} ${Y(v)}H${Rr}`;
    forma(rej, { s: THEME.paperGrid, sw: 1 });
    const y0 = o.y0 <= 0 && o.y1 >= 0 ? Y(0) : B;
    forma(`M${L} ${y0}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
    const limX = Rr - (o.ux ? anchoT(o.ux, { fs: fsE, w: 700, sys: true }) + 14 : 0);
    if (!o.sinEtqX) for (let t = o.t0 || 0; t <= o.t1 + 1e-9; t += o.dt) if (t < o.t1 - 1e-9 && X(t) + anchoT(numEje(t), { fs: fsE, sys: true }) / 2 < limX) T(X(t), B + (G ? 21 : 17), o.fmtX ? o.fmtX(t) : numEje(t), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
    for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) T(L - 7, Y(v) + (G ? 5 : 4), numEje(v), { fs: fsE, a: 'end', c: THEME.paperInk, sys: true });
    if (o.ux) T(Rr + 4, B + (G ? 21 : 17), o.ux, { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
    return { X, Y };
}
function leyenda(series, Rr, yl, G, mv) {
    const fsL = G ? 16 : 14.5;
    let lx = Rr - (G ? 10 : mv ? 0 : 6);
    series.slice().reverse().forEach(se => {
        if (!se.lab) return;
        const ww = anchoT(se.lab, { fs: letraLegible(fsL), w: 700, sys: true }) * 1.06 + 30; lx -= ww;
        forma(`M${lx} ${yl}h18`, { s: se.c, sw: se.disc ? 2.4 : 4, dash: se.disc ? [5, 4] : null });
        T(lx + 22, yl + letraLegible(fsL) * 0.36, se.lab, { fs: fsL, w: 700, c: se.c, sys: true });
    });
}
function trazarSerie(se, X, Y, G) {
    const p = se.pts; if (!p || !p.length) return;
    let d = '';
    p.forEach((q, i) => { d += (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); });
    if (!se.disc) forma(d, { s: INK, sw: 7, lj: 'round', op: 0.18 });
    forma(d, { s: se.c, sw: se.w || 3.4, lj: 'round', lc: 'round', dash: se.disc ? [7, 5] : null });
    if (se.punto) { const u = se.punto; circ_(X(u[0]), Y(u[1]), G ? 7 : 5.5, { f: se.c, s: INK, sw: 2 }); if (G && se.etq) etiquetaPapel(limita(X(u[0]) + 16, X(p[0][0]) + 70, X(p[p.length - 1][0]) - 60), Y(u[1]) - 22, se.etq, se.c, 15); }
}
// Gráfica de líneas: o = { tit, ud, ux, t0, t1, dt, y0, y1, dy, series: [{ pts, c, lab, w, disc, punto, etq }], cursor }
function grafica(x, y, w, h, o, G) {
    const mv = LAY.movil && !G, caja = { L: x + (G ? 64 : 52), R: x + w - (G ? 24 : 16), T: y + (G ? 62 : mv ? 76 : 52), B: y + h - (G ? 34 : 26) };
    let ejesF;
    const clave = ['l', o.tit, o.ud, o.ux, o.t0, o.t1, o.dt, o.y0, o.y1, o.dy, G, o.series.map(s => s.lab + s.c + (s.disc ? 'd' : '')).join(',')].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        ejes(x, y, w, h, o, G, caja);
        T(caja.L + 2, caja.T - (G ? 10 : 8), o.ud, { fs: G ? 15 : 13, w: 600, c: THEME.paperInk, sys: true });
        leyenda(o.series, caja.R, caja.T - (G ? 14 : mv ? 30 : 12), G, mv);
    });
    ejesF = { X: (t) => caja.L + (t - (o.t0 || 0)) / (o.t1 - (o.t0 || 0)) * (caja.R - caja.L), Y: (v) => caja.B - (v - o.y0) / (o.y1 - o.y0) * (caja.B - caja.T) };
    recortar(R(caja.L - 8, caja.T - 10, caja.R - caja.L + 16, caja.B - caja.T + 18, 0), () => o.series.forEach(se => trazarSerie(se, ejesF.X, ejesF.Y, G)));
    if (o.cursor != null) forma(`M${ejesF.X(o.cursor)} ${caja.T - 4}V${caja.B}`, { s: THEME.cursor, sw: 2.6 });
}
// Dos tiras apiladas con el mismo eje de tiempo: o = { tit, t0, t1, dt, ux, tiras: [{ ud, y0, y1, dy, c, pts }] }
function graficaApilada(x, y, w, h, o, G) {
    const L = x + (G ? 70 : 56), Rr = x + w - (G ? 24 : 18), top = y + (G ? 50 : 40), bot = y + h - (G ? 34 : 28), gap = G ? 26 : 16;
    const hT = (bot - top - gap) / 2;
    const cajas = [{ L, R: Rr, T: top + 6, B: top + hT }, { L, R: Rr, T: top + hT + gap + 6, B: bot }];
    const clave = ['ap', o.tit, o.t0, o.t1, G, o.tiras.map(t => t.ud + t.y0 + t.y1 + t.c).join(',')].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        o.tiras.forEach((ti, k) => {
            ejes(x, y, w, h, { t0: o.t0, t1: o.t1, dt: o.dt, y0: ti.y0, y1: ti.y1, dy: ti.dy, sinEtqX: k === 0, ux: k ? o.ux : null, fmtX: o.fmtX }, G, cajas[k]);
            T(L + 6, cajas[k].T + 12, ti.ud, { fs: G ? 16 : 14.5, w: 700, c: ti.c, sys: true });
        });
    });
    o.tiras.forEach((ti, k) => {
        const c = cajas[k], X = (t) => c.L + (t - o.t0) / (o.t1 - o.t0) * (c.R - c.L), Y = (v) => c.B - (limita(v, ti.y0 - (ti.y1 - ti.y0) * 0.08, ti.y1 + (ti.y1 - ti.y0) * 0.08) - ti.y0) / (ti.y1 - ti.y0) * (c.B - c.T);
        recortar(R(c.L - 4, c.T - 10, c.R - c.L + 8, c.B - c.T + 18, 0), () => trazarSerie({ pts: ti.pts, c: ti.c, punto: ti.pts && ti.pts.length ? ti.pts[ti.pts.length - 1] : null, w: 3.2 }, X, Y, G));
    });
    if (o.cursor != null) { const X = (t) => L + (t - o.t0) / (o.t1 - o.t0) * (Rr - L); forma(`M${X(o.cursor)} ${top}V${bot}`, { s: THEME.cursor, sw: 2.4 }); }
}
// Histograma: o = { tit, ud, ux, t0, t1, dt, y1, dy, barras: [[x0, x1, v, col]], marcas: [[x, etq]] }
function histograma(x, y, w, h, o, G) {
    const mv = LAY.movil && !G, caja = { L: x + (G ? 64 : 52), R: x + w - (G ? 24 : 16), T: y + (G ? 62 : mv ? 60 : 52), B: y + h - (G ? 34 : 26) };
    const clave = ['h', o.tit, o.ud, o.ux, o.t0, o.t1, o.dt, o.y1, o.dy, G].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        ejes(x, y, w, h, { t0: o.t0, t1: o.t1, dt: o.dt, y0: 0, y1: o.y1, dy: o.dy, ux: o.ux, fmtX: o.fmtX }, G, caja);
        T(caja.L + 2, caja.T - (G ? 10 : 8), o.ud, { fs: G ? 15 : 13, w: 600, c: THEME.paperInk, sys: true });
    });
    const X = (t) => caja.L + (t - o.t0) / (o.t1 - o.t0) * (caja.R - caja.L), Y = (v) => caja.B - v / o.y1 * (caja.B - caja.T);
    recortar(R(caja.L, caja.T - 4, caja.R - caja.L, caja.B - caja.T + 4, 0), () => {
        o.barras.forEach(([a, b, v, col]) => { if (v <= 0) return; const yy = Y(Math.min(v, o.y1)); rect_(X(a), yy, Math.max(1.5, X(b) - X(a) - 0.6), caja.B - yy, 0, { f: col }); });
        (o.zonas || []).forEach(([a, b, col]) => rect_(X(a), caja.T, X(b) - X(a), caja.B - caja.T, 0, { f: col, op: 0.18 }));
    });
    (o.marcas || []).forEach(([t, etq, col]) => { const xx = X(t); forma(`M${xx} ${caja.T}V${caja.B}`, { s: col || THEME.cursor, sw: 2, dash: [5, 4] }); if (etq) etiquetaPapel(limita(xx, caja.L + 40, caja.R - 40), caja.T + 12, etq, col || THEME.paperInk, 14); });
}
function etiquetaPapel(x, y, lab, col, fs) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 18, h = letraLegible(fs) + 10;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: THEME.paper, s: col, sw: 2 });
    T(x, y + letraLegible(fs) * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
function pintarGrafica(z, o, G) {
    if (o.tipo === 'leer') o.pinta(z.x, z.y, z.w, z.h);
    else if (o.tipo === 'apilada') graficaApilada(z.x, z.y, z.w, z.h, o, G);
    else if (o.tipo === 'hist') histograma(z.x, z.y, z.w, z.h, o, G);
    else grafica(z.x, z.y, z.w, z.h, o, G);
}
function dibujarGraficas() {
    const g = M().grafica(), m = LAY.movil;
    pintarGrafica(LAY.graf, g, m && S.zoom);
    if (S.zoom && !m && g.tipo !== 'leer') {
        forma(`M0 ${SH}V24Q0 0 24 0H${SW - 24}Q${SW} 0 ${SW} 24V${SH}Z`, { f: THEME.panelBg });
        pintarGrafica({ x: 18, y: 18, w: SW - 36, h: SH - 36 }, g, true);
    }
}
function colocarZoom() {
    if (!LAY) return;
    const z = LAY.graf, m = LAY.movil, b = $('zoom-g1'), c = $('zoom-cerrar');
    if (!b) return;
    const leer = MOD[S.modo] && MOD[S.modo].sinZoom && MOD[S.modo].sinZoom();
    colocarSobreLienzo(b, { x: z.x + z.w - 40, y: z.y + 8, w: 28 }, CV_W, CV_H);
    b.setAttribute('aria-pressed', String(!!S.zoom));
    b.hidden = m || leer;
    colocarSobreLienzo(c, { x: SW - 18 - 40, y: 26, w: 32 }, CV_W, CV_H);
    c.hidden = m || !S.zoom;
}
function ampliar() {
    if (MOD[S.modo].sinZoom && MOD[S.modo].sinZoom()) return;
    S.zoom = S.zoom ? null : 'g1';
    colocarZoom();
    const g = M().grafica();
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: g.tit }) : i18n.t('Gráfica de nuevo en su sitio.') });
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Mesa de física vista desde arriba. Imanes: un imán sobre una cartulina con limaduras de hierro y brújulas. La corriente imanta: un hilo con corriente que atraviesa la cartulina, rodeado de brújulas. Cargas en movimiento: un tubo de haz de electrones entre dos bobinas, un espectrómetro de masas y un selector de velocidades. Inducción: un imán que entra en una bobina conectada a un galvanómetro, dos bobinas y un generador con bombilla. A la derecha, el panel de estado, una gráfica y tres preguntas. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    MODOS.forEach(k => MOD[k].iniciar && MOD[k].iniciar());
    iniciarEventos();
    cambiarModo('imanes', true);
    fitCanvas();
    aplicarUrl();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const m = LAY.movil, E1 = LAY.esc, mod = M();
    tarjetaE(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    if (!m) {
        if (!S.zoom) recortar(`M0 24A24 24 0 0 1 24 0H${SW - 24}A24 24 0 0 1 ${SW} 24V${SH}H0Z`, () => { KT = 1; mod.dibujar(false); rect_(0, 0, SW, SH, 0, { f: 'g:vineta' }); });
        forma(`M0 ${SH}H${SW}`, { s: THEME.cardEdge, sw: 1.5 });
    } else {
        recortar(R(0, 0, LAY.mundo.w, LAY.mundo.h, 22), () => {
            grupo({ s: MOV.s }, () => { KT = 1.9; mod.dibujar(true); KT = 1; });
            hudMovil();
        });
        tarjetaE(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    }
    dibujarPanel();
    dibujarGraficas();
    dibujarPiensa();
    ponerCursor();
}
// En el móvil la mesa se dibuja reducida: la lectura principal va aparte, a tamaño legible
function hudMovil() {
    const W = LAY.mundo.w, txt = M().hud ? M().hud() : '';
    if (txt) etiqueta(W - 10, 20, txt, CO.cam, 'end', 15);
    if (haySello()) { KT = 0.62; selloPapel(W / 2 - 100, LAY.mundo.h - 66, S.selloTxt[0], S.selloTxt[1], S.selloT0); KT = 1; }
}

// ═════════ RATÓN Y DEDO ═════════
function puntoMundo() { const s = LAY.movil ? MOV.s : 1; return [mouseX / s, mouseY / s]; }
function enLienzo(e) { return e && e.target && e.target.tagName === 'CANVAS'; }
function dentroMundo(x, y) { return x >= 0 && y >= 0 && x <= SW && y <= SH; }
function mousePressed(e) {
    if (S.zoom || !enLienzo(e)) return;
    const [x, y] = puntoMundo();
    if (!dentroMundo(x, y) || !M().pulsar) return;
    if (M().pulsar(x, y)) return false;
}
function mouseDragged() {
    if (!S.arr) return;
    const [x, y] = puntoMundo();
    M().arrastrar(limita(x, 0, SW), limita(y, 0, SH));
    return false;
}
function mouseReleased() { if (S.arr) { const a = S.arr; S.arr = null; if (M().soltar) M().soltar(a); } }
function doubleClicked(e) {
    if (S.zoom || !enLienzo(e) || !M().dobleClic) return;
    const [x, y] = puntoMundo();
    if (dentroMundo(x, y)) M().dobleClic(x, y);
}
function touchStarted(e) { if (enLienzo(e)) return mousePressed(e); }
function touchMoved() { if (S.arr) { mouseDragged(); return false; } }
function touchEnded() { mouseReleased(); }
function ponerCursor() {
    const cv = document.querySelector('#canvas-container canvas'); if (!cv) return;
    let c = '';
    if (!S.zoom && M().cursor) { const [x, y] = puntoMundo(); if (dentroMundo(x, y)) c = S.arr ? 'pointer' : M().cursor(x, y) || ''; }
    if (cv.style.cursor !== c) cv.style.cursor = c;
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
function sw(id, v) { const b = $(id); if (b) b.setAttribute('aria-checked', String(!!v)); }
function deslizador(id, valor, txt, aria) {
    const sl = $(id); if (!sl) return;
    sl.value = String(valor); pintarRelleno(sl);
    const v = $('val-' + id.replace(/^sl-/, '')); if (v) v.textContent = txt;
    sl.setAttribute('aria-valuetext', aria || txt);
}
function actualizarUI() {
    const b = document.body.classList;
    MODOS.forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    M().ui();
    escribirFrase();
}
function escribirFrase() {
    const [a, c] = M().frase();
    $('frase').innerHTML = `<strong>${a}</strong><br><em>${c}</em>`;
}
function cambiarModo(m, forzar) {
    if (!MOD[m] || (m === S.modo && !forzar)) return;
    S.modo = m; S.zoom = null; S.selloK = ''; S.arr = null;
    // la barra de tiempo solo existe en los modos con movimiento
    const tr = document.querySelector('.transporte'), hueco = document.querySelector(`#mandos-${m} .hueco-tiempo`);
    if (tr && hueco) hueco.appendChild(tr);
    if (MOD[m].entrar) MOD[m].entrar();
    actualizarUI();
    rehacerComposicion();
    colocarSello();
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    $('btn-reiniciar').addEventListener('click', reiniciar);
    const pantalla = (on) => {
        try {
            if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!on && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    };
    $('check-pantalla').addEventListener('change', (e) => pantalla(e.target.checked));
    $('btn-pantalla').addEventListener('click', () => pantalla(!document.fullscreenElement));
    $('check-formulas').addEventListener('change', (e) => { S.formulas = !e.target.checked; try { localStorage.setItem('sim-magnetismo-sin-formulas', e.target.checked ? '1' : '0'); } catch (er) { /* nada */ } });
    try { if (localStorage.getItem('sim-magnetismo-sin-formulas') === '1') { $('check-formulas').checked = true; S.formulas = false; } } catch (er) { /* nada */ }
    $('zoom-g1').addEventListener('click', ampliar);
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(); });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    iniciarTransporte({ hueco: '#hueco-tiempo-inicial', ritmos: [1, 0.5, 0.25] });
    iniciarEnlaceClase({ ruta: 'magnetismo', parametros: parametrosClase, nota: notaClase });
    MODOS.forEach(k => MOD[k].eventos());
    ayudaTeclado('panel-ayuda', [i18n.t('↑ ↓ ← →: mover el imán, la brújula o el imán de la bobina (con Mayús, más deprisa)'), i18n.t('Q y E: girar el imán · P: partirlo o juntarlo'), i18n.t('G: dar golpecitos a la cartulina · I: invertir la corriente o el campo'), i18n.t('M: meter o sacar el imán · C: cerrar o abrir el interruptor')]);
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(); return; }
        if (!e.target.closest || e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"]')) return;
        if (e.key.toLowerCase() === 'r') { reiniciar(); return; }
        if (M().teclas) M().teclas(e);
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso || grupo_.classList.contains('ritmo')) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { $('check-pantalla').checked = !!document.fullscreenElement; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-magnetismo-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}
// Mandos que solo valen en algunas situaciones (data-sits="a b")
function mostrarSits(modo, sit) { document.querySelectorAll(`#mandos-${modo} [data-sits]`).forEach(el => { el.hidden = !el.dataset.sits.split(' ').includes(sit); }); }
// Botón con varias opciones excluyentes (data-*) dentro de un modo
function opciones(sel, fn) { document.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => fn(b))); }
function interruptor(id, fn) { const b = $(id); if (b) b.addEventListener('click', () => { if (b.disabled) return; fn(); actualizarUI(); }); }

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
const coma = (v) => String(+(+v).toFixed(4)).replace('.', ',');
function parametrosClase(p) {
    if (S.modo !== 'imanes') p.set('modo', S.modo);
    M().parametros(p);
    if (!S.formulas) p.set('formulas', '0');
}
function notaClase(partes) { M().nota(partes); }
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const q = new URLSearchParams(location.search);
    const spec = {
        tema: (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo: (v) => { const k = { imanes: 'imanes', iman: 'imanes', corriente: 'corriente', oersted: 'corriente', orsted: 'corriente', cargas: 'cargas', lorentz: 'cargas', induccion: 'induccion', faraday: 'induccion' }[v]; if (k) cambiarModo(k); },
        formulas: (v) => { S.formulas = si(v); $('check-formulas').checked = !S.formulas; },
    };
    const modo = q.get('modo') ? ({ corriente: 'corriente', oersted: 'corriente', orsted: 'corriente', cargas: 'cargas', lorentz: 'cargas', induccion: 'induccion', faraday: 'induccion' }[q.get('modo').toLowerCase()] || 'imanes') : 'imanes';
    Object.assign(spec, MOD[modo].url(si), TIEMPO.ui ? TIEMPO.ui.urlParam : {}, { retos: (v) => { if (si(v)) abrirRetos(); } });
    aplicarParametrosUrl(spec);
    if (q.toString()) actualizarUI();
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}
// Acceso para las pruebas
window.__magnetismo = { S, MOD };

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos-imanes', 'mandos-corriente', 'mandos-cargas', 'mandos-induccion'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 540, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, h: 268, mandos: MANDOS_LADO },
    { nombre: 'Gráfica', x: 888, y: 268, w: 442, h: 412, mandos: MANDOS_LADO },
];
