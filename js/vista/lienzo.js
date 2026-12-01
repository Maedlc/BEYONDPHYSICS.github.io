/* =========================================================
   BEYOND PHYSICS — Vista: lienzo y dibujo de escenas
   Lienzo: convierte coordenadas del mundo (metros) a píxeles,
           con zoom y desplazamiento.
   DibujanteEscena: dibuja lo que el modelo describe en escena()
           y, de forma genérica, los vectores y líneas de campo
           usando modelo.calcularCampo() (polimorfismo).
   ========================================================= */
"use strict";

const COLORES = Object.freeze({
  positiva: "#C8385E", negativa: "#3E6FC4", neutra: "#8E8496",
  campo: "#E8590C", componente: "#F08C00", fuerza: "#2B8A3E", velocidad: "#1971C2",
  suave: "rgba(97, 61, 144, 0.5)", violeta: "#613D90", ciruela: "#92599C", texto: "#1E1530",
  rejilla: "rgba(97, 61, 144, 0.07)", ejes: "rgba(30, 21, 48, 0.35)", superficie: "#2B8A3E",
});

class Lienzo {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.escala = 100;            // píxeles por metro
    this.centro = Vector2.cero(); // punto del mundo que está en el centro del lienzo
    this.W = 0; this.H = 0;
  }

  redimensionar() {
    const caja = this.canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    this.W = caja.width; this.H = caja.height;
    this.canvas.width = Math.round(caja.width * dpr);
    this.canvas.height = Math.round(caja.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Ajusta la vista para que se vea el rectángulo indicado (en metros). */
  ajustar(lim) {
    const w = lim.xmax - lim.xmin, h = lim.ymax - lim.ymin;
    this.escala = Math.min(this.W / w, this.H / h) * 0.94;
    this.centro = new Vector2((lim.xmin + lim.xmax) / 2, (lim.ymin + lim.ymax) / 2);
  }

  aPantalla(v) { return { x: this.W / 2 + (v.x - this.centro.x) * this.escala, y: this.H / 2 - (v.y - this.centro.y) * this.escala }; }
  aMundo(x, y) { return new Vector2(this.centro.x + (x - this.W / 2) / this.escala, this.centro.y - (y - this.H / 2) / this.escala); }

  /** Zoom manteniendo fijo el punto que está bajo el cursor. */
  zoom(factor, x = this.W / 2, y = this.H / 2) {
    const antes = this.aMundo(x, y);
    this.escala = Math.min(1e5, Math.max(2, this.escala * factor));
    this.centro = this.centro.sumar(antes.restar(this.aMundo(x, y)));
  }
  desplazar(dx, dy) { this.centro = this.centro.sumar(new Vector2(-dx / this.escala, dy / this.escala)); }

  limitesVisibles() {
    const a = this.aMundo(0, this.H), b = this.aMundo(this.W, 0);
    return { xmin: a.x, ymin: a.y, xmax: b.x, ymax: b.y };
  }
}

/** Paso "redondo" (1, 2, 5, 10…) para las marcas de los ejes. */
function pasoRedondo(aprox) {
  const p = 10 ** Math.floor(Math.log10(aprox)), f = aprox / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}

class DibujanteEscena {
  constructor(lienzo) {
    this.l = lienzo;
    this.ctx = lienzo.ctx;
  }

  /* ---------- Primitivas de dibujo ---------- */
  flecha(a, b, color, grosor = 2.5, punta = 10, discontinua = false) {
    const c = this.ctx, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    if (L < 2) return;
    const ux = dx / L, uy = dy / L, p = Math.min(punta, L * 0.5);
    c.strokeStyle = color; c.fillStyle = color; c.lineWidth = grosor; c.lineCap = "round";
    c.setLineDash(discontinua ? [5, 4] : []);
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x - ux * p * 0.7, b.y - uy * p * 0.7); c.stroke();
    c.setLineDash([]);
    c.beginPath(); c.moveTo(b.x, b.y);
    c.lineTo(b.x - ux * p - uy * p * 0.5, b.y - uy * p + ux * p * 0.5);
    c.lineTo(b.x - ux * p + uy * p * 0.5, b.y - uy * p - ux * p * 0.5);
    c.closePath(); c.fill();
  }

  texto(t, x, y, { color = COLORES.texto, alinear = "left", fuente = '600 12px "DM Mono", monospace', fondo = true } = {}) {
    const c = this.ctx;
    c.font = fuente; c.textAlign = alinear; c.textBaseline = "middle";
    if (fondo) {
      const w = c.measureText(t).width + 8, x0 = alinear === "center" ? x - w / 2 : alinear === "right" ? x - w + 4 : x - 4;
      c.fillStyle = "rgba(255,255,255,0.85)"; c.fillRect(x0, y - 9, w, 18);
    }
    c.fillStyle = color; c.fillText(t, x, y);
  }

  carga(pos, q, { radio = 14, seleccionada = false } = {}) {
    const c = this.ctx, p = this.l.aPantalla(pos), color = q > 0 ? COLORES.positiva : q < 0 ? COLORES.negativa : COLORES.neutra;
    const g = c.createRadialGradient(p.x - radio / 3, p.y - radio / 3, 1, p.x, p.y, radio);
    g.addColorStop(0, "#fff"); g.addColorStop(0.3, color); g.addColorStop(1, color);
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, radio, 0, 7); c.fill();
    if (seleccionada) { c.strokeStyle = COLORES.violeta; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, radio + 4, 0, 7); c.stroke(); }
    c.strokeStyle = "#fff"; c.lineWidth = Math.max(2, radio / 6); const s = radio * 0.45;
    c.beginPath(); c.moveTo(p.x - s, p.y); c.lineTo(p.x + s, p.y);
    if (q > 0) { c.moveTo(p.x, p.y - s); c.lineTo(p.x, p.y + s); }
    c.stroke();
  }

  /* ---------- Fondo: rejilla y ejes ---------- */
  rejilla() {
    const c = this.ctx, l = this.l, lim = l.limitesVisibles(), paso = pasoRedondo(70 / l.escala);
    c.fillStyle = "#FDFBFC"; c.fillRect(0, 0, l.W, l.H);
    c.lineWidth = 1;
    for (let x = Math.ceil(lim.xmin / paso) * paso; x <= lim.xmax; x += paso) {
      const p = l.aPantalla(new Vector2(x, 0));
      c.strokeStyle = Math.abs(x) < paso / 2 ? COLORES.ejes : COLORES.rejilla;
      c.beginPath(); c.moveTo(p.x, 0); c.lineTo(p.x, l.H); c.stroke();
      if (Math.abs(x) > paso / 2) this.texto(`${+x.toPrecision(3)}`, p.x, Math.min(l.H - 10, Math.max(10, p.y + 12)), { color: "#9A8FA0", alinear: "center", fuente: '500 10px "DM Mono", monospace', fondo: false });
    }
    for (let y = Math.ceil(lim.ymin / paso) * paso; y <= lim.ymax; y += paso) {
      const p = l.aPantalla(new Vector2(0, y));
      c.strokeStyle = Math.abs(y) < paso / 2 ? COLORES.ejes : COLORES.rejilla;
      c.beginPath(); c.moveTo(0, p.y); c.lineTo(l.W, p.y); c.stroke();
      if (Math.abs(y) > paso / 2) this.texto(`${+y.toPrecision(3)}`, Math.min(l.W - 30, Math.max(6, p.x + 6)), p.y, { color: "#9A8FA0", fuente: '500 10px "DM Mono", monospace', fondo: false });
    }
    this.texto("x (m)", l.W - 8, Math.min(l.H - 24, Math.max(24, l.aPantalla(Vector2.cero()).y - 12)), { color: "#9A8FA0", alinear: "right", fuente: '600 10px "DM Mono", monospace', fondo: false });
  }

  /* ---------- Vectores de campo en una cuadrícula ---------- */
  vectoresCampo(modelo) {
    const l = this.l, sep = 44, puntos = [];
    for (let y = sep / 2; y < l.H; y += sep) for (let x = sep / 2; x < l.W; x += sep) {
      const w = l.aMundo(x, y);
      if (modelo.distanciaMinima && modelo.distanciaMinima(w) < 20 / l.escala) continue;
      const E = modelo.calcularCampo(w), m = E.magnitud();
      if (m > 0 && isFinite(m)) puntos.push({ x, y, E, m });
    }
    if (!puntos.length) return;
    const ordenadas = puntos.map((p) => p.m).sort((a, b) => a - b);
    const min = Math.log10(ordenadas[Math.floor(ordenadas.length * 0.05)]), max = Math.log10(ordenadas[Math.floor(ordenadas.length * 0.97)]);
    for (const p of puntos) {
      const alfa = max - min < 1e-9 ? 0.8 : Math.min(1, Math.max(0.12, (Math.log10(p.m) - min) / (max - min)));
      const u = p.E.unitario(), L = sep * 0.36;
      this.flecha({ x: p.x - u.x * L, y: p.y + u.y * L }, { x: p.x + u.x * L, y: p.y - u.y * L }, `rgba(232, 89, 12, ${alfa})`, 1.6, 7);
    }
  }

  /* ---------- Líneas de campo (integración de Runge-Kutta de 2.º orden) ---------- */
  lineasCampo(modelo) {
    const positivas = modelo.semillasLineas ? modelo.semillasLineas() : [];
    const negativas = positivas.length === 0 && modelo.semillasLineasNegativas ? modelo.semillasLineasNegativas() : [];
    positivas.forEach((s) => this.trazarLinea(modelo, s, +1));
    negativas.forEach((s) => this.trazarLinea(modelo, s, -1));
  }

  trazarLinea(modelo, inicio, sentido) {
    const l = this.l, h = 5 / l.escala, lim = l.limitesVisibles(), margen = (lim.xmax - lim.xmin) * 0.3;
    const dir = (p) => { const E = modelo.calcularCampo(p), m = E.magnitud(); return m > 0 && isFinite(m) ? E.escalar(sentido / m) : null; };
    const puntos = [inicio];
    let p = inicio;
    for (let i = 0; i < 700; i++) {
      const d1 = dir(p); if (!d1) break;
      const medio = p.sumar(d1.escalar(h / 2)), d2 = dir(medio); if (!d2) break;
      p = p.sumar(d2.escalar(h));
      puntos.push(p);
      if (p.x < lim.xmin - margen || p.x > lim.xmax + margen || p.y < lim.ymin - margen || p.y > lim.ymax + margen) break;
      if (i > 8 && modelo.distanciaMinima && modelo.distanciaMinima(p) < h * 1.2) break;
    }
    if (puntos.length < 4) return;
    const c = this.ctx;
    c.strokeStyle = "rgba(97, 61, 144, 0.45)"; c.lineWidth = 1.3;
    c.beginPath();
    puntos.forEach((q, i) => { const s = l.aPantalla(q); i ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y); });
    c.stroke();
    // Flechas sobre la línea indicando el sentido del campo
    for (const f of [0.3, 0.65]) {
      const i = Math.floor(puntos.length * f); if (i < 1 || i >= puntos.length) continue;
      const a = l.aPantalla(puntos[i - 1]), b = l.aPantalla(puntos[i]);
      const ux = (b.x - a.x) * sentido, uy = (b.y - a.y) * sentido, m = Math.hypot(ux, uy) || 1;
      this.flecha({ x: b.x - (ux / m) * 6, y: b.y - (uy / m) * 6 }, { x: b.x + (ux / m) * 4, y: b.y + (uy / m) * 4 }, "rgba(97, 61, 144, 0.7)", 1.3, 7);
    }
  }

  /* ---------- Mapa de potencial y equipotenciales ---------- */
  mapaPotencial(modelo) {
    const l = this.l, celda = 6, cols = Math.ceil(l.W / celda) + 1, filas = Math.ceil(l.H / celda) + 1;
    const V = new Float64Array(cols * filas);
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) V[j * cols + i] = modelo.calcularPotencial(l.aMundo(i * celda, j * celda));
    const qmax = Math.max(...modelo.fuentes().map((f) => Math.abs(f.carga))) || 1, Vref = (CONSTANTES.k * qmax) / 0.6;
    // Mapa de colores
    const img = this.ctx.createImageData(cols, filas);
    for (let n = 0; n < V.length; n++) {
      const t = Math.tanh((isFinite(V[n]) ? V[n] : Math.sign(V[n]) * 1e9) / Vref), a = Math.abs(t);
      const col = t > 0 ? [200, 56, 94] : [62, 111, 196];
      img.data[n * 4] = 255 + (col[0] - 255) * a * 0.55; img.data[n * 4 + 1] = 255 + (col[1] - 255) * a * 0.55;
      img.data[n * 4 + 2] = 255 + (col[2] - 255) * a * 0.55; img.data[n * 4 + 3] = 255;
    }
    const aux = document.createElement("canvas"); aux.width = cols; aux.height = filas;
    aux.getContext("2d").putImageData(img, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.drawImage(aux, 0, 0, cols * celda, filas * celda);
    // Equipotenciales (algoritmo de "marching squares")
    const niveles = [0.08, 0.16, 0.3, 0.55, 1, 1.8].flatMap((f) => [f * Vref, -f * Vref]).concat([0]);
    for (const nivel of niveles) this.contorno(V, cols, filas, celda, nivel, nivel === 0 ? "rgba(30,21,48,0.55)" : nivel > 0 ? "rgba(160,30,70,0.55)" : "rgba(40,80,160,0.55)");
  }

  contorno(V, cols, filas, celda, nivel, color) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = 1.2; c.beginPath();
    const interp = (x1, y1, v1, x2, y2, v2) => { const t = (nivel - v1) / (v2 - v1); return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; };
    for (let j = 0; j < filas - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = V[j * cols + i], b = V[j * cols + i + 1], d = V[(j + 1) * cols + i], e = V[(j + 1) * cols + i + 1];
      if (![a, b, d, e].every(isFinite)) continue;
      const x = i * celda, y = j * celda, cortes = [];
      if ((a - nivel) * (b - nivel) < 0) cortes.push(interp(x, y, a, x + celda, y, b));
      if ((b - nivel) * (e - nivel) < 0) cortes.push(interp(x + celda, y, b, x + celda, y + celda, e));
      if ((d - nivel) * (e - nivel) < 0) cortes.push(interp(x, y + celda, d, x + celda, y + celda, e));
      if ((a - nivel) * (d - nivel) < 0) cortes.push(interp(x, y, a, x, y + celda, d));
      for (let k = 0; k + 1 < cortes.length; k += 2) { c.moveTo(...cortes[k]); c.lineTo(...cortes[k + 1]); }
    }
    c.stroke();
  }

  /* ---------- Escena completa ---------- */
  dibujar(modelo, capas, resaltar = null) {
    const l = this.l, c = this.ctx, esc = modelo.escena(), P = (v) => l.aPantalla(v), etiquetas = capas.etiquetas !== false;
    if (modelo.esquematico) { c.fillStyle = "#FDFBFC"; c.fillRect(0, 0, l.W, l.H); } else this.rejilla();
    if (capas.potencial && modelo.mapaPotencial) this.mapaPotencial(modelo);
    if (capas.lineas && modelo.tieneCampo) this.lineasCampo(modelo);
    if (capas.vectores && modelo.tieneCampo) this.vectoresCampo(modelo);

    // Superficies gaussianas
    for (const s of esc.superficies || []) {
      c.strokeStyle = COLORES.superficie; c.lineWidth = 2; c.setLineDash([7, 5]); c.fillStyle = "rgba(43,138,62,0.06)";
      c.beginPath();
      if (s.tipo === "circulo") { const p = P(s.centro); c.arc(p.x, p.y, s.radio * l.escala, 0, 7); }
      else { const a = P(s.min), b = P(s.max); c.rect(a.x, b.y, b.x - a.x, a.y - b.y); }
      c.fill(); c.stroke(); c.setLineDash([]);
      if (etiquetas && s.etiqueta) { const ref = s.tipo === "circulo" ? P(s.centro.sumar(new Vector2(0, s.radio))) : P(new Vector2((s.min.x + s.max.x) / 2, s.max.y)); this.texto(s.etiqueta, ref.x, ref.y - 12, { color: COLORES.superficie, alinear: "center" }); }
    }
    // Esferas cargadas (Gauss)
    for (const e of esc.esferas || []) {
      const p = P(e.centro), r = e.radio * l.escala, col = e.q >= 0 ? "200,56,94" : "62,111,196";
      const g = c.createRadialGradient(p.x - r / 3, p.y - r / 3, 2, p.x, p.y, r);
      g.addColorStop(0, `rgba(${col},0.15)`); g.addColorStop(1, `rgba(${col},0.4)`);
      c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill();
      if (etiquetas) this.texto(e.etiqueta, p.x, p.y, { alinear: "center" });
    }
    // Líneas y láminas de carga "infinitas"
    for (const s of esc.lineasCarga || []) {
      const a = P(s.a), b = P(s.b);
      c.strokeStyle = s.q >= 0 ? COLORES.positiva : COLORES.negativa; c.lineWidth = 6; c.lineCap = "butt";
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      if (etiquetas) this.texto(s.etiqueta, (a.x + b.x) / 2 + 16, (a.y + b.y) / 2 - 16);
    }
    // Capacitor: dieléctrico, placas, líneas de campo y signos
    for (const d of esc.dielectricos || []) {
      const a = P(d.min), b = P(d.max); c.fillStyle = "rgba(217,188,198,0.55)"; c.fillRect(a.x, b.y, b.x - a.x, a.y - b.y);
      if (etiquetas) this.texto(d.etiqueta, (a.x + b.x) / 2, b.y + 14, { alinear: "center" });
    }
    for (const lc of esc.lineasCampo || []) this.flecha(P(lc.a), P(lc.b), "rgba(232,89,12,0.75)", 1.6, 8);
    for (const pl of esc.placas || []) { const a = P(pl.min), b = P(pl.max); c.fillStyle = "#5E5568"; c.fillRect(a.x, b.y, b.x - a.x, a.y - b.y); }
    for (const m of esc.marcas || []) {
      const p = P(m.pos); c.strokeStyle = m.signo > 0 ? COLORES.positiva : COLORES.negativa; c.lineWidth = m.ligada ? 1.5 : 2.4;
      const s = m.ligada ? 4 : 5; c.beginPath(); c.moveTo(p.x - s, p.y); c.lineTo(p.x + s, p.y);
      if (m.signo > 0) { c.moveTo(p.x, p.y - s); c.lineTo(p.x, p.y + s); } c.stroke();
    }
    // Ejes auxiliares (eje del anillo)
    for (const e of esc.ejes || []) {
      const a = P(e.a), b = P(e.b); c.strokeStyle = "rgba(30,21,48,0.35)"; c.lineWidth = 1; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
      if (etiquetas) this.texto(e.etiqueta, b.x - 4, b.y - 12, { alinear: "right", color: "#7d727f", fondo: false });
    }
    // Cotas (distancias)
    for (const k of esc.cotas || []) {
      let a = P(k.a), b = P(k.b);
      if (k.desplazamiento) { const dy = k.desplazamiento * 130; a = { x: a.x, y: a.y - dy }; b = { x: b.x, y: b.y - dy }; }
      c.strokeStyle = "rgba(30,21,48,0.45)"; c.lineWidth = 1; c.setLineDash(k.discontinua ? [4, 4] : []);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
      if (!k.discontinua) { this.flecha({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, a, "rgba(30,21,48,0.45)", 1, 6); this.flecha({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, b, "rgba(30,21,48,0.45)", 1, 6); }
      if (etiquetas && k.etiqueta) this.texto(k.etiqueta, (a.x + b.x) / 2, (a.y + b.y) / 2 + (k.desplazamiento ? 13 : -11), { alinear: "center" });
    }
    // Barras con carga
    for (const br of esc.barras || []) {
      const a = P(br.a), b = P(br.b), col = br.q > 0 ? COLORES.positiva : br.q < 0 ? COLORES.negativa : COLORES.neutra;
      c.strokeStyle = col; c.globalAlpha = br.secundaria ? 0.45 : 1; c.lineWidth = 9; c.lineCap = "round";
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.globalAlpha = 1;
      for (const e of br.elementos || []) { const p = P(e); c.fillStyle = "#fff"; c.beginPath(); c.arc(p.x, p.y, 2.2, 0, 7); c.fill(); }
      if (etiquetas) { const ux = b.x - a.x, uy = b.y - a.y, vertical = Math.abs(uy) > Math.abs(ux); this.texto(br.etiqueta, vertical ? a.x - 10 : (a.x + b.x) / 2, vertical ? Math.min(a.y, b.y) - 16 : a.y + 22, { alinear: vertical ? "right" : "center", color: br.secundaria ? "#7d727f" : COLORES.texto }); }
    }
    // Anillos (nodos de atrás, luego elipse y nodos de adelante)
    for (const an of esc.anillos || []) {
      const p = P(an.centro), rx = an.radio * l.escala * 0.32, ry = an.radio * l.escala, col = an.q >= 0 ? COLORES.positiva : COLORES.negativa;
      const nodo = (n) => { const s = P(n.pos); c.fillStyle = col; c.globalAlpha = n.delante ? 1 : 0.35; c.beginPath(); c.arc(s.x, s.y, 3, 0, 7); c.fill(); c.globalAlpha = 1; };
      an.nodos.filter((n) => !n.delante).forEach(nodo);
      c.strokeStyle = col; c.lineWidth = 3; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(p.x, p.y, rx, ry, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
      an.nodos.filter((n) => n.delante).forEach(nodo);
      if (etiquetas) this.texto(an.etiqueta, p.x, p.y - ry - 16, { alinear: "center" });
    }
    // Trayectorias
    for (const t of esc.trayectorias || []) {
      c.strokeStyle = "rgba(25,113,194,0.7)"; c.lineWidth = 2; c.beginPath();
      t.puntos.forEach((q, i) => { const s = P(q); i ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y); }); c.stroke();
    }
    // Cargas puntuales
    for (const q of esc.cargas || []) {
      this.carga(q.pos, q.q, { radio: q.pequena ? 9 : 14, seleccionada: q.seleccionada });
      if (etiquetas && q.etiqueta) { const p = P(q.pos); this.texto(q.etiqueta, p.x, p.y + (q.pequena ? 20 : 26), { alinear: "center" }); }
    }
    // Puntos de evaluación
    for (const pt of esc.puntos || []) {
      const p = P(pt.pos); c.fillStyle = pt.pequeno ? COLORES.ciruela : COLORES.texto;
      c.beginPath(); c.arc(p.x, p.y, pt.pequeno ? 3.5 : 5, 0, 7); c.fill();
      if (etiquetas && pt.etiqueta) this.texto(pt.etiqueta, p.x + 9, p.y + 14);
    }
    // Vectores (en cada grupo, el más grande mide 90 px y los demás en proporción)
    const maximos = {};
    for (const v of esc.vectores || []) maximos[v.grupo] = Math.max(maximos[v.grupo] || 0, v.valor.magnitud());
    for (const v of esc.vectores || []) {
      const m = v.valor.magnitud(), max = maximos[v.grupo]; if (!(m > 0) || !isFinite(m)) continue;
      let largo = v.fijo || (90 * m) / max;
      if (v.maxMundo) largo = Math.min(largo, v.maxMundo * l.escala); // no tapar otros objetos
      if (largo < 4) continue;
      const u = v.valor.unitario(), d = v.desplazamientoPx || { x: 0, y: 0 }, o = P(v.origen);
      const a = { x: o.x + d.x, y: o.y + d.y }, b = { x: a.x + u.x * largo, y: a.y - u.y * largo };
      const color = COLORES[v.color] || v.color;
      this.flecha(a, b, color, v.color === "componente" ? 2 : v.color === "suave" ? 1.6 : 3, 11, v.color === "componente");
      if (etiquetas && v.etiqueta) this.texto(v.etiqueta, b.x + u.x * 12, b.y - u.y * 12, { color, alinear: u.x < -0.3 ? "right" : u.x > 0.3 ? "left" : "center" });
    }
    for (const t of esc.textos || []) { const p = P(t.pos); this.texto(t.texto, p.x, p.y, { alinear: "center", fuente: '600 12px "Manrope", sans-serif' }); }

    // Puntos que se pueden arrastrar
    for (const h of modelo.arrastrables()) {
      const p = P(h.pos); c.strokeStyle = h.id === resaltar ? COLORES.violeta : "rgba(97,61,144,0.55)"; c.lineWidth = h.id === resaltar ? 2.5 : 1.5;
      c.setLineDash([3, 3]); c.beginPath(); c.arc(p.x, p.y, 19, 0, 7); c.stroke(); c.setLineDash([]);
    }
  }
}
