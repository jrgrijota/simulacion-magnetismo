'use strict';
// ═══════════════════════════════════════════════════════════════════
//  FÍSICA Y DATOS DE «MAGNETISMO»
//  Todo lo que es un dato del mundo real está aquí, con su fuente.
//  Unidades del SI salvo que se diga otra cosa. En las mesas de los modos
//  Imanes y La corriente imanta, 20 px del dibujo son 1 cm.
//  Ejes de la pantalla: x a la derecha, y hacia abajo (hacia el sur de la
//  mesa) y z hacia quien mira (sale de la mesa: ⊙).
// ═══════════════════════════════════════════════════════════════════
const FIS = {
    mu0: 4 * Math.PI * 1e-7,          // T·m/A
    e: 1.602176634e-19,               // C (CODATA 2018, exacto)
    me: 9.1093837015e-31,             // kg (CODATA 2018)
    u: 1.66053906660e-27,             // kg (CODATA 2018)
    // Componente horizontal del campo terrestre en Madrid: unos 26 µT
    // (modelo IGRF; la total ronda los 45 µT, con una inclinación de unos 55°)
    BT: 26e-6,
};
const PXCM = 20;                      // px por cm en las mesas de Imanes y La corriente imanta

// ── La corriente imanta: campo de hilos rectos (en el plano de la cartulina) ──
// I > 0: la corriente sube hacia quien mira (⊙). B = μ0 · I / (2π · r), en sentido antihorario visto desde arriba.
// p: punto en px; hilos: [{ x, y, I }]; devuelve [Bx, By] en T (ejes de pantalla).
function campoHilos(px, py, hilos, rMin = 0.35) {
    let bx = 0, by = 0;
    for (const h of hilos) {
        const dx = (px - h.x) / PXCM / 100, dy = (py - h.y) / PXCM / 100;
        const r2 = Math.max(dx * dx + dy * dy, (rMin / 100) ** 2);
        const k = FIS.mu0 * h.I / (2 * Math.PI * r2);
        bx += k * dy; by += -k * dx;
    }
    return [bx, by];
}
// Espira circular de radio a (m) con corriente I: campo exacto en un plano que contiene su eje
// (integrales elípticas completas por la media aritmético-geométrica). z: a lo largo del eje; rho ≥ 0.
// En el centro da B = μ0 · I / (2a). Devuelve [Bz, Brho] en T.
function elipticas(m) {
    let a = 1, b = Math.sqrt(1 - m), c2 = m, suma = 0.5 * c2, p2 = 0.5;
    for (let i = 0; i < 12 && Math.abs(a - b) > 1e-12; i++) { const an = (a + b) / 2, cn = (a - b) / 2; b = Math.sqrt(a * b); a = an; p2 *= 2; suma += p2 * cn * cn; }
    const K = Math.PI / (2 * a);
    return [K, K * (1 - suma)];
}
function campoEspira(z, rho, a, I, rMin = 0.0035) {
    const r2 = a * a + rho * rho + z * z;
    let al2 = r2 - 2 * a * rho; const be2 = r2 + 2 * a * rho;
    al2 = Math.max(al2, rMin * rMin);
    const be = Math.sqrt(be2), m = Math.min(1 - al2 / be2, 0.999999), [K, E] = elipticas(m), C = FIS.mu0 * I / Math.PI;
    const Bz = C / (2 * al2 * be) * ((a * a - rho * rho - z * z) * E + al2 * K);
    const Br = rho < 1e-9 ? 0 : C * z / (2 * al2 * be * rho) * (r2 * E - al2 * K);
    return [Bz, Br];
}
// Fuerza por metro entre dos hilos paralelos: F/L = μ0 · I1 · I2 / (2π · d). Atraen si van en el mismo sentido.
const fuerzaHilos = (I1, I2, dM) => FIS.mu0 * I1 * I2 / (2 * Math.PI * dM);

// ── Imanes: modelo de «polos» (solo para dibujar el campo) ──
// Cada cara de un imán se reparte en varias cargas magnéticas ficticias. No
// existen polos sueltos: la suma de un imán es siempre cero y la ayuda lo dice.
// Campo de un polo con la caída 1/r² de un punto en el espacio, visto en el plano de la mesa.
function campoPolos(px, py, polos, suave = 9) {
    let bx = 0, by = 0;
    for (const p of polos) {
        const dx = px - p.x, dy = py - p.y, r2 = dx * dx + dy * dy + suave, r3 = r2 * Math.sqrt(r2);
        bx += p.q * dx / r3; by += p.q * dy / r3;
    }
    return [bx, by];
}

// ── Cargas en movimiento ──
// Tubo de haz filiforme: electrones acelerados con una tensión U en un campo B uniforme (bobinas de Helmholtz).
// v = √(2 · e · U / m); r = m · v / (e · B). Con 200 V y 1,0 mT: v = 8,4 · 10⁶ m/s y r = 4,8 cm (como en el aparato real).
const vAcelerada = (q, m, U) => Math.sqrt(2 * Math.abs(q) * U / m);
const radioGiro = (m, v, q, B) => m * v / (Math.abs(q) * B);
// Iones del espectrómetro (masas atómicas, AME2020; la carga es ±e). Abundancias del neón natural (IUPAC):
// Ne-20 90,48 %, Ne-21 0,27 %, Ne-22 9,25 %. El flúor solo tiene un isótopo estable: F-19.
const IONES = {
    ne20: { nombre: 'neón-20', sim: '²⁰Ne⁺', m: 19.9924402 * FIS.u, q: 1, col: '#ff8a5c' },
    ne22: { nombre: 'neón-22', sim: '²²Ne⁺', m: 21.9913851 * FIS.u, q: 1, col: '#ffd84a' },
    f19:  { nombre: 'flúor-19, ion negativo', sim: '¹⁹F⁻', m: 18.9984032 * FIS.u, q: -1, col: '#7ee0ff' },
};
const NEON_NATURAL = [['ne20', 0.9048], ['ne22', 0.0925]];      // el Ne-21 (0,27 %) no se dibuja
// Selector de velocidades: placas separadas 4 cm; pasa sin desviarse quien lleva v = E / B
const SELECTOR = { d: 0.04, ion: 'ne20' };

// ── Inducción ──
// Bobina de 200 espiras, 15,2 cm de largo y 2,1 cm de radio; imán de barra de 9,5 cm.
// Flujo de un imán por el modelo de dos polos: cada polo de «carga» qm reparte su flujo por
// el ángulo sólido; dentro del imán el flujo vuelve de S a N. qm = 0,12 mWb (imán escolar de alnico o ferrita).
const BOBINA = { N: 200, a: 0.021, R: 20, Rg: 30, qm: 1.2e-4 };   // R de la bobina y del galvanómetro (Ω)
// Flujo por UNA espira situada en xl (m) de un imán con su N en xN y su S en xS (m), en el sentido +x.
function flujoEspira(xl, xN, xS, a, q) {
    const polo = (xp, s) => { const z = xl - xp; return s * (q / 2) * Math.sign(z) * (1 - Math.abs(z) / Math.sqrt(z * z + a * a)); };
    let f = polo(xN, 1) + polo(xS, -1);
    if ((xl - xN) * (xl - xS) < 0) f += q * Math.sign(xN - xS);   // dentro del imán: de S a N
    return f;
}
// Flujo total de la bobina (suma de las N espiras, con 50 espiras de muestra)
function flujoBobina(x1, x2, xN, xS, N, a, q) {
    const M = 50; let f = 0;
    for (let i = 0; i < M; i++) f += flujoEspira(x1 + (x2 - x1) * (i + 0.5) / M, xN, xS, a, q);
    return f * N / M;
}
// Dos bobinas sobre un núcleo de hierro: primario de 200 espiras con pila de 6 V (R = 4 Ω, τ = L/R = 0,15 s).
// Flujo por espira del secundario: Φ = k · I1, con k = 1,5 · 10⁻⁴ Wb/A (acoplamiento del núcleo).
const TRAFO = { N1: 200, V: 6, R1: 4, tau: 0.15, k: 1.5e-4, R2: 50, fAlterna: 1 };
// Generador: 500 espiras de 5 cm × 8 cm entre los polos de un imán de herradura de 0,20 T.
// ε = N · B · A · ω · sen(ωt). Bombilla de 3,5 V y 0,3 A (unos 12 Ω); la bobina, 3 Ω. Se funde si pasa de 4,4 V eficaces durante 1 s.
const GENERADOR = { N: 500, B: 0.2, A: 0.05 * 0.08, Rb: 12, Rg: 3, Vnom: 3.5, Vfunde: 4.4, roce: 0.004 };
const fem0 = (f) => GENERADOR.N * GENERADOR.B * GENERADOR.A * 2 * Math.PI * f;   // amplitud (V)
