/* =========================================================
   BEYOND PHYSICS — Libro interactivo
   - Muestra UNA lección a la vez (según el #hash de la dirección).
   - Índice de lecciones, botones Anterior / Siguiente, indicador de
     capítulo y barra de progreso.
   - Guarda el progreso de lectura en localStorage (si el navegador
     lo permite) sin bloquear ningún capítulo.
   - Dibuja las fórmulas (KaTeX) y monta los simuladores solo cuando
     su lección se abre (la página carga más rápido).
   - Autoevaluaciones con explicación de la razón física.
   ========================================================= */
"use strict";

const ProgresoLibro = {
  CLAVE: "bp-libro-v1",
  leer() {
    const d = AlmacenLocal.leer(this.CLAVE, null);
    return d && typeof d === "object" ? { leidas: d.leidas || {}, ultima: d.ultima || null, quiz: d.quiz || {} } : { leidas: {}, ultima: null, quiz: {} };
  },
  guardar(d) { AlmacenLocal.guardar(this.CLAVE, d); },
  marcarLeida(cap, leccion) {
    const d = this.leer(), lista = d.leidas[cap] || [];
    if (!lista.includes(leccion)) lista.push(leccion);
    d.leidas[cap] = lista; this.guardar(d);
  },
  leidas(cap) { return this.leer().leidas[cap] || []; },
  recordarUltima(info) { const d = this.leer(); d.ultima = info; this.guardar(d); },
  guardarQuiz(id, aciertos, total) { const d = this.leer(); const prev = d.quiz[id]; if (!prev || aciertos >= prev.aciertos) d.quiz[id] = { aciertos, total }; this.guardar(d); },
  reiniciar() { this.guardar({ leidas: {}, ultima: null, quiz: {} }); },
};

/** Dibuja con KaTeX los elementos .tex (en línea) y .tex-bloque (centrados). */
function dibujarFormulas(contenedor) {
  if (!window.katex) return;
  contenedor.querySelectorAll(".tex:not(.katex-listo), .tex-bloque:not(.katex-listo)").forEach((el) => {
    const fuente = el.textContent;
    try { katex.render(fuente, el, { displayMode: el.classList.contains("tex-bloque"), throwOnError: false, strict: false }); } catch (e) { el.textContent = fuente; }
    el.classList.add("katex-listo");
  });
}

/* ---------- Autoevaluación: una pregunta a la vez ---------- */
class Autoevaluacion {
  constructor(raiz) {
    this.raiz = raiz;
    this.preguntas = [...raiz.querySelectorAll(".pregunta")];
    this.respondidas = new Map();
    this.actual = 0;
    this.preguntas.forEach((p, i) => p.querySelectorAll(".opciones button").forEach((b) => b.addEventListener("click", () => this.responder(i, +b.dataset.i))));
    this.marcador = raiz.querySelector(".quiz-marcador");
    this.botonSiguiente = raiz.querySelector(".quiz-siguiente");
    this.botonReintentar = raiz.querySelector(".quiz-reintentar");
    this.botonSiguiente.addEventListener("click", () => { this.actual++; this.mostrar(); });
    this.botonReintentar.addEventListener("click", () => this.reiniciar());
    this.mostrar();
  }

  mostrar() {
    const total = this.preguntas.length, fin = this.actual >= total;
    this.preguntas.forEach((p, i) => { p.hidden = i !== this.actual; });
    const respondida = this.respondidas.has(this.actual);
    this.botonSiguiente.hidden = fin || !respondida || this.actual === total - 1;
    this.botonReintentar.hidden = !(this.respondidas.size === total);
    const aciertos = [...this.respondidas.values()].filter(Boolean).length;
    if (this.respondidas.size === total) {
      this.marcador.textContent = `Resultado: ${aciertos} de ${total} correctas. ${aciertos === total ? "¡Excelente!" : aciertos >= total * 0.6 ? "Vas bien: repasa las explicaciones de las que fallaste." : "Te conviene repasar la lección y volver a intentarlo."}`;
      if (this.raiz.dataset.quiz) ProgresoLibro.guardarQuiz(this.raiz.dataset.quiz, aciertos, total);
    } else this.marcador.textContent = "";
  }

  responder(i, eleccion) {
    const p = this.preguntas[i];
    if (this.respondidas.has(i)) return;
    const correcta = +p.dataset.correcta, ok = eleccion === correcta;
    this.respondidas.set(i, ok);
    p.classList.add("respondida", ok ? "acierto" : "fallo");
    p.querySelectorAll(".opciones button").forEach((b) => {
      const j = +b.dataset.i;
      b.disabled = true;
      if (j === correcta) b.classList.add("correcta");
      if (j === eleccion && !ok) b.classList.add("incorrecta");
    });
    const elegida = p.querySelector(`.opciones button[data-i="${eleccion}"]`);
    const porQue = elegida && elegida.dataset.porque ? `<p>${elegida.dataset.porque}</p>` : "";
    const fb = p.querySelector(".retro");
    fb.innerHTML = `<p class="veredicto">${ok ? "Correcto." : "No es correcto."}</p>${ok ? "" : porQue}<p><b>Razón física:</b> ${p.dataset.razon}</p>`;
    fb.hidden = false;
    dibujarFormulas(fb);
    this.mostrar();
  }

  reiniciar() {
    this.respondidas.clear();
    this.actual = 0;
    this.preguntas.forEach((p) => {
      p.classList.remove("respondida", "acierto", "fallo");
      p.querySelectorAll(".opciones button").forEach((b) => { b.disabled = false; b.classList.remove("correcta", "incorrecta"); });
      const fb = p.querySelector(".retro"); fb.hidden = true; fb.innerHTML = "";
    });
    this.mostrar();
  }
}

/* ---------- Una idea a la vez ----------
   Cada lección se divide en partes. Una parte nueva empieza en cada subtítulo,
   ficha de fórmula, ejercicio, simulación o autoevaluación. Solo se ve la parte
   actual; "Continuar" lleva a la siguiente. */
const INICIA_PARTE = "h3, .ficha-formula, .ejercicio-resuelto, .bloque-simulacion, .quiz, .lab-extra, .resumen-capitulo";
const SOLO_ENCABEZADO = (el) => el.matches("h3, .nota-conexion");

function dividirEnPartes(leccion) {
  const cuerpo = leccion.querySelector(".leccion-cuerpo");
  if (!cuerpo || cuerpo.dataset.dividido) return;
  cuerpo.dataset.dividido = "1";
  const grupos = [];
  let actual = [];
  for (const el of [...cuerpo.children]) {
    if (leccion.id === "portada") { actual.push(el); continue; }   // la portada se lee de una vez
    const sustancial = actual.some((x) => !SOLO_ENCABEZADO(x));
    // Un párrafo de presentación se queda con la simulación que presenta (no queda solo en una parte).
    const soloPresentacion = el.matches(".bloque-simulacion") && actual.length === 1 && actual[0].matches("p");
    if (el.matches(INICIA_PARTE) && sustancial && !soloPresentacion) { grupos.push(actual); actual = []; }
    actual.push(el);
  }
  if (actual.length) grupos.push(actual);
  grupos.forEach((g, i) => {
    const parte = crear("div", { class: "parte-leccion", "data-n": i });
    const h = g.map((x) => (x.matches("h3") ? x : x.querySelector("h3"))).find(Boolean);
    parte.dataset.titulo = h ? h.textContent.trim() : i === 0 ? "Introducción" : `Parte ${i + 1}`;
    g.forEach((el) => parte.appendChild(el));
    cuerpo.appendChild(parte);
  });
}

/* ---------- Libro: navegación entre lecciones ---------- */
class Libro {
  constructor(cuerpo) {
    this.cuerpo = cuerpo;
    this.cap = cuerpo.dataset.capitulo;
    this.lecciones = [...document.querySelectorAll(".leccion")];
    this.enlaces = [...document.querySelectorAll(".libro-indice a[data-leccion]")];
    this.nav = document.querySelector(".leccion-nav");
    this.indice = document.querySelector(".libro-indice");
    this.botonIndice = document.querySelector(".boton-indice-lecciones");
    this.verTodo = AlmacenLocal.leer("bp-ver-leccion-completa", false);
    this.lecciones.forEach(dividirEnPartes);
    document.querySelectorAll(".quiz").forEach((q) => new Autoevaluacion(q));
    window.addEventListener("hashchange", () => this.mostrar(this.idDesdeHash()));
    this.botonIndice.addEventListener("click", () => this.alternarIndice());
    this.indice.addEventListener("click", (e) => { if (e.target.closest("a")) this.alternarIndice(false); });
    this.mostrar(this.idDesdeHash(), { inicial: true });
  }

  alternarIndice(abrir = this.indice.hidden) {
    this.indice.hidden = !abrir;
    this.botonIndice.setAttribute("aria-expanded", abrir);
  }

  idDesdeHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (this.lecciones.some((l) => l.id === id)) return id;
    const dentro = id && document.getElementById(id);   // ancla dentro de una lección (#formula-coulomb)
    const l = dentro && dentro.closest(".leccion");
    return l ? l.id : this.lecciones[0].id;
  }

  mostrar(id, { inicial = false } = {}) {
    const i = Math.max(0, this.lecciones.findIndex((l) => l.id === id));
    const leccion = this.lecciones[i];
    this.indiceActual = i;
    this.lecciones.forEach((l) => l.classList.toggle("activa", l === leccion));
    this.enlaces.forEach((a) => a.toggleAttribute("aria-current", a.dataset.leccion === leccion.id));
    dibujarFormulas(leccion);
    // Parte inicial: la que contiene el ancla pedida, o la primera
    const objetivo = decodeURIComponent(location.hash.slice(1));
    const ancla = objetivo && objetivo !== leccion.id ? document.getElementById(objetivo) : null;
    const partes = [...leccion.querySelectorAll(".parte-leccion")];
    const n = ancla && ancla.closest(".parte-leccion") ? partes.indexOf(ancla.closest(".parte-leccion")) : 0;
    this.mostrarParte(n, { desplazar: !inicial && !ancla });
    if (ancla) ancla.scrollIntoView({ block: "start" });
    if (leccion.id !== "portada") ProgresoLibro.recordarUltima({ cap: this.cap, leccion: leccion.id, titulo: leccion.dataset.titulo, capitulo: this.cuerpo.dataset.tituloCapitulo, url: `capitulos/${location.pathname.split("/").pop()}#${leccion.id}` });
    document.title = `${leccion.dataset.titulo} · ${this.cuerpo.dataset.tituloCapitulo} · BeyondPhysics`;
  }

  /** Muestra la parte n de la lección actual (o todas, si el estudiante lo pidió). */
  mostrarParte(n, { desplazar = true } = {}) {
    const leccion = this.lecciones[this.indiceActual], partes = [...leccion.querySelectorAll(".parte-leccion")];
    const total = partes.length;
    n = Math.max(0, Math.min(total - 1, n));
    this.parte = n;
    partes.forEach((p, i) => { p.hidden = !this.verTodo && i !== n; });
    BeyondSim.montar(this.verTodo ? leccion : partes[n] || leccion);
    const ultima = this.verTodo || n === total - 1;
    if (ultima) this.marcarLeida(leccion.id);
    this.dibujarPasos(leccion, partes, n, ultima);
    this.dibujarNav(ultima);
    this.actualizarProgreso();
    if (desplazar) document.querySelector(".libro-contenido").scrollIntoView({ block: "start", behavior: "smooth" });
  }

  /** Barra de avance dentro de la lección y botón "Continuar". */
  dibujarPasos(leccion, partes, n, ultima) {
    let barra = leccion.querySelector(".pasos-leccion");
    if (!barra) { barra = crear("div", { class: "pasos-leccion" }); leccion.querySelector(".leccion-cuerpo").after(barra); }
    let indicador = leccion.querySelector(".indicador-partes");
    if (!indicador) { indicador = crear("div", { class: "indicador-partes" }); leccion.querySelector(".leccion-cabecera").appendChild(indicador); }
    const total = partes.length;
    indicador.hidden = total < 2;
    indicador.innerHTML = total < 2 ? "" : `<span class="segmentos">${partes.map((p, i) => `<i class="${this.verTodo || i <= n ? "hecho" : ""}" title="${p.dataset.titulo}"></i>`).join("")}</span>
      <span>${this.verTodo ? "Lección completa" : `Parte ${n + 1} de ${total}`}</span>
      <button type="button" class="enlace-boton" data-ver-todo>${this.verTodo ? "Ver por partes" : "Ver la lección completa"}</button>`;
    const btnTodo = indicador.querySelector("[data-ver-todo]");
    if (btnTodo) btnTodo.addEventListener("click", () => { this.verTodo = !this.verTodo; AlmacenLocal.guardar("bp-ver-leccion-completa", this.verTodo); this.mostrarParte(this.parte, { desplazar: false }); });
    if (this.verTodo || total < 2 || ultima) { barra.innerHTML = ""; barra.hidden = true; return; }
    barra.hidden = false;
    const sig = partes[n + 1].dataset.titulo;
    barra.innerHTML = `${n > 0 ? `<button type="button" class="enlace-boton" data-p="-1">← Volver</button>` : "<span></span>"}
      <button type="button" class="boton" data-p="1">Continuar: ${sig} →</button>`;
    barra.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => this.mostrarParte(this.parte + +b.dataset.p)));
  }

  /** "Siguiente lección" solo aparece cuando se llegó a la última parte (un único paso siguiente). */
  dibujarNav(ultima) {
    const i = this.indiceActual, ant = this.lecciones[i - 1], sig = this.lecciones[i + 1], d = this.cuerpo.dataset;
    const etiqueta = (l) => l.dataset.etiqueta || "Portada";
    const izq = ant ? `<a class="nav-anterior" href="#${ant.id}">← ${ant.dataset.titulo}</a>`
      : d.anteriorUrl ? `<a class="nav-anterior" href="${d.anteriorUrl}">← ${d.anteriorTitulo}</a>` : "";
    const der = sig ? `<a class="boton nav-siguiente" href="#${sig.id}"><small>${etiqueta(sig)}</small>${sig.dataset.titulo} →</a>`
      : d.siguienteUrl ? `<a class="boton nav-siguiente" href="${d.siguienteUrl}"><small>Siguiente capítulo</small>${d.siguienteTitulo} →</a>`
      : "";
    this.nav.innerHTML = ultima ? `${der}${izq}` : izq;
    this.nav.classList.toggle("solo-volver", !ultima);
  }

  marcarLeida(id) {
    if (!id || id === "portada") return;
    ProgresoLibro.marcarLeida(this.cap, id);
  }

  actualizarProgreso() {
    const leidas = ProgresoLibro.leidas(this.cap), total = this.lecciones.filter((l) => l.id !== "portada").length;
    const n = this.lecciones.filter((l) => leidas.includes(l.id)).length;
    this.enlaces.forEach((a) => a.classList.toggle("leida", leidas.includes(a.dataset.leccion)));
    const l = this.lecciones[this.indiceActual];
    document.querySelector(".contador-lecciones").textContent = l.id === "portada" ? "" : `· ${l.dataset.etiqueta}`;
    document.querySelector(".libro-progreso i").style.width = `${(n / total) * 100}%`;
    document.querySelector(".texto-progreso").textContent = `${n} de ${total} lecciones leídas`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const cuerpo = document.querySelector("[data-libro]");
  if (cuerpo) window.libro = new Libro(cuerpo);
});
