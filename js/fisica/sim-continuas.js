/* =========================================================
   BEYOND PHYSICS — Tema 3: Cargas continuas
   3.1 Barra vertical finita            (SimulacionBarraFinita)
   3.2 Dos barras horizontales colineales (SimulacionBarrasColineales)
   3.3 Dos barras verticales paralelas  (SimulacionBarrasParalelas)
   3.4 Dos barras perpendiculares       (SimulacionBarrasPerpendiculares)
   3.5 Anillo uniformemente cargado     (SimulacionAnillo)
   ========================================================= */
"use strict";

const kTex = "8.99\\times10^{9}";

/* ---------------------------------------------------------
   3.1 Barra vertical centrada en el eje y.
   Material: L = 4 m, Q = +8 μC, P = (3, 0) → Ex ≈ 6.65 × 10³ N/C, Ey = 0.
   --------------------------------------------------------- */
class SimulacionBarraFinita extends SimulacionDeCampo {
  barra() { const L = this.p.L; return new BarraFinita(new Vector2(0, -L / 2), new Vector2(0, L / 2), this.p.Q); }
  fuentes() { return [this.barra()]; }
  get puntoP() { return new Vector2(this.p.px, this.p.py); }

  validarFisica(c) {
    const barra = new BarraFinita(new Vector2(0, -c.L / 2), new Vector2(0, c.L / 2), c.Q);
    if (barra.distanciaA(new Vector2(c.px, c.py)) < 0.01) return ["El punto P no puede estar sobre la barra: allí el campo no está definido."];
    return [];
  }

  /** Caso del material: P sobre la mediatriz de la barra (y = 0, x ≠ 0). */
  get esSimetrico() { return Math.abs(this.p.py) < 1e-9 && Math.abs(this.p.px) > 1e-9; }

  resultados() {
    const P = this.puntoP, E = this.calcularCampo(P), Enum = this.barra().campoNumerico(P);
    const err = (Enum.restar(E).magnitud() / E.magnitud()) * 100;
    return [
      { etiqueta: "λ = Q/L", valor: Formato.num(this.p.Q / this.p.L, 3, "C/m") },
      { etiqueta: "Eₓ", valor: Formato.num(E.x, 3, "N/C"), destacado: true },
      { etiqueta: "Eᵧ", valor: Math.abs(E.y) < 1e-9 * E.magnitud() ? "0 N/C" : Formato.num(E.y, 3, "N/C"), destacado: true },
      { etiqueta: "|E|", valor: Formato.num(E.magnitud(), 3, "N/C") },
      { etiqueta: "Comprobación numérica (Simpson)", valor: `diferencia ${err < 1e-6 ? "< 0.000001" : err.toPrecision(2)} %` },
    ];
  }

  pasos() {
    const { L, Q, px: x, py: y } = this.p, l = Q / L, E = this.calcularCampo(this.puntoP), k = CONSTANTES.k;
    const comunes = [
      paso("1. Datos del ejercicio", "La barra está sobre el eje y, desde y = −L/2 hasta y = +L/2.",
        `L = ${T(L)}\\,\\text{m},\\quad Q = ${uC(Q)} = ${T(Q)}\\,\\text{C},\\quad P = (${T(x)},\\,${T(y)})\\,\\text{m}`),
      paso("2. Densidad lineal y elemento de carga", "La carga es uniforme, así que la repartimos por igual en toda la longitud.",
        `\\lambda = \\dfrac{Q}{L} = \\dfrac{${T(Q)}\\,\\text{C}}{${T(L)}\\,\\text{m}} = ${T(l)}\\ \\text{C/m},\\qquad dq = \\lambda\\,dy`),
      paso("3. Campo de un elemento dq", "Cada trozo dq en (0, y′) actúa como una carga puntual. Su distancia a P se obtiene con Pitágoras.",
        `d\\vec{E} = k\\,\\dfrac{\\lambda\\,dy'}{r^2}\\,\\hat{r},\\qquad r = \\sqrt{x^2 + (y-y')^2}`),
    ];
    if (this.esSimetrico) {
      const raiz = Math.sqrt(x * x + (L / 2) ** 2);
      return [...comunes,
        paso("4. Simetría", "Por cada dq de arriba hay otro igual abajo: sus componentes verticales se cancelan y solo sobrevive Eₓ.",
          `dE_x = dE\\cos\\theta = k\\,\\dfrac{\\lambda\\,x\\,dy'}{(x^2+y'^2)^{3/2}},\\qquad E_y = 0`),
        paso("5. Integral planteada", "Sumamos los aportes desde el extremo inferior hasta el superior.",
          `E_x = \\int_{-L/2}^{L/2} k\\,\\dfrac{\\lambda\\,x}{(x^2+y'^2)^{3/2}}\\,dy'`),
        paso("6. Fórmula analítica", "Resolviendo la integral (sustitución trigonométrica):",
          `E_x = \\dfrac{k\\,Q}{x\\sqrt{x^2+(L/2)^2}}`),
        paso("7. Sustitución de valores", "",
          `\\sqrt{x^2+(L/2)^2} = \\sqrt{${T(x * x)} + ${T((L / 2) ** 2)}} = ${T(raiz, 6)}\\,\\text{m},\\qquad E_x = \\dfrac{(${kTex})(${T(Q)})}{(${T(x)})(${T(raiz, 6)})} = \\dfrac{${T(k * Q, 5)}}{${T(x * raiz, 6)}}`),
        paso("8. Resultado", "", `\\boxed{E_x \\approx ${T(E.x)}\\ \\text{N/C},\\quad E_y = 0}`),
        paso("9. Interpretación física", `El campo apunta ${E.x > 0 ? "alejándose de la barra" : "hacia la barra"} en dirección horizontal. Si alejas P (x grande), el resultado se acerca a kQ/x²: la barra se ve como una carga puntual.`, ""),
      ];
    }
    const a = y + L / 2, b = y - L / 2;
    const general = Math.abs(x) > 1e-9;
    return [...comunes,
      paso("4. Sin simetría", "P no está sobre la mediatriz: las componentes verticales ya no se cancelan y hay que integrar Eₓ y Eᵧ por separado.",
        `E_x = \\dfrac{k\\lambda}{x}\\left[\\dfrac{y+L/2}{\\sqrt{x^2+(y+L/2)^2}} - \\dfrac{y-L/2}{\\sqrt{x^2+(y-L/2)^2}}\\right],\\quad E_y = k\\lambda\\left[\\dfrac{1}{\\sqrt{x^2+(y-L/2)^2}} - \\dfrac{1}{\\sqrt{x^2+(y+L/2)^2}}\\right]`),
      paso("5. Sustitución de valores", general ? "" : "Como x = 0, P está sobre la recta de la barra (fuera de ella): solo existe Eᵧ.",
        general ? `y+\\tfrac{L}{2} = ${T(a)}\\,\\text{m},\\quad y-\\tfrac{L}{2} = ${T(b)}\\,\\text{m},\\quad k\\lambda = ${T(k * l)}\\ \\text{N}\\cdot\\text{m/C}`
          : `E_y = k\\lambda\\left[\\dfrac{1}{|y|-L/2} - \\dfrac{1}{|y|+L/2}\\right]`),
      paso("6. Resultado", "", `\\boxed{\\vec{E} = ${VEC(E, "N/C")}},\\quad |\\vec{E}| = ${T(E.magnitud())}\\ \\text{N/C}`),
      paso("7. Interpretación física", "El campo ya no es horizontal: se inclina alejándose de la parte de la barra que está más cerca de P.", ""),
    ];
  }

  escena() {
    const barra = this.barra(), P = this.puntoP, E = this.calcularCampo(P);
    const yq = this.p.L / 4, dq = new Vector2(0, yq), r = P.restar(dq);
    const dE = r.escalar((CONSTANTES.k * barra.lambda * 0.1) / r.magnitud() ** 3);
    return {
      barras: [{ a: barra.a, b: barra.b, q: this.p.Q, etiqueta: `Q = ${Formato.num(this.p.Q * 1e6, 3)} μC`, elementos: barra.elementos(12) }],
      puntos: [{ pos: P, etiqueta: "P" }, { pos: dq, etiqueta: "dq", pequeno: true }],
      vectores: [
        { origen: P, valor: E, color: "campo", etiqueta: "E", grupo: "E" },
        { origen: P, valor: new Vector2(E.x, 0), color: "componente", etiqueta: "Eₓ", grupo: "E" },
        { origen: P, valor: new Vector2(0, E.y), color: "componente", etiqueta: "Eᵧ", grupo: "E" },
        { origen: dq.sumar(r.escalar(0.5)), valor: dE, color: "suave", etiqueta: "dE", grupo: "dE", fijo: 40 },
      ],
      cotas: [{ a: dq, b: P, etiqueta: "r", discontinua: true }],
    };
  }

  arrastrables() {
    return [{ id: "P", pos: this.puntoP, alMover: (pos) => ({ px: +pos.x.toFixed(2), py: +pos.y.toFixed(2) }) }];
  }

  limites() {
    const { L, px, py } = this.p, h = Math.max(L / 2, Math.abs(py)) + 1;
    return { xmin: Math.min(-1.5, px - 2), xmax: Math.max(1.5, px + 2.5), ymin: -h, ymax: h };
  }

  grafica() {
    const y = this.p.py, xmax = Math.max(6, Math.abs(this.p.px) * 1.5), barra = this.barra();
    const puntos = [];
    const x0 = Math.max(0.2, 0.4 * Math.abs(this.p.px));
    for (let i = 0; i <= 160; i++) {
      const x = x0 + (i * (xmax - x0)) / 160;
      puntos.push({ x, y: barra.calcularCampo(new Vector2(x, y)).magnitud() });
    }
    return { titulo: `|E| a lo largo de y = ${Formato.num(y, 2)} m`, ejeX: "x (m)", ejeY: "|E| (N/C)", series: [{ puntos }], marcador: this.p.px > 0 ? { x: this.p.px, y: this.calcularCampo(this.puntoP).magnitud() } : null };
  }
}

/* ---------------------------------------------------------
   3.2 – 3.4  Dos barras: clase base abstracta.
   La barra 1 es la FUENTE del campo; la barra 2 es la región de
   evaluación. Las subclases solo definen la geometría y sus pasos.
   Parámetros comunes: L1, L2, Q1, Q2, d y t (posición de P sobre la
   barra 2, de 0 = primer extremo a 1 = segundo extremo).
   --------------------------------------------------------- */
class SimulacionDosBarras extends SimulacionDeCampo {
  constructor(config) {
    super(config);
    if (new.target === SimulacionDosBarras) throw new TypeError("SimulacionDosBarras es abstracta.");
  }
  // Las subclases devuelven los extremos de cada barra
  extremosBarra1() { throw new Error("implementar extremosBarra1()"); }
  extremosBarra2() { throw new Error("implementar extremosBarra2()"); }
  puntosClave() { throw new Error("implementar puntosClave()"); }

  barra1() { const [a, b] = this.extremosBarra1(); return new BarraFinita(a, b, this.p.Q1); }
  barra2() { const [a, b] = this.extremosBarra2(); return new BarraFinita(a, b, this.p.Q2); }
  fuentes() { return [this.barra1()]; } // el campo que se estudia es E₁

  puntoEn(t) { const [a, b] = this.extremosBarra2(); return a.sumar(b.restar(a).escalar(t)); }
  get puntoP() { return this.puntoEn(this.p.t); }

  validarFisica(c) {
    const e = [];
    if (c.d < 0.01) e.push("La separación d debe ser mayor que 0 (las barras no pueden tocarse).");
    return e;
  }

  /** Fuerza total sobre la barra 2: F = ∫ λ₂ E₁ ds (integración numérica de Simpson). */
  calcularFuerza() {
    const b2 = this.barra2(), u = b2.direccion, l2 = b2.lambda, b1 = this.barra1();
    return Numerico.simpsonVectorial((s) => b1.calcularCampo(b2.a.sumar(u.escalar(s))).escalar(l2), 0, b2.longitud, 800);
  }

  resultados() {
    const E = this.calcularCampo(this.puntoP), F = this.calcularFuerza();
    return [
      { etiqueta: "E₁ en P", valor: VECTXT(E, "N/C"), destacado: true },
      { etiqueta: "|E₁| en P", valor: Formato.num(E.magnitud(), 3, "N/C") },
      ...this.puntosClave().map(([nombre, punto]) => ({ etiqueta: `E₁ ${nombre}`, valor: VECTXT(this.calcularCampo(punto), "N/C") })),
      { etiqueta: "Fuerza sobre la barra 2 (ampliación)", valor: VECTXT(F, "N") },
    ];
  }

  escena() {
    const b1 = this.barra1(), b2 = this.barra2(), P = this.puntoP, E = this.calcularCampo(P);
    return {
      barras: [
        { a: b1.a, b: b1.b, q: this.p.Q1, etiqueta: `Barra 1 (fuente) · Q₁ = ${Formato.num(this.p.Q1 * 1e6, 3)} μC`, elementos: b1.elementos(10) },
        { a: b2.a, b: b2.b, q: this.p.Q2, etiqueta: `Barra 2 · Q₂ = ${Formato.num(this.p.Q2 * 1e6, 3)} μC`, secundaria: true },
      ],
      puntos: [{ pos: P, etiqueta: "P" }, ...this.puntosClave().map(([n, p]) => ({ pos: p, pequeno: true }))],
      vectores: [
        ...this.puntosClave().map(([n, p]) => ({ origen: p, valor: this.calcularCampo(p), color: "suave", grupo: "E" })),
        { origen: P, valor: E, color: "campo", etiqueta: "E₁", grupo: "E" },
        { origen: P, valor: new Vector2(E.x, 0), color: "componente", etiqueta: "Eₓ", grupo: "E" },
        { origen: P, valor: new Vector2(0, E.y), color: "componente", etiqueta: "Eᵧ", grupo: "E" },
      ],
      cotas: this.cotas(),
    };
  }
  cotas() { return []; }

  arrastrables() {
    const [a, b] = this.extremosBarra2(), u = b.restar(a), L = u.magnitud();
    return [{ id: "P", pos: this.puntoP, alMover: (pos) => ({ t: Math.round(Math.min(1, Math.max(0, pos.restar(a).punto(u) / (L * L))) * 100) / 100 }) }];
  }

  grafica() {
    const puntos = Array.from({ length: 101 }, (_, i) => ({ x: i / 100, y: this.calcularCampo(this.puntoEn(i / 100)).magnitud() }));
    return { titulo: "|E₁| a lo largo de la barra 2", ejeX: "posición t sobre la barra 2", ejeY: "|E₁| (N/C)", series: [{ puntos }], marcador: { x: this.p.t, y: this.calcularCampo(this.puntoP).magnitud() } };
  }
}

/** Vector en texto para la interfaz: (6.65 × 10³, 0) N/C */
const VECTXT = (v, u) => `(${Formato.num(v.x)}, ${Formato.num(Math.abs(v.y) < 1e-9 * (v.magnitud() || 1) ? 0 : v.y)}) ${u}`;

/* ---- 3.2 Barras horizontales colineales ---- */
class SimulacionBarrasColineales extends SimulacionDosBarras {
  extremosBarra1() { return [new Vector2(0, 0), new Vector2(this.p.L1, 0)]; }
  extremosBarra2() { const x0 = this.p.L1 + this.p.d; return [new Vector2(x0, 0), new Vector2(x0 + this.p.L2, 0)]; }
  puntosClave() { return [["extremo izquierdo", this.puntoEn(0)], ["extremo derecho", this.puntoEn(1)]]; }

  /** Fuerza exacta sobre la barra 2 (integral resuelta a mano) para comparar con la numérica. */
  fuerzaAnalitica() {
    const { L1, L2, Q1, Q2, d } = this.p;
    return ((CONSTANTES.k * Q1 * Q2) / (L1 * L2)) * Math.log(((L1 + d) * (L2 + d)) / (d * (L1 + L2 + d)));
  }

  pasos() {
    const { L1, L2, Q1, Q2, d } = this.p, x = this.puntoP.x, E = this.calcularCampo(this.puntoP), k = CONSTANTES.k;
    const izq = (k * Q1) / (d * (L1 + d)), der = (k * Q1) / ((d + L2) * (L1 + d + L2));
    return [
      paso("1. Datos", "Valores ilustrativos: el ejercicio del material se resuelve de forma algebraica.",
        `L_1 = ${T(L1)}\\,\\text{m},\\ L_2 = ${T(L2)}\\,\\text{m},\\ Q_1 = ${uC(Q1)},\\ Q_2 = ${uC(Q2)},\\ d = ${T(d)}\\,\\text{m}`),
      paso("2. Geometría y límites", "Barra 1 en 0 ≤ x₁ ≤ L₁; barra 2 en L₁ + d ≤ x ≤ L₁ + d + L₂. Todo está sobre el eje x.",
        `\\lambda_1 = \\dfrac{Q_1}{L_1},\\quad dq_1 = \\dfrac{Q_1}{L_1}dx_1,\\quad r = x - x_1,\\quad \\hat{r} = +\\hat{i}`),
      paso("3. Diferencial de campo", "", `d\\vec{E}_1 = \\dfrac{k\\,Q_1}{L_1\\,(x-x_1)^2}\\,dx_1\\,\\hat{i}`),
      paso("4. Integral (x constante)", "Cambio de variable u = x − x₁:",
        `\\vec{E}_1(x) = \\dfrac{kQ_1}{L_1}\\int_0^{L_1}(x-x_1)^{-2}dx_1\\,\\hat{i} = \\dfrac{kQ_1}{L_1}\\left[\\dfrac{1}{x-L_1}-\\dfrac{1}{x}\\right]\\hat{i} = \\dfrac{k\\,Q_1}{x\\,(x-L_1)}\\,\\hat{i}`),
      paso("5. Sustitución en P", `P está en x = ${Formato.num(x, 3, "m")}.`,
        `\\vec{E}_1 = \\dfrac{(${kTex})(${T(Q1)})}{(${T(x)})(${T(x - L1)})}\\,\\hat{i} = \\boxed{${T(E.x)}\\ \\hat{i}\\ \\text{N/C}}`),
      paso("6. Extremos de la barra 2", "",
        `\\vec{E}_{1,\\text{izq}} = \\dfrac{kQ_1}{d(L_1+d)} = ${T(izq)}\\,\\hat{i}\\ \\tfrac{\\text{N}}{\\text{C}},\\qquad \\vec{E}_{1,\\text{der}} = \\dfrac{kQ_1}{(d+L_2)(L_1+d+L_2)} = ${T(der)}\\,\\hat{i}\\ \\tfrac{\\text{N}}{\\text{C}}`),
      paso("7. Ampliación: fuerza sobre la barra 2", "Sumando λ₂E₁ sobre toda la barra 2 (la integral también tiene solución exacta):",
        `F = \\dfrac{kQ_1Q_2}{L_1L_2}\\ln\\dfrac{(L_1+d)(L_2+d)}{d\\,(L_1+L_2+d)} = ${T(this.fuerzaAnalitica())}\\ \\text{N}`),
      paso("8. Interpretación", "El campo es horizontal y disminuye al alejarse de la barra 1: es máximo en el extremo izquierdo de la barra 2. Con Q₁ positiva apunta hacia +x.", ""),
    ];
  }

  cotas() { const [, b] = this.extremosBarra1(), [c] = this.extremosBarra2(); return [{ a: b, b: c, etiqueta: `d = ${Formato.num(this.p.d, 3, "m")}`, desplazamiento: -0.35 }]; }
  limites() { const t = this.p.L1 + this.p.d + this.p.L2; return { xmin: -0.5, xmax: t + 0.5, ymin: -t * 0.35, ymax: t * 0.35 }; }
}

/* ---- 3.3 Barras verticales paralelas ---- */
class SimulacionBarrasParalelas extends SimulacionDosBarras {
  extremosBarra1() { return [new Vector2(0, -this.p.L1 / 2), new Vector2(0, this.p.L1 / 2)]; }
  extremosBarra2() { return [new Vector2(this.p.d, -this.p.L2 / 2), new Vector2(this.p.d, this.p.L2 / 2)]; }
  puntosClave() { return [["extremo inferior", this.puntoEn(0)], ["punto medio", this.puntoEn(0.5)], ["extremo superior", this.puntoEn(1)]]; }

  pasos() {
    const { L1, L2, Q1, Q2, d } = this.p, y = this.puntoP.y, E = this.calcularCampo(this.puntoP), k = CONSTANTES.k;
    const a = y + L1 / 2, b = y - L1 / 2, ra = Math.sqrt(d * d + a * a), rb = Math.sqrt(d * d + b * b);
    return [
      paso("1. Datos", "Valores ilustrativos: el ejercicio del material se resuelve de forma algebraica.",
        `L_1 = ${T(L1)}\\,\\text{m},\\ L_2 = ${T(L2)}\\,\\text{m},\\ Q_1 = ${uC(Q1)},\\ Q_2 = ${uC(Q2)},\\ d = ${T(d)}\\,\\text{m}`),
      paso("2. Geometría", "Barra 1 en x = 0 (−L₁/2 ≤ y₁ ≤ L₁/2); barra 2 en x = d. El vector desde dq₁ hasta P(d, y):",
        `\\vec{r} = d\\,\\hat{i} + (y-y_1)\\,\\hat{j},\\qquad r = \\sqrt{d^2+(y-y_1)^2}`),
      paso("3. Diferencial de campo", "",
        `d\\vec{E}_1 = \\dfrac{kQ_1}{L_1}\\left[\\dfrac{d\\,\\hat{i} + (y-y_1)\\,\\hat{j}}{[d^2+(y-y_1)^2]^{3/2}}\\right]dy_1`),
      paso("4. Integrales por componentes", "Eₓ con sustitución trigonométrica (u = d tan θ) y Eᵧ con sustitución algebraica (w = d² + (y − y₁)²):",
        `E_{1x} = \\dfrac{kQ_1}{L_1 d}\\left[\\dfrac{y+\\frac{L_1}{2}}{\\sqrt{d^2+(y+\\frac{L_1}{2})^2}} - \\dfrac{y-\\frac{L_1}{2}}{\\sqrt{d^2+(y-\\frac{L_1}{2})^2}}\\right],\\quad E_{1y} = \\dfrac{kQ_1}{L_1}\\left[\\dfrac{1}{\\sqrt{d^2+(y-\\frac{L_1}{2})^2}} - \\dfrac{1}{\\sqrt{d^2+(y+\\frac{L_1}{2})^2}}\\right]`),
      paso("5. Sustitución en P", `P está en y = ${Formato.num(y, 3, "m")} sobre la barra 2.`,
        `\\sqrt{d^2+(y+\\tfrac{L_1}{2})^2} = ${T(ra)}\\,\\text{m},\\quad \\sqrt{d^2+(y-\\tfrac{L_1}{2})^2} = ${T(rb)}\\,\\text{m},\\quad \\dfrac{kQ_1}{L_1} = ${T((k * Q1) / L1)}`),
      paso("6. Resultado", "", `\\boxed{\\vec{E}_1 = ${VEC(E, "N/C")}}`),
      paso("7. Punto medio", "En y = 0 la componente vertical se anula por simetría:",
        `\\vec{E}_1(d,0) = \\dfrac{kQ_1}{d\\sqrt{d^2+(L_1/2)^2}}\\,\\hat{i} = ${T((k * Q1) / (d * Math.sqrt(d * d + (L1 / 2) ** 2)))}\\,\\hat{i}\\ \\text{N/C}`),
      paso("8. Interpretación", "En los extremos de la barra 2 aparece una componente vertical que apunta alejándose del centro de la barra 1; en el punto medio el campo es puramente horizontal.", ""),
    ];
  }

  cotas() { return [{ a: new Vector2(0, -Math.max(this.p.L1, this.p.L2) / 2 - 0.3), b: new Vector2(this.p.d, -Math.max(this.p.L1, this.p.L2) / 2 - 0.3), etiqueta: `d = ${Formato.num(this.p.d, 3, "m")}` }]; }
  limites() { const h = Math.max(this.p.L1, this.p.L2) / 2 + 0.8; return { xmin: -1, xmax: this.p.d + 1.6, ymin: -h, ymax: h }; }
}

/* ---- 3.4 Barras perpendiculares ---- */
class SimulacionBarrasPerpendiculares extends SimulacionDosBarras {
  extremosBarra1() { return [new Vector2(0, 0), new Vector2(0, this.p.L1)]; }
  extremosBarra2() { return [new Vector2(this.p.d, 0), new Vector2(this.p.d + this.p.L2, 0)]; }
  puntosClave() { return [["extremo izquierdo", this.puntoEn(0)], ["extremo derecho", this.puntoEn(1)]]; }

  pasos() {
    const { L1, L2, Q1, Q2, d } = this.p, x = this.puntoP.x, E = this.calcularCampo(this.puntoP), k = CONSTANTES.k;
    const raiz = Math.sqrt(x * x + L1 * L1);
    return [
      paso("1. Datos", "Valores ilustrativos: el ejercicio del material se resuelve de forma algebraica.",
        `L_1 = ${T(L1)}\\,\\text{m},\\ L_2 = ${T(L2)}\\,\\text{m},\\ Q_1 = ${uC(Q1)},\\ Q_2 = ${uC(Q2)},\\ d = ${T(d)}\\,\\text{m}`),
      paso("2. Geometría", "Barra 1 vertical en x = 0 (0 ≤ y₁ ≤ L₁); barra 2 horizontal en y = 0 (d ≤ x ≤ d + L₂).",
        `\\vec{r} = x\\,\\hat{i} - y_1\\,\\hat{j},\\qquad r = \\sqrt{x^2+y_1^2}`),
      paso("3. Diferencial de campo", "", `d\\vec{E}_1 = \\dfrac{kQ_1}{L_1}\\left[\\dfrac{x\\,\\hat{i} - y_1\\,\\hat{j}}{(x^2+y_1^2)^{3/2}}\\right]dy_1`),
      paso("4. Integrales por componentes", "Eₓ con sustitución trigonométrica (y₁ = x tan θ) y Eᵧ con sustitución algebraica (u = x² + y₁²):",
        `E_{1x} = \\dfrac{kQ_1}{x\\sqrt{x^2+L_1^2}},\\qquad E_{1y} = -\\dfrac{kQ_1}{L_1}\\left(\\dfrac{1}{x} - \\dfrac{1}{\\sqrt{x^2+L_1^2}}\\right)`),
      paso("5. Sustitución en P", `P está en x = ${Formato.num(x, 3, "m")}.`,
        `\\sqrt{x^2+L_1^2} = ${T(raiz)}\\,\\text{m},\\quad E_{1x} = \\dfrac{(${kTex})(${T(Q1)})}{(${T(x)})(${T(raiz)})},\\quad E_{1y} = -\\dfrac{(${kTex})(${T(Q1)})}{${T(L1)}}\\left(\\dfrac{1}{${T(x)}} - \\dfrac{1}{${T(raiz)}}\\right)`),
      paso("6. Resultado", "", `\\boxed{\\vec{E}_1 = ${VEC(E, "N/C")}}`),
      paso("7. Interpretación", "La componente vertical es negativa: toda la barra 1 está por encima de la barra 2, así que el campo empuja hacia abajo y hacia la derecha. Al alejarse (x grande), Eᵧ se hace pequeña frente a Eₓ.", ""),
    ];
  }

  cotas() { return [{ a: new Vector2(0, 0), b: new Vector2(this.p.d, 0), etiqueta: `d = ${Formato.num(this.p.d, 3, "m")}`, desplazamiento: -0.3 }]; }
  limites() { const t = Math.max(this.p.d + this.p.L2, this.p.L1) + 0.8; return { xmin: -0.8, xmax: t, ymin: -0.9, ymax: this.p.L1 + 0.5 }; }
}

/* ---------------------------------------------------------
   3.5 Anillo uniformemente cargado (documento "El Anillo Cargado").
   Carga de prueba q en (z, y): sobre el eje si y = 0.
   --------------------------------------------------------- */
class SimulacionAnillo extends SimulacionDeCampo {
  anillo() { return new AnilloCargado(Vector2.cero(), this.p.R, this.p.Q, this.p.N); }
  fuentes() { return [this.anillo()]; }
  get puntoP() { return new Vector2(this.p.z, this.p.y); }
  get enEje() { return Math.abs(this.p.y) < 1e-9; }

  validarFisica(c) {
    const e = [];
    if (!Number.isInteger(c.N)) e.push("La cantidad de segmentos debe ser un número entero.");
    if (Math.hypot(c.z, Math.abs(c.y) - c.R) < 0.02) e.push("La carga de prueba no puede estar sobre el anillo.");
    return e;
  }

  /** Fuerza sobre la carga de prueba: F = q·E (E calculado con N segmentos). */
  calcularFuerza() { return this.calcularCampo(this.puntoP).escalar(this.p.q); }

  comparacion() {
    const P = this.puntoP, num = this.calcularCampo(P), exacto = this.anillo().campoExacto(P);
    const error = (num.restar(exacto).magnitud() / (exacto.magnitud() || 1)) * 100;
    return { num, exacto, error };
  }

  resultados() {
    const { num, exacto, error } = this.comparacion(), F = this.calcularFuerza();
    return [
      { etiqueta: `E numérico (N = ${this.p.N})`, valor: VECTXT(num, "N/C"), destacado: true },
      { etiqueta: this.enEje ? "E analítico (eje)" : "E exacto (integrales elípticas)", valor: VECTXT(exacto, "N/C") },
      { etiqueta: "Diferencia numérico vs exacto", valor: `${error < 1e-9 ? "≈ 0" : error.toPrecision(3)} %` },
      { etiqueta: "Fuerza sobre q", valor: VECTXT(F, "N") },
      { etiqueta: "|F|", valor: Formato.num(F.magnitud(), 3, "N") },
    ];
  }

  pasos() {
    const { R, Q, q, z, y, N } = this.p, k = CONSTANTES.k, { num, exacto, error } = this.comparacion(), F = this.calcularFuerza();
    const datos = paso("1. Datos", "Valores ilustrativos: el documento del anillo plantea el método sin valores numéricos.",
      `R = ${T(R)}\\,\\text{m},\\ Q = ${uC(Q)},\\ q = ${uC(q)},\\ \\text{posición de } q:\\ z = ${T(z)}\\,\\text{m},\\ \\rho = ${T(y)}\\,\\text{m},\\ N = ${N}`);
    const numerico = paso("Método numérico (discretización)", `El anillo se divide en N = ${N} puntos con carga qᵢ = Q/N y se suma la ley de Coulomb vectorial. Aunque se programe así, el anillo es una distribución continua de carga.`,
      `q_i = \\dfrac{Q}{N} = ${T(Q / N)}\\,\\text{C},\\qquad \\vec{E} = \\sum_{i=1}^{N} \\dfrac{k\\,q_i\\,(\\vec{r}-\\vec{r}_i)}{|\\vec{r}-\\vec{r}_i|^3} = ${VEC(num, "N/C")}`);
    if (this.enEje) {
      const den = (R * R + z * z) ** 1.5;
      return [datos,
        paso("2. Fórmula (sobre el eje)", "Las componentes radiales se cancelan por simetría; solo queda la componente a lo largo del eje.", `E_z = \\dfrac{k\\,Q\\,z}{(R^2+z^2)^{3/2}}`),
        paso("3. Sustitución", "", `E_z = \\dfrac{(${kTex})(${T(Q)})(${T(z)})}{(${T(R * R)} + ${T(z * z)})^{3/2}} = \\dfrac{${T(k * Q * z)}}{${T(den)}}`),
        paso("4. Resultado analítico", "", `\\boxed{E_z = ${T(exacto.x)}\\ \\text{N/C}}`),
        { ...numerico, titulo: "5. Comprobación numérica" },
        paso("6. Fuerza sobre la carga de prueba", "", `\\vec{F} = q\\,\\vec{E} = (${T(q)})(${T(exacto.x)})\\,\\hat{i} = ${T(F.x)}\\,\\hat{i}\\ \\text{N}`),
        paso("7. Interpretación", `Sobre el eje la suma numérica coincide con la fórmula (diferencia ${error.toPrecision(2)} %), porque todos los puntos del anillo están a la misma distancia de q. El campo es nulo en el centro (z = 0) y máximo en z = R/√2 = ${Formato.num(R / Math.SQRT2, 3, "m")}.`, ""),
      ];
    }
    return [datos,
      paso("2. Fuera del eje", "Ya no hay cancelación completa: el campo tiene componente axial (Ez) y radial (Eρ). La solución analítica requiere integrales elípticas completas K(m) y E(m).",
        `m = \\dfrac{4R\\rho}{(R+\\rho)^2+z^2},\\quad E_z = \\dfrac{2kQ\\,z\\,E(m)}{\\pi\\,\\alpha^2\\beta},\\quad E_\\rho = \\dfrac{kQ}{\\pi\\rho\\beta}\\left[K(m) - \\dfrac{R^2-\\rho^2+z^2}{\\alpha^2}E(m)\\right]`),
      paso("3. Resultado exacto", "Con α² = (R − ρ)² + z² y β = √((R + ρ)² + z²):", `\\vec{E}_{\\text{exacto}} = ${VEC(exacto, "N/C")}`),
      { ...numerico, titulo: "4. Método numérico" },
      paso("5. Error de la aproximación", "Aumenta N para ver cómo el resultado numérico se acerca al exacto.", `\\text{error} = \\dfrac{|\\vec{E}_{num}-\\vec{E}_{exacto}|}{|\\vec{E}_{exacto}|}\\times100 = ${T(error, 3)}\\,\\%`),
      paso("6. Fuerza sobre la carga de prueba", "", `\\vec{F} = q\\,\\vec{E} = ${VEC(F, "N")}`),
      paso("7. Interpretación", "Cerca del anillo el error de la discretización crece, porque la carga de prueba \"ve\" los puntos individuales. Lejos, el anillo se comporta como una carga puntual.", ""),
    ];
  }

  escena() {
    const an = this.anillo(), P = this.puntoP, E = this.calcularCampo(P), F = this.calcularFuerza();
    return {
      ejes: [{ a: new Vector2(-4 * this.p.R, 0), b: new Vector2(4 * this.p.R, 0), etiqueta: "eje del anillo (z)" }],
      anillos: [{ centro: an.centro, radio: an.radio, q: this.p.Q, nodos: an.nodosProyectados(), etiqueta: `Q = ${Formato.num(this.p.Q * 1e6, 3)} μC` }],
      cargas: [{ pos: P, q: this.p.q, etiqueta: `q = ${Formato.num(this.p.q * 1e6, 3)} μC`, pequena: true }],
      vectores: [
        { origen: P, valor: E, color: "campo", etiqueta: "E", grupo: "E" },
        { origen: P, valor: F, color: "fuerza", etiqueta: "F = qE", grupo: "F", fijo: 55, desplazamientoPx: { x: 0, y: 16 } },
      ],
    };
  }

  arrastrables() { return [{ id: "q", pos: this.puntoP, alMover: (pos) => ({ z: +pos.x.toFixed(2), y: Math.abs(pos.y) < 0.04 ? 0 : +pos.y.toFixed(2) }) }]; }

  limites() { const m = Math.max(2.5 * this.p.R, Math.abs(this.p.z) + 0.5, Math.abs(this.p.y) + 0.5); return { xmin: -m, xmax: m, ymin: -m * 0.7, ymax: m * 0.7 }; }

  grafica() {
    const an = this.anillo(), R = this.p.R, zmax = Math.max(3 * R, Math.abs(this.p.z) * 1.3);
    const exacta = [], numerica = [];
    for (let i = 0; i <= 160; i++) {
      const z = -zmax + (2 * zmax * i) / 160, P = new Vector2(z, this.p.y);
      exacta.push({ x: z, y: an.campoExacto(P).x });
      if (i % 8 === 0) numerica.push({ x: z, y: an.calcularCampo(P).x });
    }
    return {
      titulo: this.enEje ? "E_z sobre el eje" : `E_z a la altura ρ = ${Formato.num(this.p.y, 2)} m`, ejeX: "z (m)", ejeY: "E_z (N/C)",
      series: [{ puntos: exacta, nombre: "exacta" }, { puntos: numerica, nombre: `numérica (N=${this.p.N})`, soloPuntos: true }],
      marcador: { x: this.p.z, y: this.calcularCampo(this.puntoP).x },
    };
  }
}
