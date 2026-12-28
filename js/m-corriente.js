'use strict';
// ═══════════════════════════════════════════════════════════════════
//  MODO 2 · LA CORRIENTE IMANTA (Ørsted, 1820)
//  Un hilo vertical atraviesa una cartulina con limaduras y brújulas. La
//  corriente crea un campo que rodea el hilo; el de la Tierra (26 µT hacia
//  el norte) compite con él y se puede apagar «como en el libro».
//  Dos hilos (con sus fuerzas), una espira y una bobina de 12 espiras.
//  Limaduras: solo giran donde el campo vence al rozamiento (unos 260 µT);
//  con golpecitos, a partir de unos 55 µT. Por eso con 6 A apenas se ordenan.
// ═══════════════════════════════════════════════════════════════════
(function () {
    const CART = { x: 60, y: 40, w: 520, h: 460, rot: 0.8 };
    const TRAZO_CART = trazoCartulina(CART);
    const X0 = 320, Y0 = 270;
    const NUBE = nubeLimaduras(8500, [56, 34, 530, 472], 23);
    const UMBRAL = 260e-6, UMBRAL_GOLPES = 55e-6;
    const SW_X = 672, SW_Y = 214;                  // interruptor de cuchilla
    const FUENTE = { x: 652, y: 38 };
    const MANO = { x: 760, y: 372 };
    const ESP = { a: 70 };                         // espira: 3,5 cm de radio
    const BOB = { n: 12, R: 56, paso: 17 };        // bobina: 12 espiras de 2,8 cm de radio, 20 cm… (12 · 0,85 cm)
    const L_BOB = BOB.n * BOB.paso;

    const C = {
        sit: 'hilo', I: 6, signo: 1, signo2: 1, cerrado: true, tierra: true, lim: true, lin: false,
        bg: { x: 358, y: 178, a: -Math.PI / 2, w: 0 }, agujas: [], golpesT: -9, limCv: null, limPrev: null, limT0: -9,
        limVer: 0, limHecho: -1, lineas: null, lineasClave: '', tocado: false, ultimoI: 6, cuarenta: false,
    };
    S.co = C;

    // ── Conductores de cada situación ──
    const Ief = () => C.cerrado ? C.I * C.signo : 0;
    function hilos() {
        const I = Ief();
        if (C.sit === 'hilo') return [{ x: X0, y: Y0, I }];
        if (C.sit === 'dos') return [{ x: X0 - 40, y: Y0, I }, { x: X0 + 40, y: Y0, I: C.cerrado ? C.I * C.signo2 * C.signo : 0 }];
        return [];
    }
    // Espiras: centro, eje (unitario) y radio (px). El ⊙ queda en C − a·e⊥ y el ⊗ en C + a·e⊥ (con I > 0).
    function espiras() {
        if (C.sit === 'espira') return [{ x: X0, y: Y0, ex: 0, ey: -1, a: ESP.a }];
        if (C.sit === 'bobina') { const out = []; for (let k = 0; k < BOB.n; k++) out.push({ x: X0 - L_BOB / 2 + BOB.paso * (k + 0.5), y: Y0, ex: 1, ey: 0, a: BOB.R }); return out; }
        return [];
    }
    function cruces() {
        const I = Ief(), out = hilos().map(h => ({ x: h.x, y: h.y, I: h.I }));
        espiras().forEach(e => { const px = -e.ey, py = e.ex; out.push({ x: e.x - px * e.a, y: e.y - py * e.a, I }); out.push({ x: e.x + px * e.a, y: e.y + py * e.a, I: -I }); });
        return out;
    }
    function campoCorriente(x, y) {
        let [bx, by] = campoHilos(x, y, hilos());
        const I = Ief();
        if (I) espiras().forEach(e => {
            const dx = (x - e.x) / PXCM / 100, dy = (y - e.y) / PXCM / 100, px = -e.ey, py = e.ex;
            const z = dx * e.ex + dy * e.ey, s = dx * px + dy * py, [Bz, Br] = campoEspira(z, Math.abs(s), e.a / PXCM / 100, I);
            const sg = s < 0 ? -1 : 1;
            bx += Bz * e.ex + Br * sg * px; by += Bz * e.ey + Br * sg * py;
        });
        return [bx, by];
    }
    const campo = (x, y) => { const b = campoCorriente(x, y); if (C.tierra) b[1] -= FIS.BT; return b; };
    const uT = (b) => Math.hypot(b[0], b[1]) * 1e6;

    // ── Brújulas fijas de cada situación ──
    function sitiosBrujulas() {
        const out = [];
        if (C.sit === 'hilo') [[60, 15], [140, 14]].forEach(([r, rb]) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; out.push([X0 + Math.cos(a) * r, Y0 + Math.sin(a) * r, rb]); } });
        else if (C.sit === 'dos') { out.push([X0, Y0, 14]); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.31; out.push([X0 + Math.cos(a) * 150, Y0 + Math.sin(a) * 128, 14]); } [-1, 1].forEach(s => out.push([X0 + s * 92, Y0, 14])); }
        else if (C.sit === 'espira') { out.push([X0, Y0, 15], [X0, Y0 - 96, 14], [X0, Y0 + 96, 14], [X0, Y0 - 176, 14], [X0, Y0 + 176, 14]); [-1, 1].forEach(s => { out.push([X0 + s * 70, Y0 - 52, 14], [X0 + s * 70, Y0 + 52, 14], [X0 + s * 122, Y0, 14], [X0 + s * 150, Y0 - 120, 14], [X0 + s * 150, Y0 + 120, 14]); }); }
        else { [-60, 0, 60].forEach(dx => out.push([X0 + dx, Y0, 14])); [-1, 1].forEach(s => { out.push([X0 + s * (L_BOB / 2 + 46), Y0, 14], [X0 + s * (L_BOB / 2 + 116), Y0, 14], [X0 + s * (L_BOB / 2 + 70), Y0 - 110, 14], [X0 + s * (L_BOB / 2 + 70), Y0 + 110, 14]); [-64, 0, 64].forEach(dx => out.push([X0 + dx, Y0 + s * (BOB.R + 58), 14])); }); }
        return out;
    }

    // ── Limaduras: cada una guarda su giro; solo cambian si el campo vence al rozamiento ──
    function sembrar() { const k = gen(41); NUBE.forEach(p => { p.a = k() * Math.PI; }); C.limVer++; }
    function ordenar(umbral, menear) {
        const k = gen(Math.floor(S.t * 1000) + 3);
        for (const p of NUBE) {
            const b = campo(p.x, p.y), m = Math.hypot(b[0], b[1]);
            if (m > umbral * (0.6 + 0.8 * p.u)) p.a = Math.atan2(b[1], b[0]) + (p.u2 - 0.5) * 0.24;
            else if (menear) p.a += (k() - 0.5) * 0.5;
        }
        C.limVer++;
    }
    function golpecitos() {
        ordenar(UMBRAL_GOLPES, true); C.golpesT = S.t; C.tocado = true;
        anunciar({ tag: 'golpes-' + Date.now(), txt: i18n.t('Golpecitos a la cartulina: las limaduras se ordenan donde el campo es fuerte.') });
    }
    const fueraLim = (x, y) => cruces().some(c => Math.hypot(x - c.x, y - c.y) < 16);
    function rehacerLimaduras() {
        const pd = Math.max(1, pixelDensity()), cv = document.createElement('canvas');
        cv.width = Math.ceil(SW * pd); cv.height = Math.ceil(SH * pd);
        const ctx = cv.getContext('2d'); ctx.setTransform(pd, 0, 0, pd, 0, 0);
        pintarLimaduras(ctx, NUBE, null, { fuera: fueraLim, recorte: TRAZO_CART, sinDensidad: true });
        C.limPrev = C.limCv; C.limCv = cv; C.limT0 = S.t; C.limHecho = C.limVer + '|' + pd + '|' + C.sit;
    }

    // ── Líneas de campo (del campo total) ──
    let CRU = [];
    function trazar(x, y, sgn) {
        let d = `M${x.toFixed(1)} ${y.toFixed(1)}`, n = 0; const x0 = x, y0 = y, pts = [[x, y]];
        for (let i = 0; i < 1100; i++) {
            const [bx, by] = campo(x, y), m = Math.hypot(bx, by); if (m < 1e-12) break;
            const [cx_, cy_] = campo(x + sgn * bx / m * 1.5, y + sgn * by / m * 1.5), m2 = Math.hypot(cx_, cy_) || 1;
            x += sgn * cx_ / m2 * 3; y += sgn * cy_ / m2 * 3; n++;
            d += `L${x.toFixed(1)} ${y.toFixed(1)}`; pts.push([x, y]);
            if (n > 24 && Math.hypot(x - x0, y - y0) < 4.5) return { d: d + 'Z', pts, cerrada: true };
            if (x < 40 || x > 600 || y < 20 || y > 520) break;
            if (CRU.some(c => Math.hypot(x - c.x, y - c.y) < 7)) break;
        }
        return { d, pts, cerrada: false };
    }
    function rehacerLineas() {
        const semillas = []; CRU = cruces();
        if (C.sit === 'hilo') [1, 1.6, 2.5, 4, 6.4, 10].forEach(r => semillas.push([X0 + r * PXCM, Y0]));
        else if (C.sit === 'dos') { [1, 2, 3.4].forEach(r => { semillas.push([X0 + 40 + r * PXCM, Y0], [X0 - 40 - r * PXCM, Y0]); }); [5.5, 8, 11].forEach(r => semillas.push([X0 + 40 + r * PXCM, Y0])); semillas.push([X0, Y0 - 1], [X0 + 20, Y0], [X0 - 20, Y0]); }
        else if (C.sit === 'espira') for (let i = -3; i <= 3; i++) semillas.push([X0 + i * 19, Y0]);
        else for (let i = -3; i <= 3; i++) semillas.push([X0, Y0 + i * 15]);
        if (C.tierra && C.sit !== 'hilo' && C.sit !== 'dos') for (let x = 90; x < 580; x += 70) semillas.push([x, 500]);
        const out = [];
        semillas.forEach(([x, y]) => { const a = trazar(x, y, 1); out.push(a); if (!a.cerrada) out.push(trazar(x, y, -1)); });
        C.lineas = out; C.lineasClave = claveCampo();
    }
    const claveCampo = () => [C.sit, Ief(), C.signo2, C.tierra].join('|');

    // ── Avance ──
    function agujaHacia(cur, obj, w, dt) {
        let d = obj - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        w += (d * 26 - w * 5.5) * dt; return [cur + w * dt, w];
    }
    const sitios = { k: '', v: [] };
    function avanzar(dt) {
        const k = C.sit; if (sitios.k !== k) { sitios.k = k; sitios.v = sitiosBrujulas(); C.agujas = sitios.v.map(() => ({ a: -Math.PI / 2, w: 0 })); }
        sitios.v.forEach(([x, y], i) => { const b = campo(x, y); if (Math.hypot(b[0], b[1]) > 2e-7) { const g = C.agujas[i]; [g.a, g.w] = agujaHacia(g.a, Math.atan2(b[1], b[0]), g.w, dt); } else C.agujas[i].w *= 0.9; });
        const b = campo(C.bg.x, C.bg.y);
        if (Math.hypot(b[0], b[1]) > 2e-7) [C.bg.a, C.bg.w] = agujaHacia(C.bg.a, Math.atan2(b[1], b[0]), C.bg.w, dt);
        // ¿45° entre el norte y la aguja?
        const desv = Math.abs(gradosNorte(Math.atan2(b[1], b[0])));
        C.cuarenta = C.tierra && Ief() !== 0 && !S.arr && Math.abs(desv - 45) < 2 && Math.abs(C.bg.w) < 0.3;
        if (C.cuarenta) RETOS_ESCENA.hecho('cuarenta');
        const pd = Math.max(1, pixelDensity());
        if (C.limHecho !== C.limVer + '|' + pd + '|' + C.sit) rehacerLimaduras();
        if (C.lin && C.lineasClave !== claveCampo()) rehacerLineas();
    }
    // Ángulo de la aguja medido desde el norte (−y), en grados, con signo (+ hacia el este)
    const gradosNorte = (a) => { let g = (a + Math.PI / 2) / RAD; while (g > 180) g -= 360; while (g < -180) g += 360; return g; };

    // ── Dibujo ──
    function conductores() {
        const I = Ief();
        if (C.sit === 'espira' || C.sit === 'bobina') {
            // lo que va por encima de la cartulina se ve desde arriba como un hilo de cobre que salta de un cruce a otro
            espiras().forEach((e, k) => {
                const px = -e.ey, py = e.ex, a = [e.x - px * e.a, e.y - py * e.a], b = [e.x + px * e.a, e.y + py * e.a];
                const inc = C.sit === 'bobina' ? BOB.paso * 0.5 : 0, d = `M${a[0]} ${a[1]}L${b[0] + inc} ${b[1]}`;
                grupo({ x: 12, y: 18 }, () => forma(d, { s: '#000', sw: 7, op: 0.16 }));
                forma(d, { s: '#5a2a0a', sw: 8, lc: 'round' });
                forma(d, { s: '#d58a4a', sw: 5, lc: 'round' });
                grupo({ x: -1, y: -1.5 }, () => forma(d, { s: '#ffd9b0', sw: 1.4, op: 0.7, lc: 'round' }));
            });
        }
        cruces().forEach(c => hiloCruce(c.x, c.y, c.I, C.sit === 'bobina' ? 9 : 11.5));
        // sentido de la corriente por encima (flechas ámbar) en la espira y la bobina
        if (I && (C.sit === 'espira' || C.sit === 'bobina')) {
            const e = espiras()[C.sit === 'bobina' ? BOB.n - 1 : 0], px = -e.ey, py = e.ex, s = Math.sign(I);
            const m = [e.x, e.y], u = [px * s, py * s];
            if (C.sit === 'bobina') m[0] += BOB.paso * 0.25 + 34;
            flecha(m[0] - u[0] * 26, m[1] - u[1] * 26, m[0] + u[0] * 26, m[1] + u[1] * 26, CO.I, 3.4, 11, true);
        }
    }
    function cables() {
        // cable aislado que sube del primer cruce y va al interruptor y a la fuente
        const c = cruces()[0], d = `M${c.x} ${c.y}C${c.x + 90} ${c.y - 40} ${SW_X - 110} ${SW_Y + 30} ${SW_X + 2} ${SW_Y}`;
        grupo({ x: 16, y: 22 }, () => forma(d, { s: '#000', sw: 9, op: 0.3 }));
        cable(d, '#c8342a', '#5e130e', false);
        cable(`M${SW_X + 54} ${SW_Y}C${SW_X + 110} ${SW_Y} ${FUENTE.x + 150} ${FUENTE.y + 170} ${FUENTE.x + 150} ${FUENTE.y + 96}`, '#c8342a', '#5e130e');
        cable(`M${FUENTE.x + 184} ${FUENTE.y + 96}C${FUENTE.x + 190} ${FUENTE.y + 150} ${SW - 10} ${FUENTE.y + 150} ${SW + 20} ${FUENTE.y + 190}`, '#2c3036', '#0c0d0f');
        if (C.sit === 'dos') { const c2 = cruces()[1], d2 = `M${c.x} ${c.y}C${c.x + 10} ${c.y + 46} ${c2.x - 10} ${c2.y + 46} ${c2.x} ${c2.y}`; grupo({ x: 14, y: 20 }, () => forma(d2, { s: '#000', sw: 8, op: 0.25 })); cable(d2, '#c8342a', '#5e130e', false); }
    }
    function flechaRodea() {
        if (C.sit !== 'hilo' || !Ief()) return;
        const R = 104, s = Math.sign(Ief()), a0 = 0.55, d = s > 0 ? `M${X0 + R} ${Y0}A${R} ${R} 0 1 0 ${X0 + R * Math.cos(a0)} ${Y0 + R * Math.sin(a0)}` : `M${X0 + R * Math.cos(a0)} ${Y0 + R * Math.sin(a0)}A${R} ${R} 0 1 1 ${X0 + R} ${Y0}`;
        forma(d, { s: '#000', sw: 7, op: 0.25 });
        forma(d, { s: CO.Bp, sw: 3.6, lc: 'round' });
        if (s > 0) flecha(X0 + R * Math.cos(0.62), Y0 + R * Math.sin(0.62), X0 + R * Math.cos(0.32), Y0 + R * Math.sin(0.32), CO.Bp, 3.6, 13);
        else flecha(X0 + R * Math.cos(-0.1), Y0 + R * Math.sin(-0.1), X0 + R * Math.cos(0.18), Y0 + R * Math.sin(0.18), CO.Bp, 3.6, 13);
    }
    // ── «Visto de lado»: la misma mesa en perspectiva, para entender lo que se ve desde arriba ──
    const VL = { x: 626, y: 292, w: 242, h: 186, ox: 742, oy: 418 };
    const Q3 = (u, v, z) => [VL.ox + u + 0.45 * v, VL.oy - z - 0.38 * v];
    const poliL = (pts, cerrar) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (cerrar ? 'Z' : '');
    function cobre3(d, discontinuo) {
        if (discontinuo) { forma(d, { s: '#c87533', sw: 3, op: 0.45, dash: [4, 4] }); return; }
        forma(d, { s: '#3a1a05', sw: 7, lc: 'round', lj: 'round' }); forma(d, { s: '#d58a4a', sw: 4.4, lc: 'round', lj: 'round' }); forma(d, { s: '#ffd9b0', sw: 1.2, op: 0.7, lc: 'round', lj: 'round' });
    }
    function mano3(wx, wy, arriba) {
        grupo({ x: wx, y: wy, sy: arriba ? 1 : -1 }, () => {
            const piel = '#f1c9a5', borde = '#8a5a38';
            rect_(14, -13, 30, 26, 7, { f: '#3d6f9c', s: INK, sw: 1.6 });                       // manga
            rect_(-6, -21, 30, 42, 10, { f: piel, s: borde, sw: 1.6 });                         // dorso
            for (let i = 0; i < 4; i++) rect_(-24, -20 + i * 10.4, 30, 9.6, 4.8, { f: i % 2 ? '#f6d4b4' : piel, s: borde, sw: 1.3 });   // dedos que rodean el hilo
            rect_(-7, -52, 13, 36, 6.5, { f: piel, s: borde, sw: 1.6 });                        // pulgar a lo largo del hilo
            rect_(-4, -49, 7, 9, 3, { f: '#fbe3d0', s: '#b07a52', sw: 0.9 });
        });
    }
    function vistaLado() {
        const I = Ief(), s = Math.sign(I) || 1;
        sombra(R(VL.x, VL.y, VL.w, VL.h, 14), 4, 6, 10, 0.45);
        rect_(VL.x, VL.y, VL.w, VL.h, 14, { f: '#15110e', fo: 0.9, s: '#8a7a62', sw: 1.6 });
        T(VL.x + 14, VL.y + 24, i18n.t('visto de lado'), { fs: 15, w: 700, c: '#efe4d2' });
        recortar(R(VL.x + 2, VL.y + 2, VL.w - 4, VL.h - 4, 12), () => {
            const carta = () => { const d = poliL([Q3(-84, -50, 0), Q3(84, -50, 0), Q3(84, 50, 0), Q3(-84, 50, 0)], true); forma(d, { f: '#000', op: 0.35 }); forma(d, { f: '#efe6d2', fo: 0.96, s: '#8f8166', sw: 1.4, lj: 'round' }); };
            const lazoB = (u0, r, sg) => { const pts = []; for (let t = 0.25; t <= 6.0; t += 0.12) pts.push(Q3(u0 + r * Math.cos(sg * t), r * Math.sin(sg * t), 1)); const d = poliL(pts); forma(d, { s: CO.Bp, sw: 2.6, lc: 'round' }); const n = pts.length, a = pts[n - 2], b = pts[n - 1]; flechitaB(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), CO.Bp, 1.1); };
            const flechaI = (p, q) => flecha(p[0], p[1], q[0], q[1], CO.I, 2.8, 9, true);
            if (C.sit === 'hilo' || C.sit === 'dos') {
                const us = C.sit === 'hilo' ? [[0, I]] : [[-24, I], [24, C.cerrado ? C.I * C.signo2 * C.signo : 0]];
                us.forEach(([u]) => { const a = Q3(u, 0, -34), b = Q3(u, 0, 0); cobre3(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`); });
                carta();
                us.forEach(([u, Ii]) => { if (Ii) lazoB(u, C.sit === 'hilo' ? 44 : 17, Math.sign(Ii)); });
                us.forEach(([u, Ii]) => {
                    const a = Q3(u, 0, 0), b = Q3(u, 0, 104); cobre3(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
                    disco(a[0], a[1], 3.2, '#3a2f25');
                    if (Ii) { const sg = Math.sign(Ii), p = Q3(u + (C.sit === 'hilo' ? 34 : sg * 0 + (u < 0 ? -14 : 14)), 0, sg > 0 ? 62 : 96), q = Q3(u + (C.sit === 'hilo' ? 34 : (u < 0 ? -14 : 14)), 0, sg > 0 ? 96 : 62); flechaI(p, q); }
                });
                if (C.sit === 'hilo' && I) { const w = Q3(0, 0, 44); mano3(w[0], w[1], s > 0); }
            } else if (C.sit === 'espira') {
                const r = 40, arco = (t0, t1) => { const pts = []; for (let t = t0; t <= t1 + 1e-6; t += 0.1) pts.push(Q3(-r * Math.cos(t), 0, r * Math.sin(t))); return poliL(pts); };
                cobre3(arco(Math.PI, 2 * Math.PI), true);
                carta();
                if (I) { const p = Q3(0, -62 * s, 8), q = Q3(0, 62 * s, 8); flecha(p[0], p[1], q[0], q[1], CO.Bp, 3, 10, true); T(q[0] + 10, q[1] + 2, 'B', { fs: 15, w: 700, c: CO.B }); }
                cobre3(arco(0, Math.PI));
                [-r, r].forEach(u => { const a = Q3(u, 0, 0); disco(a[0], a[1], 3.2, '#3a2f25'); });
                if (I) { const p = Q3(-14 * s, 0, r + 12), q = Q3(14 * s, 0, r + 12); flechaI(p, q); }
            } else {
                const R0 = 24, n = 8, L = 112, helice = (th0, th1, k) => { const pts = []; for (let th = th0; th <= th1 + 1e-6; th += 0.2) pts.push(Q3(-L / 2 + L * (k + th / (2 * Math.PI)) / n, R0 * Math.cos(th), R0 * Math.sin(th))); return poliL(pts); };
                for (let k = 0; k < n; k++) cobre3(helice(Math.PI, 2 * Math.PI, k), true);
                carta();
                if (I) { const p = Q3(-78 * s, 0, 6), q = Q3(80 * s, 0, 6); flecha(p[0], p[1], q[0], q[1], CO.Bp, 3, 10, true); }
                for (let k = 0; k < n; k++) cobre3(helice(0, Math.PI, k));
                if (I) { const pn = Q3(94 * s, 0, 22), ps = Q3(-92 * s, 0, 22); T(pn[0], pn[1], 'N', { fs: 16, w: 700, a: 'middle', c: '#ff8a7d' }); T(ps[0], ps[1], 'S', { fs: 16, w: 700, a: 'middle', c: '#8fb3ff' }); }
            }
        });
        const pie = !I ? i18n.t('sin corriente no hay campo') : C.sit === 'hilo' ? i18n.t('pulgar: I · dedos: campo B') : C.sit === 'dos' ? i18n.t('cada hilo, con su campo') : C.sit === 'espira' ? i18n.t('el campo cruza la espira') : i18n.t('el campo va por dentro');
        T(VL.x + VL.w / 2, VL.y + VL.h - 10, pie, { fs: 15, w: 600, a: 'middle', c: I ? CO.B : '#efe4d2', sys: true });
    }

    function dibujar() {
        mesa();
        cartulina(CART);
        // limaduras (con temblor tras los golpecitos)
        if (C.lim) {
            const k = limita((S.t - C.limT0) / 0.35, 0, 1), j = S.t - C.golpesT < 0.45 ? 1.8 : 0;
            if (C.limPrev && k < 1) ponerCapa(C.limPrev, 0, 0, SW, SH, 1 - k);
            if (C.limCv) ponerCapa(C.limCv, Math.sin(S.t * 90) * j, Math.cos(S.t * 70) * j, SW, SH, k);
        }
        // líneas de campo
        if (C.lin && C.lineas) recortar(TRAZO_CART, () => {
            let d = ''; C.lineas.forEach(l => { d += l.d; });
            forma(d, { s: '#000', sw: 4, op: 0.22, lj: 'round' });
            forma(d, { s: CO.B, sw: 2.2, op: 0.9, lj: 'round' });
            C.lineas.forEach(l => { const n = l.pts.length; if (n < 12) return; [0.3, 0.75].forEach(f => { const i = Math.floor(n * f), p = l.pts[i], q = l.pts[Math.min(n - 1, i + 1)]; flechitaB(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); }); });
        });
        flechaRodea();
        // brújulas pequeñas
        sitios.v.forEach(([x, y, r], i) => brujula(x, y, r, C.agujas[i] ? C.agujas[i].a : -Math.PI / 2));
        cables();
        conductores();
        // polos de la bobina
        if (C.sit === 'bobina' && Ief()) {
            const s = Math.sign(Ief()), xd = X0 + s * (L_BOB / 2 + 26), xi = X0 - s * (L_BOB / 2 + 26);
            [[xd, 'N', 'g:nG'], [xi, 'S', 'g:sG']].forEach(([x, l, g]) => { circ_(x + 2, Y0 - BOB.R - 30, 15, { f: '#000', op: 0.4 }); circ_(x, Y0 - BOB.R - 32, 15, { f: g, s: INK, sw: 2.2 }); T(x, Y0 - BOB.R - 25, l, { fs: 18, w: 700, a: 'middle', c: '#fff', fija: true }); });
        }
        // fuerzas entre dos hilos
        if (C.sit === 'dos' && Ief()) {
            const [h1, h2] = hilos(), atr = h1.I * h2.I > 0, L = limita(12 + 4 * Math.sqrt(Math.abs(h1.I * h2.I)), 16, 36);
            flechaF(h1.x, h1.y - 30, atr ? 0 : Math.PI, L);
            flechaF(h2.x, h2.y - 30, atr ? Math.PI : 0, L);
        }
        // fuente, interruptor y mano derecha
        fuente(FUENTE.x, FUENTE.y, 6, Ief(), true);
        interruptorCuchilla(SW_X, SW_Y, C.cerrado);
        if (!C.cerrado) llamada(SW_X + 30, SW_Y + 36, i18n.t('abierto: no pasa corriente'), '#efe4d2', 'middle');
        rosa(838, 232);
        if (!LAY.movil) vistaLado();
        // brújula grande que se arrastra (mide a qué distancia está del hilo)
        brujula(C.bg.x, C.bg.y, 30, C.bg.a, { toca: true });
        const r = distanciaCm();
        if (r != null) etiqueta(C.bg.x, C.bg.y + 50, 'r = ' + f1(r, 1) + ' cm', '#efe4d2', 'middle', 15);
        if (C.cuarenta) llamada(C.bg.x, C.bg.y - 50, i18n.t('45°: el hilo y la Tierra empatan'), CO.cam, 'middle');
        // llamadas de partida
        if (!C.tocado && C.sit === 'hilo' && Ief()) {
            llamada(X0 - 30, Y0 + 128, i18n.t(Ief() > 0 ? '⊙ la corriente sube hacia ti' : '⊗ la corriente baja hacia la mesa'), CO.I, 'end');
            llamada(X0 + 96, Y0 + 58, i18n.t('cerca manda la corriente'), '#efe4d2', 'start');
            if (C.tierra) llamada(150, 62, i18n.t('lejos gana la Tierra: miran al norte'), '#efe4d2', 'start');
            etiqueta(222, 128, i18n.t('el campo rodea el hilo'), CO.B, 'middle', 15);
        } else if (C.sit === 'hilo' && Ief()) etiqueta(222, 128, i18n.t('el campo rodea el hilo'), CO.B, 'middle', 15);
        if (C.I >= 15 && C.cerrado) llamada(X0, 82, i18n.t('20 A: el hilo se calienta; solo un momento'), '#ffb35c', 'middle');
        if (S.t - C.golpesT < 2.2 && C.lim) llamada(X0, 470, i18n.t(C.I >= 15 ? 'toc, toc: ahora sí se ven los círculos' : 'toc, toc: con poca corriente, solo cerca del hilo'), '#efe4d2', 'middle', Math.min(1, (2.2 - (S.t - C.golpesT)) * 2));
        dibujarSello(604, 196);
        rotuloEsc(640, 496, i18n.t('cartulina de 26 cm'));
    }
    // Distancia de la brújula grande al conductor (cm); en la espira y la bobina, al centro
    function distanciaCm() {
        if (C.sit === 'hilo') return Math.hypot(C.bg.x - X0, C.bg.y - Y0) / PXCM;
        if (C.sit === 'dos') return Math.min(...hilos().map(h => Math.hypot(C.bg.x - h.x, C.bg.y - h.y))) / PXCM;
        return null;
    }

    // ── Panel ──
    const nI = () => f1(C.I, 1) + ' A';
    function estado() {
        const I = Ief(), b = campoCorriente(C.bg.x, C.bg.y), Bh = uT(b), nomSit = { hilo: i18n.t('un hilo'), dos: i18n.t('dos hilos'), espira: i18n.t('espira'), bobina: i18n.t('bobina de 12 espiras') }[C.sit];
        if (!I) return { k: 'abierto' + C.tierra, tag: i18n.t('SIN CORRIENTE'), col: '#9ec9ff', tag2: C.cerrado ? '0 A' : '6,0 V · 0 A',
            msg: C.cerrado ? i18n.t('Sin corriente no hay campo magnético del hilo. ') + i18n.t(C.tierra ? 'Las brújulas miran al norte: solo notan el campo de la Tierra.' : 'Sin la Tierra, las agujas se quedan donde estaban.') : i18n.t('La fuente marca 6,0 V, pero el interruptor está abierto: no pasa corriente (0 A) y el hilo no crea campo. ') + i18n.t(C.tierra ? 'Las brújulas miran al norte.' : 'Las agujas no se mueven.'),
            eq: [i18n.t('Lo que imanta es la corriente, no la tensión'), i18n.t('Cierra el interruptor (C)')], eqSin: [i18n.t('Lo que imanta es la corriente, no la tensión')] };
        if (C.cuarenta) return { k: 'cuarenta', tag: i18n.t('¡EMPATE A 45°!'), col: CO.cam, tag2: 'r = ' + f1(distanciaCm(), 1) + ' cm',
            msg: i18n.t('Aquí el campo del hilo vale lo mismo que el de la Tierra, 26 µT, y los dos son perpendiculares: la aguja se queda justo en medio, a 45° del norte.'),
            eq: ['B = μ₀ · I / (2π · r) = 26 µT', 'r = μ₀ · I / (2π · 26 µT) = ' + f1(2e-7 * Math.abs(I) / FIS.BT * 100, 1) + ' cm'], eqSin: [i18n.t('Campo del hilo = campo de la Tierra')] };
        if (C.sit === 'hilo') {
            const r = distanciaCm(), rM = r / 100;
            return { k: 'hilo' + Math.sign(I) + C.tierra, tag: i18n.t('LA CORRIENTE IMANTA'), col: CO.cam, tag2: nomSit + ' · ' + nI(),
                msg: i18n.t('La corriente crea un campo magnético que rodea el hilo: no sale de él ni va hacia él. ') + i18n.t(C.tierra ? 'Cerca manda la corriente; lejos gana el campo de la Tierra y las agujas vuelven al norte.' : 'Al alejarse se debilita: a doble distancia, la mitad.'),
                eq: ['B = μ₀ · I / (2π · r)', 'B = 4π · 10⁻⁷ · ' + f1(C.I, 1) + ' / (2π · ' + f1(rM, 3) + ') = ' + f1(Bh, 0) + ' µT'],
                eqSin: [i18n.t('Más corriente, más campo'), i18n.t('Más lejos, menos campo')] };
        }
        if (C.sit === 'dos') {
            const [h1, h2] = hilos(), atr = h1.I * h2.I > 0, F = fuerzaHilos(Math.abs(h1.I), Math.abs(h2.I), 0.04);
            return { k: 'dos' + atr, tag: atr ? i18n.t('SE ATRAEN') : i18n.t('SE REPELEN'), col: CO.cam, tag2: atr ? i18n.t('mismo sentido') : i18n.t('sentidos contrarios'),
                msg: atr ? i18n.t('Dos corrientes en el mismo sentido se atraen. Entre los hilos sus campos van al revés y casi se anulan: mira la brújula del centro. Pulsa «Invertir» y cambia solo el hilo de la derecha.') : i18n.t('Corrientes en sentidos contrarios se repelen. Entre los hilos sus campos se suman. Las flechas miden lo mismo: cada hilo empuja al otro con la misma fuerza.'),
                eq: ['F / L = μ₀ · I₁ · I₂ / (2π · d)', 'F / L = 2 · 10⁻⁷ · ' + f1(C.I, 1) + ' · ' + f1(C.I, 1) + ' / 0,040 = ' + cientifico(F) + ' N/m'],
                eqSin: [atr ? i18n.t('Mismo sentido: se atraen') : i18n.t('Sentidos contrarios: se repelen'), i18n.t('Fuerzas muy pequeñas: hacen falta corrientes grandes')] };
        }
        if (C.sit === 'espira') {
            const Bc = FIS.mu0 * C.I / (2 * ESP.a / PXCM / 100) * 1e6;
            return { k: 'espira' + Math.sign(I), tag: i18n.t('UNA ESPIRA'), col: CO.cam, tag2: nI(),
                msg: i18n.t('Por dentro de la espira, el campo de todos los trozos del hilo apunta hacia el mismo lado y se suma. Una espira es como un imán plano: por una cara sale el campo (N) y por la otra entra (S).'),
                eq: [i18n.t('En el centro: B = μ₀ · I / (2R)'), 'B = 4π · 10⁻⁷ · ' + f1(C.I, 1) + ' / (2 · 0,035) = ' + f1(Bc, 0) + ' µT'], eqSin: [i18n.t('Dentro, los campos se suman')] };
        }
        const Bi = FIS.mu0 * BOB.n / (L_BOB / PXCM / 100) * C.I * 1e6;
        return { k: 'bobina' + Math.sign(I), tag: i18n.t('UNA BOBINA ES UN IMÁN'), col: CO.cam, tag2: nI(),
            msg: i18n.t('Muchas espiras seguidas: dentro el campo es fuerte y casi uniforme; fuera se parece al de un imán de barra. El extremo por donde sale el campo hace de polo N. Si inviertes la corriente, se cambian los polos.'),
            eq: [i18n.t('Dentro: B = μ₀ · N · I / L'), 'B = 4π · 10⁻⁷ · 12 · ' + f1(C.I, 1) + ' / ' + f1(L_BOB / PXCM / 100, 3) + ' = ' + f1(Bi, 0) + ' µT'],
            eqSin: [i18n.t('Más espiras y más corriente, más campo'), i18n.t('Con hierro dentro: un electroimán')] };
    }
    function cientifico(v) { const e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e); return f1(m, 1) + ' · 10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); }
    function piensa() {
        if (C.sit === 'dos') return ['¿Se atraen si van en el mismo sentido?', '¿Y si inviertes solo uno de los dos?', '¿Qué marca la brújula del centro?'];
        if (C.sit === 'espira') return ['¿Adónde apunta el campo en el centro?', '¿A qué imán se parece una espira?', '¿Qué cambia si inviertes la corriente?'];
        if (C.sit === 'bobina') return ['¿Qué extremo de la bobina hace de N?', '¿Cómo es el campo dentro de la bobina?', '¿Cómo harías un electroimán más fuerte?'];
        return ['Sin corriente, ¿adónde miran todas?', 'Si inviertes la corriente, ¿qué harán?', '¿Dónde empatan el hilo y la Tierra?'];
    }

    // ── Gráfica ──
    function grafica() {
        const I = Math.abs(Ief());
        if (C.sit === 'hilo' || C.sit === 'dos') {
            const y1 = C.I <= 1.5 ? 40 : C.I <= 8 ? 100 : 400, dy = y1 / 5, pts = [];
            for (let r = 0.3; r <= 10.001; r += 0.1) { const v = C.sit === 'hilo' ? 2e-7 * I / (r / 100) * 1e6 : uT(campoCorriente(X0 + 40 + r * PXCM, Y0)); if (v <= y1 * 1.12) pts.push([r, v]); }
            const r = distanciaCm(), rr = limita(r, 0, 10), ser = [{ pts, c: THEME.gSerie, lab: i18n.t(C.sit === 'hilo' ? 'el hilo' : 'los dos hilos'), punto: r <= 10 && C.sit === 'hilo' ? [rr, 2e-7 * I / (Math.max(rr, 0.3) / 100) * 1e6] : null }];
            if (C.tierra) ser.unshift({ pts: [[0, 26], [10, 26]], c: THEME.gMedia, lab: i18n.t('la Tierra'), disc: true });
            return { tit: i18n.t(C.sit === 'hilo' ? 'Campo del hilo y distancia' : 'Campo a la derecha de los hilos'), ud: 'B (µT)', ux: 'r (cm)', t0: 0, t1: 10, dt: 2, y0: 0, y1, dy, series: ser, cursor: C.sit === 'hilo' && r <= 10 ? rr : null };
        }
        // espira y bobina: campo a lo largo del eje
        const esp = C.sit === 'espira', pts = [], ex = esp ? 0 : 1, ey = esp ? -1 : 0;
        let mx = 0;
        for (let s = -10; s <= 10.001; s += 0.2) { const b = campoCorriente(X0 + ex * s * PXCM, Y0 + ey * s * PXCM), v = (b[0] * ex + b[1] * ey) * 1e6 * Math.sign(Ief() || 1); pts.push([s, v]); mx = Math.max(mx, Math.abs(v)); }
        const y1 = mx < 40 ? 40 : mx < 100 ? 100 : mx < 200 ? 200 : mx < 500 ? 500 : mx < 1000 ? 1000 : 2000;
        const s = (C.bg.x - X0) * ex + (C.bg.y - Y0) * ey;
        return { tit: i18n.t(esp ? 'Campo en el eje de la espira (norte +)' : 'Campo en el eje de la bobina (este +)'), ud: 'B (µT)', ux: 'cm', t0: -10, t1: 10, dt: 5, y0: 0, y1, dy: y1 / 5,
            series: [{ pts: Ief() ? pts : [[-10, 0], [10, 0]], c: THEME.gSerie, lab: i18n.t(esp ? 'la espira' : 'la bobina') }], cursor: Math.abs(s / PXCM) <= 10 ? s / PXCM : null };
    }

    // ── Ratón ──
    function pulsar(x, y) {
        if (Math.hypot(x - C.bg.x, y - C.bg.y) < 36) { S.arr = { tipo: 'bg', dx: C.bg.x - x, dy: C.bg.y - y }; C.tocado = true; return true; }
        if (x > SW_X - 10 && x < SW_X + 70 && Math.abs(y - SW_Y) < 26) { conmutar(); return true; }
        return false;
    }
    function arrastrar(x, y) { const a = S.arr; if (a.tipo === 'bg') { C.bg.x = limita(x + a.dx, 70, 600); C.bg.y = limita(y + a.dy, 50, 500); } }
    function cursor(x, y) { if (Math.hypot(x - C.bg.x, y - C.bg.y) < 36) return 'pointer'; if (x > SW_X - 10 && x < SW_X + 70 && Math.abs(y - SW_Y) < 26) return 'pointer'; return ''; }

    // ── Acciones ──
    function conmutar() {
        C.cerrado = !C.cerrado; if (C.cerrado && C.I === 0) C.I = C.ultimoI || 6;
        trasCambio(); actualizarUI();
        anunciar({ tag: 'sw-' + Date.now(), txt: i18n.t(C.cerrado ? 'Interruptor cerrado: pasa corriente.' : 'Interruptor abierto: no pasa corriente.') });
    }
    function trasCambio() {
        ordenar(UMBRAL, false); C.tocado = C.tocado || false;
        if (Ief() && C.sit === 'hilo') ponerSello('orsted', i18n.t('¡LA CORRIENTE IMANTA!'), i18n.t('como vio Ørsted en 1820'));
        if (Ief() && C.sit === 'bobina') ponerSello('bobina', i18n.t('¡UNA BOBINA ES UN IMÁN!'), i18n.t('dentro, campo casi uniforme'));
    }
    function fijarI(v) {
        C.I = limita(Math.round(v * 2) / 2, 0, 20);
        if (C.I > 0) { C.ultimoI = C.I; C.cerrado = true; } else C.cerrado = false;
        trasCambio();
    }
    function invertir() {
        if (C.sit === 'dos') C.signo2 *= -1; else C.signo *= -1;
        C.tocado = true; trasCambio(); actualizarUI();
        anunciar({ tag: 'inv-' + Date.now(), txt: i18n.t(C.sit === 'dos' ? 'Corriente invertida en el hilo de la derecha.' : 'Corriente invertida.') });
    }
    function ponerSituacion(sit) {
        C.sit = sit; C.signo = 1; C.signo2 = 1; C.lineasClave = '';
        sembrar(); ordenar(UMBRAL_GOLPES, false);
        C.bg = { x: sit === 'hilo' ? 358 : sit === 'dos' ? 420 : sit === 'espira' ? 252 : 540, y: sit === 'hilo' ? 178 : sit === 'dos' ? 170 : sit === 'espira' ? 170 : 452, a: -Math.PI / 2, w: 0 };
        olvidarSellos(); trasCambio();
    }

    // ── Interfaz ──
    function ui() {
        marcar('[data-sit-c]', x => x.dataset.sitC === C.sit);
        deslizador('sl-I', C.cerrado ? C.I : 0, f1(C.cerrado ? C.I : 0, 1) + ' A', i18n.t('{v} amperios', { v: f1(C.cerrado ? C.I : 0, 1) }));
        marcar('[data-ci]', x => (+x.dataset.ci === 0 ? !C.cerrado : C.cerrado && +x.dataset.ci === C.I), 'aria-pressed');
        $('btn-invertir').textContent = i18n.t(C.sit === 'dos' ? '⇅ Invertir el de la derecha' : '⇅ Invertir corriente');
        sw('sw-lim-c', C.lim); sw('sw-tierra', C.tierra); sw('sw-lin-c', C.lin);
    }
    function frase() {
        if (C.sit === 'dos') return [i18n.t('Mira hacia dónde empujan las flechas.'), i18n.t('invierte un hilo y compara')];
        if (C.sit === 'espira') return [i18n.t('Mira la brújula del centro de la espira.'), i18n.t('dentro, los campos se suman')];
        if (C.sit === 'bobina') return [i18n.t('Compara la bobina con un imán de barra.'), i18n.t('dentro, campo casi uniforme')];
        return [i18n.t('Conecta la corriente y mira las brújulas.'), i18n.t('el campo da vueltas alrededor del hilo')];
    }
    function eventos() {
        opciones('[data-sit-c]', b => { ponerSituacion(b.dataset.sitC); actualizarUI(); });
        $('sl-I').addEventListener('input', (e) => { fijarI(+e.target.value); C.tocado = true; actualizarUI(); });
        opciones('[data-ci]', b => { const v = +b.dataset.ci; if (v === 0) { C.cerrado = false; trasCambio(); } else fijarI(v); actualizarUI(); });
        $('btn-invertir').addEventListener('click', invertir);
        $('btn-golpes').addEventListener('click', golpecitos);
        interruptor('sw-lim-c', () => { C.lim = !C.lim; });
        interruptor('sw-tierra', () => { C.tierra = !C.tierra; ordenar(UMBRAL, false); });
        interruptor('sw-lin-c', () => { C.lin = !C.lin; C.lineasClave = ''; });
    }
    function teclas(e) {
        const k = e.key.toLowerCase(), f = e.shiftKey ? 5 : 1;
        const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if ((dx || dy) && !e.target.closest('button')) { e.preventDefault(); C.tocado = true; C.bg.x = limita(C.bg.x + dx * 4 * f, 70, 600); C.bg.y = limita(C.bg.y + dy * 4 * f, 50, 500); }
        else if (k === 'i') invertir();
        else if (k === 'g') golpecitos();
        else if (k === 'c') conmutar();
    }
    function reiniciar() { C.I = 6; C.ultimoI = 6; C.cerrado = true; C.tierra = true; C.lim = true; C.lin = false; C.tocado = false; ponerSituacion(C.sit); }
    function parametros(p) {
        if (C.sit !== 'hilo') p.set('conductor', C.sit);
        if (!C.cerrado) p.set('corriente', '0'); else if (C.I !== 6) p.set('corriente', String(C.I).replace('.', ','));
        if (C.signo < 0 || C.signo2 < 0) p.set('invertida', '1');
        if (!C.tierra) p.set('tierra', '0');
        if (!C.lim) p.set('limaduras', '0');
        if (C.lin) p.set('lineas', '1');
    }
    function nota(partes) { partes.push(i18n.t('«La corriente imanta» con {s}', { s: { hilo: i18n.t('un hilo'), dos: i18n.t('dos hilos'), espira: i18n.t('una espira'), bobina: i18n.t('una bobina') }[C.sit] }) + (C.cerrado ? ' · ' + f1(C.I, 1) + ' A' : ' · ' + i18n.t('sin corriente')) + (C.tierra ? '' : ' · ' + i18n.t('sin campo terrestre'))); }
    function url(si) {
        return {
            conductor: (v) => { const k = { hilo: 'hilo', dos: 'dos', espira: 'espira', bobina: 'bobina' }[v]; if (k) ponerSituacion(k); },
            corriente: (v) => { const n = parseFloat(String(v).replace(',', '.')); if (isFinite(n)) fijarI(n); },
            invertida: (v) => { if (si(v)) { if (C.sit === 'dos') C.signo2 = -1; else C.signo = -1; trasCambio(); } },
            tierra: (v) => { C.tierra = si(v); ordenar(UMBRAL, false); },
            limaduras: (v) => { C.lim = si(v); }, lineas: (v) => { C.lin = si(v); },
        };
    }

    MOD.corriente = {
        iniciar: () => { sembrar(); ordenar(UMBRAL_GOLPES, false); }, entrar: () => { C.limHecho = -1; trasCambio(); }, avanzar, dibujar, estado, piensa, grafica,
        pulsar, arrastrar, soltar: () => actualizarUI(), cursor, ui, frase, eventos, teclas, reiniciar, parametros, nota, url,
        hud: () => (Ief() ? f1(C.I, 1) + ' A' : '0 A') + (C.sit === 'hilo' ? ' · r = ' + f1(distanciaCm(), 1) + ' cm' : ''),
    };
})();
