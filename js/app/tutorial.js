/* =========================================================
   BEYOND PHYSICS — Tutorial interactivo de un simulador
   "¡Vamos a experimentar!": recorre la interfaz paso a paso y
   resalta el elemento que se está explicando.
   - Se ofrece automáticamente SOLO la primera vez que se abre cada
     simulador (se recuerda en localStorage).
   - Se puede volver a abrir con el botón "Cómo utilizarla".
   No sabe nada de física: lee la configuración y el modelo.
   ========================================================= */
"use strict";

class TutorialSimulador {
  /** @param {Simulador} sim */
  constructor(sim) {
    this.sim = sim;
    this.indice = 0;
    this.tarjeta = crear("div", { class: "sim-tutorial", role: "dialog", "aria-modal": "false", "aria-label": "Tutorial del simulador", hidden: "" });
    sim.raiz.appendChild(this.tarjeta);
    this.alTeclado = (e) => { if (e.key === "Escape") this.cerrar(); if (e.key === "ArrowRight") this.ir(this.indice + 1); if (e.key === "ArrowLeft") this.ir(this.indice - 1); };
  }

  /** Pasos generados a partir de la configuración del ejercicio actual. */
  pasos() {
    const sim = this.sim, cfg = sim.config, guia = BP_GUIAS[cfg.id] || {}, $ = (s) => sim.raiz.querySelector(s);
    const defs = cfg.parametros.filter((d) => !d.tipo || d.tipo === "numero");
    const [cA, cB] = guia.controles || [defs[0] && defs[0].clave, defs[1] && defs[1].clave];
    const etiqueta = (clave) => (cfg.parametros.find((d) => d.clave === clave) || {}).etiqueta || clave;
    const fila = (clave) => () => { const ent = sim.panel.entradas[clave]; const el = ent && (ent.numero || ent.sel || ent.chk); return el ? el.closest(".ctrl") : $(".sim-controles"); };
    const arrastra = sim.modelo.arrastrables().length > 0;
    const lista = [
      { titulo: "1. Identifica los objetos", texto: guia.objetos || "Observa el escenario: allí se dibujan las cargas, los campos y las fuerzas.", objetivo: () => $(".sim-lienzo") },
      { titulo: "2. Observa los valores iniciales", texto: `Los controles empiezan con los valores del ${cfg.origen === "material" ? "ejercicio original del profesor" : "ejercicio de ejemplo"}. Aquí solo están los esenciales; los demás están en "Opciones avanzadas".`, objetivo: () => $(".sim-bloque-controles") },
      { titulo: `3. Modifica "${etiqueta(cA)}"`, texto: "Mueve el deslizador o escribe un número. Si el valor no es válido (por ejemplo, una distancia cero), aparece un aviso y se conserva el valor anterior.", objetivo: fila(cA) },
      { titulo: "4. Observa el resultado", texto: "El resultado se recalcula al instante. Debajo verás el valor del ejercicio original para comparar y una explicación de por qué cambió.", objetivo: () => $(".sim-resultado") },
      { titulo: `5. Modifica "${etiqueta(cB)}"`, texto: arrastra ? "También puedes arrastrar con el ratón (o con el dedo) los elementos que tienen borde punteado." : "Cambia este valor y compara con lo que pasó en el paso 3.", objetivo: cB ? fila(cB) : () => $(".sim-lienzo") },
      { titulo: "6. Compara y profundiza", texto: "\"Ejercicio resuelto paso a paso\" repite el cálculo con tus valores. En \"Opciones avanzadas\" están la gráfica, las capas (vectores, líneas, etiquetas), el zoom y los demás parámetros.", objetivo: () => $(".sim-procedimiento") },
    ];
    return lista.filter((p) => { const el = p.objetivo(); return el && !el.hidden && el.offsetParent !== null; });
  }

  abrir() {
    this.lista = this.pasos();
    this.tarjeta.hidden = false;
    document.addEventListener("keydown", this.alTeclado);
    this.ir(0);
  }

  ir(i) {
    if (!this.lista || i < 0 || i >= this.lista.length) return;
    this.indice = i;
    const p = this.lista[i], ultimo = i === this.lista.length - 1;
    this.quitarFoco();
    this.foco = p.objetivo();
    if (this.foco) {
      this.foco.classList.add("tutorial-foco");
      this.foco.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    this.tarjeta.innerHTML = `
      <div class="tutorial-cabeza"><b>¡Vamos a experimentar!</b><span>${i + 1} / ${this.lista.length}</span></div>
      <div class="tutorial-barra"><i style="width:${((i + 1) / this.lista.length) * 100}%"></i></div>
      <h4>${p.titulo}</h4><p>${p.texto}</p>
      <div class="tutorial-botones">
        <button type="button" class="boton boton-claro boton-chico" data-t="anterior" ${i === 0 ? "disabled" : ""}>← Paso anterior</button>
        ${ultimo ? `<button type="button" class="boton boton-chico" data-t="fin">Comenzar simulación</button>` : `<button type="button" class="boton boton-chico" data-t="siguiente">Paso siguiente →</button>`}
      </div>
      <button type="button" class="tutorial-omitir" data-t="omitir">Omitir tutorial</button>`;
    this.tarjeta.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
      const t = b.dataset.t;
      if (t === "anterior") this.ir(this.indice - 1);
      else if (t === "siguiente") this.ir(this.indice + 1);
      else this.cerrar();
    }));
    const principal = this.tarjeta.querySelector('[data-t="siguiente"], [data-t="fin"]');
    if (principal) principal.focus({ preventScroll: true });
  }

  quitarFoco() { if (this.foco) this.foco.classList.remove("tutorial-foco"); this.foco = null; }

  cerrar() {
    this.quitarFoco();
    this.tarjeta.hidden = true;
    document.removeEventListener("keydown", this.alTeclado);
    AlmacenLocal.guardar(`bp-sim-visto:${this.sim.config.id}`, true);
    this.sim.ocultarInicio();
  }
  get abierto() { return !this.tarjeta.hidden; }
}
