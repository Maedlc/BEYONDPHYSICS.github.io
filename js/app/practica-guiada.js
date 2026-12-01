/* =========================================================
   BEYOND PHYSICS — Modo "Aprendizaje guiado"
   Una práctica acompañada: propone un reto ("duplica la distancia"),
   pide una predicción, espera a que el estudiante haga el cambio en
   el simulador y luego explica el resultado con los valores medidos.
   Usa EXACTAMENTE el mismo modelo físico que el modo libre: solo lee
   sus métodos (ver js/config/guias.js).
   ========================================================= */
"use strict";

class PracticaGuiada {
  /** @param {Simulador} sim  @param {HTMLElement} contenedor */
  constructor(sim, contenedor) {
    this.sim = sim;
    this.contenedor = contenedor;
  }

  get retos() { return (BP_GUIAS[this.sim.config.id] || {}).practica || []; }
  get reto() { return this.retos[this.indice]; }

  /** La práctica siempre empieza desde el ejercicio original. */
  iniciar() {
    this.sim.modelo.reiniciar();
    this.indice = 0;
    this.terminada = false;
    this.empezarReto();
  }

  /** Copia del modelo al empezar el reto: sirve para comparar "antes" y "después". */
  copiaModelo() {
    const cfg = this.sim.config, copia = new CLASES_SIMULACION[cfg.clase](cfg);
    copia.actualizarParametros(this.sim.modelo.obtenerVariables());
    return copia;
  }

  empezarReto() {
    this.ref = this.copiaModelo();
    this.prediccion = null;
    this.logrado = false;
    this.explicacion = "";
    this.dibujar();
  }

  ir(i) {
    if (i < 0) return;
    if (i >= this.retos.length) { this.terminada = true; this.dibujar(); return; }
    this.indice = i;
    this.empezarReto();
  }

  /** Se llama después de cada cambio en el simulador. */
  verificar() {
    if (this.terminada || this.logrado || !this.reto) return;
    let ok = false;
    try { ok = !!this.reto.logrado(this.sim.modelo, this.ref); } catch (e) { ok = false; }
    if (!ok) return;
    this.logrado = true;
    try { this.explicacion = this.reto.explicacion(this.sim.modelo, this.ref); } catch (e) { this.explicacion = "¡Bien! Observa cómo cambiaron los resultados."; }
    this.dibujar();
  }

  dibujar() {
    const c = this.contenedor, total = this.retos.length;
    if (!total) { c.innerHTML = `<p class="guia-vacia">Este simulador no tiene retos guiados. Usa "Experimentación libre".</p>`; return; }
    if (this.terminada) {
      c.innerHTML = `
        <div class="guia-cabeza"><b>Práctica guiada completada</b><span>${total} / ${total}</span></div>
        <div class="guia-barra"><i style="width:100%"></i></div>
        <p>Ya comprobaste en el simulador las ideas principales. Ahora experimenta por tu cuenta: cambia varios valores a la vez, predice el resultado y compruébalo.</p>
        <div class="guia-botones">
          <button type="button" class="boton boton-chico" data-g="libre">Pasar a experimentación libre</button>
          <button type="button" class="boton boton-claro boton-chico" data-g="repetir">Repetir la práctica</button>
        </div>`;
      this.conectar();
      return;
    }
    const r = this.reto, opciones = r.opciones || [];
    const pred = opciones.length ? `
      <p class="guia-pregunta">${r.pregunta}</p>
      <div class="guia-opciones" role="group" aria-label="Tu predicción">
        ${opciones.map((o, i) => `<button type="button" data-op="${i}" class="${this.prediccion === i ? "elegida" : ""}" ${this.logrado ? "disabled" : ""}>${o}</button>`).join("")}
      </div>` : "";
    let estado;
    if (this.logrado) {
      const veredicto = opciones.length && this.prediccion !== null
        ? (this.prediccion === r.correcta ? `<b class="ok">✔ Tu predicción era correcta.</b> ` : `<b class="no">✘ Tu predicción fue "${opciones[this.prediccion]}", pero la respuesta es "${opciones[r.correcta]}".</b> `)
        : opciones.length ? `<b>Respuesta: ${opciones[r.correcta]}.</b> ` : "";
      estado = `<div class="guia-explicacion" role="status">${veredicto}${this.explicacion}</div>`;
    } else {
      estado = `<div class="guia-esperando" role="status">${this.prediccion !== null ? "Predicción anotada. " : opciones.length ? "Elige tu predicción y luego " : ""}haz el cambio en el simulador.</div>`;
    }
    c.innerHTML = `
      <div class="guia-cabeza"><b>Reto ${this.indice + 1} de ${total}</b></div>
      <div class="guia-barra"><i style="width:${((this.indice + (this.logrado ? 1 : 0)) / total) * 100}%"></i></div>
      <p class="guia-instruccion">${r.instruccion}</p>
      ${pred}${estado}
      <div class="guia-botones">
        <button type="button" class="boton boton-claro boton-chico" data-g="anterior" ${this.indice === 0 ? "disabled" : ""}>← Reto anterior</button>
        ${this.logrado ? `<button type="button" class="boton boton-chico" data-g="siguiente">${this.indice === total - 1 ? "Terminar práctica ✔" : "Siguiente reto →"}</button>`
          : `<button type="button" class="boton boton-claro boton-chico" data-g="saltar">Saltar este reto</button>`}
      </div>`;
    this.conectar();
  }

  conectar() {
    this.contenedor.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => { this.prediccion = +b.dataset.op; this.dibujar(); }));
    this.contenedor.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => {
      const g = b.dataset.g;
      if (g === "anterior") this.ir(this.indice - 1);
      else if (g === "siguiente" || g === "saltar") this.ir(this.indice + 1);
      else if (g === "repetir") { this.iniciar(); this.sim.refrescar(); }
      else if (g === "libre") this.sim.cambiarModo("libre");
    }));
  }
}
