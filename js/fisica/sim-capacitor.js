/* =========================================================
   BEYOND PHYSICS — Tema 6: Capacitancia y dieléctricos
   AMPLIACIÓN EDUCATIVA (no es un ejercicio del material).
   Distingue dos situaciones:
   - Voltaje constante: la batería sigue conectada (V fijo, Q cambia).
   - Carga constante: se cargó a V₀ SIN dieléctrico y luego se
     desconectó la batería (Q fija, V cambia).
   No implementa calcularCampo(punto): el campo es uniforme entre
   las placas y se informa con campoEntrePlacas().
   ========================================================= */
"use strict";

class SimulacionCapacitor extends SimulacionFisica {
  get esquematico() { return true; } // la vista no dibuja ejes en metros
  get kappaEfectiva() { return this.p.dielectrico ? this.p.kappa : 1; }
  get C0() { return (CONSTANTES.epsilon0 * this.p.A) / this.p.d; }
  get C() { return this.kappaEfectiva * this.C0; }

  /** Carga y voltaje según el modo de trabajo. */
  estado() {
    const { V0, modo } = this.p, C = this.C;
    if (modo === "voltaje") return { V: V0, Q: C * V0 };
    const Q = this.C0 * V0; // se cargó sin dieléctrico y se desconectó
    return { V: Q / C, Q };
  }
  campoEntrePlacas() { return this.estado().V / this.p.d; }
  energia() { const { V } = this.estado(); return 0.5 * this.C * V * V; }
  energiaSinDielectrico() { return 0.5 * this.C0 * this.p.V0 ** 2; }

  validarFisica(c) {
    if (c.dielectrico && c.kappa < 1) return ["La constante dieléctrica κ siempre es mayor o igual que 1."];
    return [];
  }

  resultados() {
    const { V, Q } = this.estado();
    return [
      { etiqueta: "C₀ (vacío)", valor: Formato.num(this.C0 * 1e12, 4, "pF") },
      { etiqueta: "C (actual)", valor: Formato.num(this.C * 1e12, 4, "pF"), destacado: true },
      { etiqueta: "Carga Q", valor: Formato.num(Q * 1e9, 4, "nC") },
      { etiqueta: "Voltaje V", valor: Formato.num(V, 4, "V") },
      { etiqueta: "Campo E entre placas", valor: Formato.num(this.campoEntrePlacas(), 3, "V/m") },
      { etiqueta: "Energía U", valor: `${Formato.num(this.energia() * 1e9, 4, "nJ")} (sin dieléctrico: ${Formato.num(this.energiaSinDielectrico() * 1e9, 4, "nJ")})` },
    ];
  }

  pasos() {
    const { A, d, V0, kappa, modo, dielectrico } = this.p, { V, Q } = this.estado(), k = this.kappaEfectiva;
    const lista = [
      paso("1. Datos (ampliación educativa)", modo === "voltaje" ? "La batería permanece conectada: el voltaje es constante." : "El capacitor se cargó a V₀ sin dieléctrico y luego se desconectó: la carga es constante.",
        `A = ${T(A * 1e4)}\\,\\text{cm}^2 = ${T(A)}\\,\\text{m}^2,\\quad d = ${T(d * 1e3)}\\,\\text{mm} = ${T(d)}\\,\\text{m},\\quad V_0 = ${T(V0)}\\,\\text{V},\\quad \\kappa = ${dielectrico ? T(kappa) : "1\\ (\\text{vacío})"}`),
      paso("2. Capacitancia en el vacío", "", `C_0 = \\dfrac{\\varepsilon_0 A}{d} = \\dfrac{(8.854\\times10^{-12})(${T(A)})}{${T(d)}} = ${T(this.C0)}\\,\\text{F}`),
      paso("3. Con dieléctrico", dielectrico ? "El dieléctrico se polariza, debilita el campo interno y multiplica la capacitancia por κ." : "Sin dieléctrico, κ = 1.", `C = \\kappa\\,C_0 = (${T(k)})(${T(this.C0)}) = ${T(this.C)}\\,\\text{F}`),
    ];
    if (modo === "voltaje") {
      lista.push(paso("4. Carga (V constante)", "La batería entrega la carga extra que haga falta.", `Q = C\\,V_0 = (${T(this.C)})(${T(V0)}) = ${T(Q)}\\,\\text{C}`));
    } else {
      lista.push(paso("4. Voltaje (Q constante)", "La carga no puede cambiar porque el capacitor está aislado:", `Q = C_0V_0 = ${T(Q)}\\,\\text{C},\\qquad V = \\dfrac{Q}{C} = \\dfrac{V_0}{\\kappa} = ${T(V)}\\,\\text{V}`));
    }
    lista.push(
      paso("5. Campo entre las placas", "", `E = \\dfrac{V}{d} = \\dfrac{${T(V)}}{${T(d)}} = ${T(this.campoEntrePlacas())}\\ \\text{V/m}`),
      paso("6. Energía almacenada", "", `U = \\tfrac12 C V^2 = \\tfrac12(${T(this.C)})(${T(V)})^2 = \\boxed{${T(this.energia())}\\ \\text{J}}`),
      paso("7. Interpretación", modo === "voltaje"
        ? "Con la batería conectada, el dieléctrico aumenta la carga y la energía κ veces; el campo entre placas no cambia (E = V/d)."
        : "Con la batería desconectada, el dieléctrico reduce el voltaje, el campo y la energía κ veces: parte de la energía se usa para atraer el dieléctrico hacia el interior.", ""),
    );
    return lista;
  }

  /** Dibujo esquemático (no a escala real): placas verticales, cargas y líneas de campo. */
  escena() {
    const { A, d, dielectrico, modo } = this.p, { Q } = this.estado();
    const sep = 0.25 + d * 1e3 * 0.12, alto = 0.25 + Math.sqrt(A * 1e4) * 0.09;
    const xi = -sep / 2, xd = sep / 2;
    // Número de signos dibujados según la densidad de carga σ = Q/A (escala de raíz para que se note el cambio)
    const sigmaRef = (CONSTANTES.epsilon0 * 24) / 0.5e-3;
    const libres = Math.min(16, Math.round(2 + 12 * Math.sqrt(Math.abs(Q) / A / sigmaRef)));
    const ligadas = dielectrico ? Math.round(libres * (1 - 1 / this.p.kappa)) : 0;
    const marcas = [];
    for (let i = 0; i < libres; i++) {
      const y = -alto / 2 + ((i + 0.5) * alto) / libres;
      marcas.push({ pos: new Vector2(xi - 0.04, y), signo: +1 }, { pos: new Vector2(xd + 0.04, y), signo: -1 });
    }
    for (let i = 0; i < ligadas; i++) {
      const y = -alto / 2 + ((i + 0.5) * alto) / ligadas;
      marcas.push({ pos: new Vector2(xi + 0.06, y), signo: -1, ligada: true }, { pos: new Vector2(xd - 0.06, y), signo: +1, ligada: true });
    }
    const nLineas = Math.max(1, Math.round(libres - ligadas));
    const lineas = Array.from({ length: nLineas }, (_, i) => {
      const y = -alto / 2 + ((i + 0.5) * alto) / nLineas;
      return { a: new Vector2(xi + 0.02, y), b: new Vector2(xd - 0.02, y) };
    });
    return {
      placas: [{ min: new Vector2(xi - 0.02, -alto / 2), max: new Vector2(xi, alto / 2) }, { min: new Vector2(xd, -alto / 2), max: new Vector2(xd + 0.02, alto / 2) }],
      dielectricos: dielectrico ? [{ min: new Vector2(xi, -alto / 2), max: new Vector2(xd, alto / 2), etiqueta: `κ = ${this.p.kappa}` }] : [],
      marcas,
      lineasCampo: lineas,
      textos: [
        { pos: new Vector2(0, alto / 2 + 0.18), texto: modo === "voltaje" ? `Batería conectada: V = ${Formato.num(this.estado().V, 3, "V")}` : `Batería desconectada: Q = ${Formato.num(Q * 1e9, 3, "nC")}` },
        { pos: new Vector2(0, -alto / 2 - 0.16), texto: `d = ${Formato.num(d * 1e3, 3, "mm")} · A = ${Formato.num(A * 1e4, 3, "cm²")} (dibujo esquemático)` },
      ],
    };
  }
  limites() { return { xmin: -1.6, xmax: 1.6, ymin: -1.3, ymax: 1.3 }; }

  grafica() {
    const sinD = [], conD = [];
    for (let i = 0; i <= 120; i++) {
      const d = 0.5e-3 + (i * 9.5e-3) / 120, C0 = (CONSTANTES.epsilon0 * this.p.A) / d;
      sinD.push({ x: d * 1e3, y: C0 * 1e12 });
      conD.push({ x: d * 1e3, y: this.p.kappa * C0 * 1e12 });
    }
    return { titulo: "Capacitancia contra separación", ejeX: "d (mm)", ejeY: "C (pF)", series: [{ puntos: sinD, nombre: "vacío" }, { puntos: conD, nombre: `con κ = ${this.p.kappa}` }], marcador: { x: this.p.d * 1e3, y: this.C * 1e12 } };
  }
}
