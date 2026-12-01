/* =========================================================
   BEYOND PHYSICS — Controlador del simulador
   Conecta el motor físico (modelos) con la interfaz (vistas).
   No contiene fórmulas físicas: solo llama a los métodos comunes
   de cada simulación (actualizarParametros, resultados, pasos,
   escena, grafica, ejercicioResuelto...). Por eso funciona igual
   con cualquier clase.

   Uso dentro de una lección:
     <div class="simulador" data-ejercicios="coulomb"
          data-modo="guiado|libre" data-procedimiento="abierto|cerrado"></div>
   Varios ids separados por comas → pestañas.
   Cada simulador tiene:
     · modo "Aprendizaje guiado" (PracticaGuiada) y "Experimentación libre"
     · tutorial "¡Vamos a experimentar!" (TutorialSimulador)
     · indicador "ejercicio original / escenario modificado"
     · ejercicio resuelto en 10 partes que se actualiza con los valores
   ========================================================= */
"use strict";

class Simulador {
  constructor(raiz, ejercicios, opciones = {}) {
    this.raiz = raiz;
    this.ejercicios = ejercicios;
    this.opciones = { modo: "guiado", procedimiento: "cerrado", inicio: true, ...opciones };
    this.modo = this.opciones.modo;
    this.modelo = null;
    this.capas = {};
    this.animando = false;
    raiz.simulador = this; // acceso desde la consola del navegador (útil para depurar)
    this.construir();
    this.seleccionar(ejercicios[0].id);
  }

  /* ---------- Estructura HTML ----------
     Tres partes bien separadas: 1 · Visualización, 2 · Controles, 3 · Resultado.
     Lo técnico (capas, zoom, parámetros secundarios, gráfica, todos los
     resultados) queda dentro de "Opciones avanzadas". */
  construir() {
    const mensaje = this.raiz.querySelector(".sim-mensaje");
    this.mensaje = mensaje ? mensaje.innerHTML : "";
    this.raiz.classList.add("sim-montado");
    this.raiz.innerHTML = `
      <div class="sim-intro"></div>
      <div class="sim-modos" role="toolbar" aria-label="Modo del simulador">
        <div class="sim-modo-selector" role="tablist">
          <button type="button" role="tab" data-modo="guiado">Aprendizaje guiado</button>
          <button type="button" role="tab" data-modo="libre">Experimentación libre</button>
        </div>
        <button type="button" class="sim-boton-tutorial">¿Cómo se usa?</button>
      </div>
      <div class="sim-pestanas" role="tablist"></div>
      <div class="sim-cabecera"></div>
      <div class="sim-guia" aria-live="polite"></div>
      <div class="sim-cuerpo">
        <div class="sim-escenario">
          <p class="sim-parte"><span>1</span> Visualización</p>
          <div class="sim-lienzo"><canvas aria-label="Escenario de la simulación"></canvas><div class="sim-inicio" hidden></div></div>
          <div class="sim-barra"><span class="sim-animacion"></span><p class="sim-ayuda">Puedes arrastrar los elementos con borde punteado.</p></div>
        </div>
        <div class="sim-lado">
          <section class="sim-bloque-controles">
            <p class="sim-parte"><span>2</span> Controles</p>
            <div class="sim-controles"></div>
            <div class="sim-acciones"></div>
            <button type="button" class="enlace-boton sim-restablecer">↺ Volver a los valores originales</button>
            <div class="sim-errores" role="alert"></div>
          </section>
          <section class="sim-resultado" aria-live="polite">
            <p class="sim-parte"><span>3</span> Resultado</p>
            <div class="sim-destacados"></div>
            <p class="sim-porque"></p>
          </section>
        </div>
      </div>
      <details class="sim-avanzadas">
        <summary>Opciones avanzadas</summary>
        <div class="sim-avanzadas-cuerpo">
          <div class="avanzadas-fila">
            <div><h5>Mostrar en el escenario</h5><div class="sim-capas"></div></div>
            <div><h5>Vista</h5><div class="sim-vista">
              <button type="button" data-zoom="0.8" aria-label="Alejar">−</button>
              <button type="button" data-zoom="1.25" aria-label="Acercar">+</button>
              <button type="button" class="sim-ajustar">Centrar</button>
              <button type="button" class="sim-boton-reiniciar">Reiniciar simulación</button>
            </div><p class="nota-avanzada">"Reiniciar simulación" devuelve los valores originales, centra la vista y empieza la práctica guiada desde el reto 1. También puedes usar la rueda del ratón para el zoom y arrastrar el fondo.</p></div>
          </div>
          <div class="sim-otros-parametros"><h5>Otros parámetros</h5><div class="sim-controles-avanzados"></div></div>
          <div class="sim-grafica"><h5></h5><canvas></canvas></div>
          <div><h5>Todos los resultados</h5><div class="sim-resultados"></div></div>
          <p class="sim-fuente"></p>
        </div>
      </details>
      <details class="sim-procedimiento"${this.opciones.procedimiento === "abierto" ? " open" : ""}>
        <summary>Ejercicio resuelto paso a paso <span class="sim-estado-mini"></span></summary>
        <div class="sim-resolucion"></div>
      </details>
      <details class="sim-experimenta"><summary>Preguntas para experimentar</summary><div class="sim-experimenta-cuerpo"></div></details>`;
    const $ = (s) => this.raiz.querySelector(s);
    this.el = {
      intro: $(".sim-intro"), pestanas: $(".sim-pestanas"), cabecera: $(".sim-cabecera"), capas: $(".sim-capas"), animacion: $(".sim-animacion"),
      controles: $(".sim-controles"), controlesAvanzados: $(".sim-controles-avanzados"), otros: $(".sim-otros-parametros"),
      acciones: $(".sim-acciones"), errores: $(".sim-errores"), guia: $(".sim-guia"), destacados: $(".sim-destacados"), porque: $(".sim-porque"),
      grafica: $(".sim-grafica"), canvas: $(".sim-lienzo canvas"), inicio: $(".sim-inicio"), avanzadas: $(".sim-avanzadas"), fuente: $(".sim-fuente"),
      procedimiento: $(".sim-procedimiento"), estadoMini: $(".sim-estado-mini"), experimenta: $(".sim-experimenta"), experimentaCuerpo: $(".sim-experimenta-cuerpo"),
    };
    this.lienzo = new Lienzo(this.el.canvas);
    this.dibujante = new DibujanteEscena(this.lienzo);
    this.grafica = new Grafica(this.el.grafica.querySelector("canvas"));
    this.resultados = new PanelResultados($(".sim-resultados"));
    this.resolucion = new PanelResolucion($(".sim-resolucion"));
    this.practica = new PracticaGuiada(this, this.el.guia);
    this.tutorial = new TutorialSimulador(this);

    // Pestañas de ejercicios (solo en los laboratorios con varios simuladores)
    this.ejercicios.forEach((ej) => {
      const b = crear("button", { type: "button", role: "tab", "data-id": ej.id }, ej.titulo);
      b.addEventListener("click", () => this.seleccionar(ej.id));
      this.el.pestanas.appendChild(b);
    });
    if (this.ejercicios.length < 2) this.el.pestanas.hidden = true;

    this.raiz.querySelectorAll("[data-modo]").forEach((b) => b.addEventListener("click", () => this.cambiarModo(b.dataset.modo)));
    $(".sim-boton-tutorial").addEventListener("click", () => this.tutorial.abrir());
    $(".sim-boton-reiniciar").addEventListener("click", () => this.reiniciarSimulacion());
    this.raiz.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => { this.lienzo.zoom(+b.dataset.zoom); this.dibujar(); }));
    $(".sim-ajustar").addEventListener("click", () => { this.lienzo.ajustar(this.modelo.limites()); this.dibujar(); });
    $(".sim-restablecer").addEventListener("click", () => { this.detenerAnimacion(); this.modelo.reiniciar(); this.mostrarErrores([]); this.lienzo.ajustar(this.modelo.limites()); this.refrescar(); });
    this.el.procedimiento.addEventListener("toggle", () => { if (this.el.procedimiento.open) this.programarPasos(0); });
    this.el.avanzadas.addEventListener("toggle", () => { if (this.el.avanzadas.open) this.refrescar({ pasos: false }); });

    this.conectarPuntero();
    new ResizeObserver(() => {
      const nuevo = this.lienzo.W === 0;
      this.lienzo.redimensionar();
      if (nuevo && this.modelo) this.lienzo.ajustar(this.modelo.limites());
      this.refrescar({ pasos: false });
    }).observe(this.el.canvas);
  }

  /* ---------- Cambiar de ejercicio ---------- */
  seleccionar(id) {
    this.detenerAnimacion();
    if (this.tutorial.abierto) this.tutorial.cerrar();
    const config = this.ejercicios.find((e) => e.id === id);
    const Clase = CLASES_SIMULACION[config.clase];       // la clase se elige por configuración, sin if/else
    this.modelo = new Clase(config);
    this.config = config;
    this.capas = { vectores: !!config.capas.vectores, lineas: !!config.capas.lineas, etiquetas: true, potencial: !!config.capas.potencial };

    this.el.pestanas.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.id === id));
    this.original = new Clase(config);                    // para comparar "antes / ahora"
    const guia = BP_GUIAS[config.id] || {};
    this.el.cabecera.innerHTML = `<h4>${config.titulo}</h4><p class="sim-estado"></p><p class="sim-descripcion">${config.descripcion}</p>`;
    this.el.estado = this.el.cabecera.querySelector(".sim-estado");
    this.el.fuente.textContent = config.origen === "material" ? "Ejercicio del material" : "Ampliación educativa (no es un ejercicio del material)";

    this.panel = new PanelControles(this.el.controles, config.parametros, (cambios) => this.cambiar(cambios), { basicos: guia.basicos, avanzado: this.el.controlesAvanzados });
    this.el.otros.hidden = this.panel.cantidadAvanzados === 0;
    const etiquetas = (guia.basicos || []).map((k) => (config.parametros.find((d) => d.clave === k) || {}).etiqueta).filter(Boolean);
    const arrastrar = this.modelo.arrastrables().length ? " También puedes arrastrar los elementos con borde punteado." : "";
    this.el.intro.innerHTML = `
      ${this.mensaje ? `<p><b>Qué vas a observar.</b> ${this.mensaje}</p>` : ""}
      ${etiquetas.length ? `<p><b>Qué debes modificar.</b> ${etiquetas.join(", ")}.${arrastrar}</p>` : ""}
      ${guia.aprender ? `<p><b>Qué vas a aprender.</b> ${guia.aprender.charAt(0).toUpperCase() + guia.aprender.slice(1)}</p>` : ""}`;
    this.el.intro.hidden = this.ejercicios.length > 1 && !this.mensaje;
    this.construirCapas();
    this.construirAcciones();
    this.construirExperimenta();
    this.mostrarErrores([]);
    if (this.lienzo.W > 0) this.lienzo.ajustar(this.modelo.limites());
    this.cambiarModo(this.modo, { silencioso: true });
    this.prepararInicio();
    this.refrescar();
  }

  /* ---------- Modos: aprendizaje guiado / experimentación libre ---------- */
  cambiarModo(modo, { silencioso = false } = {}) {
    this.modo = modo;
    this.raiz.dataset.modoActual = modo;
    this.raiz.querySelectorAll("[data-modo]").forEach((b) => b.setAttribute("aria-selected", b.dataset.modo === modo));
    const guiado = modo === "guiado";
    this.el.guia.hidden = !guiado;
    this.el.experimenta.hidden = guiado;
    this.raiz.querySelector(".sim-boton-tutorial").hidden = false;
    if (guiado) { this.detenerAnimacion(); this.practica.iniciar(); this.lienzo.W > 0 && this.lienzo.ajustar(this.modelo.limites()); }
    if (!silencioso) this.refrescar();
  }

  /** Reiniciar simulación: valores originales + vista + animación + práctica guiada desde el reto 1. */
  reiniciarSimulacion() {
    this.detenerAnimacion();
    this.modelo.reiniciar();
    this.mostrarErrores([]);
    if (this.lienzo.W > 0) this.lienzo.ajustar(this.modelo.limites());
    if (this.modo === "guiado") this.practica.iniciar();
    this.refrescar();
  }

  /* ---------- Pantalla de bienvenida (solo la primera vez) ---------- */
  prepararInicio() {
    const visto = AlmacenLocal.leer(`bp-sim-visto:${this.config.id}`, false);
    if (visto || this.opciones.inicio === false) { this.ocultarInicio(); return; }
    this.el.inicio.innerHTML = `
      <div class="sim-inicio-caja">
        <h4>¡Vamos a experimentar!</h4>
        <p>Si es tu primera vez, te mostramos en seis pasos cortos cómo se usa este simulador.</p>
        <div class="sim-inicio-botones">
          <button type="button" class="boton" data-i="tutorial">Ver cómo se usa</button>
          <button type="button" class="boton boton-claro" data-i="comenzar">Comenzar simulación</button>
        </div>
      </div>`;
    this.el.inicio.hidden = false;
    this.el.inicio.querySelector('[data-i="comenzar"]').addEventListener("click", () => { AlmacenLocal.guardar(`bp-sim-visto:${this.config.id}`, true); this.ocultarInicio(); });
    this.el.inicio.querySelector('[data-i="tutorial"]').addEventListener("click", () => { this.ocultarInicio(); this.tutorial.abrir(); });
  }
  ocultarInicio() { this.el.inicio.hidden = true; this.el.inicio.innerHTML = ""; }

  construirCapas() {
    const nombres = { vectores: "Vectores de campo", lineas: "Líneas de campo", potencial: "Mapa de potencial", etiquetas: "Etiquetas" };
    const disponibles = Object.keys(nombres).filter((c) => (c === "potencial" ? this.modelo.mapaPotencial : c === "etiquetas" ? true : this.modelo.tieneCampo));
    this.el.capas.innerHTML = "";
    for (const c of disponibles) {
      const l = crear("label", { class: "capa" }), chk = crear("input", { type: "checkbox" });
      chk.checked = this.capas[c];
      chk.addEventListener("change", () => { this.capas[c] = chk.checked; this.dibujar(); });
      l.append(chk, crear("span", {}, nombres[c]));
      this.el.capas.appendChild(l);
    }
  }

  construirAcciones() {
    this.el.acciones.innerHTML = "";
    for (const a of this.modelo.acciones ? this.modelo.acciones() : []) {
      const b = crear("button", { type: "button", class: "boton-accion" }, a.etiqueta);
      b.addEventListener("click", () => { this.mostrarErrores(a.ejecutar().errores || []); this.refrescar(); });
      this.el.acciones.appendChild(b);
    }
    this.el.animacion.innerHTML = "";
    this.botonPlay = null;
    if (this.modelo.esAnimable) {
      const play = crear("button", { type: "button", class: "sim-play" }, "▶ Iniciar");
      const reiniciar = crear("button", { type: "button" }, "↺ Volver al inicio");
      play.addEventListener("click", () => (this.animando ? this.detenerAnimacion() : this.iniciarAnimacion()));
      reiniciar.addEventListener("click", () => { this.detenerAnimacion(); this.modelo.alActualizar(); this.botonPlay.textContent = "▶ Iniciar"; this.refrescar(); });
      this.el.animacion.append(play, reiniciar);
      this.botonPlay = play;
    }
  }

  construirExperimenta() {
    const preguntas = this.config.preguntas.map((q) => `<details><summary>${q.p}</summary><div class="detalle"><p><b>Respuesta:</b> ${q.r}</p></div></details>`).join("");
    this.el.experimentaCuerpo.innerHTML = `<p>Antes de abrir cada pregunta, predice la respuesta y compruébala en el simulador.</p>${preguntas}`;
  }

  /* ---------- Cambios de parámetros ---------- */
  cambiar(cambios) {
    const res = this.modelo.actualizarParametros(cambios);
    this.mostrarErrores(res.errores);
    if (!res.ok) { this.panel.sincronizar(this.modelo.obtenerVariables()); return false; }
    this.detenerAnimacion();
    this.refrescar();
    return true;
  }

  mostrarErrores(errores) { this.el.errores.innerHTML = errores.map((e) => `<p>⚠ ${e}</p>`).join(""); }

  /* ---------- Dibujo y actualización ---------- */
  dibujar() { if (this.lienzo.W > 0) this.dibujante.dibujar(this.modelo, this.capas, this.arrastrando || this.cercano); }

  refrescar({ pasos = true } = {}) {
    if (!this.modelo) return;
    this.panel.sincronizar(this.modelo.obtenerVariables());
    this.dibujar();
    this.mostrarResultado();
    if (this.el.avanzadas.open) {
      this.resultados.mostrar(this.modelo.resultados());
      const g = this.modelo.grafica();
      this.el.grafica.hidden = !g;
      if (g) { this.el.grafica.querySelector("h5").textContent = g.titulo; this.grafica.dibujar(g); }
    }
    this.mostrarEstado();
    if (this.modo === "guiado") this.practica.verificar();
    if (pasos) this.programarPasos();
  }

  /** Parte 3 · Resultado: los valores principales, cómo eran en el ejercicio original y por qué. */
  mostrarResultado() {
    const ahora = this.modelo.resultados(), antes = this.original.resultados();
    const filas = ahora.map((r, i) => ({ ...r, antes: antes[i] })).filter((r) => r.destacado);
    this.el.destacados.innerHTML = (filas.length ? filas : ahora.slice(0, 1)).map((r) =>
      `<div class="destacado"><span>${r.etiqueta}</span><b>${r.valor}</b>${r.antes && r.antes.valor !== r.valor ? `<small>Original: ${r.antes.valor}</small>` : ""}</div>`).join("");
  }

  /** Indicador "ejercicio original" / "escenario modificado". */
  mostrarEstado() {
    const cambios = this.modelo.descripcionCambios();
    const nombre = this.config.origen === "material" ? "Ejercicio original del profesor" : "Valores originales del ejemplo";
    if (!cambios.length) {
      this.el.estado.className = "sim-estado original";
      this.el.estado.textContent = nombre;
      this.el.estado.title = "";
      this.el.estadoMini.textContent = "· valores originales";
    } else {
      this.el.estado.className = "sim-estado modificado";
      this.el.estado.textContent = `Escenario modificado por ti: ${cambios.join("; ")}`;
      this.el.estado.title = cambios.join("\n");
      this.el.estadoMini.textContent = "· con tus valores";
    }
  }

  /** El "por qué" y el ejercicio resuelto (KaTeX) se actualizan con una pequeña espera para que arrastrar sea fluido. */
  programarPasos(espera = 120) {
    clearTimeout(this.esperaPasos);
    this.esperaPasos = setTimeout(() => {
      const partes = this.modelo.ejercicioResuelto();
      const interp = partes.find((p) => p.id === "interpretacion");
      this.el.porque.innerHTML = interp && interp.pasos.length ? `<b>¿Por qué?</b> ${interp.pasos.map((p) => p.texto).join(" ")}` : "";
      if (this.el.procedimiento.open) this.resolucion.mostrarEjercicio(partes);
    }, espera);
  }

  /* ---------- Animación (solo simulaciones con actualizar(dt)) ---------- */
  iniciarAnimacion() {
    if (this.modelo.estado && this.modelo.estado.detenido) this.modelo.alActualizar();
    this.animando = true; this.botonPlay.textContent = "❚❚ Pausar";
    let anterior = performance.now();
    const cuadro = (ahora) => {
      if (!this.animando) return;
      const dt = Math.min(0.05, (ahora - anterior) / 1000) * (this.config.escalaTiempo || 1);
      anterior = ahora;
      this.modelo.actualizar(dt);
      this.dibujar();
      this.mostrarResultado();
      if (this.modo === "guiado") this.practica.verificar();
      if (this.modelo.estado.detenido) { this.detenerAnimacion(); this.refrescar(); return; }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }
  detenerAnimacion() {
    if (!this.animando) return;
    this.animando = false;
    if (this.botonPlay) this.botonPlay.textContent = "▶ Continuar";
    this.programarPasos();
  }

  /* ---------- Ratón y pantalla táctil ---------- */
  conectarPuntero() {
    const cv = this.el.canvas;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const buscar = (p) => {
      let mejor = null, dmin = 22;
      for (const h of this.modelo.arrastrables()) { const s = this.lienzo.aPantalla(h.pos), d = Math.hypot(s.x - p.x, s.y - p.y); if (d < dmin) { dmin = d; mejor = h; } }
      return mejor;
    };
    cv.addEventListener("pointerdown", (e) => {
      const p = pos(e), h = buscar(p);
      cv.setPointerCapture(e.pointerId);
      if (h) { this.arrastrando = h.id; this.detenerAnimacion(); }
      else this.paneo = p;
    });
    cv.addEventListener("pointermove", (e) => {
      const p = pos(e);
      if (this.arrastrando) {
        const h = this.modelo.arrastrables().find((x) => x.id === this.arrastrando);
        if (!h) return;
        const res = this.modelo.actualizarParametros(h.alMover(this.lienzo.aMundo(p.x, p.y)));
        this.mostrarErrores(res.errores);
        if (res.ok) this.refrescar();
      } else if (this.paneo) {
        this.lienzo.desplazar(p.x - this.paneo.x, p.y - this.paneo.y); this.paneo = p; this.dibujar();
      } else {
        const h = buscar(p), id = h ? h.id : null;
        cv.style.cursor = h ? "grab" : "move";
        if (id !== this.cercano) { this.cercano = id; this.dibujar(); }
      }
    });
    const soltar = () => { this.arrastrando = null; this.paneo = null; this.dibujar(); };
    cv.addEventListener("pointerup", soltar);
    cv.addEventListener("pointercancel", soltar);
    cv.addEventListener("wheel", (e) => { e.preventDefault(); const p = pos(e); this.lienzo.zoom(e.deltaY < 0 ? 1.12 : 0.89, p.x, p.y); this.dibujar(); }, { passive: false });
  }
}

/* ---------- Montaje ---------- */
const BeyondSim = {
  /** Crea los simuladores de un contenedor (por ejemplo, la lección visible). Solo una vez por elemento. */
  montar(contenedor = document) {
    contenedor.querySelectorAll(".simulador[data-ejercicios]:not(.sim-montado)").forEach((raiz) => {
      try {
        const ejercicios = raiz.dataset.ejercicios.split(",").map((id) => ejercicioPorId(id.trim()));
        new Simulador(raiz, ejercicios, { modo: raiz.dataset.modo || "guiado", procedimiento: raiz.dataset.procedimiento || "cerrado", inicio: raiz.dataset.inicio !== "no" });
      } catch (e) {
        raiz.innerHTML = `<p class="sim-error">No se pudo cargar el simulador: ${e.message}</p>`;
        console.error(e);
      }
    });
    // Ejercicios resueltos escritos en la lección: se recorren en 6 pasos
    contenedor.querySelectorAll(".ejercicio-resuelto > ol.ejercicio-10").forEach((ol) => organizarEnPasos(ol));
    // Ejercicios resueltos "estáticos" (siempre con los valores ORIGINALES)
    contenedor.querySelectorAll(".ejercicio-vivo[data-ejercicio]:not(.listo)").forEach((el) => {
      const cfg = ejercicioPorId(el.dataset.ejercicio), modelo = new CLASES_SIMULACION[cfg.clase](cfg);
      el.classList.add("listo");
      new PanelResolucion(el).mostrarEjercicio(modelo.ejercicioResuelto());
    });
  },
};

document.addEventListener("DOMContentLoaded", () => {
  // En las páginas del libro, libro.js monta los simuladores al mostrar cada lección.
  if (!document.querySelector("[data-libro]")) BeyondSim.montar(document);
});
