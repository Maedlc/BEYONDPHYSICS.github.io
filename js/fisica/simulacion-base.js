/* =========================================================
   BEYOND PHYSICS — Clase abstracta SimulacionFisica
   Define el contrato común de todas las simulaciones:
     obtenerVariables()          → copia de los parámetros actuales
     actualizarParametros(obj)   → valida y aplica cambios
     reiniciar()                 → vuelve a los VALORES INICIALES (constantes)
     validarParametros(obj)      → lista de errores (vacía si todo está bien)
     calcularCampo(punto)        → Vector2  (solo si tiene sentido físico)
     resultados(), pasos(), escena(), arrastrables(), grafica()
   "Interfaces" opcionales (se comprueban con tieneFuerza / esAnimable):
     calcularFuerza()            → simulaciones donde hay una carga o cuerpo
     actualizar(dt)              → simulaciones con movimiento
   ========================================================= */
"use strict";

/** Copia profunda sencilla (los parámetros solo contienen números, textos, listas y objetos). */
function copiaProfunda(objeto) { return JSON.parse(JSON.stringify(objeto)); }

/** Congela un objeto y todo lo que contiene (las constantes no se pueden modificar). */
function congelarProfundo(objeto) {
  Object.values(objeto).forEach((v) => { if (v && typeof v === "object" && !Object.isFrozen(v)) congelarProfundo(v); });
  return Object.freeze(objeto);
}

class SimulacionFisica {
  /**
   * @param {object} config Configuración del ejercicio (js/config/ejercicios.js):
   *   valoresIniciales (congelados) y definición de cada parámetro.
   */
  constructor(config) {
    if (new.target === SimulacionFisica) throw new TypeError("SimulacionFisica es abstracta: usa una subclase.");
    this.config = config;
    this._parametros = copiaProfunda(config.valoresIniciales);
  }

  /** Atajo de solo lectura para usar dentro de las subclases. */
  get p() { return this._parametros; }

  obtenerVariables() { return copiaProfunda(this._parametros); }

  actualizarParametros(cambios) {
    const candidato = { ...this._parametros, ...copiaProfunda(cambios) };
    const errores = this.validarParametros(candidato);
    if (errores.length > 0) return { ok: false, errores };
    this._parametros = candidato;
    this.alActualizar();
    return { ok: true, errores: [] };
  }

  reiniciar() {
    this._parametros = copiaProfunda(this.config.valoresIniciales);
    this.alActualizar();
  }

  /**
   * Validación genérica. Los valores NO se limitan a un rango: el deslizador es solo
   * una comodidad y en la casilla se puede escribir cualquier número. Solo se rechaza
   * lo que no tiene sentido físico o técnico:
   *  - que no sea un número;
   *  - longitudes, distancias, áreas, masas… (min > 0 en la configuración) ≤ 0;
   *  - magnitudes que no pueden ser negativas (min = 0) < 0;
   *  - límites duros declarados (minDuro / maxDuro), p. ej. κ ≥ 1 o N ≤ 5 000.
   */
  validarParametros(c) {
    const errores = [];
    for (const def of this.config.parametros || []) {
      if (def.tipo && def.tipo !== "numero") continue;
      const v = c[def.clave], e = def.escala || 1, u = def.unidad ? ` ${def.unidad}` : "";
      if (!Number.isFinite(v)) errores.push(`${def.etiqueta}: escribe un número válido.`);
      else if (def.minDuro !== undefined && v < def.minDuro - 1e-12) errores.push(`${def.etiqueta} no puede ser menor que ${+(def.minDuro / e).toPrecision(4)}${u}.`);
      else if (def.maxDuro !== undefined && v > def.maxDuro + 1e-12) errores.push(`${def.etiqueta} no puede ser mayor que ${+(def.maxDuro / e).toPrecision(4)}${u}.`);
      else if (def.min > 0 && v <= 0) errores.push(`${def.etiqueta} debe ser mayor que 0.`);
      else if (def.min === 0 && v < 0) errores.push(`${def.etiqueta} no puede ser negativo.`);
    }
    if (errores.length === 0) errores.push(...this.validarFisica(c));
    return errores;
  }

  /** Reglas físicas propias de cada simulación (las subclases la sobrescriben). */
  validarFisica(c) { return []; }

  /** Gancho que se ejecuta después de cada cambio (por ejemplo, reiniciar una animación). */
  alActualizar() {}

  // ---- Métodos que cada simulación debe implementar ----
  resultados() { throw new Error(`${this.constructor.name} debe implementar resultados()`); }
  pasos() { throw new Error(`${this.constructor.name} debe implementar pasos()`); }
  escena() { throw new Error(`${this.constructor.name} debe implementar escena()`); }

  // ---- Métodos opcionales con comportamiento por defecto ----
  arrastrables() { return []; }
  grafica() { return null; }
  limites() { return { xmin: -2, xmax: 2, ymin: -1.5, ymax: 1.5 }; }
  /* ---- Ejercicio original vs. escenario modificado ---- */
  /** Lista de claves cuyo valor actual es distinto del valor inicial (constante) del ejercicio. */
  cambiosRespectoOriginal() {
    const ini = this.config.valoresIniciales, act = this._parametros;
    const igual = (a, b) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) : JSON.stringify(a) === JSON.stringify(b));
    return Object.keys(ini).filter((k) => k !== "seleccion" && !igual(ini[k], act[k]));
  }
  get esOriginal() { return this.cambiosRespectoOriginal().length === 0; }

  /**
   * Ejercicio resuelto en 10 partes (plantilla común para TODAS las simulaciones).
   * Usa los pasos propios de cada clase (pasos()) y los clasifica; lo que la clase
   * no aporta (enunciado, incógnita, justificación, conversión) sale de la configuración.
   */
  ejercicioResuelto() {
    const partes = Object.fromEntries(SimulacionFisica.PARTES.map(([id]) => [id, []]));
    for (const p of this.pasos()) partes[p.parte || SimulacionFisica.clasificarPaso(p.titulo)].push(p);
    const cfg = this.config;
    partes.enunciado.push(paso("", cfg.enunciado || cfg.descripcion));
    const cambios = this.descripcionCambios();
    if (cambios.length) partes.enunciado.push(paso("", `<b>Escenario modificado por ti.</b> Es el mismo problema, pero con estos valores distintos al original: ${cambios.join("; ")}. Todo el procedimiento de abajo usa tus valores.`));
    if (!partes.formula.length && cfg.formula) partes.formula.push(paso("", "", cfg.formula));
    if (cfg.justificacion) partes.justificacion.unshift(paso("", cfg.justificacion));
    if (cfg.incognita) partes.incognita.push(paso("", cfg.incognita));
    partes.conversion.push(...this.conversiones());
    if (!partes.sustitucion.length) partes.sustitucion.push(paso("", "Los datos (ya en unidades SI) se reemplazan directamente en las expresiones de la parte 4; cada sustitución aparece junto a su cálculo en la parte 8."));
    if (!partes.operaciones.length) partes.operaciones.push(paso("", "En este ejercicio las operaciones se hicieron en la misma línea que la sustitución (parte 7): primero se calculan las cantidades intermedias y después el cociente final."));
    if (!partes.resultado.length) {
      const r = this.resultados().filter((x) => x.destacado);
      partes.resultado.push(paso("", r.map((x) => `<b>${x.etiqueta}:</b> ${x.valor}`).join("<br>")));
    }
    return SimulacionFisica.PARTES.map(([id, titulo]) => ({ id, titulo, pasos: partes[id] }));
  }

  /** Texto legible de cada valor modificado: "Carga q₂: −2 μC → −3 μC". */
  descripcionCambios() {
    const claves = this.cambiosRespectoOriginal(), defs = this.config.parametros || [], act = this.obtenerVariables(), ini = this.config.valoresIniciales;
    const mostrar = (def, v) => (def.tipo === "interruptor" ? (v ? "sí" : "no") : def.tipo === "opcion" ? (def.opciones.find((o) => o.valor === v) || {}).texto : `${Formato.num(v / (def.escala || 1), 4)} ${def.unidad || ""}`.trim());
    const out = [];
    for (const k of claves) {
      const def = defs.find((d) => d.clave === k);
      if (def) out.push(`${def.etiqueta}: ${mostrar(def, ini[k])} → ${mostrar(def, act[k])}`);
      else out.push(k === "cargas" ? "posición o cantidad de cargas" : `${k}`);
    }
    return out.filter((t, i, a) => a.indexOf(t) === i && !/^seleccion$/.test(t));
  }

  /** Conversión al SI de cada parámetro que se muestra en otra unidad (μC, nC, mm, cm²...). */
  conversiones() {
    const filas = [];
    for (const def of this.config.parametros || []) {
      if (def.tipo && def.tipo !== "numero") continue;
      const v = this.obtenerVariables()[def.clave];
      if (!Number.isFinite(v) || !def.escala || def.escala === 1 || def.unidad === "%") continue;
      filas.push(`${def.etiqueta}: ${Formato.num(v / def.escala, 4)} ${def.unidad} = ${Formato.num(v, 4)} ${SimulacionFisica.unidadSI(def.unidad)}`);
    }
    return [paso("", filas.length ? `Pasamos todo al Sistema Internacional antes de sustituir:<br>${filas.join("<br>")}` : "Todos los datos ya están en unidades del Sistema Internacional (m, C, V); no hace falta convertir.")];
  }

  static unidadSI(u) {
    return { "μC": "C", nC: "C", "μC/m": "C/m", "μC/m²": "C/m²", "cm²": "m²", mm: "m", "μg": "kg", cm: "m" }[u] || u;
  }

  /** Clasifica un paso por su título (se puede forzar con paso(titulo, texto, tex, parte)). */
  static clasificarPaso(titulo = "") {
    const t = titulo.replace(/^[\d.]+\s*/, "").toLowerCase();
    const reglas = [
      ["datos", /^datos/], ["interpretacion", /^interpreta/], ["resultado", /^(resultado|magnitud y direcci)/], ["sustitucion", /^(sustituci|despeje|flujo$)/],
      ["formula", /^(fórmula|ley de|segunda ley|diferencial|campo de un elemento|integral|fuera del eje|capacitancia en el vac|flujo a través)/],
      ["justificacion", /^(simetría|sin simetría|geometría|densidad|superficie gaussiana|procedimiento|método|conservación|por qué)/],
    ];
    for (const [parte, re] of reglas) if (re.test(t)) return parte;
    return "operaciones";
  }

  get tieneCampo() { return typeof this.calcularCampo === "function"; }
  get tieneFuerza() { return typeof this.calcularFuerza === "function"; }
  get esAnimable() { return typeof this.actualizar === "function"; }
}

/**
 * Simulación cuyo campo proviene de una o varias fuentes de carga.
 * calcularCampo() usa polimorfismo: suma lo que cada fuente calcule,
 * sin importar si es CargaPuntual, BarraFinita o AnilloCargado.
 */
/** Las 10 partes de todo ejercicio resuelto (orden pedagógico). */
SimulacionFisica.PARTES = Object.freeze([
  ["enunciado", "1. Enunciado"], ["datos", "2. Datos conocidos"], ["incognita", "3. Incógnita"], ["formula", "4. Fórmula"],
  ["justificacion", "5. Justificación de la fórmula"], ["conversion", "6. Conversión de unidades"], ["sustitucion", "7. Sustitución"],
  ["operaciones", "8. Operaciones matemáticas"], ["resultado", "9. Resultado"], ["interpretacion", "10. Interpretación física"],
]);

class SimulacionDeCampo extends SimulacionFisica {
  constructor(config) {
    super(config);
    if (new.target === SimulacionDeCampo) throw new TypeError("SimulacionDeCampo es abstracta.");
  }
  /** Cada subclase devuelve sus fuentes según los parámetros actuales. */
  fuentes() { throw new Error(`${this.constructor.name} debe implementar fuentes()`); }

  calcularCampo(punto) {
    return this.fuentes().reduce((total, fuente) => total.sumar(fuente.calcularCampo(punto)), Vector2.cero());
  }
  calcularPotencial(punto) {
    return this.fuentes().reduce((total, fuente) => total + fuente.calcularPotencial(punto), 0);
  }
  /** Distancia a la fuente más cercana (para no dibujar vectores encima de las cargas). */
  distanciaMinima(punto) {
    return Math.min(...this.fuentes().map((f) => f.distanciaA(punto)));
  }
  semillasLineas() {
    return this.fuentes().filter((f) => f.carga > 0).flatMap((f) => f.semillasLineas());
  }
  semillasLineasNegativas() {
    return this.fuentes().filter((f) => f.carga < 0).flatMap((f) => f.semillasLineas());
  }
}

/* ---------- Ayudas para escribir los pasos en LaTeX ---------- */
const T = (valor, cifras = 3) => Formato.tex(valor, cifras);
const VEC = (v, unidad, cifras = 3) => `\\left(${T(v.x, cifras)}\\,\\hat{i} ${v.y < 0 ? "-" : "+"} ${T(Math.abs(v.y), cifras)}\\,\\hat{j}\\right)\\,\\text{${unidad}}`;
const paso = (titulo, texto, tex = "", parte = null) => ({ titulo, texto, tex, parte });
