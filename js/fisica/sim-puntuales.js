/* =========================================================
   BEYOND PHYSICS — Temas 1 y 2: Ley de Coulomb y cargas puntuales
   ========================================================= */
"use strict";

const uC = (q) => `${T(q * 1e6)}\\,\\mu\\text{C}`;

/* ---------------------------------------------------------
   TEMA 1 — SimulacionCoulomb
   q₁ fija en el origen y q₂ sobre el eje x a una distancia r.
   Ejercicio del material: q₁ = +4 μC, q₂ = −2 μC, r = 0.30 m → F ≈ 0.799 N.
   --------------------------------------------------------- */
class SimulacionCoulomb extends SimulacionDeCampo {
  posicion1() { return Vector2.cero(); }
  posicion2() { return new Vector2(this.p.r, 0); }

  fuentes() {
    return [new CargaPuntual(this.posicion1(), this.p.q1), new CargaPuntual(this.posicion2(), this.p.q2)];
  }

  validarFisica(c) {
    const e = [];
    if (c.r <= 0) e.push("La distancia r debe ser mayor que cero.");
    return e;
  }

  /** Fuerza que q₁ ejerce sobre q₂ (vector, N). Por la 3.ª ley, sobre q₁ actúa la opuesta. */
  calcularFuerza() {
    return new CargaPuntual(this.posicion1(), this.p.q1).fuerzaSobre(this.p.q2, this.posicion2());
  }

  get magnitud() { return (CONSTANTES.k * Math.abs(this.p.q1 * this.p.q2)) / this.p.r ** 2; }
  get esAtraccion() { return this.p.q1 * this.p.q2 < 0; }

  resultados() {
    const F = this.calcularFuerza();
    return [
      { etiqueta: "Fuerza |F|", valor: Formato.num(this.magnitud, 3, "N"), destacado: true },
      { etiqueta: "Tipo", valor: this.magnitud === 0 ? "Sin interacción (una carga es 0)" : this.esAtraccion ? "Atracción" : "Repulsión" },
      { etiqueta: "F sobre q₂ (eje x)", valor: Formato.num(F.x, 3, "N") },
      { etiqueta: "F sobre q₁ (eje x)", valor: Formato.num(-F.x, 3, "N") },
    ];
  }

  pasos() {
    const { q1, q2, r } = this.p, k = CONSTANTES.k;
    const num = k * Math.abs(q1 * q2), F = this.magnitud;
    return [
      paso("1. Datos del ejercicio", "Convertimos todo al Sistema Internacional (1 μC = 10⁻⁶ C).",
        `q_1 = ${uC(q1)} = ${T(q1)}\\,\\text{C},\\quad q_2 = ${uC(q2)} = ${T(q2)}\\,\\text{C},\\quad r = ${T(r)}\\,\\text{m}`),
      paso("2. Fórmula", "Ley de Coulomb para la magnitud de la fuerza entre dos cargas puntuales.",
        `F = k\\,\\dfrac{|q_1\\,q_2|}{r^2},\\qquad k = 8.99\\times10^{9}\\ \\text{N}\\cdot\\text{m}^2/\\text{C}^2`),
      paso("3. Procedimiento", "Usamos los valores absolutos de las cargas: el signo solo indica si la fuerza es de atracción o de repulsión.", ""),
      paso("4. Sustitución", "", `F = \\dfrac{(8.99\\times10^{9})\\,(${T(Math.abs(q1))})\\,(${T(Math.abs(q2))})}{(${T(r)})^2}`),
      paso("5. Operaciones", "Calculamos numerador y denominador por separado.",
        `F = \\dfrac{${T(num)}\\ \\text{N}\\cdot\\text{m}^2}{${T(r * r)}\\ \\text{m}^2}`),
      paso("6. Resultado", "", `\\boxed{F \\approx ${T(F)}\\ \\text{N}}`),
      paso("7. Interpretación física",
        (this.magnitud === 0 ? "Una de las cargas vale cero: no hay fuerza eléctrica. " : `Las cargas tienen signos ${this.esAtraccion ? "opuestos, así que la fuerza es de <b>atracción</b>" : "iguales, así que la fuerza es de <b>repulsión</b>"}. `) +
        "Ambas cargas sienten la misma magnitud de fuerza en sentidos opuestos (3.ª ley de Newton). Si duplicas la distancia, la fuerza se reduce a la cuarta parte.", ""),
    ];
  }

  escena() {
    const F = this.calcularFuerza(), a = this.posicion1(), b = this.posicion2();
    return {
      cargas: [
        { pos: a, q: this.p.q1, etiqueta: `q₁ = ${Formato.num(this.p.q1 * 1e6, 3)} μC` },
        { pos: b, q: this.p.q2, etiqueta: `q₂ = ${Formato.num(this.p.q2 * 1e6, 3)} μC` },
      ],
      vectores: [
        { origen: b, valor: F, color: "fuerza", etiqueta: "F₁₂", grupo: "F", maxMundo: 0.42 * this.p.r },
        { origen: a, valor: F.escalar(-1), color: "fuerza", etiqueta: "F₂₁", grupo: "F", maxMundo: 0.42 * this.p.r },
      ],
      cotas: [{ a, b, etiqueta: `r = ${Formato.num(this.p.r, 3, "m")}`, desplazamiento: -0.4 }],
    };
  }

  arrastrables() {
    return [{ id: "q2", pos: this.posicion2(), alMover: (pos) => ({ r: Math.round(Math.max(0.01, pos.x) * 100) / 100 }) }];
  }

  limites() { const r = this.p.r; return { xmin: -0.6 * r, xmax: 1.6 * r, ymin: -0.7 * r, ymax: 0.7 * r }; }

  grafica() {
    const k = CONSTANTES.k * Math.abs(this.p.q1 * this.p.q2), rMax = Math.max(1, this.p.r * 2), r0 = Math.max(0.02, this.p.r * 0.4);
    const puntos = Array.from({ length: 120 }, (_, i) => { const r = r0 + (i * (rMax - r0)) / 119; return { x: r, y: k / r ** 2 }; });
    return { titulo: "Fuerza contra distancia", ejeX: "r (m)", ejeY: "F (N)", series: [{ puntos }], marcador: { x: this.p.r, y: this.magnitud } };
  }
}

/* ---------------------------------------------------------
   TEMA 2 — SimulacionCargaPuntual
   Una o varias cargas puntuales (agregar, eliminar y arrastrar).
   Calcula el campo en un punto P por superposición.
   --------------------------------------------------------- */
class SimulacionCargaPuntual extends SimulacionDeCampo {
  get seleccionada() { return Math.min(this.p.seleccion, this.p.cargas.length - 1); }

  fuentes() { return this.p.cargas.map((c) => new CargaPuntual(new Vector2(c.x, c.y), c.q)); }
  get puntoP() { return new Vector2(this.p.px, this.p.py); }

  // El parámetro "q" de la interfaz es el valor de la carga seleccionada
  obtenerVariables() { const v = super.obtenerVariables(); v.q = this.p.cargas[this.seleccionada].q; return v; }
  actualizarParametros(cambios) {
    if ("q" in cambios) {
      const cargas = copiaProfunda(this.p.cargas);
      cargas[this.seleccionada].q = cambios.q;
      const { q, ...resto } = cambios;
      return super.actualizarParametros({ ...resto, cargas });
    }
    return super.actualizarParametros(cambios);
  }

  /** "q" no se guarda aparte: es el valor de la carga seleccionada (se agrega antes de validar). */
  validarParametros(c) {
    const sel = c.cargas[Math.min(c.seleccion, c.cargas.length - 1)];
    return super.validarParametros({ ...c, q: sel ? sel.q : 0 });
  }

  validarFisica(c) {
    const e = [], P = new Vector2(c.px, c.py);
    if (c.cargas.length < 1) e.push("Debe haber al menos una carga.");
    if (c.cargas.length > 6) e.push("Como máximo 6 cargas para que el dibujo sea claro.");
    c.cargas.forEach((k, i) => {
      if (!Number.isFinite(k.q)) e.push(`La carga ${i + 1} debe ser un número.`);
      if (P.distanciaA(new Vector2(k.x, k.y)) < 0.05) e.push("El punto P no puede estar encima de una carga (el campo sería infinito).");
    });
    return e;
  }

  /** Acciones extra que la interfaz muestra como botones. */
  acciones() {
    return [
      { id: "positiva", etiqueta: "+ Agregar carga positiva", ejecutar: () => this.agregarCarga(+2e-6) },
      { id: "negativa", etiqueta: "− Agregar carga negativa", ejecutar: () => this.agregarCarga(-2e-6) },
      { id: "eliminar", etiqueta: "Eliminar carga seleccionada", ejecutar: () => this.eliminarCarga() },
    ];
  }
  agregarCarga(q) {
    const cargas = copiaProfunda(this.p.cargas);
    const angulo = cargas.length * 2.1;
    cargas.push({ x: +(0.7 * Math.cos(angulo)).toFixed(2), y: +(0.7 * Math.sin(angulo) - 0.2).toFixed(2), q });
    return super.actualizarParametros({ cargas, seleccion: cargas.length - 1 });
  }
  eliminarCarga() {
    if (this.p.cargas.length <= 1) return { ok: false, errores: ["Debe quedar al menos una carga."] };
    const cargas = copiaProfunda(this.p.cargas);
    cargas.splice(this.seleccionada, 1);
    return super.actualizarParametros({ cargas, seleccion: 0 });
  }

  contribuciones() {
    const P = this.puntoP;
    return this.fuentes().map((f) => ({ fuente: f, r: P.restar(f.posicion), E: f.calcularCampo(P) }));
  }

  resultados() {
    const E = this.calcularCampo(this.puntoP);
    return [
      { etiqueta: "|E| en P", valor: Formato.num(E.magnitud(), 3, "N/C"), destacado: true },
      { etiqueta: "Eₓ", valor: Formato.num(E.x, 3, "N/C") },
      { etiqueta: "Eᵧ", valor: Formato.num(E.y, 3, "N/C") },
      { etiqueta: "Dirección", valor: `${E.anguloGrados().toFixed(1)}° desde +x` },
      { etiqueta: "Cargas", valor: `${this.p.cargas.length}` },
    ];
  }

  pasos() {
    const P = this.puntoP, contrib = this.contribuciones(), E = this.calcularCampo(P);
    const lista = this.p.cargas.map((c, i) => `q_{${i + 1}} = ${uC(c.q)}\\ \\text{en}\\ (${T(c.x)},\\,${T(c.y)})\\,\\text{m}`).join(",\\quad ");
    const pasosCargas = contrib.map((c, i) => paso(`3.${i + 1} Aporte de q${i + 1}`,
      `Distancia de q${i + 1} a P: r = ${Formato.num(c.r.magnitud(), 3, "m")}. ${c.fuente.carga > 0 ? "Apunta alejándose de la carga (positiva)." : "Apunta hacia la carga (negativa)."}`,
      `|\\vec{E}_{${i + 1}}| = \\dfrac{(8.99\\times10^{9})(${T(Math.abs(c.fuente.carga))})}{(${T(c.r.magnitud())})^2} = ${T(c.E.magnitud())}\\ \\tfrac{\\text{N}}{\\text{C}},\\quad \\vec{E}_{${i + 1}} = ${VEC(c.E, "N/C")}`));
    return [
      paso("1. Datos", "Posición de cada carga y del punto P.", `${lista},\\quad P = (${T(P.x)},\\,${T(P.y)})\\,\\text{m}`),
      paso("2. Fórmula", "Campo de una carga puntual (forma vectorial) y principio de superposición.",
        `\\vec{E}_i = k\\,\\dfrac{q_i}{r_i^{2}}\\,\\hat{r}_i,\\qquad \\vec{E}_P = \\sum_i \\vec{E}_i`),
      ...pasosCargas,
      paso("4. Suma vectorial", "Sumamos las componentes x e y de todos los aportes.", `\\vec{E}_P = ${VEC(E, "N/C")}`),
      paso("5. Magnitud y dirección", "",
        `|\\vec{E}_P| = \\sqrt{E_x^2 + E_y^2} = \\boxed{${T(E.magnitud())}\\ \\text{N/C}},\\qquad \\theta = ${E.anguloGrados().toFixed(1)}^{\\circ}`),
      paso("6. Interpretación física", "El campo apunta hacia donde se movería una carga de prueba positiva colocada en P: lejos de las cargas positivas y hacia las negativas. Cada carga aporta su campo como si estuviera sola; el total es la suma vectorial.", ""),
    ];
  }

  escena() {
    const P = this.puntoP, contrib = this.contribuciones();
    return {
      cargas: this.p.cargas.map((c, i) => ({ pos: new Vector2(c.x, c.y), q: c.q, etiqueta: `q${i + 1} = ${Formato.num(c.q * 1e6, 3)} μC`, seleccionada: i === this.seleccionada })),
      puntos: [{ pos: P, etiqueta: "P" }],
      vectores: [
        ...contrib.map((c, i) => ({ origen: P, valor: c.E, color: "suave", etiqueta: contrib.length > 1 ? `E${i + 1}` : "", grupo: "E" })),
        { origen: P, valor: this.calcularCampo(P), color: "campo", etiqueta: "E (total)", grupo: "E" },
      ],
    };
  }

  arrastrables() {
    return [
      { id: "P", pos: this.puntoP, alMover: (pos) => ({ px: +pos.x.toFixed(2), py: +pos.y.toFixed(2) }) },
      ...this.p.cargas.map((c, i) => ({
        id: `carga${i}`, pos: new Vector2(c.x, c.y),
        alMover: (pos) => { const cargas = copiaProfunda(this.p.cargas); cargas[i].x = +pos.x.toFixed(2); cargas[i].y = +pos.y.toFixed(2); return { cargas, seleccion: i }; },
      })),
    ];
  }

  limites() { return { xmin: -1.6, xmax: 1.6, ymin: -1.1, ymax: 1.1 }; }
}

/* ---------------------------------------------------------
   TEMA 2.1 — SimulacionCargaDePrueba
   Hereda todo de SimulacionCargaPuntual (cargas fuente, superposición)
   y coloca en P una carga de prueba q₀ que SIENTE el campo:
   F = q₀·E. Sirve para separar las ideas de campo y fuerza.
   --------------------------------------------------------- */
class SimulacionCargaDePrueba extends SimulacionCargaPuntual {
  /** Fuerza sobre la carga de prueba situada en P. */
  calcularFuerza() { return this.calcularCampo(this.puntoP).escalar(this.p.q0); }

  validarFisica(c) {
    const e = super.validarFisica(c);
    if (!Number.isFinite(c.q0)) e.push("La carga de prueba debe ser un número.");
    return e;
  }

  resultados() {
    const E = this.calcularCampo(this.puntoP), F = this.calcularFuerza();
    const mismoSentido = this.p.q0 > 0 ? "mismo sentido que E" : this.p.q0 < 0 ? "sentido opuesto a E" : "no hay fuerza (q₀ = 0)";
    return [
      { etiqueta: "|E| en P (no depende de q₀)", valor: Formato.num(E.magnitud(), 3, "N/C"), destacado: true },
      { etiqueta: "|F| sobre q₀", valor: Formato.num(F.magnitud(), 3, "N"), destacado: true },
      { etiqueta: "Fₓ, Fᵧ", valor: `${Formato.num(F.x, 3)} N, ${Formato.num(F.y, 3)} N` },
      { etiqueta: "Sentido de F", valor: mismoSentido },
      { etiqueta: "Comprobación F/q₀", valor: this.p.q0 ? Formato.num(F.magnitud() / Math.abs(this.p.q0), 3, "N/C") : "—" },
    ];
  }

  pasos() {
    const P = this.puntoP, E = this.calcularCampo(P), F = this.calcularFuerza(), q0 = this.p.q0;
    const base = super.pasos().filter((p) => !/^6\./.test(p.titulo)).map((p) => (/^5\./.test(p.titulo) ? { ...p, parte: "operaciones" } : p));
    return [
      ...base,
      paso("6. Fuerza sobre la carga de prueba", "Ahora colocamos q₀ en P. La fuerza es el campo multiplicado por la carga que lo siente:",
        `\\vec{F} = q_0\\,\\vec{E} = (${T(q0)}\\,\\text{C})\\,${VEC(E, "N/C")} = ${VEC(F, "N")}`, "operaciones"),
      paso("7. Resultado", "", `\\boxed{|\\vec{E}| = ${T(E.magnitud())}\\ \\text{N/C},\\qquad |\\vec{F}| = ${T(F.magnitud())}\\ \\text{N}}`),
      paso("8. Interpretación física", `El campo E en P lo crean las cargas fuente y existe aunque no pongamos nada allí. La fuerza aparece solo cuando hay una carga en P: ${q0 > 0 ? "como q₀ es positiva, F apunta en el mismo sentido que E" : q0 < 0 ? "como q₀ es negativa, F apunta en sentido opuesto a E" : "con q₀ = 0 no hay fuerza"}. Si duplicas q₀, F se duplica pero E no cambia.`, ""),
    ];
  }

  escena() {
    const base = super.escena(), P = this.puntoP;
    base.puntos = [];
    base.cargas.push({ pos: P, q: this.p.q0, etiqueta: `q₀ = ${Formato.num(this.p.q0 * 1e6, 3)} μC (prueba)`, pequena: true });
    base.vectores = [
      { origen: P, valor: this.calcularCampo(P), color: "campo", etiqueta: "E", grupo: "E", fijo: 80 },
      { origen: P, valor: this.calcularFuerza(), color: "fuerza", etiqueta: "F = q₀E", grupo: "F", fijo: 60, desplazamientoPx: { x: 0, y: 14 } },
    ];
    return base;
  }
}
