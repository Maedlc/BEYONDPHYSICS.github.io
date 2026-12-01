/* =========================================================
   BEYOND PHYSICS — Núcleo del motor físico
   - CONSTANTES: constantes físicas (inmutables)
   - Vector2: operaciones vectoriales en el plano
   - Numerico: integración de Simpson e integrales elípticas
   - Formato: números en notación científica (texto y LaTeX)
   Se carga como script clásico para que la página funcione
   abriendo el archivo con doble clic (sin servidor).
   ========================================================= */
"use strict";

/* ---------- A. Constantes físicas (nunca cambian) ---------- */
const CONSTANTES = Object.freeze({
  k: 8.99e9,              // constante de Coulomb (N·m²/C²), valor usado en el curso
  epsilon0: 8.854e-12,    // permitividad del vacío (C²/N·m²)
  e: 1.602e-19,           // carga elemental (C)
});

/* ---------- B. Vector en dos dimensiones ---------- */
class Vector2 {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }
  static cero() { return new Vector2(0, 0); }
  static desdeAngulo(angulo, magnitud = 1) { return new Vector2(Math.cos(angulo) * magnitud, Math.sin(angulo) * magnitud); }

  sumar(v) { return new Vector2(this.x + v.x, this.y + v.y); }
  restar(v) { return new Vector2(this.x - v.x, this.y - v.y); }
  escalar(s) { return new Vector2(this.x * s, this.y * s); }
  punto(v) { return this.x * v.x + this.y * v.y; }
  magnitud() { return Math.hypot(this.x, this.y); }
  unitario() { const m = this.magnitud(); return m === 0 ? Vector2.cero() : this.escalar(1 / m); }
  /** Perpendicular girada −90° (para un eje "hacia arriba" da un eje "hacia la derecha"). */
  perpendicular() { return new Vector2(this.y, -this.x); }
  /** Ángulo en grados medido desde +x, entre 0° y 360°. */
  anguloGrados() { const a = (Math.atan2(this.y, this.x) * 180) / Math.PI; return a < 0 ? a + 360 : a; }
  distanciaA(v) { return this.restar(v).magnitud(); }
}

/* ---------- C. Métodos numéricos ---------- */
const Numerico = Object.freeze({
  /** Regla de Simpson compuesta para ∫ f(t) dt de a a b (n par). */
  simpson(f, a, b, n = 400) {
    if (n % 2 === 1) n++;
    const h = (b - a) / n;
    let suma = f(a) + f(b);
    for (let i = 1; i < n; i++) suma += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
    return (suma * h) / 3;
  },

  /** Integral de Simpson para funciones que devuelven Vector2. */
  simpsonVectorial(f, a, b, n = 400) {
    return new Vector2(
      Numerico.simpson((t) => f(t).x, a, b, n),
      Numerico.simpson((t) => f(t).y, a, b, n),
    );
  },

  /**
   * Integrales elípticas completas K(m) y E(m) (m = k²) por la media
   * aritmético-geométrica. Se usan para el campo exacto del anillo fuera del eje.
   */
  elipticas(m) {
    if (m < 0 || m >= 1) throw new RangeError("El parámetro m debe estar en [0, 1).");
    let a = 1, b = Math.sqrt(1 - m), c = Math.sqrt(m);
    let suma = 0.5 * c * c, potencia = 0.5;
    for (let i = 0; i < 30 && Math.abs(c) > 1e-16; i++) {
      const an = (a + b) / 2;
      c = (a - b) / 2;
      b = Math.sqrt(a * b);
      a = an;
      potencia *= 2;
      suma += potencia * c * c;
    }
    const K = Math.PI / (2 * a);
    return { K, E: K * (1 - suma) };
  },
});

/* ---------- D. Formato de números ---------- */
const SUPERINDICES = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

const Formato = Object.freeze({
  /** Separa un número en mantisa y exponente: 6648.9 → { m: "6.65", e: 3 }. */
  partes(valor, cifras = 3) {
    if (!isFinite(valor)) return null;
    if (valor === 0) return { m: "0", e: 0 };
    let e = Math.floor(Math.log10(Math.abs(valor)));
    let m = (valor / 10 ** e).toFixed(cifras - 1);
    if (Math.abs(parseFloat(m)) >= 10) { e += 1; m = (valor / 10 ** e).toFixed(cifras - 1); }
    return { m, e };
  },

  /** Texto para la interfaz: 6.65 × 10³ (o 0.799 si el exponente es pequeño). */
  num(valor, cifras = 3, unidad = "") {
    const p = Formato.partes(valor, cifras);
    const u = unidad ? ` ${unidad}` : "";
    if (!p) return "—";
    if (p.e >= -2 && p.e <= 2) return `${Formato.decimal(valor, cifras)}${u}`;
    return `${p.m} × 10${String(p.e).split("").map((c) => SUPERINDICES[c]).join("")}${u}`;
  },

  /** Lo mismo, en LaTeX: 6.65\times10^{3}. */
  tex(valor, cifras = 3) {
    const p = Formato.partes(valor, cifras);
    if (!p) return "\\text{indefinido}";
    if (p.e >= -2 && p.e <= 2) return Formato.decimal(valor, cifras);
    return `${p.m}\\times10^{${p.e}}`;
  },

  /** Número con cifras significativas en notación decimal. */
  decimal(valor, cifras = 3) {
    if (valor === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(valor)));
    const decimales = Math.max(0, Math.min(8, cifras - 1 - e));
    return valor.toFixed(decimales);
  },
});
