/* =========================================================
   BEYOND PHYSICS — Tema 5: Potencial eléctrico
   AMPLIACIONES EDUCATIVAS (no son ejercicios del material).
   SimulacionPotencial: dos cargas puntuales, mapa de potencial,
                        equipotenciales y relación E = −∇V.
   SimulacionMovimiento: hereda de la anterior y agrega una carga
                        de prueba que se mueve (conservación de la energía).
   ========================================================= */
"use strict";

class SimulacionPotencial extends SimulacionDeCampo {
  fuentes() {
    return [new CargaPuntual(new Vector2(this.p.x1, this.p.y1), this.p.q1), new CargaPuntual(new Vector2(this.p.x2, this.p.y2), this.p.q2)];
  }
  get puntoP() { return new Vector2(this.p.px, this.p.py); }
  get mapaPotencial() { return true; } // la vista dibuja el mapa de colores y las equipotenciales

  validarFisica(c) {
    const e = [], a = new Vector2(c.x1, c.y1), b = new Vector2(c.x2, c.y2);
    if (a.distanciaA(b) < 0.1) e.push("Las dos cargas no pueden estar en el mismo lugar.");
    if (c.px !== undefined && (a.distanciaA(new Vector2(c.px, c.py)) < 0.05 || b.distanciaA(new Vector2(c.px, c.py)) < 0.05)) e.push("El punto P no puede estar sobre una carga.");
    return e;
  }

  /** E calculado como −∇V con diferencias centrales (comprueba la relación campo–potencial). */
  campoDesdePotencial(P, h = 1e-4) {
    const dx = new Vector2(h, 0), dy = new Vector2(0, h);
    return new Vector2(
      -(this.calcularPotencial(P.sumar(dx)) - this.calcularPotencial(P.restar(dx))) / (2 * h),
      -(this.calcularPotencial(P.sumar(dy)) - this.calcularPotencial(P.restar(dy))) / (2 * h),
    );
  }

  resultados() {
    const P = this.puntoP, E = this.calcularCampo(P), Eg = this.campoDesdePotencial(P);
    return [
      { etiqueta: "V en P", valor: Formato.num(this.calcularPotencial(P), 3, "V"), destacado: true },
      { etiqueta: "E en P (Coulomb)", valor: VECTXT(E, "N/C") },
      { etiqueta: "E = −∇V (numérico)", valor: VECTXT(Eg, "N/C") },
    ];
  }

  pasos() {
    const P = this.puntoP, fs = this.fuentes(), V = this.calcularPotencial(P), E = this.calcularCampo(P), Eg = this.campoDesdePotencial(P);
    const terminos = fs.map((f, i) => { const r = f.distanciaA(P); return { r, v: f.calcularPotencial(P), q: f.carga, i: i + 1 }; });
    return [
      paso("1. Datos (ampliación educativa)", "",
        `q_1 = ${T(this.p.q1 * 1e9)}\\,\\text{nC}\\ (${T(this.p.x1)},${T(this.p.y1)}),\\quad q_2 = ${T(this.p.q2 * 1e9)}\\,\\text{nC}\\ (${T(this.p.x2)},${T(this.p.y2)}),\\quad P = (${T(P.x)},${T(P.y)})\\,\\text{m}`),
      paso("2. Fórmula", "El potencial es un escalar: los aportes se suman con su signo, sin componentes.", `V_P = \\sum_i k\\,\\dfrac{q_i}{r_i}`),
      ...terminos.map((t) => paso(`3.${t.i} Aporte de q${t.i}`, `r${t.i} = ${Formato.num(t.r, 3, "m")}`, `V_${t.i} = \\dfrac{(${kTex})(${T(t.q)})}{${T(t.r)}} = ${T(t.v)}\\ \\text{V}`)),
      paso("4. Suma", "", `V_P = ${terminos.map((t) => `(${T(t.v)})`).join(" + ")} = \\boxed{${T(V)}\\ \\text{V}}`),
      paso("5. Relación con el campo", "El campo apunta hacia donde el potencial disminuye más rápido. Calculando −∇V numéricamente obtenemos el mismo vector que con la ley de Coulomb:",
        `\\vec{E} = -\\nabla V \\approx ${VEC(Eg, "N/C")},\\qquad \\vec{E}_{\\text{Coulomb}} = ${VEC(E, "N/C")}`),
      paso("6. Interpretación", "Las líneas de color son equipotenciales: en cada una V es constante. El campo siempre las corta en ángulo recto, y mover una carga a lo largo de una equipotencial no requiere trabajo.", ""),
    ];
  }

  escena() {
    const P = this.puntoP;
    return {
      cargas: this.fuentes().map((f, i) => ({ pos: f.posicion, q: f.carga, etiqueta: `q${i + 1} = ${Formato.num(f.carga * 1e9, 3)} nC` })),
      puntos: [{ pos: P, etiqueta: `P: V = ${Formato.num(this.calcularPotencial(P), 3, "V")}` }],
      vectores: [{ origen: P, valor: this.calcularCampo(P), color: "campo", etiqueta: "E", grupo: "E" }],
    };
  }

  arrastrables() {
    const mover = (sufijo) => (pos) => ({ [`x${sufijo}`]: +pos.x.toFixed(2), [`y${sufijo}`]: +pos.y.toFixed(2) });
    return [
      { id: "P", pos: this.puntoP, alMover: (pos) => ({ px: +pos.x.toFixed(2), py: +pos.y.toFixed(2) }) },
      { id: "q1", pos: new Vector2(this.p.x1, this.p.y1), alMover: mover(1) },
      { id: "q2", pos: new Vector2(this.p.x2, this.p.y2), alMover: mover(2) },
    ];
  }
  limites() { return { xmin: -2.4, xmax: 2.4, ymin: -1.6, ymax: 1.6 }; }
}

/* ---------------------------------------------------------
   Movimiento de una carga de prueba (con animación).
   Integración de Verlet de velocidad: a = q₀E/m.
   La energía total K + q₀V debe mantenerse constante.
   --------------------------------------------------------- */
class SimulacionMovimiento extends SimulacionPotencial {
  constructor(config) {
    super(config);
    this.alActualizar();
  }
  get masa() { return this.p.m; }

  /** Cada cambio de parámetros reinicia el movimiento desde la posición inicial. */
  alActualizar() {
    this.estado = { pos: new Vector2(this.p.x0, this.p.y0), vel: Vector2.cero(), t: 0, rastro: [new Vector2(this.p.x0, this.p.y0)], detenido: null };
    this.energiaInicial = this.p.q0 * this.calcularPotencial(this.estado.pos);
  }

  validarFisica(c) {
    const e = super.validarFisica(c), P0 = new Vector2(c.x0, c.y0);
    if (P0.distanciaA(new Vector2(c.x1, c.y1)) < 0.1 || P0.distanciaA(new Vector2(c.x2, c.y2)) < 0.1) e.push("La carga de prueba debe empezar lejos de las otras cargas.");
    return e;
  }

  /** Fuerza sobre la carga de prueba en su posición actual. */
  calcularFuerza() { return this.calcularCampo(this.estado.pos).escalar(this.p.q0); }

  /** Avanza el movimiento dt segundos (pasos internos pequeños para mayor precisión). */
  actualizar(dt) {
    if (this.estado.detenido) return;
    const pasos = 40, h = dt / pasos, q0 = this.p.q0, m = this.masa;
    let { pos, vel } = this.estado;
    for (let i = 0; i < pasos; i++) {
      const a1 = this.calcularCampo(pos).escalar(q0 / m);
      pos = pos.sumar(vel.escalar(h)).sumar(a1.escalar(0.5 * h * h));
      const a2 = this.calcularCampo(pos).escalar(q0 / m);
      vel = vel.sumar(a1.sumar(a2).escalar(0.5 * h));
      if (this.distanciaMinima(pos) < 0.06) { this.estado.detenido = "La carga de prueba llegó muy cerca de otra carga (se detiene la simulación)."; break; }
      const L = this.limites();
      if (pos.x < L.xmin * 1.5 || pos.x > L.xmax * 1.5 || pos.y < L.ymin * 1.5 || pos.y > L.ymax * 1.5) { this.estado.detenido = "La carga de prueba salió del área visible."; break; }
    }
    this.estado.pos = pos; this.estado.vel = vel; this.estado.t += dt;
    const rastro = this.estado.rastro;
    if (rastro[rastro.length - 1].distanciaA(pos) > 0.01) rastro.push(pos);
    if (rastro.length > 800) rastro.shift();
  }

  energias() {
    const K = 0.5 * this.masa * this.estado.vel.magnitud() ** 2, U = this.p.q0 * this.calcularPotencial(this.estado.pos);
    return { K, U, total: K + U };
  }

  resultados() {
    const { K, U, total } = this.energias(), dif = this.energiaInicial ? Math.abs((total - this.energiaInicial) / this.energiaInicial) * 100 : 0;
    const out = [
      { etiqueta: "Tiempo", valor: `${this.estado.t.toFixed(3)} s` },
      { etiqueta: "Rapidez", valor: Formato.num(this.estado.vel.magnitud(), 3, "m/s"), destacado: true },
      { etiqueta: "K (cinética)", valor: Formato.num(K, 3, "J") },
      { etiqueta: "U = q₀V", valor: Formato.num(U, 3, "J") },
      { etiqueta: "K + U (debe ser constante)", valor: `${Formato.num(total, 4, "J")} (variación ${dif.toPrecision(2)} %)` },
    ];
    if (this.estado.detenido) out.push({ etiqueta: "Estado", valor: this.estado.detenido });
    return out;
  }

  pasos() {
    const { q0, m } = this.p, P0 = new Vector2(this.p.x0, this.p.y0), P = this.estado.pos;
    const V0 = this.calcularPotencial(P0), V = this.calcularPotencial(P), dV = V - V0, K = this.energias().K;
    const a = this.calcularCampo(P).escalar(q0 / m);
    return [
      paso("1. Datos (ampliación educativa)", "La carga de prueba parte del reposo.", `q_0 = ${T(q0 * 1e9)}\\,\\text{nC},\\quad m = ${T(m)}\\,\\text{kg},\\quad \\text{inicio } (${T(P0.x)},${T(P0.y)})\\,\\text{m}`),
      paso("2. Segunda ley de Newton", "La fuerza eléctrica es la única que actúa:", `\\vec{a} = \\dfrac{q_0\\,\\vec{E}}{m} = ${VEC(a, "m/s}^2\\text{")}`),
      paso("3. Conservación de la energía", "La energía cinética que gana la carga es la energía potencial que pierde:", `\\tfrac12 m v^2 = -q_0\\,\\Delta V = -q_0\\,(V - V_0)`),
      paso("4. Sustitución (instante actual)", "", `V_0 = ${T(V0)}\\,\\text{V},\\quad V = ${T(V)}\\,\\text{V},\\quad \\Delta V = ${T(dV)}\\,\\text{V}`),
      paso("5. Comparación", "Energía cinética según la conservación y según la simulación:", `-q_0\\Delta V = ${T(-q0 * dV)}\\,\\text{J}\\qquad K_{\\text{simulación}} = ${T(K)}\\,\\text{J}`),
      paso("6. Interpretación", q0 > 0 ? "Una carga positiva se mueve espontáneamente hacia potenciales menores (de rojo a azul)." : "Una carga negativa se mueve espontáneamente hacia potenciales mayores (de azul a rojo).", ""),
    ];
  }

  escena() {
    const base = super.escena(), pos = this.estado.pos;
    base.puntos = [];
    base.trayectorias = [{ puntos: this.estado.rastro }];
    base.cargas.push({ pos, q: this.p.q0, etiqueta: "q₀", pequena: true });
    base.vectores = [
      { origen: pos, valor: this.calcularFuerza(), color: "fuerza", etiqueta: "F", grupo: "F", fijo: 50 },
      ...(this.estado.vel.magnitud() > 1e-9 ? [{ origen: pos, valor: this.estado.vel, color: "velocidad", etiqueta: "v", grupo: "v", fijo: 45 }] : []),
    ];
    return base;
  }

  arrastrables() {
    if (this.estado.t > 0) return []; // durante el movimiento no se arrastra
    return [{ id: "q0", pos: new Vector2(this.p.x0, this.p.y0), alMover: (pos) => ({ x0: +pos.x.toFixed(2), y0: +pos.y.toFixed(2) }) },
      ...super.arrastrables().filter((a) => a.id !== "P")];
  }
}

/* ---------------------------------------------------------
   SimulacionPotencialPuntual: una sola carga puntual.
   V = kq/r (escalar) frente a E = kq/r² (vector).
   --------------------------------------------------------- */
class SimulacionPotencialPuntual extends SimulacionDeCampo {
  fuente() { return new CargaPuntual(Vector2.cero(), this.p.q); }
  fuentes() { return [this.fuente()]; }
  get puntoP() { return new Vector2(this.p.px, this.p.py); }
  get mapaPotencial() { return true; }
  get r() { return this.puntoP.magnitud(); }

  validarFisica(c) { return Math.hypot(c.px, c.py) < 0.05 ? ["El punto P no puede estar sobre la carga (allí V no está definido)."] : []; }

  resultados() {
    const V = this.calcularPotencial(this.puntoP), E = this.calcularCampo(this.puntoP);
    return [
      { etiqueta: "Distancia r", valor: Formato.num(this.r, 3, "m") },
      { etiqueta: "Potencial V = kq/r", valor: Formato.num(V, 3, "V"), destacado: true },
      { etiqueta: "|E| = kq/r²", valor: Formato.num(E.magnitud(), 3, "N/C") },
      { etiqueta: "Energía de 1 nC en P (U = qV)", valor: Formato.num(1e-9 * V, 3, "J") },
    ];
  }

  pasos() {
    const { q } = this.p, r = this.r, V = this.calcularPotencial(this.puntoP), E = this.calcularCampo(this.puntoP).magnitud();
    return [
      paso("1. Datos", "Una carga puntual en el origen y un punto P.", `q = ${T(q * 1e9)}\\,\\text{nC} = ${T(q)}\\,\\text{C},\\quad P = (${T(this.p.px)},\\,${T(this.p.py)})\\,\\text{m}`),
      paso("2. Fórmula", "Potencial de una carga puntual (tomando V = 0 muy lejos de la carga):", `V = k\\,\\dfrac{q}{r}`),
      paso("3. Distancia", "La distancia de la carga a P se obtiene con Pitágoras.", `r = \\sqrt{x^2+y^2} = \\sqrt{(${T(this.p.px)})^2+(${T(this.p.py)})^2} = ${T(r)}\\,\\text{m}`, "operaciones"),
      paso("4. Sustitución", "El signo de q se conserva: el potencial puede ser negativo.", `V = \\dfrac{(${kTex})(${T(q)})}{${T(r)}}`),
      paso("5. Resultado", "", `\\boxed{V = ${T(V)}\\ \\text{V}}\\qquad (\\text{y } |\\vec{E}| = k|q|/r^2 = ${T(E)}\\ \\text{N/C})`),
      paso("6. Interpretación física", `El potencial es un número (escalar), sin dirección. Disminuye como 1/r, más lento que el campo (1/r²). Todos los puntos a la misma distancia tienen el mismo V: las equipotenciales son círculos alrededor de la carga.${q < 0 ? " Como q es negativa, V es negativo en todas partes." : ""}`, ""),
    ];
  }

  escena() {
    const P = this.puntoP;
    return {
      cargas: [{ pos: Vector2.cero(), q: this.p.q, etiqueta: `q = ${Formato.num(this.p.q * 1e9, 3)} nC` }],
      puntos: [{ pos: P, etiqueta: `P: V = ${Formato.num(this.calcularPotencial(P), 3, "V")}` }],
      vectores: [{ origen: P, valor: this.calcularCampo(P), color: "campo", etiqueta: "E", grupo: "E", fijo: 70 }],
      cotas: [{ a: Vector2.cero(), b: P, etiqueta: "r", discontinua: true }],
    };
  }
  arrastrables() { return [{ id: "P", pos: this.puntoP, alMover: (pos) => ({ px: +pos.x.toFixed(2), py: +pos.y.toFixed(2) }) }]; }
  limites() { return { xmin: -2.2, xmax: 2.2, ymin: -1.5, ymax: 1.5 }; }

  grafica() {
    const k = CONSTANTES.k * this.p.q, rmax = Math.max(2.5, this.r * 1.4), r0 = 0.1;
    const puntos = Array.from({ length: 140 }, (_, i) => { const r = r0 + (i * (rmax - r0)) / 139; return { x: r, y: k / r }; });
    return { titulo: "Potencial V contra distancia r", ejeX: "r (m)", ejeY: "V (V)", series: [{ puntos }], marcador: { x: this.r, y: k / this.r } };
  }
}
