'use strict';
// ═══════════════════════════════════════════════════════════════════
//  MODO 3 · CARGAS EN MOVIMIENTO (fuerza de Lorentz)
//  · Tubo de haz filiforme: electrones de 200 V en 1 mT giran en un círculo
//    de 4,8 cm. La rapidez no cambia (velocímetro fijo). Con el cañón
//    apagado, un electrón quieto no nota ninguna fuerza.
//  · Espectrómetro de masas: iones de 1000 V en 0,10–0,30 T. Los isótopos
//    del neón caen en sitios distintos; el ion F⁻ gira al otro lado.
//  · Selector de velocidades: placas a 4 cm y campo B; pasa quien lleva v = E / B.
//  Ejes de la pantalla: F = q · Bz · (−vy, vx), con Bz > 0 si B sale de la mesa (⊙).
// ═══════════════════════════════════════════════════════════════════
(function () {
    // ── Tubo de haz ──
    const TB = { cx: 330, cy: 272, rb: 168, px: 20 };                 // 20 px por cm
    const P0 = { x: TB.cx - 6, y: TB.cy + TB.rb - 36 };               // boca del cañón
    // ── Espectrómetro ──
    const ES = { px: 18, xs: 380, yp: 462, x0: 44, x1: 836, top: 40 }; // 18 px por cm; rendija en xs; placa en yp
    const RANURA = 19.0;                                               // cm desde la rendija
    // ── Selector ──
    const SE = { x0: 120, xa: 150, xb: 690, xw: 740, y: 270, pxm: 2160 };   // 2160 px por metro
    const GAP = SELECTOR.d * SE.pxm / 2;

    const K = {
        sit: 'tubo', B: { tubo: 1.0, espectro: 0.2, selector: 0.1 }, U: { tubo: 200, selector: 400 }, ion: 'natural', inv: false,
        canon: true, flechas: true, t: 0, hits: [], iones: [], emitir: 0, sel: [], pasan: 0, entran: [], pasaron: [], vSel: [], ranuraT: -9,
        fase: 0, rng: gen(91),
    };
    S.ca = K;
    const Bt = () => K.B[K.sit];                                        // tubo en mT; los otros en T
    const sz = () => K.inv ? -1 : 1;

    // ── Tubo: radio, camino y choque con el vidrio ──
    const vTubo = () => vAcelerada(FIS.e, FIS.me, K.U.tubo);
    const rTubo = () => radioGiro(FIS.me, vTubo(), FIS.e, Bt() / 1000);           // m
    let camino = { clave: '', pts: [], L: 0, choca: false, d: '' };
    function caminoTubo() {
        const clave = [Bt(), K.U.tubo, K.inv].join('|');
        if (camino.clave === clave) return camino;
        const r = rTubo() * 100 * TB.px, s = K.inv ? -1 : 1, cx = P0.x, cy = P0.y - r * s;
        const pts = [[P0.x, P0.y]]; let choca = false, L = 0;
        const paso = Math.min(0.02, 3 / r);
        for (let f = paso; f <= 2 * Math.PI + 1e-9; f += paso) {
            const x = cx + r * Math.sin(f), y = cy + r * s * Math.cos(f), q = pts[pts.length - 1];
            L += Math.hypot(x - q[0], y - q[1]); pts.push([x, y]);
            if (Math.hypot(x - TB.cx, y - TB.cy) > TB.rb - 4) { choca = true; break; }
        }
        let d = ''; pts.forEach((p, i) => { d += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
        camino = { clave, pts, L, choca, d, r, cx, cy, s };
        return camino;
    }
    function enCamino(c, l) {
        let acc = 0;
        for (let i = 1; i < c.pts.length; i++) {
            const a = c.pts[i - 1], b = c.pts[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (acc + s >= l) { const k = (l - acc) / s; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
            acc += s;
        }
        const n = c.pts.length; return [c.pts[n - 1][0], c.pts[n - 1][1], 0];
    }

    // ── Espectrómetro: iones que vuelan ──
    function radioIon(k) { const io = IONES[k], v = vAcelerada(FIS.e, io.m, 1000); return radioGiro(io.m, v, FIS.e, Bt()) * 100; }   // cm
    function elegirIon() {
        if (K.ion !== 'natural') return K.ion;
        const u = K.rng() * (NEON_NATURAL[0][1] + NEON_NATURAL[1][1]);
        return u < NEON_NATURAL[0][1] ? 'ne20' : 'ne22';
    }
    function lado(k) { return IONES[k].q * sz(); }                     // +1: cae a la derecha
    function avanzarEspectro(dt) {
        K.emitir += dt * 9;
        while (K.emitir >= 1) { K.emitir -= 1; K.iones.push({ k: elegirIon(), f: 0 }); }
        const vivos = [];
        for (const io of K.iones) {
            io.f += dt * Math.PI / 1.5;                                 // media vuelta en 1,5 s
            const r = radioIon(io.k) * ES.px, s = lado(io.k);
            const x = ES.xs + s * r * (1 - Math.cos(io.f)), y = ES.yp - r * Math.sin(io.f);
            io.x = x; io.y = y;
            const fuera = x < ES.x0 || x > ES.x1 || y < ES.top;
            if (fuera) { io.choca = true; io.vida = (io.vida || 0.25) - dt; if (io.vida > 0) vivos.push(io); continue; }
            if (io.f >= Math.PI) {
                const xc = ES.xs + s * 2 * r;
                K.hits.push({ x: xc, k: io.k }); if (K.hits.length > 900) K.hits.splice(0, K.hits.length - 900);
                if (io.k === 'ne22' && Math.abs(xc - (ES.xs + RANURA * ES.px)) < 0.3 * ES.px && s > 0) { K.ranuraT = S.t; RETOS_ESCENA.hecho('neon'); ponerSello('neon', i18n.t('¡NEÓN-22 EN LA RANURA!'), i18n.t('más masa, radio mayor')); }
                continue;
            }
            vivos.push(io);
        }
        K.iones = vivos;
    }

    // ── Selector: iones con rapideces distintas ──
    const vPasa = () => (K.U.selector / SELECTOR.d) / Bt();
    function avanzarSelector(dt) {
        K.emitir += dt * 12;
        while (K.emitir >= 1) { K.emitir -= 1; const v = (0.4 + 1.2 * K.rng()) * 1e5; K.sel.push({ v, x: SE.x0, y: SE.y, vy: 0 }); K.entran.push(v); if (K.entran.length > 2000) K.entran.shift(); }
        const io = IONES[SELECTOR.ion], escala = 2.5e-6 / 1.6;          // 1 s en pantalla = 1,56 µs reales
        const vivos = [];
        for (const p of K.sel) {
            if (p.fin) { p.vida -= dt; if (p.vida > 0) vivos.push(p); continue; }
            const dtr = dt * escala, n = 4;
            for (let i = 0; i < n; i++) {
                const h = dtr / n, dentro = p.x >= SE.xa && p.x <= SE.xb;
                const ay = dentro ? FIS.e * (K.U.selector / SELECTOR.d - sz() * p.v * Bt()) / io.m : 0;   // + hacia abajo en la pantalla
                p.vy += ay * h; p.x += p.v * h * SE.pxm; p.y += p.vy * h * SE.pxm;
            }
            (p.h = p.h || []).push([p.x, p.y]); if (p.h.length > 9) p.h.shift();
            if (p.x >= SE.xa && p.x <= SE.xb && Math.abs(p.y - SE.y) > GAP - 4) { p.fin = 'placa'; p.vida = 0.5; p.y = SE.y + Math.sign(p.y - SE.y) * (GAP - 4); vivos.push(p); continue; }
            if (p.x >= SE.xw) {
                if (Math.abs(p.y - SE.y) < 5) { K.pasan++; K.pasaron.push(p.v); if (K.pasaron.length > 1200) K.pasaron.shift(); if (p.x < 860) { vivos.push(p); continue; } }
                else { p.fin = 'pared'; p.vida = 0.4; p.x = SE.xw; vivos.push(p); }
                continue;
            }
            vivos.push(p);
        }
        K.sel = vivos;
    }

    // ── Avance ──
    function avanzar(dtR) {
        const dt = dtDelFotograma(dtR, 1 / 60);
        K.t += dt;
        if (K.sit === 'tubo') { const c = caminoTubo(); if (K.canon && !c.choca && !K.inv && K.t > 1.2) ponerSello('vuelta', i18n.t('¡VUELTA COMPLETA!'), i18n.t('la rapidez no cambia')); if (Math.abs(rTubo() * 100 - 3) < 0.05 && K.canon && !c.choca) RETOS_ESCENA.hecho('radio3'); }
        else if (K.sit === 'espectro') avanzarEspectro(dt);
        else avanzarSelector(dt);
    }

    // ── Dibujo: tubo ──
    function dibujarTubo() {
        mesa();
        const c = caminoTubo(), sentido = K.inv ? -1 : 1;
        bobinasHelmholtz(TB.cx, TB.cy, TB.rb + 10, sentido);
        // zócalo y cuello del cañón
        rect_(TB.cx - 34, TB.cy + TB.rb - 10, 68, 40, 8, { f: '#1d1f22', s: INK, sw: 2 });
        ampolla(TB.cx, TB.cy, TB.rb);
        // gas: brillo tenue; símbolos de B
        recortar(E(TB.cx, TB.cy, TB.rb - 4, TB.rb - 4), () => {
            for (let y = TB.cy - TB.rb + 36; y < TB.cy + TB.rb; y += 56) for (let x = TB.cx - TB.rb + 36; x < TB.cx + TB.rb; x += 56) simboloB(x, y, sentido, 7);
            // escalera de medida (diámetro en cm)
            const x = P0.x; forma(`M${x - 3} ${P0.y - 8}V${P0.y - 12 * TB.px}M${x + 3} ${P0.y - 8}V${P0.y - 12 * TB.px}`, { s: '#bfe8ff', sw: 1, op: 0.35 });
            for (let dcm = 2; dcm <= 12; dcm += 2) { const y = P0.y - dcm * TB.px; forma(`M${x - 9} ${y}H${x + 9}`, { s: '#bfe8ff', sw: 2, op: 0.6 }); T(x + 14, y + 5, String(dcm), { fs: 15 * KT, w: 700, c: '#bfe8ff', op: 0.85, sys: true }); }
        });
        T(P0.x - 14, P0.y - 12 * TB.px + 5, i18n.t('diámetro (cm)'), { fs: 15 * KT, w: 600, a: 'end', c: '#bfe8ff', sys: true });
        canon(P0.x, P0.y, 0, K.canon);
        if (K.canon) {
            const op = 0.85;
            haz(c.d, CO.haz, 3, op);
            if (c.choca) { const q = c.pts[c.pts.length - 1]; circ_(q[0], q[1], 14, { f: 'g:hazG' }); disco(q[0], q[1], 3.5, '#eaffef'); }
            // electrones (puntos que corren por el haz)
            const v = 170, n = Math.max(3, Math.round(c.L / 60));
            for (let i = 0; i < n; i++) { const l = ((K.t * v + i * c.L / n) % c.L + c.L) % c.L, [x, y] = enCamino(c, l); disco(x, y, 3, '#ffffff'); }
            if (K.flechas) {
                const l = (K.t * v) % c.L, [x, y, a] = enCamino(c, l);
                circ_(x, y, 7, { s: '#fff', sw: 2 });
                flecha(x, y, x + Math.cos(a) * 46, y + Math.sin(a) * 46, CO.verde, 3.2, 11, true);
                T(x + Math.cos(a) * 58, y + Math.sin(a) * 58 + 5, 'v', { fs: 17 * KT, w: 700, a: 'middle', c: CO.verde });
                const af = Math.atan2(c.cy - y, c.cx - x);
                flechaF(x, y, af, 40);
                T(x + Math.cos(af) * 54, y + Math.sin(af) * 54 + 5, 'F', { fs: 17 * KT, w: 700, a: 'middle', c: CO.F });
            }
        } else {
            // un electrón quieto delante del cañón: no nota ninguna fuerza
            circ_(P0.x + 26, P0.y, 10, { f: 'g:hazG' }); disco(P0.x + 26, P0.y, 4.5, '#ffffff', 1, INK, 1.2);
            T(P0.x + 26, P0.y + 4.5, '−', { fs: 13, w: 700, a: 'middle', c: INK, fija: true });
            llamada(P0.x + 40, P0.y - 34, i18n.t('electrón quieto: F = 0'), CO.cam, 'start');
        }
        // velocímetro fijo y lecturas
        const v = vTubo();
        if (K.canon) velocimetro(628, 28, cientifico(v, 1) + ' m/s', i18n.t('no cambia: F ⊥ v'));
        else velocimetro(628, 28, '0 m/s', i18n.t('quieto: no hay fuerza'));
        etiqueta(TB.cx + TB.rb + 76, TB.cy - TB.rb + 6, i18n.t('bobinas') + ' · B = ' + f1(Bt(), 2) + ' mT', CO.B, 'middle', 15);
        forma(`M${P0.x - 56} ${P0.y + 42}L${P0.x - 46} ${P0.y + 20}`, { s: '#ffe08a', sw: 1.6, op: 0.8 });
        etiqueta(P0.x - 76, P0.y + 54, i18n.t('cañón') + ' · ' + K.U.tubo + ' V', '#ffe08a', 'middle', 15);
        llamada(756, 150, i18n.t(sentido > 0 ? '⊙ B sale de la mesa' : '⊗ B entra en la mesa'), CO.B, 'middle');
        if (K.canon && c.choca) llamada(756, 470, i18n.t(K.inv ? 'se curva hacia abajo: choca' : 'no cabe: choca con el vidrio'), '#ffb35c', 'middle');
        else if (K.canon) llamada(756, 470, 'r = ' + f1(rTubo() * 100, 1) + ' cm', CO.cam, 'middle');
        dibujarSello(600, 300);
        rotuloEsc(24, 496, i18n.t('tubo de haz filiforme entre bobinas'));
    }

    // ── Dibujo: espectrómetro ──
    function camara(x, y, w, h) {
        sombra(R(x, y, w, h, 18), 8, 12, 16, 0.5);
        rect_(x, y, w, h, 18, { f: 'g:caja', s: INK, sw: 2.4 });
        rect_(x + 10, y + 10, w - 20, h - 20, 12, { f: '#0a1016', s: '#000', sw: 1.6 });
        forma(R(x + 14, y + 14, w - 28, h - 28, 10), { s: '#2a3b4a', sw: 1, op: 0.8 });
        [[x + 22, y + 22], [x + w - 22, y + 22], [x + 22, y + h - 22], [x + w - 22, y + h - 22]].forEach(([a, b]) => { circ_(a, b, 5, { f: 'g:acero', s: INK, sw: 1.2 }); forma(`M${a - 3} ${b}h6`, { s: '#333', sw: 1.2 }); });
    }
    function dibujarEspectro() {
        mesa();
        camara(24, 18, 832, 462);
        const s = sz();
        // zona del imán (polo) con B uniforme
        rect_(ES.x0, ES.top, ES.x1 - ES.x0, ES.yp - ES.top, 6, { f: CO.B, op: 0.06 });
        for (let y = ES.top + 30; y < ES.yp - 10; y += 52) for (let x = ES.x0 + 26; x < ES.x1; x += 52) simboloB(x, y, s, 7);
        // trayectorias de referencia (finas) para cada ion posible
        const especies = K.ion === 'natural' ? ['ne20', 'ne22'] : [K.ion];
        especies.forEach(k => {
            const r = radioIon(k) * ES.px, l = lado(k), cx = ES.xs + l * r;
            forma(`M${ES.xs} ${ES.yp}A${r} ${r} 0 0 ${l > 0 ? 1 : 0} ${cx + l * r} ${ES.yp}`, { s: IONES[k].col, sw: 1.2, op: 0.3, dash: [5, 6] });
        });
        // iones en vuelo
        K.iones.forEach(io => {
            const col = IONES[io.k].col, r = radioIon(io.k) * ES.px, l = lado(io.k);
            if (!io.choca) { let d = ''; for (let k = 0; k <= 6; k++) { const f = Math.max(0, io.f - 0.5 * (1 - k / 6)); d += (k ? 'L' : 'M') + (ES.xs + l * r * (1 - Math.cos(f))).toFixed(1) + ' ' + (ES.yp - r * Math.sin(f)).toFixed(1); } forma(d, { s: col, sw: 2.4, op: 0.45, lc: 'round' }); }
            circ_(io.x, io.y, 7, { f: col, op: 0.25 }); disco(io.x, io.y, 3.8, col, io.choca ? 0.5 : 1, INK, 1);
        });
        // placa detectora con las marcas acumuladas
        placa(ES.x0, ES.yp, ES.xs - 6 - ES.x0, 12, 'g:aceroV');
        placa(ES.xs + 6, ES.yp, ES.x1 - ES.xs - 6, 12, 'g:aceroV');
        K.hits.forEach(h => forma(`M${h.x} ${ES.yp + 1}V${ES.yp + 11}`, { s: IONES[h.k].col, sw: 1.4, op: 0.55 }));
        // regla desde la rendija
        let d = ''; for (let cm = -18; cm <= 25; cm++) { const x = ES.xs + cm * ES.px; if (x < ES.x0 || x > ES.x1) continue; d += `M${x} ${ES.yp - 1}v${cm % 5 ? -5 : -10}`; }
        forma(d, { s: '#cfe3f2', sw: 1.2, op: 0.7 });
        for (let cm = -15; cm <= 25; cm += 5) { const x = ES.xs + cm * ES.px; if (cm && x > ES.x0 + 10 && x < ES.x1 - 10) T(x, ES.yp - 15, String(Math.abs(cm)), { fs: 15 * KT, w: 600, a: 'middle', c: '#cfe3f2', sys: true }); }
        // ranura del detector a 19,0 cm
        const xr = ES.xs + RANURA * ES.px, luz = S.t - K.ranuraT < 0.5;
        rect_(xr - 4, ES.yp - 2, 8, 16, 1, { f: '#05080b', s: luz ? CO.verde : '#7a8a99', sw: 1.6 });
        circ_(xr, ES.yp + 24, 7, { f: luz ? CO.verde : '#2a3a2e', s: INK, sw: 1.5 });
        T(xr - 14, ES.yp + 29, i18n.t('detector a 19,0 cm'), { fs: 15 * KT, w: 600, a: 'end', c: '#cfe3f2', sys: true });
        // rendija de entrada y fuente de iones
        rect_(ES.xs - 6, ES.yp, 12, 12, 1, { f: '#05080b' });
        rect_(ES.xs - 44, ES.yp + 18, 88, 46, 8, { f: 'g:caja', s: INK, sw: 2 });
        T(ES.xs, ES.yp + 38, i18n.t('fuente'), { fs: 15 * KT, w: 600, a: 'middle', c: '#dfe6ec', sys: true });
        T(ES.xs, ES.yp + 56, '1000 V', { fs: 15 * KT, w: 700, a: 'middle', c: '#ffe08a', sys: true });
        flecha(ES.xs, ES.yp + 8, ES.xs, ES.yp - 26, '#fff', 2.4, 9);
        etiqueta(ES.x1 - 90, ES.top + 26, 'B = ' + f1(Bt(), 3) + ' T', CO.B, 'middle', 16);
        llamada(ES.x0 + 120, ES.top + 26, i18n.t(s > 0 ? '⊙ B sale de la mesa' : '⊗ B entra en la mesa'), CO.B, 'middle');
        especies.forEach(k => { const x = ES.xs + lado(k) * 2 * radioIon(k) * ES.px; if (x > ES.x0 + 30 && x < ES.x1 - 30) { forma(`M${x} ${ES.yp - 22}V${ES.yp - 40}`, { s: IONES[k].col, sw: 1.6 }); etiqueta(x + (k === 'ne22' ? 26 : k === 'ne20' ? -26 : 0), ES.yp - 54, IONES[k].sim, IONES[k].col, 'middle', 15); } });
        T(ES.x0 + 10, ES.yp + 30, i18n.t('placa detectora'), { fs: 15 * KT, w: 600, c: '#cfe3f2', sys: true });
        if (K.ion === 'f19') llamada(ES.xs - 150, 200, i18n.t('carga negativa: gira al otro lado'), IONES.f19.col, 'middle');
        dibujarSello(500, 120);
    }

    // ── Dibujo: selector ──
    function dibujarSelector() {
        mesa();
        camara(24, 60, 832, 420);
        const s = sz(), yA = SE.y - GAP, yB = SE.y + GAP;
        rect_(SE.xa, 120, SE.xb - SE.xa, 300, 8, { f: CO.B, op: 0.07 });
        for (let y = 140; y < 420; y += 46) for (let x = SE.xa + 24; x < SE.xb; x += 52) if (Math.abs(y - SE.y) > GAP + 8 || true) simboloB(x, y, -s, 7);
        // campo eléctrico entre las placas
        if (K.U.selector > 0) { let d = ''; for (let x = SE.xa + 40; x < SE.xb; x += 80) d += `M${x} ${yA + 14}V${yB - 16}`; forma(d, { s: '#ffb35c', sw: 1.4, op: 0.5, dash: [4, 5] }); for (let x = SE.xa + 40; x < SE.xb; x += 80) flecha(x, yB - 30, x, yB - 14, '#ffb35c', 1.4, 7); }
        placa(SE.xa, yA - 14, SE.xb - SE.xa, 14, 'g:aceroV', '+');
        placa(SE.xa, yB, SE.xb - SE.xa, 14, 'g:aceroV', '−');
        cable(`M214 50C214 110 ${SE.xa + 30} ${yA - 70} ${SE.xa + 30} ${yA - 8}`, '#c8342a', '#5e130e');
        cable(`M166 50C110 56 32 96 32 176V${yB + 4}C32 ${yB + 26} 48 ${yB + 30} 66 ${yB + 30}H118C136 ${yB + 30} 134 ${yB + 7} ${SE.xa + 4} ${yB + 7}`, '#2c3036', '#0c0d0f');
        rect_(150, 6, 190, 48, 10, { f: 'g:caja', s: INK, sw: 2.2 });
        rect_(160, 13, 96, 34, 6, { f: '#0b1a10', s: '#000', sw: 2 }); T(250, 39, K.U.selector + ' V', { fs: 21, w: 700, a: 'end', c: '#ffe08a', fija: true });
        if (!LAY.movil) T(266, 36, i18n.t('placas'), { fs: 15, w: 600, c: '#cfd8e0', sys: true });
        // fuente y pared con rendija
        rect_(40, SE.y - 30, 62, 60, 8, { f: 'g:caja', s: INK, sw: 2 }); forma(`M102 ${SE.y - 14}L${SE.x0 - 4} ${SE.y - 4}V${SE.y + 4}L102 ${SE.y + 14}Z`, { f: 'g:acero', s: INK, sw: 1.6, bb: [102, SE.y - 14, 16, 28] }); circ_(71, SE.y, 14, { f: '#ff8a5c', op: 0.35 }); disco(71, SE.y, 6, '#ffb35c', 1, INK, 1.2); T(75, SE.y - 40, i18n.t('iones'), { fs: 15 * KT, w: 600, a: 'middle', c: '#dfe6ec', sys: true });
        rect_(SE.x0 - 4, SE.y - 3, 8, 6, 1, { f: '#05080b' });
        rect_(SE.xw, 120, 12, SE.y - 5 - 120, 2, { f: 'g:acero', s: INK, sw: 1.5 });
        rect_(SE.xw, SE.y + 5, 12, 420 - SE.y - 5, 2, { f: 'g:acero', s: INK, sw: 1.5 });
        rect_(778, SE.y - 34, 64, 68, 8, { f: 'g:caja', s: INK, sw: 2 });
        T(810, SE.y - 8, String(K.pasan), { fs: 20 * KT, w: 700, a: 'middle', c: CO.verde });
        T(810, SE.y + 16, i18n.t('pasan'), { fs: 15 * KT, w: 600, a: 'middle', c: '#dfe6ec', sys: true });
        // iones
        const vp = vPasa();
        const colV = (v) => v > vp * 1.05 ? '#ff8a5c' : v < vp * 0.95 ? '#7ee0ff' : CO.verde;
        K.sel.forEach(p => {
            const col = colV(p.v);
            if (p.h && p.h.length > 1 && !p.fin) forma('M' + p.h.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), { s: col, sw: 2.2, op: 0.45, lc: 'round', lj: 'round' });
            disco(p.x, p.y, 3.6, col, p.fin ? 0.4 : 1, INK, 1);
        });
        // leyenda de colores
        [['#7ee0ff', 'lentos'], [CO.verde, 'justos'], ['#ff8a5c', 'rápidos']].forEach(([c, t], i) => { disco(48, 372 + i * 26, 5, c, 1, INK, 1); T(60, 377 + i * 26, i18n.t(t), { fs: 15 * KT, w: 600, c, sys: true }); });
        if (!K.inv && K.U.selector > 0) { etiqueta(SE.xb - 84, yA - 38, i18n.t('rápidos: suben'), '#ff8a5c', 'middle', 15); etiqueta(SE.xb - 84, yB + 52, i18n.t('lentos: bajan'), '#7ee0ff', 'middle', 15); }
        // fuerzas sobre un ion que va justo a v = E/B (o el que haya en medio)
        if (K.flechas) {
            const x = (SE.xa + SE.xb) / 2, y = SE.y;
            const FE = K.U.selector > 0 ? 36 : 0, FB = limita(36 * (sz() * vp * Bt()) / Math.max(1e-9, K.U.selector / SELECTOR.d), -60, 60) || 30 * sz();
            disco(x, y, 6, '#fff', 0.9, INK, 1.5);
            if (FE) { flechaF(x - 6, y, Math.PI / 2, FE); etiqueta(x - 80, y + 20, i18n.t('F eléctrica'), CO.F, 'middle', 15); }
            flechaF(x + 6, y, FB > 0 ? -Math.PI / 2 : Math.PI / 2, Math.abs(FB));
            etiqueta(x + 86, y + (FB > 0 ? -20 : 20), i18n.t('F magnética'), CO.F, 'middle', 15);
        }
        etiqueta(SE.xb - 70, 98, 'B = ' + f1(Bt(), 3) + ' T', CO.B, 'middle', 16);
        etiqueta(SE.xa + 70, 98, 'E = ' + miles(K.U.selector / SELECTOR.d) + ' V/m', '#ffb35c', 'middle', 16);
        llamada((SE.xa + SE.xb) / 2, 98, i18n.t(s > 0 ? '⊗ B entra en la mesa' : '⊙ B sale de la mesa'), CO.B, 'middle');
        rotuloEsc(24, 496, i18n.t('selector de velocidades · placas a 4 cm'));
    }
    function dibujar() { if (K.sit === 'tubo') dibujarTubo(); else if (K.sit === 'espectro') dibujarEspectro(); else dibujarSelector(); }

    // ── Números ──
    const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    function cientifico(v, d = 1) { const e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e); return f1(m, d) + ' · 10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).replace(/\d/g, x => SUP[x]); }

    // ── Panel ──
    function estado() {
        if (K.sit === 'tubo') {
            const c = caminoTubo(), r = rTubo() * 100;
            if (!K.canon) return { k: 'quieto', tag: i18n.t('QUIETO: F = 0'), col: '#9ec9ff', tag2: i18n.t('cañón apagado'), msg: i18n.t('Un electrón quieto dentro del campo magnético no nota ninguna fuerza: el campo magnético solo empuja a las cargas que se mueven. Enciende el cañón.'), eq: ['F = |q| · v · B', 'v = 0  →  F = 0'], eqSin: [i18n.t('Sin movimiento, no hay fuerza magnética')] };
            if (K.inv) return { k: 'inv', tag: i18n.t('HACIA ABAJO'), col: '#ffb35c', tag2: i18n.t('campo invertido'), msg: i18n.t('Al invertir el campo, la fuerza cambia de sentido: el haz se curva hacia abajo y choca enseguida con el vidrio. Vuelve a invertirlo.'), eq: ['F = q · v · B', i18n.t('B al revés  →  F al revés')], eqSin: [i18n.t('Campo al revés, fuerza al revés')] };
            if (c.choca) return { k: 'choca', tag: i18n.t('CHOCA CON EL VIDRIO'), col: '#ffb35c', tag2: 'r = ' + f1(r, 1) + ' cm', msg: i18n.t('El círculo saldría de {r} cm de radio: no cabe en la ampolla. Sube el campo o baja la tensión del cañón.', { r: f1(r, 1) }), eq: ['r = m · v / (|q| · B)', 'r = ' + f1(r, 1) + ' cm'], eqSin: [i18n.t('Más B: círculo más pequeño')] };
            return { k: 'gira', tag: i18n.t('GIRA EN CÍRCULO'), col: CO.cam, tag2: 'r = ' + f1(r, 1) + ' cm',
                msg: i18n.t('La fuerza magnética es siempre perpendicular a la velocidad: el electrón no gana ni pierde rapidez, solo cambia de dirección. Por eso da vueltas en un círculo.'),
                eq: ['r = m · v / (|q| · B)', 'r = 9,11 · 10⁻³¹ · ' + cientifico(vTubo()) + ' / (1,60 · 10⁻¹⁹ · ' + f1(Bt() / 1000, 5) + ') = ' + f1(r, 1) + ' cm'],
                eqSin: [i18n.t('Más B: círculo más pequeño'), i18n.t('Más rápido: círculo más grande')] };
        }
        if (K.sit === 'espectro') {
            const r20 = radioIon('ne20'), r22 = radioIon('ne22'), rf = radioIon('f19');
            if (K.ion === 'f19') return { k: 'f19', tag: i18n.t('ION NEGATIVO'), col: IONES.f19.col, tag2: '¹⁹F⁻', msg: i18n.t('El ion de flúor tiene carga negativa: la fuerza magnética va al lado contrario y cae a la izquierda de la rendija. El signo de la carga decide hacia dónde gira.'), eq: ['r = m · v / (|q| · B)', '¹⁹F⁻: r = ' + f1(rf, 1) + ' cm, ' + i18n.t('a la izquierda')], eqSin: [i18n.t('Carga negativa: gira al otro lado')] };
            const enRanura = S.t - K.ranuraT < 1.5;
            return { k: 'esp' + enRanura, tag: enRanura ? i18n.t('²²Ne EN LA RANURA') : i18n.t('ESPECTRÓMETRO'), col: CO.cam, tag2: 'B = ' + f1(Bt(), 3) + ' T',
                msg: i18n.t('Todos los iones entran con la misma energía (1000 V). Los más pesados giran con un radio mayor y caen más lejos: así se separan los isótopos del neón, que químicamente son iguales.'),
                eq: ['r = m · v / (|q| · B)', '²⁰Ne⁺: r = ' + f1(r20, 1) + ' cm  ·  ²²Ne⁺: r = ' + f1(r22, 1) + ' cm'], eqSin: [i18n.t('Más masa, radio mayor')] };
        }
        const vp = vPasa(), E = K.U.selector / SELECTOR.d;
        if (K.inv) return { k: 'selinv', tag: i18n.t('NO PASA NINGUNO'), col: '#ffb35c', tag2: i18n.t('campo invertido'), msg: i18n.t('Con el campo magnético invertido, la fuerza eléctrica y la magnética empujan hacia el mismo lado: todos los iones chocan con la placa de abajo.'), eq: ['F = q · E + q · v · B'], eqSin: [i18n.t('Las dos fuerzas van hacia abajo')] };
        if (!E) return { k: 'sinE', tag: i18n.t('SOLO FUERZA MAGNÉTICA'), col: '#9ec9ff', tag2: 'E = 0', msg: i18n.t('Sin tensión entre las placas solo queda la fuerza magnética, que desvía a todos hacia arriba. Sube la tensión para equilibrarla.'), eq: ['q · E = 0'], eqSin: [i18n.t('Sin tensión, nadie va recto')] };
        return { k: 'sel', tag: i18n.t('SELECTOR DE VELOCIDADES'), col: CO.cam, tag2: 'v = ' + cientifico(vp) + ' m/s',
            msg: i18n.t('La fuerza eléctrica empuja hacia abajo y la magnética hacia arriba. Solo los iones con v = E / B notan las dos iguales y pasan rectos por la rendija; los más rápidos suben y los lentos bajan.'),
            eq: ['q · E = q · v · B  →  v = E / B', 'v = ' + miles(E) + ' / ' + f1(Bt(), 3) + ' = ' + cientifico(vp) + ' m/s'], eqSin: [i18n.t('Pasan los que van a la rapidez justa')] };
    }
    function piensa() {
        if (K.sit === 'espectro') return ['¿Por qué el neón-22 cae más lejos?', '¿Hacia dónde gira un ion negativo?', '¿Hay más neón-20 o neón-22?'];
        if (K.sit === 'selector') return ['¿Por qué solo pasan los de v = E / B?', '¿Depende de la masa del ion?', '¿Y si inviertes el campo magnético?'];
        return ['¿Por qué no cambia la rapidez?', '¿Qué le pasa al radio si duplicas B?', 'Un electrón quieto, ¿nota fuerza?'];
    }

    // ── Gráficas ──
    function grafica() {
        if (K.sit === 'tubo') {
            const pts = []; let rmax = 1;
            for (let r = 1; r < 200; r += 0.5) { if (Math.hypot(6, TB.rb - 36 - r) + r < TB.rb - 4) rmax = r; else break; }
            rmax /= TB.px;
            for (let b = 0.45; b <= 2.0001; b += 0.02) { const r = radioGiro(FIS.me, vTubo(), FIS.e, b / 1000) * 100; if (r <= 13) pts.push([b, r]); }
            return { tit: i18n.t('Radio del círculo y campo'), ud: 'r (cm)', ux: 'B (mT)', t0: 0, t1: 2, dt: 0.5, y0: 0, y1: 12, dy: 2,
                series: [{ pts: [[0, rmax], [2, rmax]], c: THEME.gRoja, lab: i18n.t('cabe hasta aquí'), disc: true }, { pts, c: THEME.gSerie, lab: K.U.tubo + ' V', punto: K.canon ? [Bt(), rTubo() * 100] : null, etq: 'r = ' + f1(rTubo() * 100, 1) + ' cm' }], cursor: Bt() };
        }
        if (K.sit === 'espectro') {
            const bins = new Map();
            K.hits.forEach(h => { const io = IONES[h.k], d = Math.abs(h.x - ES.xs) / ES.px / 100, m = FIS.e * Bt() * Bt() * d * d / (8 * 1000) / FIS.u, b = Math.round(m * 5) / 5; const k = b + '|' + h.k; bins.set(k, (bins.get(k) || 0) + 1); });
            let mx = 10; bins.forEach(v => { mx = Math.max(mx, v); });
            const y1 = Math.ceil(mx / 10) * 10 * 1.15, barras = [];
            bins.forEach((v, k) => { const [b, s] = k.split('|'); barras.push([+b - 0.1, +b + 0.1, v, IONES[s].col]); });
            return { tipo: 'hist', tit: i18n.t('Espectro de masas'), ud: i18n.t('iones'), ux: i18n.t('masa (u)'), t0: 17, t1: 24, dt: 1, y1: Math.round(y1), dy: Math.max(5, Math.round(y1 / 5 / 5) * 5), barras, marcas: [[20, '²⁰Ne'], [22, '²²Ne']] };
        }
        const binsE = {}, binsP = {};
        K.entran.forEach(v => { const b = Math.floor(v / 1e5 * 25) / 25; binsE[b] = (binsE[b] || 0) + 1; });
        K.pasaron.forEach(v => { const b = Math.floor(v / 1e5 * 25) / 25; binsP[b] = (binsP[b] || 0) + 1; });
        let mx = 8; Object.values(binsE).forEach(v => { mx = Math.max(mx, v); });
        const barras = [];
        Object.keys(binsE).forEach(b => barras.push([+b, +b + 0.04, binsE[b], THEME.mut]));
        Object.keys(binsP).forEach(b => barras.push([+b, +b + 0.04, binsP[b], CO.verde]));
        const vp = vPasa() / 1e5, y1 = Math.ceil(mx * 1.15 / 5) * 5;
        return { tipo: 'hist', tit: i18n.t('Rapidez de los iones (gris: entran; verde: pasan)'), ud: i18n.t('iones'), ux: '10⁵ m/s', t0: 0.4, t1: 1.6, dt: 0.2, y1, dy: Math.max(1, Math.round(y1 / 5)), barras, zonas: vp >= 0.4 && vp <= 1.6 && !K.inv ? [[vp * 0.97, vp * 1.03, CO.verde]] : [], marcas: vp >= 0.4 && vp <= 1.6 ? [[vp, 'E / B']] : [] };
    }

    // ── Interfaz ──
    const CFG = {
        tubo: { lab: 'Campo magnético B', min: 0.5, max: 2, step: 0.05, fmt: (v) => f1(v, 2) + ' mT', chips: [[0.5, 'Débil', '0,50 mT'], [1, 'Aparato', '1,00 mT'], [1.5, 'Fuerte', '1,50 mT'], [2, 'Máximo', '2,00 mT']] },
        espectro: { lab: 'Campo magnético B', min: 0.1, max: 0.3, step: 0.005, fmt: (v) => f1(v, 3) + ' T', chips: [[0.15, 'Débil', '0,150 T'], [0.2, 'Normal', '0,200 T'], [0.25, 'Fuerte', '0,250 T'], [0.3, 'Máximo', '0,300 T']] },
        selector: { lab: 'Campo magnético B', min: 0.05, max: 0.25, step: 0.005, fmt: (v) => f1(v, 3) + ' T', chips: [[0.05, '', '0,050 T'], [0.1, '', '0,100 T'], [0.15, '', '0,150 T'], [0.2, '', '0,200 T']] },
    };
    function ponerChips() {
        const c = CFG[K.sit], sl = $('sl-B');
        sl.min = c.min; sl.max = c.max; sl.step = c.step;
        $('lab-B').textContent = i18n.t(c.lab);
        $('chips-B').innerHTML = c.chips.map(([v, a, b]) => `<button type="button" class="chip-ej" data-b="${v}">${a ? i18n.t(a) + '<small>' + b + '</small>' : b}</button>`).join('');
        $('chips-B').querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => { fijarB(+b.dataset.b); actualizarUI(); }));
        const u = $('sl-U');
        if (K.sit === 'tubo') { u.min = 100; u.max = 300; u.step = 5; $('lab-U').textContent = i18n.t('Tensión U'); }
        else { u.min = 0; u.max = 1000; u.step = 10; $('lab-U').textContent = i18n.t('Tensión placas'); }
    }
    function fijarB(v) { const c = CFG[K.sit]; K.B[K.sit] = limita(Math.round(v / c.step) * c.step, c.min, c.max); limpiar(); }
    function limpiar() { if (K.sit === 'espectro') K.hits = []; if (K.sit !== 'tubo') { K.pasan = 0; K.pasaron = []; K.entran = []; } }
    function ponerSituacion(sit) { K.sit = sit; K.iones = []; K.sel = []; K.hits = []; K.pasan = 0; K.pasaron = []; K.entran = []; K.inv = false; K.t = 0; olvidarSellos(); ponerChips(); }
    function ui() {
        marcar('[data-sit-ca]', x => x.dataset.sitCa === K.sit);
        mostrarSits('cargas', K.sit);
        const c = CFG[K.sit];
        deslizador('sl-B', Bt(), c.fmt(Bt()));
        marcar('#chips-B [data-b]', x => Math.abs(+x.dataset.b - Bt()) < 1e-6, 'aria-pressed');
        if (K.sit !== 'espectro') deslizador('sl-U', K.U[K.sit], K.U[K.sit] + ' V', i18n.t('{v} voltios', { v: K.U[K.sit] }));
        marcar('[data-ion]', x => x.dataset.ion === K.ion);
        sw('sw-canon', K.canon); sw('sw-flechas', K.flechas);
    }
    function frase() {
        if (K.sit === 'espectro') return [i18n.t('Ajusta B y mira dónde cae cada ion.'), i18n.t('más masa, radio mayor')];
        if (K.sit === 'selector') return [i18n.t('Equilibra la fuerza eléctrica con la magnética.'), i18n.t('pasan los que van a v = E / B')];
        return [i18n.t('Cambia B y la tensión y mira el círculo.'), i18n.t('la fuerza magnética no cambia la rapidez')];
    }
    function invertir() { K.inv = !K.inv; limpiar(); actualizarUI(); anunciar({ tag: 'invca-' + Date.now(), txt: i18n.t('Campo magnético invertido.') }); }
    function eventos() {
        opciones('[data-sit-ca]', b => { ponerSituacion(b.dataset.sitCa); actualizarUI(); });
        $('sl-B').addEventListener('input', (e) => { fijarB(+e.target.value); actualizarUI(); });
        $('sl-U').addEventListener('input', (e) => { if (K.sit === 'espectro') return; K.U[K.sit] = +e.target.value; limpiar(); actualizarUI(); });
        opciones('[data-ion]', b => { K.ion = b.dataset.ion; K.iones = []; actualizarUI(); });
        $('btn-inv-ca').addEventListener('click', invertir);
        interruptor('sw-canon', () => { K.canon = !K.canon; });
        interruptor('sw-flechas', () => { K.flechas = !K.flechas; });
    }
    function teclas(e) {
        const k = e.key.toLowerCase();
        if (k === 'i') invertir();
        else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.target.closest('button')) { e.preventDefault(); const c = CFG[K.sit]; fijarB(Bt() + (e.key === 'ArrowUp' ? 1 : -1) * c.step * (e.shiftKey ? 5 : 1)); actualizarUI(); }
    }
    function reiniciar() { K.B = { tubo: 1.0, espectro: 0.2, selector: 0.1 }; K.U = { tubo: 200, selector: 400 }; K.ion = 'natural'; K.canon = true; K.flechas = true; ponerSituacion(K.sit); }
    function parametros(p) {
        if (K.sit !== 'tubo') p.set('experimento', K.sit);
        const def = { tubo: 1.0, espectro: 0.2, selector: 0.1 }[K.sit];
        if (Math.abs(Bt() - def) > 1e-9) p.set('B', String(Bt()).replace('.', ','));
        if (K.sit !== 'espectro' && K.U[K.sit] !== { tubo: 200, selector: 400 }[K.sit]) p.set('U', String(K.U[K.sit]));
        if (K.sit === 'espectro' && K.ion !== 'natural') p.set('ion', K.ion);
        if (K.inv) p.set('invertido', '1');
        if (!K.canon) p.set('canon', '0');
        if (!K.flechas) p.set('flechas', '0');
    }
    function nota(partes) { partes.push(i18n.t('«Cargas en movimiento» con {s}', { s: { tubo: i18n.t('el tubo de haz'), espectro: i18n.t('el espectrómetro de masas'), selector: i18n.t('el selector de velocidades') }[K.sit] }) + ' · B = ' + CFG[K.sit].fmt(Bt())); }
    function url(si) {
        return {
            experimento: (v) => { const k = { tubo: 'tubo', espectro: 'espectro', espectrometro: 'espectro', selector: 'selector' }[v]; if (k) ponerSituacion(k); },
            B: (v) => { const n = parseFloat(String(v).replace(',', '.')); if (isFinite(n)) fijarB(n); },
            U: (v) => { const n = parseFloat(String(v).replace(',', '.')); if (isFinite(n) && K.sit !== 'espectro') K.U[K.sit] = limita(n, K.sit === 'tubo' ? 100 : 0, K.sit === 'tubo' ? 300 : 1000); },
            ion: (v) => { if (['natural', 'ne20', 'ne22', 'f19'].includes(v)) K.ion = v; },
            invertido: (v) => { K.inv = si(v); }, canon: (v) => { K.canon = si(v); }, flechas: (v) => { K.flechas = si(v); },
        };
    }

    MOD.cargas = {
        iniciar: () => ponerChips(), entrar: () => { ponerChips(); K.t = 0; }, avanzar, dibujar, estado, piensa, grafica,
        pulsar: () => false, arrastrar: () => {}, cursor: () => '', ui, frase, eventos, teclas, reiniciar, parametros, nota, url,
        hud: () => K.sit === 'tubo' ? 'r = ' + f1(rTubo() * 100, 1) + ' cm' : K.sit === 'espectro' ? 'B = ' + f1(Bt(), 3) + ' T' : 'v = E / B',
    };
})();
