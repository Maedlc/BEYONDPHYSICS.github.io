/* =========================================================
   BEYOND PHYSICS — Vista: gráfica sencilla en <canvas>
   Recibe los datos de modelo.grafica():
   { titulo, ejeX, ejeY, series: [{ puntos, nombre, soloPuntos }], marcador, lineaVertical }
   ========================================================= */
"use strict";

class Grafica {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  dibujar(datos) {
    const c = this.ctx, caja = this.canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const W = caja.width, H = caja.height;
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    if (!datos) return;

    const m = { izq: 92, der: 16, arr: 14, aba: 38 };
    const todos = datos.series.flatMap((s) => s.puntos).concat(datos.marcador ? [datos.marcador] : []).filter((p) => isFinite(p.y));
    let xmin = Math.min(...todos.map((p) => p.x)), xmax = Math.max(...todos.map((p) => p.x));
    let ymin = Math.min(0, ...todos.map((p) => p.y)), ymax = Math.max(0, ...todos.map((p) => p.y));
    if (ymax - ymin < 1e-30) ymax = ymin + 1;
    const pad = (ymax - ymin) * 0.08; ymax += pad; if (ymin < 0) ymin -= pad;
    const X = (x) => m.izq + ((x - xmin) / (xmax - xmin || 1)) * (W - m.izq - m.der);
    const Y = (y) => H - m.aba - ((y - ymin) / (ymax - ymin)) * (H - m.arr - m.aba);

    // Ejes y marcas
    c.font = '500 10px "DM Mono", monospace'; c.fillStyle = "#7d727f"; c.strokeStyle = "rgba(97,61,144,0.12)"; c.lineWidth = 1;
    const pasoY = pasoRedondo((ymax - ymin) / 5), pasoX = pasoRedondo((xmax - xmin) / 6);
    c.textAlign = "right"; c.textBaseline = "middle";
    for (let y = Math.ceil(ymin / pasoY) * pasoY; y <= ymax; y += pasoY) { c.beginPath(); c.moveTo(m.izq, Y(y)); c.lineTo(W - m.der, Y(y)); c.stroke(); c.fillText(Formato.num(y, 2), m.izq - 6, Y(y)); }
    c.textAlign = "center"; c.textBaseline = "top";
    for (let x = Math.ceil(xmin / pasoX) * pasoX; x <= xmax; x += pasoX) { c.beginPath(); c.moveTo(X(x), m.arr); c.lineTo(X(x), H - m.aba); c.stroke(); c.fillText(`${+x.toPrecision(3)}`, X(x), H - m.aba + 5); }
    c.strokeStyle = "rgba(30,21,48,0.4)"; c.beginPath(); c.moveTo(m.izq, Y(0)); c.lineTo(W - m.der, Y(0)); c.moveTo(m.izq, m.arr); c.lineTo(m.izq, H - m.aba); c.stroke();
    c.fillStyle = "#4F4559"; c.font = '600 11px "Manrope", sans-serif';
    c.fillText(datos.ejeX, (m.izq + W - m.der) / 2, H - 16);
    c.save(); c.translate(12, (m.arr + H - m.aba) / 2); c.rotate(-Math.PI / 2); c.textBaseline = "middle"; c.fillText(datos.ejeY, 0, 0); c.restore();

    if (datos.lineaVertical) {
      const x = X(datos.lineaVertical.x); c.strokeStyle = "rgba(43,138,62,0.6)"; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(x, m.arr); c.lineTo(x, H - m.aba); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#2B8A3E"; c.fillText(datos.lineaVertical.etiqueta, x + 10, m.arr + 8);
    }

    // Series
    const colores = ["#92599C", "#E8590C", "#2B8A3E"];
    datos.series.forEach((s, i) => {
      c.strokeStyle = c.fillStyle = colores[i % colores.length]; c.lineWidth = 2.2;
      if (s.soloPuntos) s.puntos.forEach((p) => { if (isFinite(p.y)) { c.beginPath(); c.arc(X(p.x), Y(p.y), 3, 0, 7); c.fill(); } });
      else { c.beginPath(); let empezado = false; s.puntos.forEach((p) => { if (!isFinite(p.y)) { empezado = false; return; } empezado ? c.lineTo(X(p.x), Y(p.y)) : c.moveTo(X(p.x), Y(p.y)); empezado = true; }); c.stroke(); }
      if (s.nombre) { c.font = '600 11px "Manrope", sans-serif'; c.textAlign = "right"; c.fillText(`● ${s.nombre}`, W - m.der - 4, m.arr + 8 + i * 16); }
    });

    // Marcador del valor actual
    const mk = datos.marcador;
    if (mk && isFinite(mk.y) && mk.x >= xmin && mk.x <= xmax) {
      c.strokeStyle = "rgba(30,21,48,0.35)"; c.setLineDash([3, 3]);
      c.beginPath(); c.moveTo(X(mk.x), Y(0)); c.lineTo(X(mk.x), Y(mk.y)); c.lineTo(m.izq, Y(mk.y)); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#1E1530"; c.beginPath(); c.arc(X(mk.x), Y(mk.y), 5, 0, 7); c.fill();
    }
  }
}
