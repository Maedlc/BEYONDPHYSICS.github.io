/* =========================================================
   BEYOND PHYSICS — Vista: paneles de la interfaz
   PanelControles  → deslizadores + campos numéricos (a partir de la configuración)
   PanelResultados → lista de resultados numéricos
   PanelResolucion → pasos con fórmulas en LaTeX (KaTeX)
   ========================================================= */
"use strict";

/** Crea un elemento HTML de forma corta: crear("div", { class: "x" }, "texto") */
function crear(etiqueta, atributos = {}, contenido = "") {
  const el = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
  if (contenido) el.innerHTML = contenido;
  return el;
}

class PanelControles {
  /**
   * @param {HTMLElement} contenedor
   * @param {Array} parametros definiciones de js/config/ejercicios.js
   * @param {Function} alCambiar recibe { clave: valorEnSI }
   */
  /**
   * @param {object} opciones { basicos: [claves esenciales], avanzado: contenedor para el resto }
   *   Los controles esenciales se ven siempre; los demás van en "Opciones avanzadas".
   */
  constructor(contenedor, parametros, alCambiar, { basicos = null, avanzado = null } = {}) {
    this.contenedor = contenedor;
    this.parametros = parametros;
    this.alCambiar = alCambiar;
    this.entradas = {};
    contenedor.innerHTML = "";
    if (avanzado) avanzado.innerHTML = "";
    this.cantidadAvanzados = 0;
    parametros.forEach((def) => {
      const esAvanzado = basicos && avanzado && !basicos.includes(def.clave);
      if (esAvanzado) this.cantidadAvanzados++;
      (esAvanzado ? avanzado : contenedor).appendChild(this.crearFila(def));
    });
  }

  decimales(def) { const paso = def.paso / (def.escala || 1); return Math.max(0, Math.min(6, -Math.floor(Math.log10(paso) + 1e-9))); }

  crearFila(def) {
    const id = `ctrl-${def.clave}-${Math.random().toString(36).slice(2, 7)}`;
    if (def.tipo === "opcion") {
      const fila = crear("label", { class: "ctrl" }, `<span class="ctrl-etiqueta">${def.etiqueta}</span>`);
      const sel = crear("select", { id });
      def.opciones.forEach((o) => sel.appendChild(crear("option", { value: o.valor }, o.texto)));
      sel.addEventListener("change", () => this.alCambiar({ [def.clave]: sel.value }));
      fila.appendChild(sel); this.entradas[def.clave] = { sel }; return fila;
    }
    if (def.tipo === "interruptor") {
      const fila = crear("label", { class: "ctrl ctrl-interruptor" });
      const chk = crear("input", { type: "checkbox", id });
      chk.addEventListener("change", () => this.alCambiar({ [def.clave]: chk.checked }));
      fila.append(chk, crear("span", {}, def.etiqueta)); this.entradas[def.clave] = { chk }; return fila;
    }
    // Numérico: deslizador + campo editable (se muestran en la unidad de la interfaz)
    const e = def.escala || 1, dec = this.decimales(def);
    const fila = crear("div", { class: "ctrl" });
    const cabeza = crear("div", { class: "ctrl-cabeza" });
    const etiqueta = crear("label", { for: id, class: "ctrl-etiqueta" }, def.etiqueta);
    const numero = crear("input", { type: "number", id, step: "any", "aria-label": def.etiqueta });   // sin mínimo ni máximo
    const unidad = crear("span", { class: "ctrl-unidad" }, def.unidad || "");
    const valor = crear("span", { class: "ctrl-valor" }); valor.append(numero, unidad);
    cabeza.append(etiqueta, valor);
    const rango = crear("input", { type: "range", min: def.min / e, max: def.max / e, step: def.paso / e, "aria-label": def.etiqueta });
    const enviar = (v) => this.alCambiar({ [def.clave]: def.paso >= 1 && e === 1 ? Math.round(v) : +(v * e).toPrecision(10) });
    rango.addEventListener("input", () => { numero.value = (+rango.value).toFixed(dec); enviar(+rango.value); });
    numero.addEventListener("change", () => { if (numero.value !== "") enviar(+numero.value); });
    fila.append(cabeza, rango);
    if (def.ayuda) fila.appendChild(crear("small", { class: "ctrl-ayuda" }, def.ayuda));
    this.entradas[def.clave] = { numero, rango, e, dec };
    return fila;
  }

  /** Pone en los controles los valores actuales del modelo (por ejemplo, después de arrastrar). */
  sincronizar(variables) {
    for (const [clave, ent] of Object.entries(this.entradas)) {
      const v = variables[clave];
      if (ent.sel) ent.sel.value = v;
      else if (ent.chk) ent.chk.checked = !!v;
      else if (Number.isFinite(v)) {
        const mostrado = v / ent.e;
        if (document.activeElement !== ent.numero) ent.numero.value = +mostrado.toFixed(Math.max(ent.dec, 4));
        // Si el valor escrito sale del rango del deslizador, el deslizador se amplía
        if (mostrado > +ent.rango.max) ent.rango.max = mostrado;
        if (mostrado < +ent.rango.min) ent.rango.min = mostrado;
        ent.rango.value = mostrado;
        const pct = ((mostrado - ent.rango.min) / (ent.rango.max - ent.rango.min)) * 100;
        ent.rango.style.setProperty("--pct", `${Math.min(100, Math.max(0, pct))}%`);
      }
    }
  }
}

class PanelResultados {
  constructor(contenedor) { this.contenedor = contenedor; }
  mostrar(resultados) {
    this.contenedor.innerHTML = resultados.map((r) =>
      `<div class="resultado-fila${r.destacado ? " destacado" : ""}"><span>${r.etiqueta}</span><b>${r.valor}</b></div>`).join("");
  }
}

class PanelResolucion {
  constructor(contenedor) { this.contenedor = contenedor; }

  /** Dibuja una fórmula LaTeX con KaTeX (si no está disponible, muestra el texto). */
  static formula(el, tex) {
    if (window.katex) window.katex.render(tex, el, { displayMode: true, throwOnError: false, strict: false });
    else el.textContent = tex;
  }

  mostrar(pasos) {
    const lista = crear("ol", { class: "pasos-resolucion" });
    for (const p of pasos) {
      const li = crear("li");
      li.appendChild(crear("h4", {}, p.titulo));
      if (p.texto) li.appendChild(crear("p", {}, p.texto));
      if (p.tex) { const f = crear("div", { class: "formula-tex" }); PanelResolucion.formula(f, p.tex); li.appendChild(f); }
      lista.appendChild(li);
    }
    this.contenedor.replaceChildren(lista);
  }
}

/**
 * Ejercicio resuelto en 10 partes (enunciado → interpretación).
 * Recibe modelo.ejercicioResuelto(); cada parte contiene uno o más pasos.
 */
PanelResolucion.prototype.mostrarEjercicio = function (partes) {
  this.estado = this.estado || { paso: 0, completo: false };
  const lista = crear("ol", { class: "ejercicio-10" });
  const titulosObvios = /^(datos|fórmula|sustituci|resultado|interpreta)/i;
  for (const parte of partes) {
    const li = crear("li", { class: `parte parte-${parte.id}` });
    li.appendChild(crear("h4", {}, parte.titulo));
    for (const p of parte.pasos) {
      const sub = (p.titulo || "").replace(/^[\d.]+\s*/, "");
      if (sub && !titulosObvios.test(sub)) li.appendChild(crear("h5", {}, sub));
      if (p.texto) li.appendChild(crear("p", {}, p.texto));
      if (p.tex) { const f = crear("div", { class: "formula-tex" }); PanelResolucion.formula(f, p.tex); li.appendChild(f); }
    }
    lista.appendChild(li);
  }
  this.contenedor.replaceChildren(lista);
  organizarEnPasos(lista, this.estado);
};

/* ---------- Ejercicio resuelto paso a paso ----------
   Las 10 partes se agrupan en 6 pasos que el estudiante recorre uno a uno
   (o despliega completos). No se oculta nada: solo se ordena. */
const PASOS_EJERCICIO = [
  ["Identificar los datos", ["enunciado", "datos", "conversion"]],
  ["Determinar qué se busca", ["incognita"]],
  ["Seleccionar la fórmula", ["formula", "justificacion"]],
  ["Sustituir los valores", ["sustitucion"]],
  ["Resolver las operaciones", ["operaciones", "resultado"]],
  ["Interpretar el resultado", ["interpretacion"]],
];

function organizarEnPasos(lista, estado = { paso: 0, completo: false }) {
  const raiz = crear("div", { class: "ejercicio-pasos" });
  const cabeza = crear("div", { class: "ejercicio-cabeza" });
  const grupos = PASOS_EJERCICIO.map(([titulo, ids], n) => {
    const g = crear("div", { class: "grupo-paso", "data-n": n });
    g.appendChild(crear("p", { class: "grupo-titulo" }, `Paso ${n + 1}. ${titulo}`));
    const ol = crear("ol", { class: "ejercicio-10" });
    ids.forEach((id) => { const li = lista.querySelector(`.parte-${id}`); if (li) ol.appendChild(li); });
    g.appendChild(ol);
    return g;
  });
  const botones = crear("div", { class: "ejercicio-botones" });
  const anterior = crear("button", { type: "button", class: "boton boton-claro boton-chico" }, "← Paso anterior");
  const siguiente = crear("button", { type: "button", class: "boton boton-chico" }, "Siguiente paso →");
  const todo = crear("button", { type: "button", class: "enlace-boton" });
  botones.append(anterior, siguiente, todo);
  const dibujar = () => {
    const n = estado.paso;
    grupos.forEach((g, i) => { g.hidden = !estado.completo && i !== n; });
    cabeza.innerHTML = estado.completo ? "<b>Procedimiento completo</b>"
      : `<b>Paso ${n + 1} de ${grupos.length}</b><span class="puntos">${grupos.map((_, i) => `<i class="${i <= n ? "hecho" : ""}"></i>`).join("")}</span>`;
    anterior.hidden = siguiente.hidden = estado.completo;
    anterior.disabled = n === 0;
    siguiente.disabled = n === grupos.length - 1;
    todo.textContent = estado.completo ? "Ver paso a paso" : "Ver el procedimiento completo";
  };
  anterior.addEventListener("click", () => { estado.paso = Math.max(0, estado.paso - 1); dibujar(); });
  siguiente.addEventListener("click", () => { estado.paso = Math.min(grupos.length - 1, estado.paso + 1); dibujar(); });
  todo.addEventListener("click", () => { estado.completo = !estado.completo; dibujar(); });
  raiz.append(cabeza, ...grupos, botones);
  lista.replaceWith(raiz);
  dibujar();
  return raiz;
}
