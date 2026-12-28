'use strict';
// ═══════════════════════════════════════════════════════════════════
//  MODO 1 · IMANES
//  Un imán sobre (o bajo) una cartulina con limaduras de hierro. Se arrastra,
//  se gira y se parte: cada trozo sale con su N y su S. Dos imanes que se
//  atraen o se repelen (sujetos con topes; sin topes, se mueven), un imán
//  escondido bajo la cartulina, herradura, imán de nevera y la Tierra.
//  Sin campo terrestre en este modo: con un imán encima, no cuenta.
// ═══════════════════════════════════════════════════════════════════
(function () {
    const CART = { x: 40, y: 34, w: 590, h: 468, rot: -1.2 };
    const TRAZO_CART = trazoCartulina(CART);
    const CAJA_LIM = [36, 26, 600, 486];
    const NUBE = nubeLimaduras(26000, CAJA_LIM, 11);
    const REF = 9e-4;
    const BANDEJA = { x: 636, y: 372, w: 234, h: 156 };
    const OBJ_DEF = [
        { id: 'clip', mag: true, lab: 'clip de hierro' },
        { id: 'niquel', mag: true, lab: 'arandela de níquel' },
        { id: 'cobre', mag: false, lab: 'cable de cobre' },
        { id: 'alum', mag: false, lab: 'bolita de aluminio' },
        { id: 'plast', mag: false, lab: 'tapón de plástico' },
        { id: 'papel', mag: false, lab: 'trocitos de papel' },
    ];
    const casaObj = (i) => [BANDEJA.x + 41 + (i % 3) * 76, BANDEJA.y + 34 + Math.floor(i / 3) * 72];
    const LUPA = { x: 752, y: 150, r: 86 };

    const I = {
        sit: 'uno', forma: 'barra', imanes: [], sel: 0, topes: true, lim: true, bru: false, lin: false,
        bg: { x: 548, y: 150, a: -Math.PI / 2, w: 0 }, agujas: [], objs: [], ultimoObj: null,
        esc: null, revelado: false, pegados: false, partidoVeces: 0, tocado: false, nulo: false, pegadoT: -9,
        limCv: null, limPrev: null, limT0: -9, limClave: '', lineas: null, lineasClave: '', polos: [], ultMsg: null,
    };
    S.im = I;

    // ── Imanes de partida ──
    const barra = (x, y, ang, L = 240, W = 50) => ({ tipo: 'barra', x, y, ang, L, W, corte: [false, false] });
    function imanesDe(sit, forma) {
        if (sit === 'atraen') return [barra(210, 270, 0, 160), barra(450, 270, 0, 160)];
        if (sit === 'repelen') return [barra(210, 270, 0, 160), barra(450, 270, Math.PI, 160)];
        if (sit === 'escondido') return [];
        if (forma === 'herradura') return [{ tipo: 'herr', x: 300, y: 270, ang: 0, L: 200, sep: 96, g: 40 }];
        if (forma === 'nevera') return [{ tipo: 'nev', x: 330, y: 268, ang: 0, L: 230, W: 150 }];
        if (forma === 'tierra') return [{ tipo: 'tierra', x: 330, y: 268, ang: Math.PI / 2, r: 150, L: 170, W: 36 }];
        return [barra(330, 270, 0)];
    }
    function esconder() {
        const k = gen((Date.now() % 100000) + 17);
        I.esc = barra(200 + k() * 260, 150 + k() * 230, k() * Math.PI * 2, 150, 40);
        I.revelado = false;
    }
    function ponerSituacion(sit, forma) {
        I.sit = sit; if (forma) I.forma = forma;
        if (sit !== 'uno') I.forma = 'barra';
        I.imanes = imanesDe(I.sit, I.forma); I.sel = 0; I.topes = true; I.pegados = false; I.nulo = false;
        if (sit === 'escondido') { esconder(); I.lim = false; I.bru = true; }
        if (I.forma === 'tierra') { I.lim = false; I.bru = true; I.lin = true; }
        I.objs.forEach((o, i) => { const c = casaObj(i); Object.assign(o, { x: c[0], y: c[1], peg: null }); });
        I.ultimoObj = null; I.tocado = false;
        S.selloK = ''; olvidarSellos();
        rehacerPolos(); I.limClave = ''; I.lineasClave = '';
        I.bg.x = 548; I.bg.y = 150;
    }

    // ── Polos ficticios para el campo (las caras de cada imán) ──
    function aMundo(m, u, v) { const c = Math.cos(m.ang), s = Math.sin(m.ang); return [m.x + u * c - v * s, m.y + u * s + v * c]; }
    function aLocal(m, x, y) { const c = Math.cos(m.ang), s = Math.sin(m.ang), dx = x - m.x, dy = y - m.y; return [dx * c + dy * s, -dx * s + dy * c]; }
    function cara(m, u, v0, v1, q, n = 7, out) { for (let i = 0; i < n; i++) { const [x, y] = aMundo(m, u, v0 + (v1 - v0) * (i + 0.5) / n); out.push({ x, y, q: q / n }); } }
    function polosDe(m, out) {
        if (m.tipo === 'barra') { const q = m.W / 50; cara(m, m.L / 2 - 2, -m.W / 2 + 3, m.W / 2 - 3, q, 7, out); cara(m, -m.L / 2 + 2, -m.W / 2 + 3, m.W / 2 - 3, -q, 7, out); }
        else if (m.tipo === 'herr') { const q = m.g / 46; cara(m, m.L / 2 - 2, -m.sep / 2 - m.g / 2 + 3, -m.sep / 2 + m.g / 2 - 3, q, 7, out); cara(m, m.L / 2 - 2, m.sep / 2 - m.g / 2 + 3, m.sep / 2 + m.g / 2 - 3, -q, 7, out); }
        else if (m.tipo === 'tierra') { const q = 1.5; cara(m, m.L / 2 - 2, -m.W / 2 + 3, m.W / 2 - 3, q, 7, out); cara(m, -m.L / 2 + 2, -m.W / 2 + 3, m.W / 2 - 3, -q, 7, out); }
    }
    function rehacerPolos() {
        const out = [];
        I.imanes.forEach(m => polosDe(m, out));
        if (I.sit === 'escondido' && I.esc) polosDe(I.esc, out);
        I.polos = out;
    }
    // Imán de nevera: franjas alternas bajo la lámina; campo en el plano, de través a las franjas
    function campoNevera(m, x, y) {
        const [u, v] = aLocal(m, x, y), fu = Math.max(0, Math.abs(u) - m.L / 2), fv = Math.max(0, Math.abs(v) - m.W / 2), fuera = Math.hypot(fu, fv);
        const k = 2.6e-3 * Math.exp(-fuera / 5), bu = k * Math.sin(Math.PI * (u + m.L / 2) / 12);
        return [bu * Math.cos(m.ang), bu * Math.sin(m.ang)];
    }
    function campo(x, y) {
        let [bx, by] = campoPolos(x, y, I.polos);
        I.imanes.forEach(m => { if (m.tipo === 'nev') { const b = campoNevera(m, x, y); bx += b[0]; by += b[1]; } });
        return [bx, by];
    }
    // ¿Está (x, y) dentro del cuerpo de un imán? (margen m)
    function dentroIman(m, x, y, mg = 0) {
        if (m.tipo === 'tierra') return Math.hypot(x - m.x, y - m.y) < m.r + mg;
        const [u, v] = aLocal(m, x, y);
        if (m.tipo === 'herr') {
            const ro = m.sep / 2 + m.g / 2, x0 = -m.L / 2;
            if (u < x0 + ro) return Math.hypot(u - (x0 + ro), v) < ro + mg && Math.hypot(u - (x0 + ro), v) > m.sep / 2 - m.g / 2 - mg;
            return u < m.L / 2 + mg && Math.abs(Math.abs(v) - m.sep / 2) < m.g / 2 + mg;
        }
        return Math.abs(u) < m.L / 2 + mg && Math.abs(v) < m.W / 2 + mg;
    }
    const imanEn = (x, y, mg = 4) => { for (let i = I.imanes.length - 1; i >= 0; i--) if (dentroIman(I.imanes[i], x, y, mg)) return i; return -1; };
    const tapa = (m) => m.tipo === 'nev';                 // la cartulina va encima: las limaduras se ven sobre él
    function fueraLim(x, y) { for (const m of I.imanes) if (!tapa(m) && dentroIman(m, x, y, 3)) return true; return false; }
    const clave = () => I.imanes.map(m => [m.tipo, m.x.toFixed(1), m.y.toFixed(1), m.ang.toFixed(3), m.L].join(':')).join('|') + (I.esc ? '|e' + I.esc.x.toFixed(0) : '');

    // ── Limaduras: se recolocan al soltar (con un temblor corto) ──
    function rehacerLimaduras() {
        const pd = Math.max(1, pixelDensity()), cv = document.createElement('canvas');
        cv.width = Math.ceil(SW * pd); cv.height = Math.ceil(SH * pd);
        const ctx = cv.getContext('2d'); ctx.setTransform(pd, 0, 0, pd, 0, 0);
        const sinCampo = !I.imanes.length && !(I.sit === 'escondido');
        pintarLimaduras(ctx, NUBE.filter((p, i) => !sinCampo || i % 4 === 0), sinCampo ? null : campo, { ref: REF, dens: 1.15, fuera: fueraLim, recorte: TRAZO_CART });
        I.limPrev = I.limCv; I.limCv = cv; I.limT0 = S.t; I.limClave = clave() + '|' + pd;
    }
    // ── Líneas de campo: salen del N, entran por el S y siguen por dentro (trazo discontinuo) ──
    function rehacerLineas() {
        const fuera = [], dentro = [];
        const todos = I.imanes.concat(I.sit === 'escondido' && I.revelado && I.esc ? [I.esc] : []);
        const enS = (x, y) => todos.some(m => m.tipo !== 'nev' && dentroIman(m, x, y, -2));
        todos.forEach(m => {
            if (m.tipo === 'nev') return;
            const semillas = [];
            if (m.tipo === 'herr') { for (let i = 0; i < 7; i++) semillas.push(aMundo(m, m.L / 2 + 3, -m.sep / 2 - m.g / 2 + 4 + (m.g - 8) * i / 6)); }
            else { const n = m.tipo === 'tierra' ? 10 : 9; for (let i = 0; i < n; i++) semillas.push(aMundo(m, m.L / 2 + 3, -m.W / 2 + 4 + (m.W - 8) * i / (n - 1))); }
            semillas.forEach(([x, y]) => { const l = trazarLinea(campo, x, y, 1, 760, (a, b) => a > -60 && a < SW + 60 && b > -60 && b < SH + 60, enS); fuera.push(l); });
            if (m.tipo === 'barra' || m.tipo === 'tierra') for (let i = 0; i < 5; i++) { const v = -m.W / 2 + 6 + (m.W - 12) * i / 4, a = aMundo(m, -m.L / 2 + 3, v), b = aMundo(m, m.L / 2 - 3, v); dentro.push([a, b]); }
        });
        I.lineas = { fuera, dentro }; I.lineasClave = clave() + (I.revelado ? 'r' : '');
    }

    // ── Fuerzas entre imanes (de polo a polo) ──
    function fuerzas() {
        const n = I.imanes.length, F = I.imanes.map(() => [0, 0]);
        if (n < 2) return F;
        const P = I.imanes.map(m => { const o = []; polosDe(m, o); return o; });
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
            let fx = 0, fy = 0;
            P[i].forEach(a => P[j].forEach(b => { const dx = b.x - a.x, dy = b.y - a.y, r2 = dx * dx + dy * dy + 9, r3 = r2 * Math.sqrt(r2), k = a.q * b.q / r3; fx += k * dx; fy += k * dy; }));
            F[j][0] += fx; F[j][1] += fy; F[i][0] -= fx; F[i][1] -= fy;
        }
        return F;
    }
    // Extremos de una barra con su polo: [{x, y, q, m}]
    const extremos = (m) => m.tipo !== 'barra' ? [] : [{ p: aMundo(m, m.L / 2, 0), q: 1 }, { p: aMundo(m, -m.L / 2, 0), q: -1 }];
    // Al soltar una barra cerca de otra: polos distintos se pegan (¡clac!); iguales no se dejan juntar
    function encajar(i) {
        const m = I.imanes[i]; if (!m || m.tipo !== 'barra') return;
        for (let j = 0; j < I.imanes.length; j++) {
            if (j === i || I.imanes[j].tipo !== 'barra') continue;
            const o = I.imanes[j];
            for (const e1 of extremos(m)) for (const e2 of extremos(o)) {
                const d = Math.hypot(e1.p[0] - e2.p[0], e1.p[1] - e2.p[1]);
                if (d > 26) continue;
                if (e1.q !== e2.q) {
                    // se pegan alineados: el extremo de m toca el de o, con el mismo sentido N→S
                    m.ang = o.ang;
                    const dir = [Math.cos(o.ang), Math.sin(o.ang)], sgn = e2.q > 0 ? 1 : -1;   // o: N en +dir
                    m.x = e2.p[0] + dir[0] * sgn * m.L / 2; m.y = e2.p[1] + dir[1] * sgn * m.L / 2;
                    I.pegadoT = S.t;
                    anunciar({ tag: 'clac-' + Date.now(), txt: i18n.t('¡Clac! Un N frente a un S: se han pegado.') });
                } else {
                    const ux = (e1.p[0] - e2.p[0]) / (d || 1), uy = (e1.p[1] - e2.p[1]) / (d || 1), k = 26 - d;
                    m.x += ux * k; m.y += uy * k;
                    anunciar({ tag: 'repele-' + Date.now(), txt: i18n.t('Dos polos iguales se repelen: no se dejan juntar.') });
                }
                return;
            }
        }
    }
    function partirIman(i) {
        const m = I.imanes[i];
        if (!m || m.tipo !== 'barra' || m.L < 60 || I.imanes.length >= 8) return false;
        const L2 = m.L / 2, gap = 36, dx = Math.cos(m.ang), dy = Math.sin(m.ang), k = L2 / 2 + gap / 2;
        const a = Object.assign({}, m, { L: L2, x: m.x - dx * k, y: m.y - dy * k, corte: [m.corte[0], true] });
        const b = Object.assign({}, m, { L: L2, x: m.x + dx * k, y: m.y + dy * k, corte: [true, m.corte[1]] });
        I.imanes.splice(i, 1, a, b); I.sel = i + 1; I.partidoVeces++;
        rehacerPolos(); I.tocado = true;
        ponerSello('nys', i18n.t('¡N Y S OTRA VEZ!'), i18n.t('no hay polos sueltos'));
        anunciar({ tag: 'partir-' + Date.now(), txt: i18n.t('Imán partido: cada trozo tiene su N y su S.') });
        return true;
    }
    const partido = () => I.sit === 'uno' && I.forma === 'barra' && I.imanes.length > 1;

    // ── Bandeja ──
    function iniciarObjs() { I.objs = OBJ_DEF.map((d, i) => { const c = casaObj(i); return Object.assign({ x: c[0], y: c[1], peg: null, i }, d); }); }
    const conBandeja = () => (I.sit === 'uno' && I.forma !== 'tierra') || I.sit === 'atraen' || I.sit === 'repelen';
    function soltarObj(o) {
        const B = Math.hypot(...campo(o.x, o.y));
        if (!dentroCart(CART, o.x, o.y)) { const c = casaObj(o.i); o.x = c[0]; o.y = c[1]; o.peg = null; return; }
        I.ultimoObj = { o, t: S.t, res: o.mag ? (B > REF * 0.06 ? 'pega' : 'lejos') : 'no' };
        if (o.mag && B > REF * 0.06) {
            // va hacia el polo más cercano y se queda pegado
            let mejor = null;
            I.imanes.forEach((m, mi) => { if (m.tipo === 'nev' || m.tipo === 'tierra') return; const ps = []; polosDe(m, ps); ps.forEach(p => { const d = Math.hypot(p.x - o.x, p.y - o.y); if (!mejor || d < mejor.d) mejor = { d, p, mi }; }); });
            if (I.imanes.some(m => m.tipo === 'nev')) { const mi = I.imanes.findIndex(m => m.tipo === 'nev'), m = I.imanes[mi]; const [u, v] = aLocal(m, o.x, o.y); o.peg = { mi, u: limita(u, -m.L / 2 + 14, m.L / 2 - 14), v: limita(v, -m.W / 2 + 14, m.W / 2 - 14), t0: S.t, x0: o.x, y0: o.y }; return; }
            if (mejor) { const m = I.imanes[mejor.mi], [u, v] = aLocal(m, mejor.p.x, mejor.p.y); o.peg = { mi: mejor.mi, u: u + Math.sign(u) * 14, v, t0: S.t, x0: o.x, y0: o.y }; }
        } else o.peg = null;
    }
    function posObj(o) {
        if (!o.peg) return [o.x, o.y];
        const m = I.imanes[o.peg.mi]; if (!m) { o.peg = null; return [o.x, o.y]; }
        const [tx, ty] = aMundo(m, o.peg.u, o.peg.v), k = Math.min(1, (S.t - o.peg.t0) / 0.35), e = k * k * (3 - 2 * k);
        return [o.peg.x0 + (tx - o.peg.x0) * e, o.peg.y0 + (ty - o.peg.y0) * e];
    }
    function dibujarObj(o) {
        const [x, y] = posObj(o);
        grupo({ x, y, s: 1.45 }, () => {
            if (o.id === 'clip') { sombra(R(-14, -6, 28, 12, 6), 2, 3, 3, 0.5); forma('M-12 0C-12 -5 -8 -6 -4 -6H10C14 -6 14 0 10 0H-6C-9 0 -9 4 -6 4H12', { s: '#36404a', sw: 3.4, lc: 'round', lj: 'round' }); forma('M-12 0C-12 -5 -8 -6 -4 -6H10C14 -6 14 0 10 0H-6C-9 0 -9 4 -6 4H12', { s: '#b9c3cc', sw: 1.8, lc: 'round', lj: 'round' }); }
            else if (o.id === 'niquel') { circ_(1.5, 2.5, 12, { f: '#000', op: 0.4 }); circ_(0, 0, 12, { f: 'g:niquel', s: '#3d454c', sw: 1.6 }); circ_(0, 0, 4.5, { f: '#2a2724', s: '#3d454c', sw: 1.2 }); forma('M-8 -5A9 9 0 0 1 -2 -9', { s: '#fff', sw: 1.6, op: 0.7 }); }
            else if (o.id === 'cobre') { forma('M-14 5C-8 -6 2 8 14 -4', { s: '#000', sw: 6, op: 0.35, lc: 'round' }); forma('M-14 4C-8 -7 2 7 14 -5', { s: '#6e3813', sw: 5.5, lc: 'round' }); forma('M-14 4C-8 -7 2 7 14 -5', { s: '#e09a5a', sw: 3, lc: 'round' }); }
            else if (o.id === 'alum') { const d = 'M-10 -2L-6 -9L1 -10L8 -6L11 1L7 8L-1 10L-8 7Z'; sombra(d, 2, 3, 3, 0.5); forma(d, { f: 'g:alum', s: '#59626a', sw: 1.4, bb: [-11, -10, 22, 20] }); forma('M-5 -4L2 -1L6 5M-3 4L1 -1', { s: '#8a939b', sw: 1 }); }
            else if (o.id === 'plast') { circ_(1.5, 2.5, 11, { f: '#000', op: 0.4 }); circ_(0, 0, 11, { f: 'g:plastico', s: '#1a5f3a', sw: 1.6 }); circ_(0, 0, 7, { s: '#1a5f3a', sw: 1, op: 0.6 }); }
            else { [[-9, -3, 0.3], [3, -7, -0.4], [6, 4, 0.8], [-4, 6, -0.2], [-12, 6, 0.5]].forEach(([px, py, a]) => grupo({ x: px, y: py, rot: a }, () => rect_(-4, -3, 8, 6, 1, { f: '#ffffff', s: '#b9ab90', sw: 0.8 }))); }
        });
    }

    // ── Avance ──
    function agujaHacia(cur, obj, w, dt, kk = 26, cc = 5.5) {
        let d = obj - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        w += (d * kk - w * cc) * dt; return [cur + w * dt, w];
    }
    function avanzar(dt) {
        // dinámica sin topes
        if (!I.topes && !I.pegados && (I.sit === 'atraen' || I.sit === 'repelen') && !S.arr) {
            const F = fuerzas(), K = 2.4e4, roce = 0.6;
            let mueve = false;
            I.imanes.forEach((m, i) => {
                m.v = m.v || [0, 0];
                const a = [F[i][0] * K, F[i][1] * K], mod = Math.hypot(...a);
                if (mod < roce && Math.hypot(...m.v) < 1) { m.v = [0, 0]; return; }
                m.v[0] = (m.v[0] + a[0] * dt * 60) * 0.9; m.v[1] = (m.v[1] + a[1] * dt * 60) * 0.9;
                const vm = Math.hypot(...m.v); if (vm > 900) { m.v[0] *= 900 / vm; m.v[1] *= 900 / vm; }
                m.x = limita(m.x + m.v[0] * dt, 110, 560); m.y = limita(m.y + m.v[1] * dt, 80, 470); mueve = true;
            });
            // ¿se tocan dos polos distintos?
            if (mueve) for (let i = 0; i < I.imanes.length; i++) for (let j = i + 1; j < I.imanes.length; j++) {
                for (const e1 of extremos(I.imanes[i])) for (const e2 of extremos(I.imanes[j])) {
                    const d = Math.hypot(e1.p[0] - e2.p[0], e1.p[1] - e2.p[1]);
                    if (d < 14 && e1.q !== e2.q && !I.pegados) { I.imanes.forEach(m => { m.v = [0, 0]; }); I.pegados = true; I.pegadoT = S.t; encajar(j); ponerSello('clac', i18n.t('¡CLAC!'), i18n.t('un N frente a un S: se pegan')); actualizarUI(); }
                }
            }
            if (mueve) rehacerPolos();
        }
        // brújula grande: solo gira la aguja
        const [bx, by] = campo(I.bg.x, I.bg.y);
        if (Math.hypot(bx, by) > REF * 0.004) [I.bg.a, I.bg.w] = agujaHacia(I.bg.a, Math.atan2(by, bx), I.bg.w, dt);
        else I.bg.w *= 0.9;
        // retos
        if (I.sit === 'repelen' && !S.arr) {
            const ref = Math.hypot(...campo(...aMundo(I.imanes[0], I.imanes[0].L / 2 + 20, 0)));
            const between = I.imanes.length === 2 && Math.hypot(I.bg.x - (I.imanes[0].x + I.imanes[1].x) / 2, I.bg.y - (I.imanes[0].y + I.imanes[1].y) / 2) < Math.hypot(I.imanes[0].x - I.imanes[1].x, I.imanes[0].y - I.imanes[1].y) * 0.5;
            I.nulo = between && Math.hypot(bx, by) < ref * 0.03;
            if (I.nulo) RETOS_ESCENA.hecho('neutro');
        } else I.nulo = false;
        if (I.sit === 'escondido' && I.esc && !I.revelado) {
            const n = aMundo(I.esc, I.esc.L / 2 - 6, 0);
            if (Math.hypot(I.bg.x - n[0], I.bg.y - n[1]) < 18 && !S.arr) { I.revelado = true; RETOS_ESCENA.hecho('escondido'); ponerSello('encontrado', i18n.t('¡ENCONTRADO!'), i18n.t('su N estaba justo debajo')); actualizarUI(); }
        }
        // limaduras y líneas al día
        const pd = Math.max(1, pixelDensity());
        if (!S.arr && I.limClave !== clave() + '|' + pd) rehacerLimaduras();
        if (I.lin && (I.lineasClave !== clave() + (I.revelado ? 'r' : ''))) rehacerLineas();
    }

    // ── Dibujo ──
    function dibujarIman(m, i, o = {}) {
        grupo({ x: m.x, y: m.y, rot: m.ang, op: o.op }, () => {
            if (m.tipo === 'barra') imanBarra(m.L, m.W, { ang: m.ang, desgaste: i === 0, corteIzq: m.corte[0], corteDer: m.corte[1], sinSombra: o.sinSombra });
            else if (m.tipo === 'herr') imanHerradura(m.L, m.sep, m.g, { ang: m.ang });
            else if (m.tipo === 'nev') imanNevera(m.L, m.W, { ang: m.ang });
        });
    }
    function dibujarTierra(m) {
        grupo({ x: m.x, y: m.y }, () => tierra(m.r));
        // imán de barra dentro, rotulado «modelo» (S magnético junto al norte geográfico)
        grupo({ x: m.x, y: m.y, rot: m.ang, op: 0.55 }, () => imanBarra(m.L, m.W, { ang: m.ang, sinSombra: true }));
        grupo({ x: m.x, y: m.y, rot: m.ang }, () => forma(R(-m.L / 2, -m.W / 2, m.L, m.W, 7), { s: '#fff', sw: 2, dash: [6, 5] }));
        etiqueta(m.x + 62, m.y + 6, i18n.t('modelo'), '#fff', 'start', 15);
        T(m.x, m.y - m.r - 14, i18n.t('norte geográfico'), { fs: 15 * KT, w: 700, a: 'middle', c: '#efe4d2' });
        forma(`M${m.x} ${m.y - m.r - 6}V${m.y - m.r + 10}`, { s: '#efe4d2', sw: 2 });
        T(m.x, m.y + m.r + 26, i18n.t('sur geográfico'), { fs: 15 * KT, w: 600, a: 'middle', c: '#cbbfa8', sys: true });
    }
    function dibujarTopes(m) {
        if (m.tipo !== 'barra') return;
        const lados = [];
        if (m.corte[0]) lados.push(-1); if (m.corte[1]) lados.push(1);
        if (!m.corte[0] && !m.corte[1] && (I.sit === 'atraen' || I.sit === 'repelen')) lados.push(-1, 1);
        lados.forEach(s => [-1, 1].forEach(v => { const [x, y] = aMundo(m, s * (m.L / 2 - 8), v * (m.W / 2 + 9)); tope(x, y, m.ang); }));
    }
    function modeloDominios(m) {
        const r = gen(5), a0 = m ? m.ang : 0;
        for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
            const cx = LUPA.x + i * 22 + (j % 2 ? 11 : 0), cy = LUPA.y + j * 18, a = a0 + (r() - 0.5) * 0.35;
            grupo({ x: cx, y: cy, rot: a }, () => { rect_(-9, -3.5, 9, 7, 0, { f: CO.SB }); rect_(0, -3.5, 9, 7, 0, { f: CO.NR }); rect_(-9, -3.5, 18, 7, 1.5, { s: '#120c0a', sw: 1 }); });
        }
    }
    function modeloFranjas() {
        for (let i = -5; i <= 5; i++) {
            const x = LUPA.x + i * 18;
            rect_(x - 9, LUPA.y - 90, 18, 180, 0, { f: i % 2 ? CO.SB : CO.NR, op: 0.85 });
            T(x, LUPA.y + 6, i % 2 ? 'S' : 'N', { fs: 13, w: 700, a: 'middle', c: '#fff', fija: true });
        }
    }
    function modeloNucleo() {
        circ_(LUPA.x, LUPA.y, 70, { f: '#a3450b' }); circ_(LUPA.x, LUPA.y, 46, { f: '#e8902a' }); circ_(LUPA.x, LUPA.y, 22, { f: '#ffd27a' });
        const t = S.t * 0.6;
        for (let k = 0; k < 3; k++) { const r = 30 + k * 14, a = t + k * 2.1; forma(`M${LUPA.x + Math.cos(a) * r} ${LUPA.y + Math.sin(a) * r}A${r} ${r} 0 0 1 ${LUPA.x + Math.cos(a + 1.6) * r} ${LUPA.y + Math.sin(a + 1.6) * r}`, { s: CO.I, sw: 3, lc: 'round' }); flecha(LUPA.x + Math.cos(a + 1.4) * r, LUPA.y + Math.sin(a + 1.4) * r, LUPA.x + Math.cos(a + 1.62) * r, LUPA.y + Math.sin(a + 1.62) * r, CO.I, 3, 9); }
    }
    function comoLeer(x, y, w, h) {
        capaGrafica(x, y, w, h, 'leer|' + i18n.lang, () => {
            papel(x, y, w, h);
            const ink = THEME.paperInk, r = gen(3);
            T(x + 16, y + 25, i18n.t('Cómo leer las limaduras'), { fs: 15, w: 700, c: ink });
            const fila = (yy, dib, t1, t2) => { rect_(x + 16, yy, 84, 54, 10, { f: '#f3ecdc', s: '#b9ab90', sw: 1.2 }); dib(); T(x + 114, yy + 22, i18n.t(t1), { fs: 15, w: 700, c: ink, sys: true }); T(x + 114, yy + 43, i18n.t(t2), { fs: 15, c: ink, sys: true }); };
            let d1 = ''; for (let i = 0; i < 46; i++) { const xx = x + 22 + r() * 72, yy = y + 48 + r() * 42, a = (r() - 0.5) * 0.3; d1 += `M${xx} ${yy}l${(6 * Math.cos(a)).toFixed(1)} ${(6 * Math.sin(a)).toFixed(1)}`; }
            fila(y + 44, () => forma(d1, { s: CO.LIM, sw: 1.4, lc: 'round' }), 'Muy juntas: campo fuerte', 'separadas: campo débil');
            let d2 = ''; for (let i = 0; i < 12; i++) { const xx = x + 24 + r() * 36, yy = y + 116 + r() * 36; d2 += `M${xx} ${yy}l5 -3`; }
            fila(y + 110, () => { forma(d2, { s: CO.LIM, sw: 1.4, lc: 'round' }); brujula(x + 80, y + 137, 14, -0.54); }, 'Marcan la dirección', 'como la aguja de una brújula');
            let d3 = ''; for (let i = 0; i < 10; i++) { const xx = x + 26 + r() * 60, yy = y + 184 + r() * 22; d3 += `M${xx} ${yy}h7`; }
            fila(y + 176, () => { forma(d3, { s: CO.LIM, sw: 1.4, lc: 'round' }); T(x + 58, y + 225, '¿→ o ←?', { fs: 15, w: 700, a: 'middle', c: '#7a2b20', sys: true }); }, 'Pero no el sentido:', 'eso lo dice la punta roja');
        });
    }
    function dibujar() {
        mesa();
        cartulina(CART);
        // lo que queda debajo de la cartulina se ve un poco a través
        I.imanes.forEach((m, i) => { if (tapa(m)) dibujarIman(m, i, { op: 0.32, sinSombra: true }); });
        if (I.sit === 'escondido' && I.revelado && I.esc) grupo({ x: I.esc.x, y: I.esc.y, rot: I.esc.ang, op: 0.45 }, () => imanBarra(I.esc.L, I.esc.W, { ang: I.esc.ang, sinSombra: true }));
        // limaduras
        if (I.lim && I.forma !== 'tierra') {
            const k = limita((S.t - I.limT0) / 0.35, 0, 1), arr = S.arr && S.arr.tipo === 'iman';
            if (arr) { if (I.limCv) ponerCapa(I.limCv, 0, 0, SW, SH, 0.4); }
            else {
                if (I.limPrev && k < 1) ponerCapa(I.limPrev, 0, 0, SW, SH, 1 - k);
                if (I.limCv) { const j = k < 1 ? (1 - k) * 1.6 : 0; ponerCapa(I.limCv, Math.sin(S.t * 90) * j, Math.cos(S.t * 70) * j, SW, SH, k); }
            }
        }
        if (I.forma === 'tierra') I.imanes.forEach(dibujarTierra);
        // líneas de campo
        if (I.lin) {
            if (S.arr && S.arr.tipo === 'iman') rehacerLineas();
            if (I.lineas) recortar(TRAZO_CART, () => {
                let d = '';
                I.lineas.fuera.forEach(l => { d += l.d; });
                forma(d, { s: '#000', sw: 4, op: 0.25, lj: 'round' });
                forma(d, { s: CO.B, sw: 2.2, op: 0.9, lj: 'round' });
                let di = '';
                I.lineas.dentro.forEach(([a, b]) => { di += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; });
                forma(di, { s: CO.B, sw: 2, dash: [6, 5], op: 0.95 });
                I.lineas.fuera.forEach(l => { if (l.n < 14) return; const pts = l.d.split('L'), q = pts[Math.floor(pts.length * 0.45)].replace('M', '').split(' ').map(Number), q2 = pts[Math.floor(pts.length * 0.45) + 1]; if (!q2) return; const p2 = q2.split(' ').map(Number); flechitaB(q[0], q[1], Math.atan2(p2[1] - q[1], p2[0] - q[0])); });
                I.lineas.dentro.forEach(([a, b]) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; flechitaB(mx, my, Math.atan2(b[1] - a[1], b[0] - a[0])); });
            });
        }
        // brújulas pequeñas
        if (I.bru) {
            let n = 0;
            for (let gy = 76; gy < 490; gy += 62) for (let gx = 76; gx < 620; gx += 62) {
                if (!dentroCart(CART, gx, gy) || I.imanes.some(m => !tapa(m) && dentroIman(m, gx, gy, 18))) continue;
                const [bx, by] = campo(gx, gy);
                if (!I.agujas[n]) I.agujas[n] = -Math.PI / 2;
                if (Math.hypot(bx, by) > REF * 0.002) { let d = Math.atan2(by, bx) - I.agujas[n]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; I.agujas[n] += d * 0.25; }
                brujula(gx, gy, 14, I.agujas[n]); n++;
            }
        }
        // imanes, topes y fuerzas
        I.imanes.forEach((m, i) => { if (!tapa(m) && m.tipo !== 'tierra') { dibujarTopes(m); dibujarIman(m, i); } });
        if (I.imanes.length > 1 && I.imanes.every(m => m.tipo === 'barra')) {
            const F = fuerzas();
            let ref = 0; { const a = barra(0, 0, 0, 160), b = barra(230, 0, 0, 160); const pa = [], pb = []; polosDe(a, pa); polosDe(b, pb); pa.forEach(p => pb.forEach(q => { const dx = q.x - p.x, dy = q.y - p.y, r2 = dx * dx + dy * dy + 9; ref += p.q * q.q * dx / (r2 * Math.sqrt(r2)); })); ref = Math.abs(ref); }
            I.imanes.forEach((m, i) => { const f = Math.hypot(...F[i]); if (f < ref * 0.04) return; const L = Math.min(110, 34 * Math.sqrt(f / ref)), a = Math.atan2(F[i][1], F[i][0]), nx = -Math.sin(m.ang), ny = Math.cos(m.ang), sg = ny >= 0 ? 1 : -1, off = m.W / 2 + 20; if (I.pegados) return; flechaF(m.x + nx * sg * off - Math.cos(a) * L / 2, m.y + ny * sg * off - Math.sin(a) * L / 2, a, L); });
        }
        // asa para girar el imán elegido
        const ms = I.imanes[I.sel], asaLibre = ms && ms.tipo !== 'tierra' && !I.imanes.some((o, j) => j !== I.sel && dentroIman(o, ...asa(ms), 16));
        if (!asaLibre) { /* sin asa: la tapa otro imán */ }
        else if (!I.tocadoAsa) {
            const [hx, hy] = asa(ms);
            forma(`M${hx} ${hy}L${aMundo(ms, (ms.L || 0) / 2, 0).join(' ')}`, { s: CO.cyan, sw: 1.6, dash: [4, 4] });
            circ_(hx, hy, 11, { f: '#0f2c45', s: CO.cyan, sw: 2.2 }); T(hx, hy + 5.5, '↻', { fs: 15, w: 700, a: 'middle', c: CO.cyan, fija: true });
        } else { const [hx, hy] = asa(ms); circ_(hx, hy, 9, { f: '#0f2c45', s: CO.cyan, sw: 2, op: 0.8 }); T(hx, hy + 5, '↻', { fs: 13, w: 700, a: 'middle', c: CO.cyan, fija: true }); }
        // bandeja de objetos
        if (conBandeja()) {
            sombra(R(BANDEJA.x, BANDEJA.y, BANDEJA.w, BANDEJA.h, 12), 5, 8, 10, 0.5);
            rect_(BANDEJA.x, BANDEJA.y, BANDEJA.w, BANDEJA.h, 12, { f: '#3b3430', s: '#0d0a08', sw: 2 });
            rect_(BANDEJA.x + 6, BANDEJA.y + 6, BANDEJA.w - 12, BANDEJA.h - 12, 9, { f: '#2a2420' });
            T(BANDEJA.x + BANDEJA.w / 2, BANDEJA.y - 10, i18n.t('¿Qué atrae el imán?'), { fs: 15 * KT, w: 700, a: 'middle', c: '#efe4d2' });
            if (!LAY.movil) ['clip', 'níquel', 'cobre', 'aluminio', 'plástico', 'papel'].forEach((t, i) => { const c = casaObj(i); T(c[0], c[1] + 36, i18n.t(t), { fs: 15, w: 600, a: 'middle', c: '#d9cdb8', sys: true }); });
            I.objs.forEach(o => { if (S.arr && S.arr.tipo === 'obj' && S.arr.o === o) return; dibujarObj(o); });
            if (S.arr && S.arr.tipo === 'obj') dibujarObj(S.arr.o);
            const u = I.ultimoObj;
            if (u && S.t - u.t < 3.5) { const [x, y] = posObj(u.o), txt = i18n.t(u.res === 'pega' ? 'se pega' : u.res === 'lejos' ? 'demasiado lejos: acércalo' : 'no lo atrae'); llamada(x, y - 26, txt, u.res === 'pega' ? CO.cam : '#efe4d2', 'middle', Math.min(1, (3.5 - (S.t - u.t)) * 2)); }
        }
        // brújula grande (la caja no se mueve sola: solo gira la aguja)
        brujula(I.bg.x, I.bg.y, 32, I.bg.a, { toca: true });
        if (!I.tocado) {
            llamada(I.bg.x, I.bg.y - 54, i18n.t('la punta roja sigue al campo'), '#efe4d2', 'middle');
            if (ms && ms.tipo !== 'tierra' && I.sit !== 'escondido') llamada(ms.x, ms.y + (ms.W || ms.sep || 60) / 2 + 42, i18n.t('arrastra o gira'), CO.cyan, 'middle');
            if (I.sit === 'escondido') llamada(330, 470, i18n.t('hay un imán escondido debajo: busca su N'), CO.cam, 'middle');
        }
        if (I.nulo) llamada(I.bg.x, I.bg.y + 54, i18n.t('aquí el campo es casi cero'), CO.cam, 'middle');
        if (S.t - I.pegadoT < 1.2) llamada(I.imanes[I.sel] ? I.imanes[I.sel].x : 330, 200, i18n.t('¡clac!'), CO.cam, 'middle', Math.min(1, (1.2 - (S.t - I.pegadoT)) * 2));
        // lupa del modelo
        if (!LAY.movil || true) {
            const m = I.forma === 'tierra' ? null : I.imanes[I.sel] || I.imanes[0];
            const tit = I.forma === 'nevera' ? i18n.t('Modelo: franjas N y S') : I.forma === 'tierra' ? i18n.t('Modelo: corrientes en el núcleo') : i18n.t('Modelo: imanes diminutos');
            const fx = I.forma === 'tierra' ? I.imanes[0].x + 20 : m ? m.x : null, fy = I.forma === 'tierra' ? I.imanes[0].y - 10 : m ? m.y : null;
            if (I.sit !== 'escondido' || I.revelado) lupa(LUPA.x, LUPA.y, LUPA.r, I.sit === 'escondido' ? I.esc.x : fx, I.sit === 'escondido' ? I.esc.y : fy, tit, () => I.forma === 'nevera' ? modeloFranjas() : I.forma === 'tierra' ? modeloNucleo() : modeloDominios(I.sit === 'escondido' ? I.esc : m));
        }
        dibujarSello(616, 284);
        rotuloEsc(52, 466, I.forma === 'nevera' ? i18n.t('imán de nevera bajo la cartulina') : I.sit === 'escondido' ? i18n.t('cartulina con un imán escondido debajo') : i18n.t('limaduras de hierro sobre cartulina'));
    }
    const asa = (m) => aMundo(m, (m.tipo === 'nev' ? m.L / 2 : m.L / 2) + 26, 0);

    // ── Panel ──
    function estado() {
        const u = I.ultimoObj;
        if (u && S.t - u.t < 6) {
            const l = i18n.t(u.o.lab), tag2 = l;
            if (u.res === 'pega') return { k: 'obj-' + u.o.id, tag: i18n.t('LO ATRAE'), col: CO.cam, tag2, msg: u.o.id === 'clip' ? i18n.t('El clip es de hierro: el imán lo atrae y se queda pegado a un polo. Prueba con el cobre, el aluminio y el plástico.') : i18n.t('El níquel también es ferromagnético, como el hierro y el cobalto: el imán lo atrae. Casi ningún otro metal se pega.'), eq: [i18n.t('Atrae: hierro, níquel, cobalto (y el acero)'), i18n.t('No atrae: cobre, aluminio, plástico, papel')] };
            if (u.res === 'lejos') return { k: 'obj-lejos', tag: i18n.t('DEMASIADO LEJOS'), col: '#9ec9ff', tag2, msg: i18n.t('Aquí el campo es débil: las limaduras están muy separadas. Acércalo a un polo, donde se amontonan.'), eq: [] };
            return { k: 'obj-no-' + u.o.id, tag: i18n.t('NO LO ATRAE'), col: '#9ec9ff', tag2, msg: u.o.id === 'papel' ? i18n.t('Un imán no atrae los papelitos: no tiene «carga». Un globo frotado sí los atrae, pero eso es electricidad, no magnetismo. Los polos N y S no son cargas + y −.') : u.o.id === 'plast' ? i18n.t('El plástico no es magnético: el imán no lo atrae.') : i18n.t('{l}: es un metal, pero no es magnético. El imán solo atrae unos pocos metales, como el hierro y el níquel.', { l: l.charAt(0).toUpperCase() + l.slice(1) }), eq: [i18n.t('Atrae: hierro, níquel, cobalto (y el acero)'), i18n.t('No atrae: cobre, aluminio, plástico, papel')] };
        }
        if (I.sit === 'escondido') {
            if (I.revelado) return { k: 'revelado', tag: i18n.t('¡ENCONTRADO!'), col: CO.cam, tag2: i18n.t('imán escondido'), msg: i18n.t('Las agujas lo delataban: salen del N y vuelven al S. Junto a cada polo se amontonan las limaduras, y la punta roja apunta hacia fuera del N.'), eq: [i18n.t('Punta roja: hacia donde va el campo'), i18n.t('El campo sale del N y entra por el S')] };
            return { k: 'escondido', tag: i18n.t('IMÁN ESCONDIDO'), col: '#9ec9ff', tag2: i18n.t('bajo la cartulina'), msg: i18n.t('Hay un imán debajo de la cartulina. Mira las brújulas o pon limaduras y lleva la brújula grande justo encima de su polo N.'), eq: [i18n.t('Pista: la punta roja se aleja del N'), i18n.t('y apunta hacia el S')] };
        }
        if (I.forma === 'tierra') return { k: 'tierra', tag: i18n.t('LA TIERRA ES UN IMÁN'), col: CO.cam, tag2: i18n.t('modelo'), msg: i18n.t('La punta roja de la brújula (su N) mira al norte geográfico porque allí hay un polo S magnético. La barra es solo un modelo: el núcleo está demasiado caliente para ser un imán; el campo lo crean corrientes en el hierro líquido.'), eq: [i18n.t('Norte geográfico ≈ polo S magnético'), i18n.t('Polos distintos se atraen')] };
        if (I.forma === 'nevera') return { k: 'nevera', tag: i18n.t('IMÁN DE NEVERA'), col: CO.cam, tag2: i18n.t('bajo la cartulina'), msg: i18n.t('Por debajo tiene muchas franjas estrechas, N y S alternas. El campo es fuerte muy cerca de su cara y casi nulo a 1 cm: por eso solo se pega por una cara y apenas mueve la brújula.'), eq: [i18n.t('Franjas de unos 1,5 mm (dibujadas más anchas)'), i18n.t('Mira las limaduras: forman bandas')] };
        if (I.sit === 'atraen' || I.sit === 'repelen') {
            const atr = I.sit === 'atraen', libre = !I.topes;
            if (I.nulo) return { k: 'nulo', tag: i18n.t('CAMPO CASI CERO'), col: CO.cam, tag2: i18n.t('dos que se repelen'), msg: i18n.t('En este punto el campo de un imán anula al del otro: la aguja no sabe adónde apuntar y se queda donde estaba. Las limaduras de aquí apenas se ordenan.'), eq: [i18n.t('Campo de uno + campo del otro ≈ 0'), i18n.t('Está en el centro, entre los dos N')] };
            if (I.pegados) return { k: 'pegados', tag: i18n.t('¡CLAC!'), col: CO.cam, tag2: i18n.t('pegados'), msg: i18n.t('Un N frente a un S: se han pegado. Juntos se portan como un solo imán más largo, con un N en un extremo y un S en el otro: mira las limaduras.'), eq: [i18n.t('Polos distintos se atraen')] };
            return { k: I.sit + libre, tag: atr ? i18n.t('SE ATRAEN') : i18n.t('SE REPELEN'), col: CO.cam, tag2: I.pegados ? i18n.t('pegados') : libre ? i18n.t('sin topes') : i18n.t('sujetos con topes'),
                msg: atr ? i18n.t('Un N frente a un S: se atraen. Las limaduras van de un imán al otro. Las flechas amarillas miden lo mismo en los dos: cada imán tira del otro con la misma fuerza.') : i18n.t('Dos N frente a frente: se repelen. Las limaduras se apartan del hueco y dejan un punto donde el campo es casi cero. Cada imán empuja al otro con la misma fuerza.'),
                eq: [atr ? i18n.t('Polos distintos se atraen') : i18n.t('Polos iguales se repelen'), i18n.t('Más cerca, más fuerza (flechas más largas)')] };
        }
        if (I.forma === 'herradura') return { k: 'herr', tag: i18n.t('HERRADURA'), col: CO.cam, tag2: i18n.t('imán en U'), msg: i18n.t('Es un imán de barra doblado: sus dos polos quedan juntos. Entre las puntas las limaduras van rectas de un polo a otro: ahí el campo es fuerte y casi igual en todos los puntos.'), eq: [i18n.t('Entre las puntas: campo casi uniforme'), i18n.t('Por eso se usa en motores y generadores')] };
        if (partido()) return { k: 'partido' + I.imanes.length, tag: i18n.t('N Y S OTRA VEZ'), col: CO.cam, tag2: I.imanes.length === 2 ? i18n.t('barra partida en dos') : i18n.t('{n} trozos', { n: I.imanes.length }), msg: i18n.t('Al partir un imán no se separan sus polos: cada trozo es un imán completo, con su N y su S. Las limaduras saltan el hueco de un trozo a otro.'), eq: [i18n.t('Por dentro hay imanes diminutos alineados.'), i18n.t('Cortar no los desordena.')] };
        return { k: 'uno', tag: i18n.t('UN IMÁN DE BARRA'), col: '#9ec9ff', tag2: i18n.t('12 cm'), msg: i18n.t('Las limaduras dibujan un campo que no se ve: se amontonan junto a los polos, donde es fuerte, y marcan su dirección en cada punto. ¿Qué pasará si lo partes por la mitad?'), eq: [i18n.t('N en rojo y S en azul: no son cargas + y −'), i18n.t('Pulsa «Partir el imán»')] };
    }
    function piensa() {
        if (I.sit === 'escondido') return ['¿Cómo sabes dónde está el N sin verlo?', '¿Las limaduras dicen dónde está el N?', '¿Qué marca la brújula sobre el centro?'];
        if (I.forma === 'tierra') return ['El norte geográfico, ¿es un polo N o un S?', '¿Hay un imán de barra dentro de la Tierra?', '¿Por qué la punta roja mira al norte?'];
        if (I.forma === 'nevera') return ['¿Por qué solo se pega por una cara?', '¿Por qué casi no mueve la brújula?', '¿Qué forma tienen las limaduras encima?'];
        if (I.sit === 'atraen' || I.sit === 'repelen') return ['¿Por qué las dos flechas miden lo mismo?', 'Si se repelen, ¿dónde se lía la brújula?', '¿Atrae un imán unos trocitos de papel?'];
        return ['¿Qué marca la brújula junto a cada polo?', 'Si partes otra vez un trozo, ¿qué polos tiene?', '¿Dónde empieza una línea de campo?'];
    }

    // ── Ratón ──
    function pulsar(x, y) {
        if (Math.hypot(x - I.bg.x, y - I.bg.y) < 36) { S.arr = { tipo: 'bg', dx: I.bg.x - x, dy: I.bg.y - y }; I.tocado = true; return true; }
        if (conBandeja()) for (let k = I.objs.length - 1; k >= 0; k--) { const o = I.objs[k], [ox, oy] = posObj(o); if (Math.hypot(x - ox, y - oy) < 18) { o.x = ox; o.y = oy; o.peg = null; S.arr = { tipo: 'obj', o, dx: ox - x, dy: oy - y }; return true; } }
        const ms = I.imanes[I.sel];
        if (ms && ms.tipo !== 'tierra') { const [hx, hy] = asa(ms); if (Math.hypot(x - hx, y - hy) < 16) { S.arr = { tipo: 'giro', i: I.sel, a0: Math.atan2(y - ms.y, x - ms.x) - ms.ang }; I.tocado = I.tocadoAsa = true; return true; } }
        const i = imanEn(x, y);
        if (i >= 0) {
            const m = I.imanes[i];
            I.sel = i; I.tocado = true;
            if (m.tipo === 'tierra') return true;
            S.arr = { tipo: 'iman', i, dx: m.x - x, dy: m.y - y };
            actualizarUI();
            return true;
        }
        return false;
    }
    function arrastrar(x, y) {
        const a = S.arr;
        if (a.tipo === 'bg') { I.bg.x = limita(x + a.dx, 30, SW - 30); I.bg.y = limita(y + a.dy, 30, SH - 30); }
        else if (a.tipo === 'obj') { a.o.x = x + a.dx; a.o.y = y + a.dy; }
        else if (a.tipo === 'giro') { const m = I.imanes[a.i]; m.ang = Math.atan2(y - m.y, x - m.x) - a.a0; rehacerPolos(); uiGiro(); }
        else if (a.tipo === 'iman') { const m = I.imanes[a.i]; m.x = limita(x + a.dx, 60, 610); m.y = limita(y + a.dy, 60, 480); m.v = [0, 0]; rehacerPolos(); }
    }
    function soltar(a) {
        if (a.tipo === 'iman') { encajar(a.i); rehacerPolos(); }
        if (a.tipo === 'giro') { const m = I.imanes[a.i]; const g = Math.round(m.ang / (5 * RAD)) * 5 * RAD; m.ang = g; encajar(a.i); rehacerPolos(); }
        if (a.tipo === 'obj') soltarObj(a.o);
        actualizarUI();
    }
    function cursor(x, y) {
        if (Math.hypot(x - I.bg.x, y - I.bg.y) < 36) return 'pointer';
        const ms = I.imanes[I.sel]; if (ms && ms.tipo !== 'tierra') { const [hx, hy] = asa(ms); if (Math.hypot(x - hx, y - hy) < 16) return 'alias'; }
        if (conBandeja() && I.objs.some(o => { const [ox, oy] = posObj(o); return Math.hypot(x - ox, y - oy) < 18; })) return 'pointer';
        const i = imanEn(x, y); return i >= 0 && I.imanes[i].tipo !== 'tierra' ? 'pointer' : '';
    }
    function dobleClic(x, y) { const i = imanEn(x, y); if (i >= 0 && I.sit === 'uno' && I.forma === 'barra') { partirIman(i); actualizarUI(); } }

    // ── Interfaz ──
    const gradosDe = (a) => ((Math.round(a / RAD) % 360) + 360) % 360;
    function uiGiro() {
        const m = I.imanes[I.sel], g = m ? gradosDe(m.ang) : 0;
        deslizador('sl-giro', g, g + '°', i18n.t('{g} grados', { g }));
        $('sl-giro').disabled = !m || m.tipo === 'tierra';
    }
    function accion() {
        if (I.sit === 'escondido') { if (I.revelado) { esconder(); rehacerPolos(); I.limClave = ''; } else { I.revelado = true; } }
        else if (I.sit === 'atraen' || I.sit === 'repelen') { I.topes = !I.topes; I.pegados = false; if (I.topes) { I.imanes = imanesDe(I.sit); rehacerPolos(); } I.tocado = true; }
        else if (I.forma === 'barra') { if (partido()) { I.imanes = imanesDe('uno', 'barra'); I.sel = 0; rehacerPolos(); olvidarSellos(); } else partirIman(0); }
        actualizarUI();
    }
    function ui() {
        marcar('[data-sit-i]', x => x.dataset.sitI === I.sit);
        marcar('[data-forma]', x => I.sit === 'uno' && x.dataset.forma === I.forma, 'aria-pressed');
        uiGiro();
        sw('sw-lim', I.lim && I.forma !== 'tierra'); sw('sw-bru', I.bru); sw('sw-lin', I.lin);
        $('sw-lim').disabled = I.forma === 'tierra';
        const b = $('btn-partir'), nota = $('nota-partir');
        b.disabled = I.sit === 'uno' && I.forma !== 'barra';
        if (I.sit === 'escondido') { b.textContent = I.revelado ? i18n.t('🎲 Esconder otro') : i18n.t('👁 Destapar'); nota.innerHTML = I.revelado ? i18n.t('en otro sitio,<br>con otro giro') : i18n.t('mejor: encuéntralo<br>con la brújula'); }
        else if (I.sit === 'atraen' || I.sit === 'repelen') { b.textContent = I.topes ? i18n.t('✋ Quitar los topes') : i18n.t('↺ Volver a ponerlos'); nota.innerHTML = I.topes ? i18n.t('sin topes, los imanes<br>se mueven solos') : i18n.t('vuelven a su sitio'); }
        else if (I.forma !== 'barra') { b.textContent = i18n.t('✂ Partir el imán'); nota.innerHTML = I.forma === 'tierra' ? i18n.t('la Tierra no se parte') : i18n.t('solo se parte<br>la barra'); }
        else if (partido()) { b.textContent = i18n.t('↺ Juntar trozos'); nota.innerHTML = i18n.t('o haz doble clic en<br>un trozo para partirlo'); }
        else { b.textContent = i18n.t('✂ Partir el imán'); nota.innerHTML = i18n.t('¿qué polos tendrá<br>cada trozo?'); }
    }
    function frase() {
        if (I.sit === 'escondido') return [i18n.t('Busca el imán que hay bajo la cartulina.'), i18n.t('lleva la brújula grande encima de su N')];
        if (I.forma === 'tierra') return [i18n.t('Mira hacia dónde apuntan las brújulas.'), i18n.t('junto al norte geográfico hay un polo S')];
        if (I.sit === 'atraen' || I.sit === 'repelen') return [i18n.t(I.topes ? 'Quita los topes y mira qué pasa.' : 'Arrastra un imán hacia el otro.'), i18n.t('las flechas amarillas son las fuerzas')];
        if (I.forma === 'nevera') return [i18n.t('Mira las limaduras sobre el imán de nevera.'), i18n.t('franjas N y S alternas, muy juntas')];
        return [i18n.t('Arrastra el imán y mira las limaduras.'), i18n.t('al partirlo, cada trozo tiene su N y su S')];
    }
    function eventos() {
        iniciarObjs();
        opciones('[data-sit-i]', b => { ponerSituacion(b.dataset.sitI); actualizarUI(); });
        opciones('[data-forma]', b => { ponerSituacion('uno', b.dataset.forma); actualizarUI(); });
        $('sl-giro').addEventListener('input', (e) => { const m = I.imanes[I.sel]; if (!m || m.tipo === 'tierra') return; m.ang = +e.target.value * RAD; rehacerPolos(); I.tocado = true; uiGiro(); });
        $('sl-giro').addEventListener('change', () => { encajar(I.sel); rehacerPolos(); });
        $('btn-partir').addEventListener('click', accion);
        interruptor('sw-lim', () => { I.lim = !I.lim; });
        interruptor('sw-bru', () => { I.bru = !I.bru; });
        interruptor('sw-lin', () => { I.lin = !I.lin; I.lineasClave = ''; });
    }
    function teclas(e) {
        const k = e.key.toLowerCase(), f = e.shiftKey ? 5 : 1, m = I.imanes[I.sel];
        const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if ((dx || dy) && !e.target.closest('button')) {
            e.preventDefault(); I.tocado = true;
            if (m && m.tipo !== 'tierra' && !e.altKey && !S.teclaBrujula) { m.x = limita(m.x + dx * 5 * f, 60, 610); m.y = limita(m.y + dy * 5 * f, 60, 480); rehacerPolos(); }
            else { I.bg.x = limita(I.bg.x + dx * 5 * f, 30, SW - 30); I.bg.y = limita(I.bg.y + dy * 5 * f, 30, SH - 30); }
        } else if ((k === 'q' || k === 'e') && m && m.tipo !== 'tierra') { m.ang += (k === 'e' ? 1 : -1) * 15 * RAD; rehacerPolos(); uiGiro(); }
        else if (k === 'p') accion();
        else if (k === 'b') { S.teclaBrujula = !S.teclaBrujula; anunciar({ tag: 'tb-' + Date.now(), txt: i18n.t(S.teclaBrujula ? 'Las flechas mueven la brújula grande.' : 'Las flechas mueven el imán.') }); }
    }
    function reiniciar() { ponerSituacion(I.sit, I.forma); I.bru = I.sit === 'escondido' || I.forma === 'tierra'; I.lim = I.forma !== 'tierra' && I.sit !== 'escondido'; I.lin = I.forma === 'tierra'; }
    function parametros(p) {
        if (I.sit !== 'uno') p.set('situacion', I.sit);
        if (I.sit === 'uno' && I.forma !== 'barra') p.set('forma', I.forma);
        if (partido()) p.set('partido', String(I.partidoVeces > 1 && I.imanes.length > 2 ? I.imanes.length : 1));
        if (!I.lim) p.set('limaduras', '0');
        if (I.bru) p.set('brujulas', '1');
        if (I.lin) p.set('lineas', '1');
        const m = I.imanes[0]; if (m && m.tipo !== 'tierra' && I.imanes.length === 1 && gradosDe(m.ang)) p.set('giro', String(gradosDe(m.ang)));
    }
    function nota(partes) { partes.push(i18n.t('«Imanes» con {s}', { s: I.sit === 'uno' ? i18n.t({ barra: 'un imán de barra', herradura: 'un imán de herradura', nevera: 'un imán de nevera', tierra: 'la Tierra' }[I.forma]) : i18n.t({ atraen: 'dos imanes que se atraen', repelen: 'dos imanes que se repelen', escondido: 'un imán escondido' }[I.sit]) })); }
    function url(si) {
        return {
            situacion: (v) => { const k = { uno: 'uno', atraen: 'atraen', repelen: 'repelen', escondido: 'escondido' }[v]; if (k) ponerSituacion(k); },
            forma: (v) => { const k = { barra: 'barra', herradura: 'herradura', nevera: 'nevera', tierra: 'tierra' }[v]; if (k) ponerSituacion('uno', k); },
            giro: (v) => { const n = parseFloat(v); if (isFinite(n) && I.imanes[0] && I.imanes[0].tipo !== 'tierra') { I.imanes[0].ang = n * RAD; rehacerPolos(); } },
            partido: (v) => { const n = parseInt(v, 10); if (n >= 1 && I.sit === 'uno' && I.forma === 'barra') { partirIman(0); for (let k = 2; k < Math.min(n, 4); k++) partirIman(k - 1); S.selloK = ''; } },
            limaduras: (v) => { I.lim = si(v); }, brujulas: (v) => { I.bru = si(v); }, lineas: (v) => { I.lin = si(v); },
        };
    }

    MOD.imanes = {
        iniciar: () => ponerSituacion('uno', 'barra'), entrar: () => { I.limClave = ''; }, avanzar, dibujar, estado, piensa,
        grafica: () => ({ tipo: 'leer', tit: i18n.t('Cómo leer las limaduras'), pinta: comoLeer }), sinZoom: () => true,
        pulsar, arrastrar, soltar, cursor, dobleClic, ui, frase, eventos, teclas, reiniciar, parametros, nota, url,
        hud: () => '',
    };
})();
