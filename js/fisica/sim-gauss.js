/* =========================================================
   BEYOND PHYSICS — Tema 4: Ley de Gauss
   AMPLIACIONES EDUCATIVAS (no son ejercicios del material).
   SimulacionGauss es abstracta; cada geometría implementa:
     cargaEncerrada(), areaGaussiana(), calcularCampo(punto),
     campoEnSuperficie() y sus pasos.
   ========================================================= */
"use strict";

class SimulacionGauss extends SimulacionFisica {
  constructor(config) {
    super(config);
    if (new.target === SimulacionGauss) throw new TypeError("SimulacionGauss es abstracta.");
  }
  cargaEncerrada() { throw new Error("implementar cargaEncerrada()"); }
  /** Flujo según la ley de Gauss: Φ = Q_enc / ε₀ (igual para todas las geometrías). */
  flujo() { return this.cargaEncerrada() / CONSTANTES.epsilon0; }

  resultados() {
    return [
      { etiqueta: "Carga encerrada", valor: Formato.num(this.cargaEncerrada(), 3, "C") },
      { etiqueta: "Flujo Φ = Q_enc/ε₀", valor: Formato.num(this.flujo(), 3, "N·m²/C"), destacado: true },
      ...this.resultadosPropios(),
    ];
  }
  resultadosPropios() { return []; }
}

/* ---- 4.1 Carga puntual dentro (o fuera) de una esfera gaussiana ---- */
class GaussCargaPuntual extends SimulacionGauss {
  carga() { return new CargaPuntual(new Vector2(this.p.x0, 0), this.p.q); }
  calcularCampo(punto) { return this.carga().calcularCampo(punto); }
  distanciaMinima(punto) { return this.carga().distanciaA(punto); }
  semillasLineas() { return this.p.q > 0 ? this.carga().semillasLineas(16) : []; }
  semillasLineasNegativas() { return this.p.q < 0 ? this.carga().semillasLineas(16) : []; }
  get dentro() { return Math.abs(this.p.x0) < this.p.rg; }

  validarFisica(c) {
    return Math.abs(Math.abs(c.x0) - c.rg) < 0.02 ? ["La carga no puede estar justo sobre la superficie gaussiana."] : [];
  }
  cargaEncerrada() { return this.dentro ? this.p.q : 0; }

  /** Flujo calculado sumando E·n dA sobre la esfera (comprobación independiente de la ley). */
  flujoNumerico() {
    const R = this.p.rg, x0 = this.p.x0, kq = CONSTANTES.k * this.p.q;
    return Numerico.simpson((th) => {
      const r2 = R * R + x0 * x0 - 2 * R * x0 * Math.cos(th);
      return ((kq * (R - x0 * Math.cos(th))) / r2 ** 1.5) * 2 * Math.PI * R * R * Math.sin(th);
    }, 0, Math.PI, 4000);
  }

  resultadosPropios() {
    const out = [{ etiqueta: "Flujo calculado (∮E·dA numérica)", valor: Formato.num(this.flujoNumerico(), 4, "N·m²/C") }];
    if (Math.abs(this.p.x0) < 1e-9) out.push({ etiqueta: "E en la superficie", valor: Formato.num((CONSTANTES.k * Math.abs(this.p.q)) / this.p.rg ** 2, 3, "N/C") });
    return out;
  }

  pasos() {
    const { q, rg, x0 } = this.p, centrada = Math.abs(x0) < 1e-9;
    return [
      paso("1. Datos (ampliación educativa)", "", `q = ${T(q * 1e9)}\\,\\text{nC},\\quad r_{\\text{gauss}} = ${T(rg)}\\,\\text{m},\\quad \\text{posición de la carga: } x_0 = ${T(x0)}\\,\\text{m}`),
      paso("2. Ley de Gauss", "", `\\oint \\vec{E}\\cdot d\\vec{A} = \\dfrac{Q_{\\text{enc}}}{\\varepsilon_0}`),
      paso("3. Carga encerrada", this.dentro ? "La carga está dentro de la esfera." : "La carga está fuera: sus líneas entran por un lado y salen por el otro.",
        `Q_{\\text{enc}} = ${this.dentro ? T(q) + "\\,\\text{C}" : "0"}`),
      paso("4. Flujo", "", `\\Phi = \\dfrac{${this.dentro ? T(q) : "0"}}{8.854\\times10^{-12}} = \\boxed{${T(this.flujo())}\\ \\text{N}\\cdot\\text{m}^2/\\text{C}}`),
      paso("5. Comprobación numérica", "Sumamos E·n dA sobre toda la esfera con la regla de Simpson (sin usar la ley de Gauss). La pequeña diferencia (≈ 0.03 %) se debe a que k = 8.99 × 10⁹ es un valor redondeado de 1/(4πε₀).", `\\oint \\vec{E}\\cdot d\\vec{A} \\approx ${T(this.flujoNumerico(), 4)}\\ \\text{N}\\cdot\\text{m}^2/\\text{C}`),
      centrada
        ? paso("6. Campo con simetría", "Con la carga en el centro, E es igual en toda la esfera y perpendicular a ella:", `E\\,(4\\pi r^2) = \\dfrac{q}{\\varepsilon_0}\\ \\Rightarrow\\ E = \\dfrac{kq}{r^2} = ${T((CONSTANTES.k * Math.abs(q)) / rg ** 2)}\\ \\text{N/C}`)
        : paso("6. Sin simetría", "Con la carga desplazada, E cambia de un punto a otro de la superficie, pero el flujo total sigue siendo el mismo. Por eso Gauss solo permite despejar E cuando hay simetría.", ""),
      paso("7. Interpretación", "El flujo no depende del radio de la esfera ni de dónde esté la carga, siempre que esté dentro. Si la sacas, el flujo neto es cero.", ""),
    ];
  }

  escena() {
    const C = this.carga();
    return {
      superficies: [{ tipo: "circulo", centro: Vector2.cero(), radio: this.p.rg, etiqueta: "superficie gaussiana" }],
      cargas: [{ pos: C.posicion, q: this.p.q, etiqueta: `q = ${Formato.num(this.p.q * 1e9, 3)} nC` }],
      vectores: Array.from({ length: 12 }, (_, i) => { const p = Vector2.desdeAngulo((i * Math.PI) / 6, this.p.rg); return { origen: p, valor: C.calcularCampo(p), color: "suave", grupo: "E" }; }),
    };
  }
  arrastrables() { return [{ id: "q", pos: new Vector2(this.p.x0, 0), alMover: (pos) => ({ x0: +pos.x.toFixed(2) }) }]; }
  limites() { const m = Math.max(this.p.rg, Math.abs(this.p.x0)) * 1.8; return { xmin: -m, xmax: m, ymin: -m * 0.75, ymax: m * 0.75 }; }
}

/* ---- 4.2 Esfera aislante con carga uniforme ---- */
class GaussEsfera extends SimulacionGauss {
  campoRadial(r) {
    const { Q, R } = this.p, k = CONSTANTES.k;
    return r < R ? (k * Q * r) / R ** 3 : (k * Q) / (r * r);
  }
  calcularCampo(punto) { const r = punto.magnitud(); return r < 1e-9 ? Vector2.cero() : punto.unitario().escalar(this.campoRadial(r)); }
  distanciaMinima() { return 1; }
  semillasLineas() { return this.p.Q > 0 ? Array.from({ length: 16 }, (_, i) => Vector2.desdeAngulo((i * Math.PI) / 8, this.p.R)) : []; }
  semillasLineasNegativas() { return this.p.Q < 0 ? Array.from({ length: 16 }, (_, i) => Vector2.desdeAngulo((i * Math.PI) / 8, this.p.R)) : []; }
  cargaEncerrada() { const { Q, R, r } = this.p; return r < R ? Q * (r / R) ** 3 : Q; }
  resultadosPropios() { return [{ etiqueta: "E en r", valor: Formato.num(this.campoRadial(this.p.r), 3, "N/C") }, { etiqueta: "Región", valor: this.p.r < this.p.R ? "Dentro de la esfera" : "Fuera de la esfera" }]; }

  pasos() {
    const { Q, R, r } = this.p, dentro = r < R, E = this.campoRadial(r);
    return [
      paso("1. Datos (ampliación educativa)", "Esfera aislante con carga distribuida uniformemente en su volumen.", `Q = ${uC(Q)},\\quad R = ${T(R)}\\,\\text{m},\\quad r = ${T(r)}\\,\\text{m}`),
      paso("2. Superficie gaussiana", "Una esfera concéntrica de radio r: por simetría, E es radial y tiene el mismo valor en toda ella.", `\\oint \\vec{E}\\cdot d\\vec{A} = E\\,(4\\pi r^2)`),
      paso("3. Carga encerrada", dentro ? "Dentro de la esfera solo se encierra una fracción de la carga (proporcional al volumen)." : "Fuera, se encierra toda la carga.",
        dentro ? `Q_{\\text{enc}} = Q\\left(\\dfrac{r}{R}\\right)^3 = ${T(this.cargaEncerrada())}\\,\\text{C}` : `Q_{\\text{enc}} = Q = ${T(Q)}\\,\\text{C}`),
      paso("4. Despeje del campo", "", dentro ? `E = \\dfrac{kQ\\,r}{R^3}` : `E = \\dfrac{kQ}{r^2}`),
      paso("5. Resultado", "", `\\boxed{E = ${T(E)}\\ \\text{N/C}}`),
      paso("6. Interpretación", "Dentro, el campo crece linealmente con r; fuera, disminuye como 1/r², igual que el de una carga puntual. El máximo está en la superficie (r = R).", ""),
    ];
  }
  escena() {
    const r = this.p.r, punto = new Vector2(r, 0);
    return {
      esferas: [{ centro: Vector2.cero(), radio: this.p.R, q: this.p.Q, etiqueta: `Q = ${Formato.num(this.p.Q * 1e6, 3)} μC` }],
      superficies: [{ tipo: "circulo", centro: Vector2.cero(), radio: r, etiqueta: "gaussiana (radio r)" }],
      puntos: [{ pos: punto, etiqueta: "r" }],
      vectores: [{ origen: punto, valor: this.calcularCampo(punto), color: "campo", etiqueta: "E", grupo: "E" }],
    };
  }
  arrastrables() { return [{ id: "r", pos: new Vector2(this.p.r, 0), alMover: (pos) => ({ r: Math.max(0.01, +pos.magnitud().toFixed(2)) }) }]; }
  limites() { const m = Math.max(this.p.R * 2.2, this.p.r * 1.3); return { xmin: -m, xmax: m, ymin: -m * 0.7, ymax: m * 0.7 }; }
  grafica() {
    const rmax = Math.max(3 * this.p.R, this.p.r * 1.2);
    const puntos = Array.from({ length: 161 }, (_, i) => { const r = (i * rmax) / 160; return { x: r, y: this.campoRadial(r) }; });
    return { titulo: "E(r) de la esfera uniforme", ejeX: "r (m)", ejeY: "E (N/C)", series: [{ puntos }], marcador: { x: this.p.r, y: this.campoRadial(this.p.r) }, lineaVertical: { x: this.p.R, etiqueta: "R" } };
  }
}

/* ---- 4.3 Línea infinita (cilindro gaussiano) ---- */
class GaussLinea extends SimulacionGauss {
  campoRadial(r) { return this.p.lambda / (2 * Math.PI * CONSTANTES.epsilon0 * r); }
  calcularCampo(punto) { const r = Math.abs(punto.y); return r < 1e-9 ? Vector2.cero() : new Vector2(0, Math.sign(punto.y) * this.campoRadial(r)); }
  distanciaMinima(punto) { return Math.abs(punto.y); }
  semillasLineas() { return this.p.lambda > 0 ? Array.from({ length: 18 }, (_, i) => new Vector2(-4 + i * 0.47, (i % 2 ? 1 : -1) * 0.02)) : []; }
  semillasLineasNegativas() { return this.p.lambda < 0 ? Array.from({ length: 18 }, (_, i) => new Vector2(-4 + i * 0.47, (i % 2 ? 1 : -1) * 0.02)) : []; }
  cargaEncerrada() { return this.p.lambda * this.p.largo; }
  resultadosPropios() { return [{ etiqueta: "E a la distancia r", valor: Formato.num(this.campoRadial(this.p.r), 3, "N/C") }]; }
  pasos() {
    const { lambda, r, largo } = this.p, E = this.campoRadial(r);
    return [
      paso("1. Datos (ampliación educativa)", "", `\\lambda = ${T(lambda * 1e6)}\\,\\mu\\text{C/m},\\quad r = ${T(r)}\\,\\text{m},\\quad \\ell = ${T(largo)}\\,\\text{m (largo del cilindro)}`),
      paso("2. Superficie gaussiana", "Un cilindro coaxial de radio r y largo ℓ. Por las tapas no pasa flujo (E es paralelo a ellas); solo cuenta la superficie lateral.", `\\oint \\vec{E}\\cdot d\\vec{A} = E\\,(2\\pi r\\,\\ell)`),
      paso("3. Carga encerrada", "", `Q_{\\text{enc}} = \\lambda\\,\\ell = ${T(this.cargaEncerrada())}\\,\\text{C}`),
      paso("4. Despeje", "", `E\\,(2\\pi r\\ell) = \\dfrac{\\lambda\\ell}{\\varepsilon_0}\\ \\Rightarrow\\ E = \\dfrac{\\lambda}{2\\pi\\varepsilon_0 r} = \\dfrac{${T(lambda)}}{2\\pi(8.854\\times10^{-12})(${T(r)})}`),
      paso("5. Resultado", "", `\\boxed{E = ${T(E)}\\ \\text{N/C}}`),
      paso("6. Interpretación", "El largo ℓ del cilindro se cancela: el campo solo depende de la distancia a la línea y disminuye como 1/r (más lento que el de una carga puntual).", ""),
    ];
  }
  escena() {
    const r = this.p.r, P = new Vector2(0, r);
    return {
      lineasCarga: [{ a: new Vector2(-5, 0), b: new Vector2(5, 0), q: this.p.lambda, etiqueta: `λ = ${Formato.num(this.p.lambda * 1e6, 3)} μC/m` }],
      superficies: [{ tipo: "rect", min: new Vector2(-this.p.largo / 2, -r), max: new Vector2(this.p.largo / 2, r), etiqueta: "cilindro gaussiano" }],
      puntos: [{ pos: P, etiqueta: "P" }],
      vectores: [{ origen: P, valor: this.calcularCampo(P), color: "campo", etiqueta: "E", grupo: "E" }],
    };
  }
  arrastrables() { return [{ id: "r", pos: new Vector2(0, this.p.r), alMover: (pos) => ({ r: Math.max(0.05, +Math.abs(pos.y).toFixed(2)) }) }]; }
  limites() { const m = Math.max(this.p.r * 2, 1.5); return { xmin: -m * 1.6, xmax: m * 1.6, ymin: -m, ymax: m }; }
  grafica() {
    const puntos = Array.from({ length: 150 }, (_, i) => { const r = 0.05 + (i * 3) / 149; return { x: r, y: this.campoRadial(r) }; });
    return { titulo: "E(r) de la línea infinita", ejeX: "r (m)", ejeY: "E (N/C)", series: [{ puntos }], marcador: { x: this.p.r, y: this.campoRadial(this.p.r) } };
  }
}

/* ---- 4.4 Lámina infinita (caja o "pastillero" gaussiano) ---- */
class GaussLamina extends SimulacionGauss {
  get campo() { return this.p.sigma / (2 * CONSTANTES.epsilon0); }
  calcularCampo(punto) { return Math.abs(punto.x) < 1e-9 ? Vector2.cero() : new Vector2(Math.sign(punto.x) * this.campo, 0); }
  distanciaMinima(punto) { return Math.abs(punto.x); }
  semillasLineas() { return this.p.sigma > 0 ? Array.from({ length: 14 }, (_, i) => new Vector2((i % 2 ? 1 : -1) * 0.02, -3 + i * 0.46)) : []; }
  semillasLineasNegativas() { return this.p.sigma < 0 ? Array.from({ length: 14 }, (_, i) => new Vector2((i % 2 ? 1 : -1) * 0.02, -3 + i * 0.46)) : []; }
  cargaEncerrada() { return this.p.sigma * this.p.area; }
  resultadosPropios() { return [{ etiqueta: "E (a cualquier distancia)", valor: Formato.num(this.campo, 3, "N/C") }]; }
  pasos() {
    const { sigma, h, area } = this.p;
    return [
      paso("1. Datos (ampliación educativa)", "", `\\sigma = ${T(sigma * 1e6)}\\,\\mu\\text{C/m}^2,\\quad A = ${T(area)}\\,\\text{m}^2,\\quad h = ${T(h)}\\,\\text{m}`),
      paso("2. Superficie gaussiana", "Una caja que atraviesa la lámina, con tapas de área A a una distancia h a cada lado. Solo hay flujo por las dos tapas.", `\\oint \\vec{E}\\cdot d\\vec{A} = 2\\,E\\,A`),
      paso("3. Carga encerrada", "", `Q_{\\text{enc}} = \\sigma A = ${T(this.cargaEncerrada())}\\,\\text{C}`),
      paso("4. Despeje", "", `2EA = \\dfrac{\\sigma A}{\\varepsilon_0}\\ \\Rightarrow\\ E = \\dfrac{\\sigma}{2\\varepsilon_0} = \\dfrac{${T(sigma)}}{2(8.854\\times10^{-12})}`),
      paso("5. Resultado", "", `\\boxed{E = ${T(this.campo)}\\ \\text{N/C}}`),
      paso("6. Interpretación", "El campo NO depende de la distancia h: una lámina muy grande produce un campo uniforme. Dos láminas con cargas opuestas forman un capacitor (tema 6).", ""),
    ];
  }
  escena() {
    const { h, area } = this.p, lado = Math.sqrt(area) / 2, P = new Vector2(h, 0);
    return {
      lineasCarga: [{ a: new Vector2(0, -4), b: new Vector2(0, 4), q: this.p.sigma, etiqueta: `σ = ${Formato.num(this.p.sigma * 1e6, 3)} μC/m²` }],
      superficies: [{ tipo: "rect", min: new Vector2(-h, -lado), max: new Vector2(h, lado), etiqueta: "caja gaussiana" }],
      puntos: [{ pos: P, etiqueta: "P" }],
      vectores: [{ origen: P, valor: this.calcularCampo(P), color: "campo", etiqueta: "E", grupo: "E" }, { origen: new Vector2(-h, 0), valor: this.calcularCampo(new Vector2(-h, 0)), color: "campo", grupo: "E" }],
    };
  }
  arrastrables() { return [{ id: "h", pos: new Vector2(this.p.h, 0), alMover: (pos) => ({ h: Math.max(0.05, +Math.abs(pos.x).toFixed(2)) }) }]; }
  limites() { const m = Math.max(this.p.h * 1.8, 1.6); return { xmin: -m, xmax: m, ymin: -m * 0.7, ymax: m * 0.7 }; }
}

/* ---- 3.1 Flujo de un campo uniforme a través de una superficie plana ----
   Φ = E·A·cos θ, con θ el ángulo entre E y la normal n.
   La superficie se ve "de canto" (como un segmento de lado ℓ = √A). */
class SimulacionFlujoPlano extends SimulacionFisica {
  get theta() { return (this.p.theta * Math.PI) / 180; }
  get lado() { return Math.sqrt(this.p.A); }
  flujo() { return this.p.E * this.p.A * Math.cos(this.theta); }
  areaEfectiva() { return this.p.A * Math.cos(this.theta); }
  normal() { return Vector2.desdeAngulo(this.theta, 1); }

  resultados() {
    const F = this.flujo();
    return [
      { etiqueta: "Flujo Φ = E·A·cos θ", valor: Formato.num(Math.abs(F) < 1e-12 ? 0 : F, 3, "N·m²/C"), destacado: true },
      { etiqueta: "Área \"de frente\" A cos θ", valor: Formato.num(Math.abs(this.areaEfectiva()) < 1e-12 ? 0 : this.areaEfectiva(), 3, "m²") },
      { etiqueta: "cos θ", valor: Formato.decimal(Math.cos(this.theta), 3) },
      { etiqueta: "Lectura", valor: Math.abs(Math.cos(this.theta)) < 1e-9 ? "Las líneas pasan rozando: flujo nulo" : F > 0 ? "Las líneas atraviesan en el sentido de la normal" : "Las líneas atraviesan en contra de la normal (flujo negativo)" },
    ];
  }

  pasos() {
    const { E, A, theta } = this.p, c = Math.cos(this.theta), F = this.flujo();
    return [
      paso("1. Datos", "Campo uniforme horizontal y una superficie plana de área A.", `E = ${T(E)}\\ \\text{N/C},\\quad A = ${T(A)}\\ \\text{m}^2,\\quad \\theta = ${T(theta)}^{\\circ}`),
      paso("2. Fórmula", "Flujo de un campo uniforme a través de una superficie plana:", `\\Phi_E = \\vec{E}\\cdot\\vec{A} = E\\,A\\cos\\theta`),
      paso("3. Por qué el coseno", "Solo cuenta la parte del área que queda \"de frente\" al campo: A cos θ. Es como la lluvia: un paraguas inclinado recoge menos gotas.", "", "justificacion"),
      paso("4. Sustitución", "", `\\Phi_E = (${T(E)})(${T(A)})\\cos(${T(theta)}^{\\circ}) = (${T(E * A)})(${Formato.decimal(c, 4)})`),
      paso("5. Resultado", "", `\\boxed{\\Phi_E = ${T(Math.abs(F) < 1e-12 ? 0 : F)}\\ \\text{N}\\cdot\\text{m}^2/\\text{C}}`),
      paso("6. Interpretación física", "El flujo mide cuántas líneas de campo atraviesan la superficie. Es máximo con la superficie de frente (θ = 0°), cero cuando las líneas pasan rozando (θ = 90°) y negativo si atraviesan en contra de la normal (θ > 90°).", ""),
    ];
  }

  escena() {
    const n = this.normal(), u = n.perpendicular(), h = this.lado / 2, a = u.escalar(h), b = u.escalar(-h);
    const lineas = [];
    for (let y = -1.35; y <= 1.36; y += 0.18) lineas.push({ a: new Vector2(-2.3, y), b: new Vector2(2.3, y) });
    const yTop = Math.max(a.y, b.y), yBot = Math.min(a.y, b.y);
    return {
      lineasCampo: lineas,
      barras: [{ a, b, q: 0, etiqueta: `A = ${Formato.num(this.p.A, 3, "m²")}` }],
      vectores: [
        { origen: Vector2.cero(), valor: n, color: "componente", etiqueta: "normal n", grupo: "n", fijo: 70 },
        { origen: new Vector2(-2, 1.25), valor: new Vector2(1, 0), color: "campo", etiqueta: `E = ${Formato.num(this.p.E, 3, "N/C")}`, grupo: "E", fijo: 60 },
      ],
      cotas: Math.abs(yTop - yBot) > 0.02 ? [{ a: new Vector2(1.0, yBot), b: new Vector2(1.0, yTop), etiqueta: "A cos θ (de frente)", discontinua: true }] : [],
      textos: [{ pos: new Vector2(0, -1.45), texto: `θ = ${Formato.decimal(this.p.theta, 0)}°   Φ = ${Formato.num(Math.abs(this.flujo()) < 1e-12 ? 0 : this.flujo(), 3, "N·m²/C")}` }],
    };
  }

  /** Se arrastra el extremo de la superficie: girarla cambia el ángulo θ entre E y la normal n. */
  arrastrables() {
    const extremo = this.normal().perpendicular().escalar(this.lado / 2);
    return [{ id: "borde", pos: extremo, alMover: (pos) => ({ theta: Math.min(180, Math.abs(Math.round((Math.atan2(pos.x, -pos.y) * 180) / Math.PI))) }) }];
  }
  limites() { return { xmin: -2.4, xmax: 2.4, ymin: -1.6, ymax: 1.6 }; }

  grafica() {
    const puntos = Array.from({ length: 181 }, (_, i) => ({ x: i, y: this.p.E * this.p.A * Math.cos((i * Math.PI) / 180) }));
    return { titulo: "Flujo contra ángulo θ", ejeX: "θ (°)", ejeY: "Φ (N·m²/C)", series: [{ puntos }], marcador: { x: this.p.theta, y: this.flujo() } };
  }
}
