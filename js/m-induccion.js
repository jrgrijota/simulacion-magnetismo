'use strict';
// ═══════════════════════════════════════════════════════════════════
//  MODO 4 · INDUCCIÓN (Faraday y Lenz)
//  · Imán y bobina: un imán entra y sale de una bobina de 200 espiras unida a
//    un galvanómetro de cero central (mA). Solo hay corriente mientras el
//    flujo cambia; da igual moverse el imán o la bobina. La bobina hace un
//    polo que frena al imán al entrar y lo atrae al salir (Lenz).
//  · Dos bobinas sobre un núcleo de hierro: con pila, la segunda solo marca
//    al cerrar y al abrir; con alterna lenta, todo el rato.
//  · Generador: una bobina gira entre los polos de una herradura y enciende
//    una bombilla; cuanto más luce, más cuesta girar la manivela.
//  Signo del flujo: positivo en el sentido S → N del imán (por dentro de él).
// ═══════════════════════════════════════════════════════════════════
(function () {
    const PXM = 2000;                                     // 20 px por cm
    const BOB = { X1: 128, X2: 432, y: 270, h: 84 };
    const IM = { w: 190, h: 44, fijo: 560 };
    const U_FUERA = 432, U_DENTRO = 52;
    const GAL = { x: 118, y: 22, w: 250, h: 144 };
    const DB = { c1: [120, 330], c2: [410, 620], y: 300, h: 86 };
    const GEN = { cx: 516, cy: 262, w: 150, h: 150, ax: 640 };

    const D = {
        sit: 'iman', v: 0.3, mueve: 'iman', u: U_FUERA, obj: null, uPrev: U_FUERA, phi: 0, eps: 0, I: 0, hist: [], tt: 0,
        polos: false, lin: true, vistoPolos: false, arrU: null, sacado: false,
        cerrado: false, alim: 'pila', I1: 0, I1p: 0, eps2: 0, I2: 0, N2: 200, tCambio: -9, ultimo: '',
        f: 1, fi: 0, conectada: true, brillo: 0, vrms: 0, fundida: false, sobre: 0, par: 0, potencia: 0, okT: 0,
    };
    S.in = D;
    const xs = () => D.mueve === 'iman' ? { X1: BOB.X1, xN: BOB.X1 + D.u } : { X1: IM.fijo - D.u, xN: IM.fijo };

    // ── Imán y bobina: flujo por espira (Wb), positivo en el sentido S → N del imán (−x) ──
    function phiEspira(u) {
        const p = D.mueve === 'iman' ? { X1: BOB.X1, xN: BOB.X1 + u } : { X1: IM.fijo - u, xN: IM.fijo };
        const X2 = p.X1 + (BOB.X2 - BOB.X1);
        return -flujoBobina(p.X1 / PXM, X2 / PXM, p.xN / PXM, (p.xN + IM.w) / PXM, BOBINA.N, BOBINA.a, BOBINA.qm) / BOBINA.N;
    }
    function avanzarIman(dt) {
        if (D.obj != null && !S.arr) {
            const paso = D.v * PXM * dt, d = D.obj - D.u;
            if (Math.abs(d) <= paso || D.v === 0) { if (D.v > 0) D.u = D.obj; D.obj = null; actualizarUI(); }
            else D.u += Math.sign(d) * paso;
        }
        const phi = phiEspira(D.u);
        const eps = dt > 0 ? -BOBINA.N * (phi - D.phi) / dt : D.eps;
        D.eps = dt > 0 ? D.eps + (eps - D.eps) * Math.min(1, dt / 0.03) : D.eps;
        D.phi = phi; D.I = D.eps / (BOBINA.R + BOBINA.Rg);
        if (Math.abs(D.I) > 5e-4) ponerSello('sinpila', i18n.t('¡CORRIENTE SIN PILA!'), i18n.t('solo mientras el flujo cambia'));
        if (D.polos && D.eps > 0.02) { D.sacado = true; RETOS_ESCENA.hecho('lenz'); }
        if (D.polos) D.vistoPolos = true;
        D.uPrev = D.u;
        guardar([D.phi * 1000, D.eps * 1000]);
    }
    function guardar(v) { D.hist.push([D.tt].concat(v)); while (D.hist.length && D.hist[0][0] < D.tt - 4.2) D.hist.shift(); }

    // ── Dos bobinas ──
    function avanzarDos(dt) {
        const Vf = !D.cerrado ? 0 : D.alim === 'pila' ? TRAFO.V : TRAFO.V * Math.sin(2 * Math.PI * TRAFO.fAlterna * D.tt);
        const obj = Vf / TRAFO.R1, tau = D.cerrado ? TRAFO.tau : 0.08, I0 = D.I1;
        if (dt > 0) D.I1 += (obj - D.I1) * (1 - Math.exp(-dt / tau));
        const dI = dt > 0 ? (D.I1 - I0) / dt : 0;
        D.eps2 = -D.N2 * TRAFO.k * dI; D.I2 = D.eps2 / TRAFO.R2;
        if (D.alim === 'pila' && Math.abs(D.I2) > 1e-3) ponerSello('cerrar', i18n.t('¡SOLO AL CERRAR Y AL ABRIR!'), i18n.t('luego la aguja vuelve a cero'));
        guardar([D.I1, D.eps2 * 1000]);
    }

    // ── Generador ──
    const emax = () => fem0(D.f);
    function avanzarGen(dt) {
        D.fi += 2 * Math.PI * D.f * dt;
        const e = emax() * Math.cos(D.fi), on = D.conectada && !D.fundida;
        const I = on ? e / (GENERADOR.Rb + GENERADOR.Rg) : 0, Vb = I * GENERADOR.Rb;
        D.eps = e; D.I = I;
        D.vrms = on ? emax() * GENERADOR.Rb / (GENERADOR.Rb + GENERADOR.Rg) / Math.SQRT2 : 0;
        const objB = on ? limita(Math.pow(Vb / GENERADOR.Vnom, 2), 0, 1.6) : 0;
        if (dt > 0) D.brillo += (objB - D.brillo) * Math.min(1, dt / 0.08);
        if (on && D.vrms > GENERADOR.Vfunde) { D.sobre += dt; if (D.sobre > 1) { D.fundida = true; D.brillo = 0; anunciar({ tag: 'fundida-' + Date.now(), txt: i18n.t('¡La bombilla se ha fundido!') }); actualizarUI(); } } else D.sobre = 0;
        // lo que cuesta girar: rozamiento + potencia eléctrica / ω (media de una vuelta)
        const w = 2 * Math.PI * D.f, Pm = on ? Math.pow(emax(), 2) / 2 / (GENERADOR.Rb + GENERADOR.Rg) : 0;
        D.potencia = Pm; D.par = D.f > 0 ? GENERADOR.roce + Pm / w : 0;
        if (on && D.vrms >= 3 && D.vrms <= 3.8) { D.okT += dt; if (D.okT >= 3) RETOS_ESCENA.hecho('bombilla'); } else D.okT = 0;
        if (on && D.vrms > 1.5) ponerSello('luz', i18n.t('¡SE ENCIENDE!'), i18n.t('la energía sale de tu brazo'));
        guardar([e, Vb]);
    }

    function avanzar(dtR) {
        const dt = dtDelFotograma(dtR, 1 / 60);
        D.tt += dt;
        if (D.sit === 'iman') avanzarIman(dt); else if (D.sit === 'dos') avanzarDos(dt); else avanzarGen(dt);
    }

    // ── Dibujo común ──
    function cableRojoNegro(dR, dN) { cable(dN, '#2c3036', '#0c0d0f'); cable(dR, '#c8342a', '#5e130e'); }
    function polo(x, y, l, brillo = 1) {
        const g = l === 'N' ? 'g:nG' : 'g:sG', c = l === 'N' ? CO.NR : CO.SB;
        circ_(x, y, 24, { f: c, op: 0.3 * brillo });
        circ_(x + 2, y + 3, 16, { f: '#000', op: 0.4 });
        circ_(x, y, 16, { f: g, s: INK, sw: 2.4 });
        T(x, y + 7, l, { fs: 19, w: 700, a: 'middle', c: '#fff', fija: true });
    }
    function lineasIman(xN, yc) {
        const pol = [], n = 9;
        for (let i = 0; i < n; i++) { const y = yc - IM.h / 2 + 3 + (IM.h - 6) * (i + 0.5) / n; pol.push({ x: xN + 2, y, q: 1 / n }, { x: xN + IM.w - 2, y, q: -1 / n }); }
        const B = (x, y) => campoPolos(x, y, pol);
        let d = '';
        for (let i = 0; i < 12; i++) { const a = Math.PI * (0.5 + (i + 0.5) / 12), x = xN + 2 + Math.cos(a) * 5, y = yc + Math.sin(a) * (IM.h / 2 - 2) * 1.1; d += trazarLinea(B, x - 2, y, 1, 300, (px, py) => px > 20 && px < 870 && py > 10 && py < 530, (px, py) => px > xN + 4 && px < xN + IM.w - 4 && py > yc - IM.h / 2 && py < yc + IM.h / 2).d; }
        return d;
    }

    // ── Dibujo: imán y bobina ──
    function dibujarIman() {
        mesa();
        const p = xs(), X1 = p.X1, X2 = X1 + (BOB.X2 - BOB.X1), Y1 = BOB.y - BOB.h / 2, Y2 = BOB.y + BOB.h / 2, xN = p.xN, my = BOB.y - IM.h / 2 + 0;
        const mov = D.obj != null || (S.arr && Math.abs(D.eps) > 0.002), vx = D.obj != null ? Math.sign(D.obj - D.u) * (D.mueve === 'iman' ? 1 : -1) : 0;
        // estelas del movimiento
        if (D.obj != null && D.v > 0) [[1, 0.1], [0.5, 0.2]].forEach(([k, o]) => { const dx = -vx * k * 70; if (D.mueve === 'iman') rect_(xN + dx, my, IM.w, IM.h, 7, { f: '#efe4d2', op: o * 0.5 }); else rect_(X1 + dx, Y1, X2 - X1, BOB.h, 6, { f: '#efe4d2', op: o * 0.4 }); });
        let L = '';
        if (D.lin) { L = lineasIman(xN, BOB.y); forma(L, { s: CO.B, sw: 2.2, op: 0.75 }); }
        grupo({ x: xN + IM.w / 2, y: BOB.y, rot: Math.PI }, () => imanBarra(IM.w, IM.h, { ang: Math.PI }));
        // cables al galvanómetro
        const gc1 = [GAL.x + 22, GAL.y + GAL.h - 14], gc2 = [GAL.x + GAL.w - 22, GAL.y + GAL.h - 14];
        cableRojoNegro(`M${X1 + 6} ${Y1 + 10}C${X1 - 40} ${Y1 + 10} ${gc1[0] - 30} ${gc1[1] + 50} ${gc1[0]} ${gc1[1]}`, `M${X1 + 6} ${Y2 - 10}C${X1 - 70} ${Y2 - 10} ${gc2[0] + 20} ${gc2[1] + 90} ${gc2[0]} ${gc2[1]}`);
        // bobina (lo que queda dentro del tubo se ve atenuado)
        bobinaTubo(X1, X2, BOB.y, BOB.h, 8.6, { dentro: () => { if (L) forma(L, { s: CO.B, sw: 2.2, op: 0.55 }); if (xN < X2 && xN + IM.w > X1) grupo({ x: xN + IM.w / 2, y: BOB.y, rot: Math.PI, op: 0.35 }, () => imanBarra(IM.w, IM.h, { ang: Math.PI, sinSombra: true })); } });
        // el imán, por encima cuando está fuera de la bobina
        if (!(xN < X2 && xN + IM.w > X1)) grupo({ x: xN + IM.w / 2, y: BOB.y, rot: Math.PI }, () => imanBarra(IM.w, IM.h, { ang: Math.PI, sinSombra: true }));
        else if (xN + IM.w > X2) recortar(R(X2, 0, SW - X2, SH, 0), () => grupo({ x: xN + IM.w / 2, y: BOB.y, rot: Math.PI }, () => imanBarra(IM.w, IM.h, { ang: Math.PI, sinSombra: true })));
        // flecha de la corriente en la bobina
        if (Math.abs(D.I) > 2e-4) { const s = D.I > 0 ? -1 : 1; flecha(X1 - 26, BOB.y + s * 22, X1 - 26, BOB.y - s * 22, CO.I, 3, 10, true); T(X1 - 38, BOB.y + 6, 'I', { fs: 18, w: 700, a: 'end', c: CO.I }); }
        // polos de la bobina (Lenz)
        if (D.polos && Math.abs(D.eps) > 0.004) {
            const nDer = D.eps < 0, k = limita(Math.abs(D.eps) / 0.05, 0.3, 1);
            polo(X2 - 4, Y1 - 22, nDer ? 'N' : 'S', k); polo(X1 + 4, Y1 - 22, nDer ? 'S' : 'N', k);
            const ac = D.mueve === 'iman' ? (D.obj != null ? Math.sign(D.obj - D.u) : 0) : 0;
            etiqueta(X2 + 160, Y1 - 22, i18n.t(nDer ? 'la bobina se hace N y frena al imán' : 'la bobina se hace S y tira del imán'), nDer ? CO.NR : '#8fb3ff', 'middle', 15);
            void ac;
        } else if (!D.polos && !D.vistoPolos && Math.abs(D.eps) > 0.004) llamada(X2 + 20, Y1 - 24, i18n.t('¿Qué polo hará la bobina? Enciende «Polos de la bobina»'), '#efe4d2', 'start');
        // galvanómetro (mA, cero central)
        galvanometro(GAL.x, GAL.y, GAL.w, GAL.h, D.I * 1000, 5, 'mA');
        etiqueta(GAL.x + GAL.w + 58, GAL.y + 52, f1(D.I * 1000, 1) + ' mA', '#fff', 'middle', 20);
        // velocidad
        if (D.obj != null && D.v > 0) {
            const xa = D.mueve === 'iman' ? xN + IM.w / 2 : (X1 + X2) / 2, ya = D.mueve === 'iman' ? Y2 + 30 : Y2 + 52;
            flecha(xa - vx * 40, ya, xa + vx * 40, ya, '#fff', 3.2, 12, true);
            T(xa + 58, ya + 6, 'v = ' + f1(D.v, 2) + ' m/s', { fs: 15 * KT, w: 700, c: '#fff', sys: true });
        }
        if (Math.abs(D.eps) > 0.004) llamada((X1 + X2) / 2, Y2 + 96, i18n.t(D.eps < 0 ? 'Φ crece: cada vez más líneas dentro' : 'Φ baja: cada vez menos líneas dentro'), CO.B, 'middle');
        else if (D.obj == null && !S.arr) llamada((X1 + X2) / 2, Y2 + 96, i18n.t(D.u < 300 ? 'quieto dentro: 0 mA' : 'arrastra el imán o pulsa «Meter»'), '#efe4d2', 'middle');
        dibujarSello(560, 384);
        rotuloEsc(24, 496, i18n.t('bobina de 200 espiras · imán de barra'));
    }

    // ── Dibujo: dos bobinas ──
    function dibujarDos() {
        mesa();
        const y = DB.y, a = DB.c1, b = DB.c2;
        // núcleo de hierro
        sombra(R(80, y - 26, 580, 52, 6), 6, 10, 10, 0.5);
        rect_(80, y - 26, 580, 52, 6, { f: 'g:nucleo', s: INK, sw: 2.2 });
        let lam = ''; for (let yy = y - 20; yy < y + 22; yy += 8) lam += `M86 ${yy}H654`; forma(lam, { s: '#2f353b', sw: 1, op: 0.5 });
        T(370, y + 6, i18n.t('hierro'), { fs: 15 * KT, w: 600, a: 'middle', c: '#e4e9ee', sys: true });
        // campo en el núcleo
        if (D.lin && Math.abs(D.I1) > 0.02) { const k = limita(Math.abs(D.I1) / 1.5, 0, 1), s = Math.sign(D.I1); for (let x = 100; x < 650; x += 70) flechitaB(x, y - 14, s > 0 ? 0 : Math.PI, CO.B, 0.8 + k); forma(`M90 ${y - 14}H650`, { s: CO.B, sw: 2, op: 0.3 + 0.6 * k }); }
        bobinaTubo(a[0], a[1], y, DB.h, 8.6);
        bobinaTubo(b[0], b[1], y, DB.h, 200 / D.N2 * 8.6 > 22 ? 22 : Math.max(4.3, 200 / D.N2 * 8.6));
        T((a[0] + a[1]) / 2, y + DB.h / 2 + 30, i18n.t('1.ª bobina · 200 espiras'), { fs: 15 * KT, w: 700, a: 'middle', c: '#efe4d2' });
        T((b[0] + b[1]) / 2, y + DB.h / 2 + 30, i18n.t('2.ª bobina · {n} espiras', { n: D.N2 }), { fs: 15 * KT, w: 700, a: 'middle', c: '#efe4d2' });
        // circuito de la 1.ª: pila (o alterna) e interruptor
        const yA = y - DB.h / 2;
        cableRojoNegro(`M${a[0] + 8} ${yA + 8}C${a[0] - 20} ${yA - 40} 90 150 120 132`, `M${a[1] - 8} ${yA + 8}C${a[1]} ${yA - 60} 300 120 280 104`);
        if (D.alim === 'pila') pilaD(96, 84, 110, 44, '6 V');
        else { rect_(90, 70, 130, 62, 10, { f: 'g:caja', s: INK, sw: 2 }); T(155, 98, '~ 1 Hz', { fs: 19, w: 700, a: 'middle', c: '#ffe08a', fija: true }); T(155, 120, i18n.t('alterna lenta'), { fs: 15, w: 600, a: 'middle', c: '#dfe6ec', sys: true }); }
        interruptorCuchilla(226, 104, D.cerrado);
        etiqueta(160, 52, 'I₁ = ' + f1(D.I1, 2) + ' A', CO.I, 'middle', 15);
        // circuito de la 2.ª: galvanómetro
        const gx = 520, gy = 26;
        cableRojoNegro(`M${b[0] + 8} ${yA + 8}C${b[0]} ${yA - 50} ${gx + 22} ${gy + 190} ${gx + 22} ${gy + 130}`, `M${b[1] - 8} ${yA + 8}C${b[1]} ${yA - 50} ${gx + 228} ${gy + 190} ${gx + 228} ${gy + 130}`);
        galvanometro(gx, gy, 250, 144, D.I2 * 1000, 10, 'mA');
        etiqueta(gx + 125, gy + 166, f1(D.I2 * 1000, 1) + ' mA', '#fff', 'middle', 18);
        // polos
        if (D.polos) {
            if (Math.abs(D.I1) > 0.02) { const s = D.I1 > 0; polo(a[1] + 18, y - DB.h / 2 - 24, s ? 'N' : 'S'); polo(a[0] - 18, y - DB.h / 2 - 24, s ? 'S' : 'N'); }
            if (Math.abs(D.I2) > 3e-4) { const s = D.I2 < 0; polo(b[0] - 18, y + DB.h / 2 + 62, s ? 'N' : 'S'); polo(b[1] + 18, y + DB.h / 2 + 62, s ? 'S' : 'N'); }
        }
        if (!D.cerrado && D.tt - D.tCambio > 1) llamada(260, 160, i18n.t('cierra el interruptor (C)'), '#efe4d2', 'middle');
        else if (D.cerrado && D.alim === 'pila' && D.tt - D.tCambio > 1.2) llamada(645, 226, i18n.t('pila: corriente constante, 0 mA'), '#efe4d2', 'middle');
        dibujarSello(560, 420);
        rotuloEsc(24, 496, i18n.t('dos bobinas sobre un núcleo de hierro'));
    }

    // ── Dibujo: generador ──
    // El generador se dibuja en perspectiva (el eje viene hacia quien mira): así se ve girar la bobina.
    // Punto del espacio (x a la derecha, y hacia el fondo, z hacia arriba) → pantalla.
    const G3 = { cx: 318, cy: 296, k: 1.16 };
    const P3 = (x, y, z) => [G3.cx + G3.k * (x + 0.42 * y), G3.cy - G3.k * (z + 0.46 * y)];
    const poli = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
    // Caja con sus tres caras vistas (frente, arriba y derecha)
    function caja3(x0, x1, y0, y1, z0, z1, cF, cT, cL, lateral = 'der') {
        const xs_ = lateral === 'der' ? x1 : x0;
        if (lateral === 'der') forma(poli([P3(x1, y0, z0), P3(x1, y1, z0), P3(x1, y1, z1), P3(x1, y0, z1)]), { f: cL, s: INK, sw: 2, lj: 'round' });
        forma(poli([P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y1, z1), P3(x0, y1, z1)]), { f: cT, s: INK, sw: 2, lj: 'round' });
        forma(poli([P3(x0, y0, z0), P3(x1, y0, z0), P3(x1, y0, z1), P3(x0, y0, z1)]), { f: cF, s: INK, sw: 2, lj: 'round' });
        void xs_;
    }
    function dibujarGen() {
        mesa();
        const fi = D.fi, a = 74, Y0 = 20, Y1 = 150, c = Math.cos(fi), s = Math.sin(fi);
        // sombra y tabla de madera
        forma(poli([P3(-250, -160, -104), P3(260, -160, -104), P3(260, 190, -104), P3(-250, 190, -104)]), { f: '#000', op: 0.35 });
        caja3(-240, 240, -150, 180, -100, -88, '#8a5f2c', '#c4935a', '#6b4720');
        // culata de hierro que une los dos polos (imán en U)
        caja3(-215, 215, Y0, Y1, -88, -62, '#5d656c', '#8c949b', '#3d444a');
        // polo N (izquierda) y polo S (derecha)
        caja3(-215, -108, Y0, Y1, -62, 84, '#d9463a', '#f27a66', '#9c2a20');
        caja3(108, 215, Y0, Y1, -62, 84, '#3f72c0', '#7aa5e6', '#244a86');
        // cara interior del polo N (la que mira a la bobina)
        forma(poli([P3(-108, Y0, -62), P3(-108, Y1, -62), P3(-108, Y1, 84), P3(-108, Y0, 84)]), { f: '#9c2a20', s: INK, sw: 2, lj: 'round' });
        const lN = P3(-161, Y0, 8), lS = P3(161, Y0, 8);
        T(lN[0], lN[1] + 12, 'N', { fs: 34, w: 700, a: 'middle', c: '#fff', fija: true });
        T(lS[0], lS[1] + 12, 'S', { fs: 34, w: 700, a: 'middle', c: '#fff', fija: true });
        // líneas de campo de N a S: brillan las que atraviesan la bobina
        const alto = a * Math.abs(s);
        if (D.lin) for (let z = -50; z <= 50; z += 20) {
            const dentro = Math.abs(z) < alto - 2, p = P3(-108, 85, z), q = P3(108, 85, z);
            forma(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, { s: CO.B, sw: dentro ? 3 : 1.6, op: dentro ? 0.95 : 0.3 });
            flechitaB((p[0] + q[0]) / 2 - 58, (p[1] + q[1]) / 2, 0, CO.B, dentro ? 1.1 : 0.8);
        }
        // soporte del fondo y eje
        const eje0 = P3(0, 176, 0), eje1 = P3(0, -128, 0);
        caja3(-9, 9, 168, 180, -88, 12, '#6b4720', '#c4935a', '#4d3316');
        // bobina: la mitad del fondo primero, luego el eje, luego la mitad de delante
        const esquina = (sg, y) => P3(sg * a * c, y, sg * a * s);
        const lado = (sg) => { const p = esquina(sg, Y0), q = esquina(sg, Y1); return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; };
        const tapa = (y) => { const p = esquina(-1, y), q = esquina(1, y); return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; };
        const cobre = (d, marca) => { forma(d, { s: '#3a1a05', sw: 13, lc: 'round' }); forma(d, { s: marca ? '#ffb35c' : '#c87533', sw: 9, lc: 'round' }); forma(d, { s: '#ffd9b0', sw: 2, op: 0.7, lc: 'round', dash: [2, 5] }); };
        cobre(tapa(Y1));
        forma(`M${eje0[0]} ${eje0[1]}L${eje1[0]} ${eje1[1]}`, { s: INK, sw: 9, lc: 'round' });
        forma(`M${eje0[0]} ${eje0[1]}L${eje1[0]} ${eje1[1]}`, { s: '#aab4bd', sw: 5.5, lc: 'round' });
        // el lado más alto se dibuja el último
        const orden = s >= 0 ? [-1, 1] : [1, -1];
        orden.forEach(sg => cobre(lado(sg), sg === 1));
        cobre(tapa(Y0));
        // anillos rozantes y escobillas (de frente se ven como discos)
        const an1 = P3(0, -34, 0), an2 = P3(0, -58, 0);
        [an1, an2].forEach(p => { circ_(p[0], p[1], 17, { f: 'g:laton', s: INK, sw: 2 }); circ_(p[0], p[1], 5, { f: '#aab4bd', s: INK, sw: 1.2 }); });
        // soporte de delante
        const sd = P3(0, -84, 0);
        rect_(sd[0] - 9, sd[1] - 6, 18, G3.k * 88 + 6, 3, { f: 'g:madera', s: '#3b2410', sw: 1.8 });
        circ_(sd[0], sd[1], 7, { f: '#aab4bd', s: INK, sw: 1.5 });
        // manivela: gira con la bobina, de frente a quien mira
        const m0 = P3(0, -128, 0), mr = 46, mx = m0[0] + mr * c, my = m0[1] - mr * s;
        forma(E(m0[0], m0[1], mr, mr), { s: '#efe4d2', sw: 1.4, op: 0.35, dash: [5, 6] });
        forma(`M${m0[0]} ${m0[1]}L${mx} ${my}`, { s: INK, sw: 13, lc: 'round' }); forma(`M${m0[0]} ${m0[1]}L${mx} ${my}`, { s: '#9aa3ab', sw: 8.5, lc: 'round' });
        circ_(m0[0], m0[1], 8, { f: '#5d656c', s: INK, sw: 1.6 });
        circ_(mx + 2, my + 3, 13, { f: '#000', op: 0.35 }); circ_(mx, my, 13, { f: 'g:madera', s: '#3b2410', sw: 2 }); circ_(mx - 3, my - 4, 4, { f: '#fff', op: 0.35 });
        if (D.f > 0) { const b0 = fi + 0.5, b1 = fi + 1.3; forma(`M${m0[0] + (mr + 16) * Math.cos(b0)} ${m0[1] - (mr + 16) * Math.sin(b0)}A${mr + 16} ${mr + 16} 0 0 0 ${m0[0] + (mr + 16) * Math.cos(b1)} ${m0[1] - (mr + 16) * Math.sin(b1)}`, { s: '#fff', sw: 2.6, lc: 'round' }); flechitaB(m0[0] + (mr + 16) * Math.cos(b1), m0[1] - (mr + 16) * Math.sin(b1), -(b1 + Math.PI / 2), '#fff', 1.1); }
        else llamada(m0[0], m0[1] + 84, i18n.t('gira la manivela'), '#efe4d2', 'middle');
        // bombilla y cables desde las escobillas
        const bx = 790, by = 120;
        cableRojoNegro(`M${an1[0] + 17} ${an1[1]}C${an1[0] + 150} ${an1[1] + 150} ${bx - 30} ${by + 330} ${bx - 8} ${by + 40}`, `M${an2[0] + 17} ${an2[1]}C${an2[0] + 170} ${an2[1] + 150} ${bx + 40} ${by + 340} ${bx + 8} ${by + 40}`);
        rect_(an1[0] + 13, an1[1] - 5, 12, 10, 2, { f: '#22262b', s: INK, sw: 1.2 }); rect_(an2[0] + 13, an2[1] - 5, 12, 10, 2, { f: '#22262b', s: INK, sw: 1.2 });
        if (!D.conectada) { circ_(bx - 34, by + 86, 9, { f: '#1a1410', s: '#ffb35c', sw: 2 }); forma(`M${bx - 39} ${by + 81}l10 10M${bx - 29} ${by + 81}l-10 10`, { s: '#ffb35c', sw: 2.4 }); }
        bombilla(bx, by, D.conectada ? limita(D.brillo, 0, 1) : 0, D.fundida);
        T(bx, by + 68, D.fundida ? i18n.t('fundida') : f1(D.vrms, 1) + ' V', { fs: 16 * KT, w: 700, a: 'middle', c: D.fundida ? '#ff8a7d' : '#ffe08a' });
        // rótulos de las piezas
        const rb = esquina(1, Y1);
        etiqueta(G3.cx + 4, 44, i18n.t(alto > a * 0.9 ? 'pasan muchas líneas por la bobina' : alto < a * 0.2 ? 'no pasa ninguna línea por la bobina' : 'cambian las líneas que la atraviesan'), CO.B, 'middle', 15);
        if (!LAY.movil) { forma(`M${an2[0] - 16} ${an2[1] + 8}L196 462`, { s: '#efe4d2', sw: 1.4, op: 0.8 }); etiqueta(150, 474, i18n.t('anillos y escobillas'), '#efe4d2', 'middle', 15); }
        if (!LAY.movil) { { const t = esquina(s >= 0 ? 1 : -1, Y1); forma(`M${t[0]} ${t[1] - 8}L${t[0] + 10} ${t[1] - 40}`, { s: '#efe4d2', sw: 1.4, op: 0.8 }); etiqueta(t[0] + 14, t[1] - 52, i18n.t('bobina'), '#efe4d2', 'middle', 15); } }
        void rb;
        // lo que cuesta girar
        const gx = 640, gy = 432, gw = 220, k = limita(D.par / 0.1, 0, 1);
        rect_(gx, gy, gw, 58, 10, { f: '#141c22', s: '#9fb9cc', sw: 2 });
        T(gx + 12, gy + 22, i18n.t('lo que cuesta girar'), { fs: 15, w: 600, c: '#9fb9cc', sys: true });
        rect_(gx + 12, gy + 32, gw - 24, 14, 7, { f: '#2a3540' });
        if (k > 0) rect_(gx + 12, gy + 32, Math.max(14, (gw - 24) * k), 14, 7, { f: k > 0.6 ? '#ff8a5c' : '#ffd84a' });
        if (!LAY.movil) { etiqueta(700, 44, 'ε = ' + f1(D.eps, 1) + ' V', '#fff', 'middle', 18); }
        dibujarSello(590, 250);
        rotuloEsc(24, 496, i18n.t('generador: una bobina de 500 espiras gira entre los polos'));
    }
    function dibujar() { if (D.sit === 'iman') dibujarIman(); else if (D.sit === 'dos') dibujarDos(); else dibujarGen(); }

    // ── Panel ──
    function estado() {
        if (D.sit === 'iman') {
            const mA = D.I * 1000, eq = ['ε = −N · ΔΦ / Δt', 'ε = ' + f1(D.eps * 1000, 0) + ' mV  ·  I = ε / R = ' + f1(mA, 1) + ' mA'], eqSin = [i18n.t('Solo hay corriente si el flujo cambia')];
            if (Math.abs(D.eps) > 0.004) {
                const entra = D.eps < 0, bob = D.mueve === 'bobina';
                if (bob) return { k: 'bob' + entra, tag: i18n.t('SE MUEVE LA BOBINA'), col: CO.cam, tag2: i18n.t('imán quieto'), msg: i18n.t('Ahora se mueve la bobina y el imán está quieto: pasa lo mismo. Lo que cuenta es que cambie el flujo que la atraviesa, no quién se mueve.'), eq, eqSin };
                if (entra) return { k: 'entra', tag: i18n.t('CORRIENTE SIN PILA'), col: CO.cam, tag2: i18n.t('200 espiras'), msg: i18n.t('Mientras cambia el flujo que atraviesa la bobina, hay corriente. La bobina se hace un imán que frena al que entra: la energía eléctrica sale de lo que tú empujas.'), eq, eqSin };
                return { k: 'sale', tag: i18n.t('AL REVÉS'), col: CO.cam, tag2: i18n.t('el imán sale'), msg: i18n.t('Al sacar el imán, el flujo baja y la corriente va al otro lado. Ahora la bobina atrae al imán: también frena su salida. Siempre se opone al cambio.'), eq, eqSin };
            }
            if (D.u < 300) return { k: 'quieto', tag: i18n.t('QUIETO: 0 mA'), col: '#9ec9ff', tag2: i18n.t('imán dentro'), msg: i18n.t('El imán está dentro, pero quieto: el flujo no cambia y la aguja marca 0. Solo hay corriente mientras el flujo cambia.'), eq: ['ε = −N · ΔΦ / Δt', 'ΔΦ = 0  →  ε = 0'], eqSin };
            return { k: 'fuera', tag: i18n.t('NADA SE MUEVE'), col: '#9ec9ff', tag2: i18n.t('200 espiras'), msg: i18n.t('Mete el imán en la bobina o arrástralo con el ratón, y mira la aguja del galvanómetro.'), eq: ['ε = −N · ΔΦ / Δt'], eqSin };
        }
        if (D.sit === 'dos') {
            const eq = ['ε₂ = −N₂ · ΔΦ / Δt', 'ε₂ = ' + f1(D.eps2 * 1000, 0) + ' mV  ·  I₂ = ' + f1(D.I2 * 1000, 1) + ' mA'], eqSin = [i18n.t('Corriente solo si cambia la de la 1.ª')];
            if (D.alim === 'alterna' && D.cerrado) return { k: 'alt', tag: i18n.t('CORRIENTE ALTERNA'), col: CO.cam, tag2: '1 Hz', msg: i18n.t('La corriente alterna cambia sin parar: el flujo en el hierro también, y la segunda bobina tiene corriente todo el rato. Así funciona un transformador. Con más espiras, más tensión.'), eq, eqSin };
            if (Math.abs(D.I2) > 3e-4) { const cierra = D.cerrado; return { k: 'tr' + cierra, tag: cierra ? i18n.t('AL CERRAR') : i18n.t('AL ABRIR'), col: CO.cam, tag2: i18n.t('{n} espiras', { n: D.N2 }), msg: cierra ? i18n.t('Al cerrar, la corriente de la primera bobina crece y el flujo en el hierro cambia: en la segunda aparece corriente, sin cables entre las dos.') : i18n.t('Al abrir, la corriente cae de golpe y el flujo baja muy deprisa: la aguja salta al otro lado, y más fuerte.'), eq, eqSin }; }
            if (D.cerrado) return { k: 'quieta', tag: i18n.t('CONSTANTE: 0 mA'), col: '#9ec9ff', tag2: 'I₁ = ' + f1(D.I1, 2) + ' A', msg: i18n.t('La pila da una corriente constante: el flujo ya no cambia y la segunda bobina marca 0, aunque el hierro siga imantado.'), eq: ['ΔΦ = 0  →  ε₂ = 0'], eqSin };
            return { k: 'abierto', tag: i18n.t('INTERRUPTOR ABIERTO'), col: '#9ec9ff', tag2: '0 A', msg: i18n.t('Cierra el interruptor de la primera bobina y mira la aguja de la segunda. Luego ábrelo.'), eq: ['ε₂ = −N₂ · ΔΦ / Δt'], eqSin };
        }
        const e0 = emax(), eq = [i18n.t('ε = N · B · A · ω · sen(ωt)'), i18n.t('ε máx = 500 · 0,20 · 0,0040 · 2π · ') + f1(D.f, 1) + ' = ' + f1(e0, 1) + ' V'], eqSin = [i18n.t('Más deprisa, más tensión')];
        if (D.fundida) return { k: 'fundida', tag: i18n.t('BOMBILLA FUNDIDA'), col: '#ffb35c', tag2: '> 4,4 V', msg: i18n.t('Demasiada tensión para una bombilla de 3,5 V. Pulsa «Cambiar la bombilla» y gira más despacio.'), eq, eqSin };
        if (D.f === 0) return { k: 'parado', tag: i18n.t('PARADO'), col: '#9ec9ff', tag2: '0 V', msg: i18n.t('Sin girar, el flujo no cambia y no hay corriente. Elige cuántas vueltas por segundo da la manivela.'), eq, eqSin };
        if (!D.conectada) return { k: 'sinb', tag: i18n.t('SIN BOMBILLA'), col: '#9ec9ff', tag2: i18n.t('circuito abierto'), msg: i18n.t('Hay tensión entre las escobillas, pero no circula corriente: la manivela gira fácil. Conecta la bombilla y notarás que cuesta más.'), eq, eqSin };
        return { k: 'gen' + (D.vrms > 1.5), tag: i18n.t('GENERADOR'), col: CO.cam, tag2: f1(D.vrms, 1) + ' V ' + i18n.t('en la bombilla'), msg: i18n.t('Al girar, el flujo que atraviesa la bobina sube y baja: la corriente cambia de sentido dos veces por vuelta (alterna). Cuanto más luce la bombilla, más cuesta girar: la energía sale de tu brazo.'), eq, eqSin };
    }
    function piensa() {
        if (D.sit === 'dos') return ['¿Por qué solo marca al cerrar y al abrir?', '¿Qué pasa con corriente alterna?', '¿Qué cambia con más espiras?'];
        if (D.sit === 'gen') return ['¿Por qué cuesta más girar con bombilla?', '¿Cuántos cambios de sentido por vuelta?', '¿De dónde sale la energía de la luz?'];
        return ['Con el imán quieto dentro, ¿qué marca?', '¿Y si mueves la bobina y no el imán?', '¿Qué polo hace la bobina al salir el imán?'];
    }
    function grafica() {
        const H = D.hist, t = D.tt, pts = (i) => H.map(h => [h[0] - t, h[i]]);
        if (D.sit === 'iman') {
            const mx = limita(Math.ceil(Math.max(100, ...H.map(h => Math.abs(h[2]))) / 100) * 100, 100, 400);
            return { tipo: 'apilada', tit: i18n.t('Lo que entra y lo que se induce'), t0: -4, t1: 0, dt: 1, ux: 't (s)', fmtX: (v) => v === 0 ? i18n.t('ahora') : f1(v, 0),
                tiras: [{ ud: i18n.t('Φ por espira (mWb)'), y0: 0, y1: 0.08, dy: 0.04, c: THEME.gSerie, pts: pts(1) }, { ud: 'ε (mV)', y0: -mx, y1: mx, dy: mx, c: THEME.gRoja, pts: pts(2) }] };
        }
        if (D.sit === 'dos') {
            const mx = limita(Math.ceil(Math.max(200, ...H.map(h => Math.abs(h[2]))) / 200) * 200, 200, 2000);
            return { tipo: 'apilada', tit: i18n.t('Corriente de la 1.ª y tensión en la 2.ª'), t0: -4, t1: 0, dt: 1, ux: 't (s)', fmtX: (v) => v === 0 ? i18n.t('ahora') : f1(v, 0),
                tiras: [{ ud: 'I₁ (A)', y0: -1.6, y1: 1.6, dy: 1.6, c: CO.I === '#ffb35c' ? '#c2410c' : CO.I, pts: pts(1) }, { ud: 'ε₂ (mV)', y0: -mx, y1: mx, dy: mx, c: THEME.gSerie, pts: pts(2) }] };
        }
        const mx = limita(Math.ceil(Math.max(2, emax()) / 2) * 2, 2, 12);
        return { tit: i18n.t('Tensión del generador'), ud: 'ε (V)', ux: 't (s)', t0: -4, t1: 0, dt: 1, y0: -mx, y1: mx, dy: mx / 2, fmtX: (v) => v === 0 ? i18n.t('ahora') : f1(v, 0),
            series: [{ pts: pts(1), c: THEME.gSerie, lab: i18n.t('bobina') }, { pts: pts(2), c: THEME.gRoja, lab: i18n.t('bombilla') }] };
    }

    // ── Ratón ──
    function enIman(x, y) { const p = xs(); return x > p.xN - 6 && x < p.xN + IM.w + 6 && Math.abs(y - BOB.y) < IM.h / 2 + 8; }
    function enBobina(x, y) { const p = xs(); return x > p.X1 && x < p.X1 + BOB.X2 - BOB.X1 && Math.abs(y - BOB.y) < BOB.h / 2 + 6; }
    function pulsar(x, y) {
        if (D.sit === 'iman') {
            const coge = D.mueve === 'iman' ? enIman(x, y) : enBobina(x, y);
            if (coge) { D.obj = null; S.arr = { tipo: 'u', x0: x, u0: D.u }; return true; }
        }
        if (D.sit === 'dos' && x > 210 && x < 300 && Math.abs(y - 104) < 26) { conmutar(); return true; }
        if (D.sit === 'gen' && Math.hypot(x - 790, y - 120) < 40 && D.fundida) { cambiarBombilla(); return true; }
        return false;
    }
    function arrastrar(x) { const a = S.arr; if (a && a.tipo === 'u') { const s = D.mueve === 'iman' ? 1 : -1; D.u = limita(a.u0 + s * (x - a.x0), U_DENTRO, U_FUERA); } }
    function cursor(x, y) {
        if (D.sit === 'iman' && (D.mueve === 'iman' ? enIman(x, y) : enBobina(x, y))) return 'grab';
        if (D.sit === 'dos' && x > 210 && x < 300 && Math.abs(y - 104) < 26) return 'pointer';
        return '';
    }

    // ── Acciones ──
    function meter() {
        if (D.sit !== 'iman') return;
        const dentro = D.u < (U_FUERA + U_DENTRO) / 2;
        D.obj = dentro ? U_FUERA : U_DENTRO;
        if (D.v === 0) { D.obj = null; anunciar({ tag: 'parado-' + Date.now(), txt: i18n.t('Con velocidad 0 no se mueve: elige una velocidad.') }); }
        actualizarUI();
    }
    function conmutar() { if (D.sit !== 'dos') return; D.cerrado = !D.cerrado; D.tCambio = D.tt; actualizarUI(); anunciar({ tag: 'c-' + Date.now(), txt: i18n.t(D.cerrado ? 'Interruptor cerrado.' : 'Interruptor abierto.') }); }
    function cambiarBombilla() { D.fundida = false; D.sobre = 0; actualizarUI(); }
    function ponerSituacion(sit) {
        D.sit = sit; D.hist = []; D.tt = 0; D.eps = 0; D.I = 0; D.obj = null; D.u = U_FUERA; D.phi = phiEspira(U_FUERA);
        D.cerrado = false; D.I1 = 0; D.eps2 = 0; D.I2 = 0; D.fi = 0; D.brillo = 0; D.sobre = 0; D.okT = 0;
        olvidarSellos();
    }

    // ── Interfaz ──
    function ui() {
        marcar('[data-sit-in]', x => x.dataset.sitIn === D.sit);
        mostrarSits('induccion', D.sit);
        deslizador('sl-v', D.v, f1(D.v, 2) + ' m/s', i18n.t('{v} metros por segundo', { v: f1(D.v, 2) }));
        marcar('[data-v]', x => Math.abs(+x.dataset.v - D.v) < 1e-6, 'aria-pressed');
        deslizador('sl-N2', D.N2, String(D.N2));
        marcar('[data-n2]', x => +x.dataset.n2 === D.N2, 'aria-pressed');
        deslizador('sl-f', D.f, f1(D.f, 1), i18n.t('{v} vueltas por segundo', { v: f1(D.f, 1) }));
        marcar('[data-f]', x => Math.abs(+x.dataset.f - D.f) < 1e-6, 'aria-pressed');
        marcar('[data-mueve]', x => x.dataset.mueve === D.mueve);
        marcar('[data-alim]', x => x.dataset.alim === D.alim);
        const dentro = D.obj != null ? D.obj === U_DENTRO : D.u < (U_FUERA + U_DENTRO) / 2, iman = D.mueve === 'iman';
        $('btn-meter').textContent = dentro ? i18n.t(iman ? '◀ Sacar el imán' : '◀ Sacar la bobina') : i18n.t(iman ? '▶ Meter el imán' : '▶ Meter la bobina');
        $('btn-cerrar').textContent = D.cerrado ? i18n.t('⏻ Abrir el interruptor') : i18n.t('⏻ Cerrar el interruptor');
        $('btn-bombilla').disabled = !D.fundida;
        $('nota-gen').innerHTML = D.fundida ? i18n.t('se ha fundido:<br>cámbiala') : i18n.t('cuanto más luce,<br>más cuesta girar');
        sw('sw-lin-i', D.lin); sw('sw-polos', D.polos); sw('sw-conectada', D.conectada);
    }
    function frase() {
        if (D.sit === 'dos') return [i18n.t('Cierra y abre el interruptor.'), i18n.t('la 2.ª bobina solo nota los cambios')];
        if (D.sit === 'gen') return [i18n.t('Gira la manivela y enciende la bombilla.'), i18n.t('cuanto más luce, más cuesta girar')];
        return [i18n.t('Mete el imán y mira la aguja.'), i18n.t('solo hay corriente mientras algo cambia')];
    }
    function eventos() {
        opciones('[data-sit-in]', b => { ponerSituacion(b.dataset.sitIn); actualizarUI(); });
        $('sl-v').addEventListener('input', (e) => { D.v = +e.target.value; actualizarUI(); });
        opciones('[data-v]', b => { D.v = +b.dataset.v; actualizarUI(); });
        $('sl-N2').addEventListener('input', (e) => { D.N2 = +e.target.value; actualizarUI(); });
        opciones('[data-n2]', b => { D.N2 = +b.dataset.n2; actualizarUI(); });
        $('sl-f').addEventListener('input', (e) => { D.f = +e.target.value; actualizarUI(); });
        opciones('[data-f]', b => { D.f = +b.dataset.f; actualizarUI(); });
        opciones('[data-mueve]', b => { D.mueve = b.dataset.mueve; D.obj = null; D.phi = phiEspira(D.u); actualizarUI(); });
        opciones('[data-alim]', b => { D.alim = b.dataset.alim; actualizarUI(); });
        $('btn-meter').addEventListener('click', meter);
        $('btn-cerrar').addEventListener('click', conmutar);
        $('btn-bombilla').addEventListener('click', cambiarBombilla);
        interruptor('sw-lin-i', () => { D.lin = !D.lin; });
        interruptor('sw-polos', () => { D.polos = !D.polos; });
        interruptor('sw-conectada', () => { D.conectada = !D.conectada; });
    }
    function teclas(e) {
        const k = e.key.toLowerCase();
        if (k === 'm') meter();
        else if (k === 'c') conmutar();
        else if (D.sit === 'iman' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest('button')) { e.preventDefault(); D.obj = null; const s = (e.key === 'ArrowLeft' ? -1 : 1) * (D.mueve === 'iman' ? 1 : -1); D.u = limita(D.u + s * 6 * (e.shiftKey ? 4 : 1), U_DENTRO, U_FUERA); }
    }
    function reiniciar() { D.v = 0.3; D.mueve = 'iman'; D.N2 = 200; D.alim = 'pila'; D.f = 1; D.conectada = true; D.fundida = false; D.lin = true; D.polos = false; ponerSituacion(D.sit); }
    function parametros(p) {
        if (D.sit !== 'iman') p.set('experimento', D.sit);
        if (D.sit === 'iman') { if (D.v !== 0.3) p.set('v', String(D.v).replace('.', ',')); if (D.mueve !== 'iman') p.set('mueve', 'bobina'); }
        if (D.sit === 'dos') { if (D.N2 !== 200) p.set('espiras', String(D.N2)); if (D.alim !== 'pila') p.set('alimentacion', 'alterna'); }
        if (D.sit === 'gen') { if (D.f !== 1) p.set('vueltas', String(D.f).replace('.', ',')); if (!D.conectada) p.set('bombilla', '0'); }
        if (!D.lin) p.set('lineas', '0');
        if (D.polos) p.set('polos', '1');
    }
    function nota(partes) { partes.push(i18n.t('«Inducción» con {s}', { s: { iman: i18n.t('el imán y la bobina'), dos: i18n.t('dos bobinas'), gen: i18n.t('el generador') }[D.sit] })); }
    const num = (v) => parseFloat(String(v).replace(',', '.'));
    function url(si) {
        return {
            experimento: (v) => { const k = { iman: 'iman', dos: 'dos', bobinas: 'dos', gen: 'gen', generador: 'gen' }[v]; if (k) ponerSituacion(k); },
            v: (v) => { const n = num(v); if (isFinite(n)) D.v = limita(n, 0, 1); },
            mueve: (v) => { if (v === 'bobina' || v === 'iman') D.mueve = v; },
            espiras: (v) => { const n = num(v); if (isFinite(n)) D.N2 = limita(Math.round(n / 10) * 10, 50, 400); },
            alimentacion: (v) => { if (v === 'alterna' || v === 'pila') D.alim = v; },
            vueltas: (v) => { const n = num(v); if (isFinite(n)) D.f = limita(n, 0, 3.5); },
            bombilla: (v) => { D.conectada = si(v); }, lineas: (v) => { D.lin = si(v); }, polos: (v) => { D.polos = si(v); },
        };
    }

    MOD.induccion = {
        iniciar: () => ponerSituacion('iman'), entrar: () => { D.hist = []; }, avanzar, dibujar, estado, piensa, grafica,
        pulsar, arrastrar, soltar: () => actualizarUI(), cursor, ui, frase, eventos, teclas, reiniciar, parametros, nota, url,
        hud: () => D.sit === 'iman' ? f1(D.I * 1000, 1) + ' mA' : D.sit === 'dos' ? f1(D.I2 * 1000, 1) + ' mA' : f1(D.vrms, 1) + ' V',
    };
})();
