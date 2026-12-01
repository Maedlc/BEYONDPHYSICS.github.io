/* =========================================================
   BEYOND PHYSICS — Laboratorios interactivos (código propio)
   Tres laboratorios de experimentación libre, dibujados en <canvas>:
     - LabCoulomb       → "Ley de Coulomb" (capítulo 1)
     - LabCargasCampos  → "Cargas y campos" (temas 2.1 y 4)
     - LabCapacitor     → "Laboratorio de capacitores" (capítulo 5)
   Todos heredan de LaboratorioInteractivo, que se encarga del lienzo,
   del arrastre con ratón o dedo y de los controles del panel.
   No necesitan internet ni bibliotecas externas.
   ========================================================= */
"use strict";

/* ---------- Utilidades de dibujo y formato ---------- */
const LAB_COLORES = Object.freeze({
  positiva: "#C8324B", negativa: "#2F6FD0", violeta: "#613D90", campo: "#7A5AA8",
  fuerza: "#2E8B3E", texto: "#1E1530", suave: "#6A6070", borde: "#E6DCE4", fondo: "#FFFFFF", sensor: "#E0A100",
});
const LAB_K = typeof CONSTANTES !== "undefined" ? CONSTANTES.k : 8.99e9;
const LAB_EPS0 = typeof CONSTANTES !== "undefined" ? CONSTANTES.epsilon0 : 8.854e-12;

const LAB_SUPERINDICES = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
/** Número legible: notación decimal o científica (× 10ⁿ). */
function labNumero(v, cifras = 3, cientifica = false) {
  if (!Number.isFinite(v)) return "—";
  if (v === 0) return "0";
  const a = Math.abs(v);
  if (cientifica || a >= 1e4 || a < 1e-2) {
    let e = Math.floor(Math.log10(a));
    let m = v / 10 ** e;
    if (Math.abs(+m.toFixed(cifras - 1)) >= 10) { m /= 10; e += 1; }
    return `${m.toFixed(cifras - 1)} × 10${String(e).split("").map((c) => LAB_SUPERINDICES[c]).join("")}`;
  }
  return a >= 10 ** cifras ? String(Math.round(v)) : v.toPrecision(cifras);
}

function labFlecha(ctx, x1, y1, x2, y2, color, ancho = 2, punta = 9) {
  const ang = Math.atan2(y2 - y1, x2 - x1), largo = Math.hypot(x2 - x1, y2 - y1);
  if (largo < 1) return;
  const p = Math.min(punta, largo * 0.6);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = ancho;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * p * 0.7, y2 - Math.sin(ang) * p * 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - p * Math.cos(ang - 0.42), y2 - p * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - p * Math.cos(ang + 0.42), y2 - p * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function labCarga(ctx, x, y, r, signo, texto) {
  const color = signo > 0 ? LAB_COLORES.positiva : signo < 0 ? LAB_COLORES.negativa : "#9A90A0";
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.25, color);
  g.addColorStop(1, color);
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.25)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = `700 ${Math.max(11, r * 0.95)}px Manrope, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(texto ?? (signo > 0 ? "+" : signo < 0 ? "−" : "0"), x, y + 0.5);
  ctx.restore();
}

/** Etiqueta con fondo blanco (para que se lea sobre cualquier dibujo). */
function labEtiqueta(ctx, texto, x, y, { alin = "center", color = LAB_COLORES.texto, tam = 12, negrita = false } = {}) {
  const lineas = String(texto).split("\n");
  ctx.save();
  ctx.font = `${negrita ? 700 : 500} ${tam}px Manrope, system-ui, sans-serif`;
  const ancho = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 10, alto = lineas.length * (tam + 3) + 6;
  const x0 = alin === "center" ? x - ancho / 2 : alin === "right" ? x - ancho : x;
  ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.strokeStyle = LAB_COLORES.borde;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x0, y - alto / 2, ancho, alto, 6); else ctx.rect(x0, y - alto / 2, ancho, alto);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  lineas.forEach((l, i) => ctx.fillText(l, x0 + 5, y - alto / 2 + 3 + (tam + 3) * (i + 0.5)));
  ctx.restore();
}

/* =========================================================
   Clase base: lienzo + arrastre + panel de controles
   ========================================================= */
class LaboratorioInteractivo {
  constructor(raiz) {
    if (new.target === LaboratorioInteractivo) throw new Error("LaboratorioInteractivo es abstracta.");
    this.raiz = raiz;
    raiz.classList.add("lab");
    raiz.innerHTML = `<div class="lab-escena"><canvas></canvas></div><div class="lab-panel"></div>`;
    this.escena = raiz.querySelector(".lab-escena");
    this.canvas = raiz.querySelector("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.panel = raiz.querySelector(".lab-panel");
    this.w = 0;
    this.h = 0;
    this.arrastre = null;
    this.pendiente = false;

    const punto = (e) => { const r = this.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    this.canvas.addEventListener("pointerdown", (e) => {
      const p = punto(e);
      this.arrastre = this.alPresionar(p);
      if (this.arrastre) { this.canvas.setPointerCapture(e.pointerId); this.canvas.classList.add("arrastrando"); e.preventDefault(); }
    });
    this.canvas.addEventListener("pointermove", (e) => {
      const p = punto(e);
      if (this.arrastre) { this.alArrastrar(this.arrastre, p); this.pedirDibujo(); }
      else this.canvas.style.cursor = this.objetoEn(p) ? "grab" : "default";
    });
    const soltar = (e) => {
      if (!this.arrastre) return;
      this.alSoltar(this.arrastre, punto(e));
      this.arrastre = null;
      this.canvas.classList.remove("arrastrando");
      this.pedirDibujo();
    };
    this.canvas.addEventListener("pointerup", soltar);
    this.canvas.addEventListener("pointercancel", soltar);

    if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => this.redimensionar()).observe(this.escena);
    else window.addEventListener("resize", () => this.redimensionar());
  }

  /* Métodos que cada laboratorio redefine */
  objetoEn() { return null; }
  alPresionar(p) { return this.objetoEn(p); }
  alArrastrar() {}
  alSoltar() {}
  alRedimensionar() {}
  dibujarEscena() { throw new Error("Cada laboratorio debe implementar dibujarEscena()."); }
  actualizarLecturas() {}

  redimensionar() {
    const r = this.escena.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;   // está oculto: se dibuja cuando aparezca
    const dpr = window.devicePixelRatio || 1;
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.canvas.style.width = r.width + "px";
    this.canvas.style.height = r.height + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.alRedimensionar();
    this.dibujar();
  }

  pedirDibujo() {
    if (this.pendiente) return;
    this.pendiente = true;
    requestAnimationFrame(() => { this.pendiente = false; this.dibujar(); });
  }

  dibujar() {
    if (!this.w) return;
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.dibujarEscena(this.ctx);
    this.actualizarLecturas();
  }

  /* ----- Controles del panel ----- */
  grupo(titulo) {
    const g = document.createElement("div");
    g.className = "lab-grupo";
    if (titulo) g.innerHTML = `<p class="lab-grupo-titulo">${titulo}</p>`;
    this.panel.appendChild(g);
    return g;
  }

  /** Deslizador + casilla numérica. La casilla acepta cualquier valor válido; el deslizador se amplía si hace falta. */
  control(grupo, { etiqueta, unidad, min, max, paso, valor, positivo = false, alCambiar }) {
    const fila = document.createElement("label");
    fila.className = "lab-control";
    fila.innerHTML = `<span class="lab-control-cabecera"><span>${etiqueta}</span><span class="lab-control-valor"><input type="number" step="any" inputmode="decimal"> <small>${unidad}</small></span></span>
      <input type="range"><span class="lab-error" hidden></span>`;
    const [numero, barra] = fila.querySelectorAll("input");
    const error = fila.querySelector(".lab-error");
    Object.assign(barra, { min, max, step: paso });
    const poner = (v, desde) => {
      if (desde !== numero) numero.value = +v.toPrecision(6);
      if (v < +barra.min) barra.min = v;
      if (v > +barra.max) barra.max = v;
      if (desde !== barra) barra.value = v;
    };
    poner(valor);
    barra.addEventListener("input", () => { error.hidden = true; poner(+barra.value, barra); alCambiar(+barra.value); });
    numero.addEventListener("input", () => {
      const v = parseFloat(numero.value);
      if (!Number.isFinite(v)) { error.textContent = "Escribe un número válido."; error.hidden = false; return; }
      if (positivo && v <= 0) { error.textContent = "Debe ser mayor que 0."; error.hidden = false; return; }
      error.hidden = true;
      poner(v, numero);
      alCambiar(v);
    });
    grupo.appendChild(fila);
    return { poner: (v) => poner(v) };
  }

  casilla(grupo, texto, activa, alCambiar) {
    const l = document.createElement("label");
    l.className = "lab-casilla";
    l.innerHTML = `<input type="checkbox"${activa ? " checked" : ""}> <span>${texto}</span>`;
    l.querySelector("input").addEventListener("change", (e) => { alCambiar(e.target.checked); this.pedirDibujo(); });
    grupo.appendChild(l);
    return l.querySelector("input");
  }

  boton(grupo, texto, alPulsar, clase = "boton-claro") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `boton ${clase} boton-chico`;
    b.textContent = texto;
    b.addEventListener("click", () => { alPulsar(b); this.pedirDibujo(); });
    grupo.appendChild(b);
    return b;
  }

  lecturas(grupo, filas) {
    const dl = document.createElement("dl");
    dl.className = "lab-lecturas";
    const celdas = {};
    for (const [clave, texto, largo] of filas) {
      const c = largo ? ' class="lab-largo"' : "";
      dl.insertAdjacentHTML("beforeend", `<dt${c}>${texto}</dt><dd${c} data-l="${clave}">—</dd>`);
    }
    dl.querySelectorAll("dd").forEach((dd) => { celdas[dd.dataset.l] = dd; });
    grupo.appendChild(dl);
    return celdas;
  }
}

/* =========================================================
   1. Ley de Coulomb: dos cargas sobre una regla
   ========================================================= */
class LabCoulomb extends LaboratorioInteractivo {
  constructor(raiz) {
    super(raiz);
    this.inicial = { q1: 4, q2: -2, x1: 20, x2: 50 };   // μC y cm (ejemplo del curso: 0.799 N)
    Object.assign(this, structuredClone(this.inicial));
    this.ver = { valores: true, cientifica: false, regla: true, distancia: true };

    const g1 = this.grupo("Cargas");
    this.c1 = this.control(g1, { etiqueta: "Carga q₁", unidad: "μC", min: -10, max: 10, paso: 0.1, valor: this.q1, alCambiar: (v) => { this.q1 = v; this.pedirDibujo(); } });
    this.c2 = this.control(g1, { etiqueta: "Carga q₂", unidad: "μC", min: -10, max: 10, paso: 0.1, valor: this.q2, alCambiar: (v) => { this.q2 = v; this.pedirDibujo(); } });
    const g2 = this.grupo("Mostrar");
    this.casilla(g2, "Valores de la fuerza", this.ver.valores, (v) => { this.ver.valores = v; });
    this.casilla(g2, "Notación científica", this.ver.cientifica, (v) => { this.ver.cientifica = v; });
    this.casilla(g2, "Distancia entre cargas", this.ver.distancia, (v) => { this.ver.distancia = v; });
    this.casilla(g2, "Regla", this.ver.regla, (v) => { this.ver.regla = v; });
    const g3 = this.grupo("Resultado");
    this.lec = this.lecturas(g3, [["r", "Distancia r"], ["f", "Fuerza |F|"], ["tipo", "Interacción", true]]);
    this.boton(g3, "↺ Restablecer", () => {
      Object.assign(this, structuredClone(this.inicial));
      this.c1.poner(this.q1);
      this.c2.poner(this.q2);
    });
  }

  get margen() { return 34; }
  get pxPorCm() { return (this.w - 2 * this.margen) / 100; }
  get yCargas() { return this.h * 0.42; }
  xPx(cm) { return this.margen + cm * this.pxPorCm; }
  radio(q) { return 11 + 13 * Math.min(1, Math.sqrt(Math.abs(q) / 10)); }
  fuerza() {
    const r = Math.abs(this.x2 - this.x1) / 100;
    return LAB_K * Math.abs(this.q1 * 1e-6 * this.q2 * 1e-6) / (r * r);
  }

  objetoEn(p) {
    for (const i of [2, 1]) {
      const x = this.xPx(this[`x${i}`]);
      if (Math.hypot(p.x - x, p.y - this.yCargas) <= this.radio(this[`q${i}`]) + 6) return { i, dx: p.x - x };
    }
    return null;
  }

  alArrastrar(a, p) {
    let cm = (p.x - a.dx - this.margen) / this.pxPorCm;
    cm = Math.max(0, Math.min(100, cm));
    const otra = a.i === 1 ? this.x2 : this.x1;
    const minimo = (this.radio(this.q1) + this.radio(this.q2)) / this.pxPorCm;   // no se superponen
    if (Math.abs(cm - otra) < minimo) cm = cm < otra ? otra - minimo : otra + minimo;
    if (cm < 0 || cm > 100) return;
    this[`x${a.i}`] = Math.round(cm * 10) / 10;
  }

  dibujarEscena(ctx) {
    const y = this.yCargas, x1 = this.xPx(this.x1), x2 = this.xPx(this.x2);
    const F = this.fuerza(), signo = Math.sign(this.q1 * this.q2);   // + repulsión, − atracción
    // Regla
    if (this.ver.regla) {
      const yR = this.h * 0.76;
      ctx.save();
      ctx.fillStyle = "#FBF5E6";
      ctx.strokeStyle = "#D8C79A";
      ctx.fillRect(this.margen - 10, yR - 4, this.w - 2 * this.margen + 20, 34);
      ctx.strokeRect(this.margen - 10, yR - 4, this.w - 2 * this.margen + 20, 34);
      ctx.strokeStyle = "#5C5040";
      ctx.fillStyle = "#5C5040";
      ctx.font = "10px Manrope, system-ui, sans-serif";
      ctx.textAlign = "center";
      for (let cm = 0; cm <= 100; cm++) {
        const x = this.xPx(cm), largo = cm % 10 === 0 ? 12 : cm % 5 === 0 ? 8 : 4;
        if (this.pxPorCm < 3 && cm % 5 !== 0) continue;
        ctx.beginPath();
        ctx.moveTo(x, yR - 4);
        ctx.lineTo(x, yR - 4 + largo);
        ctx.stroke();
        if (cm % (this.pxPorCm < 3 ? 20 : 10) === 0) ctx.fillText(cm === 100 ? "100 cm" : cm, cm === 100 ? x - 8 : x, yR + 20);
      }
      ctx.restore();
      // líneas guía de cada carga hacia la regla
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = "rgba(97,61,144,.35)";
      for (const x of [x1, x2]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, yR - 4); ctx.stroke(); }
      ctx.restore();
    }
    // Distancia
    if (this.ver.distancia) {
      const yD = y + Math.max(this.radio(this.q1), this.radio(this.q2)) + 44;
      ctx.save();
      ctx.strokeStyle = LAB_COLORES.suave;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1, yD); ctx.lineTo(x2, yD);
      ctx.moveTo(x1, yD - 5); ctx.lineTo(x1, yD + 5);
      ctx.moveTo(x2, yD - 5); ctx.lineTo(x2, yD + 5);
      ctx.stroke();
      ctx.restore();
      labEtiqueta(ctx, `r = ${(Math.abs(this.x2 - this.x1)).toFixed(1)} cm`, (x1 + x2) / 2, yD, { tam: 12 });
    }
    // Flechas de fuerza (misma magnitud, sentidos opuestos: 3.ª ley de Newton)
    if (F > 0) {
      const largo = Math.min(this.w * 0.28, 14 + 60 * Math.log10(1 + F / 0.05));
      const dir = Math.sign(x2 - x1);   // de q₁ hacia q₂
      const s1 = signo < 0 ? dir : -dir, s2 = -s1;
      const yF = y - Math.max(this.radio(this.q1), this.radio(this.q2)) - 22;
      labFlecha(ctx, x1, yF, x1 + s1 * largo, yF, LAB_COLORES.fuerza, 4, 13);
      labFlecha(ctx, x2, yF, x2 + s2 * largo, yF, LAB_COLORES.fuerza, 4, 13);
      if (this.ver.valores) {
        const t = `${labNumero(F, 3, this.ver.cientifica)} N`, corto = this.w < 520;
        labEtiqueta(ctx, corto ? `F₂₁ = ${t}` : `Fuerza sobre q₁ por q₂\n${t}`, x1 + (s1 * largo) / 2, yF - (corto ? 18 : 26), { tam: 11 });
        labEtiqueta(ctx, corto ? `F₁₂ = ${t}` : `Fuerza sobre q₂ por q₁\n${t}`, x2 + (s2 * largo) / 2, yF - (corto ? 18 : 26), { tam: 11 });
      }
    }
    // Cargas
    for (const i of [1, 2]) {
      const q = this[`q${i}`], x = i === 1 ? x1 : x2;
      labCarga(ctx, x, y, this.radio(q), Math.sign(q));
      labEtiqueta(ctx, `q${i === 1 ? "₁" : "₂"} = ${labNumero(q, 3)} μC`, x, y + this.radio(q) + 16, { tam: 11, negrita: true });
    }
    ctx.save();
    ctx.fillStyle = LAB_COLORES.suave;
    ctx.font = "12px Manrope, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Arrastra las cargas", 12, this.h - 8);
    ctx.restore();
  }

  actualizarLecturas() {
    const F = this.fuerza(), s = Math.sign(this.q1 * this.q2);
    this.lec.r.textContent = `${(Math.abs(this.x2 - this.x1) / 100).toFixed(3)} m`;
    this.lec.f.textContent = `${labNumero(F, 3, this.ver.cientifica)} N`;
    this.lec.tipo.textContent = s > 0 ? "Repulsión (mismo signo)" : s < 0 ? "Atracción (signos opuestos)" : "Sin fuerza (una carga es 0)";
  }
}

/* =========================================================
   2. Cargas y campos: bandeja, campo, voltaje, sensores,
      medidor de voltaje con equipotenciales y cinta métrica
   ========================================================= */
class LabCargasCampos extends LaboratorioInteractivo {
  constructor(raiz) {
    super(raiz);
    this.anchoMundo = 8;              // metros visibles a lo ancho
    this.cargas = [];                 // {x, y, q} en metros y coulombs
    this.sensores = [];               // {x, y}
    this.equipotenciales = [];        // {puntos: [[x,y]...], V}
    this.medidor = { x: 6.6, y: 0.9 };
    this.cinta = { a: { x: 1, y: 0.8 }, b: { x: 3, y: 0.8 } };
    this.ver = { campo: true, direccion: false, voltaje: false, valores: true, cuadricula: false, medidor: false, cinta: false };
    this.mapaSucio = true;

    const g1 = this.grupo("Mostrar");
    this.casilla(g1, "Campo eléctrico", this.ver.campo, (v) => { this.ver.campo = v; });
    this.casilla(g1, "Solo dirección", this.ver.direccion, (v) => { this.ver.direccion = v; });
    this.casilla(g1, "Voltaje (colores)", this.ver.voltaje, (v) => { this.ver.voltaje = v; });
    this.casilla(g1, "Valores", this.ver.valores, (v) => { this.ver.valores = v; });
    this.casilla(g1, "Cuadrícula", this.ver.cuadricula, (v) => { this.ver.cuadricula = v; });
    const g2 = this.grupo("Herramientas");
    this.chkMedidor = this.casilla(g2, "Medidor de voltaje", this.ver.medidor, (v) => { this.ver.medidor = v; });
    this.casilla(g2, "Cinta métrica", this.ver.cinta, (v) => { this.ver.cinta = v; });
    const fila = document.createElement("div");
    fila.className = "lab-botones";
    g2.appendChild(fila);
    this.boton(fila, "✎ Trazar equipotencial", () => this.trazarEquipotencial(), "");
    this.boton(fila, "Borrar equipotenciales", () => { this.equipotenciales = []; });
    this.aviso = document.createElement("p");
    this.aviso.className = "lab-aviso";
    this.aviso.hidden = true;
    g2.appendChild(this.aviso);
    const g3 = this.grupo("Resumen");
    this.lec = this.lecturas(g3, [["n", "Cargas colocadas", true], ["neta", "Carga neta"]]);
    this.boton(g3, "Borrar todo", () => { this.cargas = []; this.sensores = []; this.equipotenciales = []; this.mapaSucio = true; });
  }

  get ppm() { return this.w / this.anchoMundo; }
  get altoBandeja() { return 58; }
  get altoMundo() { return (this.h - this.altoBandeja) / this.ppm; }
  aPx(x, y) { return { x: x * this.ppm, y: y * this.ppm }; }
  aMundo(p) { return { x: p.x / this.ppm, y: p.y / this.ppm }; }
  alRedimensionar() { this.mapaSucio = true; }

  /* ----- Física: superposición de cargas puntuales ----- */
  campo(x, y) {
    let ex = 0, ey = 0;
    for (const c of this.cargas) {
      const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy;
      if (r2 < 1e-6) continue;
      const f = (LAB_K * c.q) / (r2 * Math.sqrt(r2));
      ex += f * dx;
      ey += f * dy;
    }
    return { x: ex, y: ey };
  }
  potencial(x, y) {
    let v = 0;
    for (const c of this.cargas) v += (LAB_K * c.q) / Math.max(Math.hypot(x - c.x, y - c.y), 1e-3);
    return v;
  }

  /* ----- Bandeja (abajo del lienzo) ----- */
  elementosBandeja() {
    const y = this.h - this.altoBandeja / 2, c = this.w / 2, d = Math.min(110, this.w / 3.2);
    return [
      { tipo: "carga", q: 1e-9, x: c - d, y, texto: "+1 nC" },
      { tipo: "carga", q: -1e-9, x: c, y, texto: "−1 nC" },
      { tipo: "sensor", x: c + d, y, texto: this.w < 520 ? "Sensor" : "Sensor de E" },
    ];
  }
  enBandeja(p) { return p.y > this.h - this.altoBandeja; }

  objetoEn(p) {
    const cerca = (o, r) => { const q = this.aPx(o.x, o.y); return Math.hypot(p.x - q.x, p.y - q.y) <= r; };
    if (this.ver.medidor && cerca(this.medidor, 18)) return { tipo: "medidor", obj: this.medidor };
    if (this.ver.cinta) for (const k of ["a", "b"]) if (cerca(this.cinta[k], 12)) return { tipo: "cinta", obj: this.cinta[k] };
    for (let i = this.sensores.length - 1; i >= 0; i--) if (cerca(this.sensores[i], 12)) return { tipo: "sensor", obj: this.sensores[i] };
    for (let i = this.cargas.length - 1; i >= 0; i--) if (cerca(this.cargas[i], 15)) return { tipo: "carga", obj: this.cargas[i] };
    for (const e of this.elementosBandeja()) if (this.enBandeja(p) && Math.abs(p.x - (e.x + 10)) <= 44) return { tipo: "nuevo", plantilla: e };
    return null;
  }

  alPresionar(p) {
    const o = this.objetoEn(p);
    if (!o) return null;
    if (o.tipo === "nuevo") {
      const m = this.aMundo(p);
      const nuevo = o.plantilla.tipo === "carga" ? { x: m.x, y: m.y, q: o.plantilla.q } : { x: m.x, y: m.y };
      (o.plantilla.tipo === "carga" ? this.cargas : this.sensores).push(nuevo);
      if (o.plantilla.tipo === "carga") this.alCambiarCargas();
      return { tipo: o.plantilla.tipo, obj: nuevo };
    }
    return o;
  }

  alArrastrar(a, p) {
    const m = this.aMundo({ x: Math.max(0, Math.min(this.w, p.x)), y: Math.max(0, Math.min(this.h, p.y)) });
    a.obj.x = m.x;
    a.obj.y = m.y;
    if (a.tipo === "carga") this.alCambiarCargas();
  }

  alSoltar(a, p) {
    if ((a.tipo === "carga" || a.tipo === "sensor") && this.enBandeja(p)) {   // devolver a la bandeja = quitar
      const lista = a.tipo === "carga" ? this.cargas : this.sensores;
      lista.splice(lista.indexOf(a.obj), 1);
      if (a.tipo === "carga") this.alCambiarCargas();
    }
    if (a.tipo === "medidor" || a.tipo === "cinta") {
      const maxY = this.altoMundo;
      a.obj.y = Math.min(a.obj.y, maxY - 0.1);
    }
  }

  alCambiarCargas() { this.mapaSucio = true; this.equipotenciales = []; }

  /* ----- Equipotencial que pasa por el medidor ----- */
  trazarEquipotencial() {
    if (!this.cargas.length) { this.mostrarAviso("Coloca al menos una carga para trazar una equipotencial."); return; }
    if (!this.ver.medidor) { this.ver.medidor = true; this.chkMedidor.checked = true; }
    const p0 = { x: this.medidor.x, y: this.medidor.y }, V0 = this.potencial(p0.x, p0.y);
    const E0 = this.campo(p0.x, p0.y);
    if (Math.hypot(E0.x, E0.y) < 1e-6) { this.mostrarAviso("Aquí el campo es casi cero: mueve un poco el medidor."); return; }
    const ds = 0.02, maxPasos = 4000, alto = this.altoMundo;
    const seguir = (sentido) => {
      const pts = [];
      let x = p0.x, y = p0.y;
      for (let i = 0; i < maxPasos; i++) {
        const E = this.campo(x, y), m = Math.hypot(E.x, E.y);
        if (m < 1e-9) break;
        // avanzar perpendicular al campo (punto medio, RK2)
        const tx = (-E.y / m) * sentido, ty = (E.x / m) * sentido;
        const E2 = this.campo(x + tx * ds / 2, y + ty * ds / 2), m2 = Math.hypot(E2.x, E2.y) || 1;
        x += (-E2.y / m2) * sentido * ds;
        y += (E2.x / m2) * sentido * ds;
        // corrección para volver exactamente a V0 (∇V = −E)
        const E3 = this.campo(x, y), m3 = E3.x * E3.x + E3.y * E3.y;
        if (m3 > 0) { const dV = V0 - this.potencial(x, y); x -= (dV * E3.x) / m3; y -= (dV * E3.y) / m3; }
        pts.push([x, y]);
        if (x < -1 || x > this.anchoMundo + 1 || y < -1 || y > alto + 1) break;
        if (i > 30 && Math.hypot(x - p0.x, y - p0.y) < ds * 1.5) return { pts, cerrada: true };
      }
      return { pts, cerrada: false };
    };
    const ida = seguir(1);
    const puntos = ida.cerrada ? [[p0.x, p0.y], ...ida.pts] : [...seguir(-1).pts.reverse(), [p0.x, p0.y], ...ida.pts];
    this.equipotenciales.push({ puntos, V: V0, x: p0.x, y: p0.y });
    this.aviso.hidden = true;
  }

  mostrarAviso(t) { this.aviso.textContent = t; this.aviso.hidden = false; }

  /* ----- Dibujo ----- */
  dibujarMapaVoltaje(ctx) {
    const celda = 6, nx = Math.ceil(this.w / celda), ny = Math.ceil((this.h - this.altoBandeja) / celda);
    if (this.mapaSucio || !this.mapa) {
      const off = document.createElement("canvas");
      off.width = nx;
      off.height = ny;
      const octx = off.getContext("2d"), img = octx.createImageData(nx, ny);
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const V = this.potencial(((i + 0.5) * celda) / this.ppm, ((j + 0.5) * celda) / this.ppm);
          const a = 1 - Math.exp(-Math.abs(V) / 6), k = 4 * (j * nx + i);
          if (V >= 0) { img.data[k] = 200; img.data[k + 1] = 50; img.data[k + 2] = 75; }
          else { img.data[k] = 47; img.data[k + 1] = 111; img.data[k + 2] = 208; }
          img.data[k + 3] = Math.round(a * 200);
        }
      }
      octx.putImageData(img, 0, 0);
      this.mapa = off;
      this.mapaSucio = false;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.mapa, 0, 0, nx * celda, ny * celda);
    ctx.restore();
  }

  dibujarEscena(ctx) {
    const altoArea = this.h - this.altoBandeja, ppm = this.ppm;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.w, altoArea);
    ctx.clip();
    if (this.ver.voltaje && this.cargas.length) this.dibujarMapaVoltaje(ctx);

    if (this.ver.cuadricula) {
      ctx.lineWidth = 1;
      for (let m = 0; m <= this.anchoMundo; m += 0.5) {
        ctx.strokeStyle = m % 1 === 0 ? "rgba(97,61,144,.22)" : "rgba(97,61,144,.09)";
        ctx.beginPath(); ctx.moveTo(m * ppm, 0); ctx.lineTo(m * ppm, altoArea); ctx.stroke();
      }
      for (let m = 0; m <= this.altoMundo; m += 0.5) {
        ctx.strokeStyle = m % 1 === 0 ? "rgba(97,61,144,.22)" : "rgba(97,61,144,.09)";
        ctx.beginPath(); ctx.moveTo(0, m * ppm); ctx.lineTo(this.w, m * ppm); ctx.stroke();
      }
      // escala
      ctx.strokeStyle = LAB_COLORES.texto;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, altoArea - 14); ctx.lineTo(12 + ppm, altoArea - 14); ctx.stroke();
      ctx.fillStyle = LAB_COLORES.texto;
      ctx.font = "11px Manrope, system-ui, sans-serif";
      ctx.fillText("1 m", 12 + ppm / 2 - 8, altoArea - 20);
    }

    if (this.ver.campo && this.cargas.length) {
      const paso = 0.5;
      for (let x = paso / 2; x < this.anchoMundo; x += paso) {
        for (let y = paso / 2; y < this.altoMundo; y += paso) {
          if (this.cargas.some((c) => Math.hypot(c.x - x, c.y - y) < 0.22)) continue;
          const E = this.campo(x, y), m = Math.hypot(E.x, E.y);
          if (m < 1e-9) continue;
          const alfa = this.ver.direccion ? 0.85 : Math.min(0.95, Math.max(0.06, m / 12));
          const L = paso * ppm * 0.38, cx = x * ppm, cy = y * ppm, ux = E.x / m, uy = E.y / m;
          labFlecha(ctx, cx - ux * L, cy - uy * L, cx + ux * L, cy + uy * L, `rgba(97,61,144,${alfa})`, 1.6, 6);
        }
      }
    }

    for (const eq of this.equipotenciales) {
      ctx.strokeStyle = "#1E1530";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      eq.puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x * ppm, y * ppm) : ctx.moveTo(x * ppm, y * ppm)));
      ctx.stroke();
      const derecha = eq.x * ppm > this.w - 80;
      labEtiqueta(ctx, `${labNumero(eq.V, 3)} V`, eq.x * ppm + (derecha ? -8 : 8), eq.y * ppm - 12, { alin: derecha ? "right" : "left", tam: 11 });
    }

    for (const c of this.cargas) { const p = this.aPx(c.x, c.y); labCarga(ctx, p.x, p.y, 13, Math.sign(c.q)); }

    for (const s of this.sensores) {
      const p = this.aPx(s.x, s.y), E = this.campo(s.x, s.y), m = Math.hypot(E.x, E.y);
      if (m > 1e-9) {
        const L = Math.min(110, 10 + 34 * Math.log10(1 + m / 2));
        labFlecha(ctx, p.x, p.y, p.x + (E.x / m) * L, p.y + (E.y / m) * L, LAB_COLORES.positiva, 2.5, 10);
      }
      ctx.fillStyle = LAB_COLORES.sensor;
      ctx.strokeStyle = "#7A5A00";
      ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      if (this.ver.valores) {
        const ang = ((Math.atan2(-E.y, E.x) * 180) / Math.PI + 360) % 360;
        labEtiqueta(ctx, `${labNumero(m, 3)} N/C\n${m > 1e-9 ? ang.toFixed(1) + "°" : "—"}`, p.x, p.y + 28, { tam: 11 });
      }
    }

    if (this.ver.cinta) {
      const a = this.aPx(this.cinta.a.x, this.cinta.a.y), b = this.aPx(this.cinta.b.x, this.cinta.b.y);
      ctx.strokeStyle = "#B88A00";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      for (const q of [a, b]) {
        ctx.fillStyle = "#FFD45C";
        ctx.strokeStyle = "#7A5A00";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      }
      const d = Math.hypot(this.cinta.a.x - this.cinta.b.x, this.cinta.a.y - this.cinta.b.y);
      labEtiqueta(ctx, `${d.toFixed(2)} m`, (a.x + b.x) / 2, (a.y + b.y) / 2 - 16, { tam: 12, negrita: true });
    }

    if (this.ver.medidor) {
      const p = this.aPx(this.medidor.x, this.medidor.y);
      ctx.strokeStyle = LAB_COLORES.texto;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, 2 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x - 18, p.y); ctx.lineTo(p.x + 18, p.y); ctx.moveTo(p.x, p.y - 18); ctx.lineTo(p.x, p.y + 18); ctx.stroke();
      labEtiqueta(ctx, `V = ${labNumero(this.potencial(this.medidor.x, this.medidor.y), 3)} V`, p.x, p.y + 34, { tam: 12, negrita: true });
    }

    if (!this.cargas.length) {
      ctx.fillStyle = LAB_COLORES.suave;
      ctx.font = "14px Manrope, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Arrastra cargas y sensores desde la bandeja de abajo", this.w / 2, altoArea / 2);
    }
    ctx.restore();

    // Bandeja
    ctx.fillStyle = "#F4EEF3";
    ctx.fillRect(0, altoArea, this.w, this.altoBandeja);
    ctx.strokeStyle = LAB_COLORES.borde;
    ctx.beginPath(); ctx.moveTo(0, altoArea); ctx.lineTo(this.w, altoArea); ctx.stroke();
    for (const e of this.elementosBandeja()) {
      if (e.tipo === "carga") labCarga(ctx, e.x - 26, e.y, 12, Math.sign(e.q));
      else {
        ctx.fillStyle = LAB_COLORES.sensor;
        ctx.strokeStyle = "#7A5A00";
        ctx.beginPath(); ctx.arc(e.x - 26, e.y, 8, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = LAB_COLORES.texto;
      ctx.font = "600 12px Manrope, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(e.texto, e.x - 8, e.y);
    }
  }

  actualizarLecturas() {
    const neta = this.cargas.reduce((s, c) => s + c.q, 0);
    this.lec.n.textContent = `${this.cargas.filter((c) => c.q > 0).length} positivas · ${this.cargas.filter((c) => c.q < 0).length} negativas`;
    this.lec.neta.textContent = `${labNumero(neta * 1e9, 3)} nC`;
  }
}

/* =========================================================
   3. Capacitor de placas paralelas con batería
   ========================================================= */
class LabCapacitor extends LaboratorioInteractivo {
  constructor(raiz) {
    super(raiz);
    raiz.classList.add("lab-alto");
    this.inicial = { Vb: 1.5, d: 5, A: 200, conectada: true };   // V, mm, mm²
    Object.assign(this, this.inicial);
    this.Qguardada = 0;
    this.ver = { carga: true, lineas: true, barras: true };

    const g1 = this.grupo("Batería y placas");
    this.cV = this.control(g1, { etiqueta: "Voltaje de la batería", unidad: "V", min: -1.5, max: 1.5, paso: 0.01, valor: this.Vb, alCambiar: (v) => { this.Vb = v; this.pedirDibujo(); } });
    this.cD = this.control(g1, { etiqueta: "Separación d", unidad: "mm", min: 2, max: 10, paso: 0.1, valor: this.d, positivo: true, alCambiar: (v) => { this.d = v; this.pedirDibujo(); } });
    this.cA = this.control(g1, { etiqueta: "Área A", unidad: "mm²", min: 100, max: 400, paso: 1, valor: this.A, positivo: true, alCambiar: (v) => { this.A = v; this.pedirDibujo(); } });
    this.btnBateria = this.boton(g1, "Desconectar la batería", () => this.alternarBateria(), "");
    const g2 = this.grupo("Mostrar");
    this.casilla(g2, "Carga en las placas", this.ver.carga, (v) => { this.ver.carga = v; });
    this.casilla(g2, "Líneas de campo", this.ver.lineas, (v) => { this.ver.lineas = v; });
    this.casilla(g2, "Medidores de barra", this.ver.barras, (v) => { this.ver.barras = v; });
    const g3 = this.grupo("Medidas");
    this.lec = this.lecturas(g3, [["C", "Capacitancia C"], ["Q", "Carga placa superior"], ["V", "Voltaje entre placas"], ["E", "Campo entre placas"], ["U", "Energía almacenada"]]);
    this.boton(g3, "↺ Restablecer", () => {
      Object.assign(this, this.inicial);
      this.cV.poner(this.Vb); this.cD.poner(this.d); this.cA.poner(this.A);
      this.btnBateria.textContent = "Desconectar la batería";
    });
  }

  /* ----- Física: C = ε₀A/d, Q = CV, E = V/d, U = ½CV² ----- */
  get C() { return (LAB_EPS0 * this.A * 1e-6) / (this.d * 1e-3); }
  get Q() { return this.conectada ? this.C * this.Vb : this.Qguardada; }
  get V() { return this.Q / this.C; }
  get E() { return this.V / (this.d * 1e-3); }
  get U() { return 0.5 * this.C * this.V * this.V; }

  alternarBateria() {
    if (this.conectada) { this.Qguardada = this.Q; this.conectada = false; }
    else this.conectada = true;
    this.btnBateria.textContent = this.conectada ? "Desconectar la batería" : "Conectar la batería";
  }

  get compacto() { return this.w < 520; }

  /* ----- Geometría del dibujo (esquemático, no a escala) ----- */
  geo() {
    const lado = Math.sqrt(Math.max(this.A, 1));                     // mm
    const anchoPx = Math.min(this.w * 0.42, 9 + lado * this.w * 0.017);
    const sepPx = Math.min(this.h * 0.5, 10 + this.d * this.h * 0.04);
    const derecha = this.ver.barras ? this.w - (this.compacto ? 128 : 190) : this.w - 20, izquierda = this.w * 0.12 + 50;
    const anchoMax = Math.max(40, (derecha - izquierda) * 0.8);
    const cx = (izquierda + derecha) / 2, cy = this.h * 0.52;
    return this.geoCon(cx, cy, Math.min(anchoPx, anchoMax), sepPx);
  }

  geoCon(cx, cy, anchoPx, sepPx) {
    return { cx, cy, anchoPx, sepPx, grosor: 10, prof: Math.min(28, anchoPx * 0.22), yArriba: cy - sepPx / 2, yAbajo: cy + sepPx / 2 };
  }

  objetoEn(p) {
    if (!this.w) return null;
    const g = this.geo();
    if (Math.abs(p.x - (g.cx + g.anchoPx / 2)) < 12 && Math.abs(p.y - g.yArriba) < 14) return { tipo: "area", y0: p.y };
    if (Math.abs(p.x - g.cx) < g.anchoPx / 2 && Math.abs(p.y - (g.yArriba - g.grosor / 2)) < 14) return { tipo: "placa", y0: p.y, d0: this.d };
    return null;
  }

  alArrastrar(a, p) {
    const g = this.geo();
    if (a.tipo === "placa") {
      const sepPx = Math.max(10, (g.cy - p.y) * 2);
      this.d = Math.round(Math.max(0.5, (sepPx - 10) / (this.h * 0.04)) * 10) / 10;
      this.cD.poner(this.d);
    } else {
      const anchoPx = Math.max(12, (p.x - g.cx) * 2);
      const lado = Math.max(1, (anchoPx - 9) / (this.w * 0.017));
      this.A = Math.round(lado * lado);
      this.cA.poner(this.A);
    }
  }

  dibujarPlaca(ctx, g, y, signo, carga) {
    const x0 = g.cx - g.anchoPx / 2, x1 = g.cx + g.anchoPx / 2, t = g.grosor, pr = g.prof;
    const color = signo > 0 ? "#E9A3B0" : signo < 0 ? "#A9C4EE" : "#D9D2DA";
    ctx.save();
    ctx.strokeStyle = "#5C5060";
    ctx.lineWidth = 1;
    // cara superior (perspectiva)
    ctx.fillStyle = "#EDE7EE";
    ctx.beginPath();
    ctx.moveTo(x0, y - t / 2); ctx.lineTo(x0 + pr, y - t / 2 - pr * 0.55); ctx.lineTo(x1 + pr, y - t / 2 - pr * 0.55); ctx.lineTo(x1, y - t / 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // lado
    ctx.fillStyle = "#CFC5D1";
    ctx.beginPath();
    ctx.moveTo(x1, y - t / 2); ctx.lineTo(x1 + pr, y - t / 2 - pr * 0.55); ctx.lineTo(x1 + pr, y + t / 2 - pr * 0.55); ctx.lineTo(x1, y + t / 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // frente
    ctx.fillStyle = this.ver.carga ? color : "#D9D2DA";
    ctx.fillRect(x0, y - t / 2, g.anchoPx, t);
    ctx.strokeRect(x0, y - t / 2, g.anchoPx, t);
    // signos de carga
    if (this.ver.carga && carga !== 0) {
      const n = Math.max(1, Math.min(24, Math.round(Math.abs(carga) / 1.33e-13)));
      ctx.fillStyle = signo > 0 ? LAB_COLORES.positiva : LAB_COLORES.negativa;
      ctx.font = "700 11px Manrope, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < n; i++) ctx.fillText(signo > 0 ? "+" : "−", x0 + ((i + 0.5) * g.anchoPx) / n, y);
    }
    ctx.restore();
  }

  dibujarEscena(ctx) {
    const g = this.geo(), Q = this.Q, V = this.V;
    const bx = this.w * 0.12, by = g.cy;

    // Cables
    ctx.save();
    ctx.strokeStyle = "#3A3040";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    const yArribaCable = g.yArriba - g.grosor / 2 - 24, yAbajoCable = g.yAbajo + g.grosor / 2 + 24;
    const corte = this.conectada ? 0 : 1;
    ctx.beginPath();
    ctx.moveTo(bx, by - 34); ctx.lineTo(bx, yArribaCable); ctx.lineTo(g.cx - 26 * corte, yArribaCable);
    ctx.moveTo(g.cx, yArribaCable); ctx.lineTo(g.cx, g.yArriba - g.grosor / 2);
    ctx.moveTo(bx, by + 34); ctx.lineTo(bx, yAbajoCable); ctx.lineTo(g.cx - 26 * corte, yAbajoCable);
    ctx.moveTo(g.cx, yAbajoCable); ctx.lineTo(g.cx, g.yAbajo + g.grosor / 2);
    ctx.stroke();
    if (!this.conectada) {   // interruptores abiertos
      ctx.strokeStyle = LAB_COLORES.violeta;
      for (const yc of [yArribaCable, yAbajoCable]) {
        ctx.beginPath(); ctx.moveTo(g.cx - 26, yc); ctx.lineTo(g.cx - 4, yc - 16); ctx.stroke();
        ctx.fillStyle = "#3A3040";
        ctx.beginPath(); ctx.arc(g.cx - 26, yc, 3.5, 0, 2 * Math.PI); ctx.arc(g.cx, yc, 3.5, 0, 2 * Math.PI); ctx.fill();
      }
    }
    ctx.restore();

    // Batería (la polaridad se invierte si el voltaje es negativo)
    ctx.save();
    const arribaPositivo = this.Vb >= 0;
    ctx.fillStyle = "#2B2433";
    ctx.fillRect(bx - 20, by - 34, 40, 68);
    ctx.fillStyle = arribaPositivo ? "#C8324B" : "#2F6FD0";
    ctx.fillRect(bx - 20, by - 34, 40, 22);
    ctx.fillStyle = "#B8AEBA";
    ctx.fillRect(bx - 8, by - 40, 16, 6);
    ctx.fillStyle = "#fff";
    ctx.font = "700 14px Manrope, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(arribaPositivo ? "+" : "−", bx, by - 23);
    ctx.fillText(arribaPositivo ? "−" : "+", bx, by + 22);
    ctx.restore();
    labEtiqueta(ctx, `${labNumero(this.Vb, 3)} V`, bx, by + 56, { tam: 12, negrita: true });

    // Líneas de campo (cantidad proporcional a E; van de la placa + a la −)
    if (this.ver.lineas && Math.abs(this.E) > 1e-9) {
      const n = Math.max(1, Math.min(14, Math.round(Math.abs(this.E) / 40)));
      const haciaAbajo = this.E > 0, y1 = g.yArriba + g.grosor / 2 + 3, y2 = g.yAbajo - g.grosor / 2 - 3;
      for (let i = 0; i < n; i++) {
        const x = g.cx - g.anchoPx / 2 + ((i + 0.5) * g.anchoPx) / n;
        labFlecha(ctx, x, haciaAbajo ? y1 : y2, x, haciaAbajo ? y2 : y1, "rgba(97,61,144,.75)", 1.5, 7);
      }
    }

    this.dibujarPlaca(ctx, g, g.yAbajo, -Math.sign(Q), -Q);
    this.dibujarPlaca(ctx, g, g.yArriba, Math.sign(Q), Q);

    // Asas de arrastre
    ctx.save();
    ctx.fillStyle = LAB_COLORES.violeta;
    ctx.beginPath(); ctx.arc(g.cx + g.anchoPx / 2, g.yArriba, 5, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
    labEtiqueta(ctx, `d = ${labNumero(this.d, 3)} mm`, g.cx, g.cy, { tam: 11 });
    labEtiqueta(ctx, `A = ${labNumero(this.A, 3)} mm²`, g.cx, g.yAbajo + g.grosor / 2 + 46, { tam: 11 });
    labEtiqueta(ctx, `Voltímetro: ${labNumero(V, 3)} V`, this.compacto ? 12 : g.cx, 42, { alin: this.compacto ? "left" : "center", tam: 12, negrita: true, color: LAB_COLORES.violeta });

    // Medidores de barra
    if (this.ver.barras) {
      const medidas = [
        ["C", this.C, 2e-12, "pF"],
        ["Q", Q, 3e-12, "pC"],
        ["U", this.U, 2.5e-12, "pJ"],
      ];
      const paso = this.compacto ? 38 : 52, ancho = this.compacto ? 16 : 22;
      const x0 = this.w - 3 * paso - 10, alto = this.h * 0.5, base = this.h * 0.22 + alto;
      ctx.save();
      medidas.forEach(([nombre, valor, maximo, u], i) => {
        const x = x0 + i * paso, frac = Math.min(1, Math.abs(valor) / maximo);
        ctx.fillStyle = "#EFE8EE";
        ctx.fillRect(x, base - alto, ancho, alto);
        ctx.fillStyle = valor < 0 ? LAB_COLORES.negativa : i === 1 ? LAB_COLORES.positiva : LAB_COLORES.violeta;
        ctx.fillRect(x, base - alto * frac, ancho, alto * frac);
        ctx.strokeStyle = LAB_COLORES.borde;
        ctx.strokeRect(x, base - alto, ancho, alto);
        ctx.fillStyle = LAB_COLORES.texto;
        ctx.font = "600 10px Manrope, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(nombre, x + ancho / 2, base + 14);
        ctx.fillStyle = LAB_COLORES.suave;
        ctx.fillText(labNumero(valor * 1e12, 2), x + ancho / 2, base + 27);
        ctx.fillText(u, x + ancho / 2, base + 39);
      });
      ctx.font = "600 11px Manrope, system-ui, sans-serif";
      ctx.fillStyle = LAB_COLORES.violeta;
      ctx.fillText("Medidores", x0 + paso * 1.5 - (paso - ancho) / 2, base - alto - 12);
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = LAB_COLORES.suave;
    ctx.font = "12px Manrope, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(this.w < 520 ? "Arrastra la placa superior o su punto violeta" : "Arrastra la placa superior (separación) o su punto violeta (área)", 12, 20);
    ctx.restore();
  }

  actualizarLecturas() {
    this.lec.C.textContent = `${labNumero(this.C * 1e12, 3)} pF`;
    this.lec.Q.textContent = `${labNumero(this.Q * 1e12, 3)} pC`;
    this.lec.V.textContent = `${labNumero(this.V, 3)} V`;
    this.lec.E.textContent = `${labNumero(this.E, 3)} V/m`;
    this.lec.U.textContent = `${labNumero(this.U * 1e12, 3)} pJ`;
  }
}

/* ---------- Montaje: cada laboratorio se crea al abrir su sección ---------- */
const LABORATORIOS = Object.freeze({ coulomb: LabCoulomb, "cargas-campos": LabCargasCampos, capacitor: LabCapacitor });

function montarLaboratorios(raiz = document) {
  raiz.querySelectorAll(".lab-libre[data-lab]").forEach((el) => {
    const detalles = el.closest("details");
    const iniciar = () => {
      if (el.dataset.listo || (detalles && !detalles.open)) return;
      const Clase = LABORATORIOS[el.dataset.lab];
      if (!Clase) return;
      el.dataset.listo = "1";
      el.laboratorio = new Clase(el);
    };
    if (detalles) detalles.addEventListener("toggle", iniciar);
    iniciar();
  });
}

if (typeof document !== "undefined" && document.querySelectorAll) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => montarLaboratorios());
  else montarLaboratorios();
}
