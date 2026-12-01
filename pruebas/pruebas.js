/* =========================================================
   BEYOND PHYSICS — Pruebas automáticas del motor físico
   Se ejecutan abriendo pruebas/index.html en el navegador
   (o con Node: node pruebas/ejecutar-node.js).
   Comprueban los resultados del material del curso y que
   cambiar las variables produzca resultados correctos.
   ========================================================= */
"use strict";

const PRUEBAS = [];
function prueba(nombre, fn) { PRUEBAS.push({ nombre, fn }); }

function cerca(obtenido, esperado, tolRel = 1e-3, mensaje = "") {
  const ok = Math.abs(obtenido - esperado) <= tolRel * Math.max(Math.abs(esperado), 1e-30);
  if (!ok) throw new Error(`${mensaje} esperado ≈ ${esperado}, obtenido ${obtenido}`);
}
function verdadero(condicion, mensaje) { if (!condicion) throw new Error(mensaje); }
function lanza(fn, mensaje) { try { fn(); } catch { return; } throw new Error(mensaje); }
const ejercicio = (id) => BP_EJERCICIOS.find((e) => e.id === id);
const crear = (id) => { const c = ejercicio(id); return new CLASES_SIMULACION[c.clase](c); };
const k = CONSTANTES.k, eps0 = CONSTANTES.epsilon0;

/* ---------- Material del curso ---------- */
prueba("Coulomb (material): q₁=+4 μC, q₂=−2 μC, r=0.30 m → F ≈ 0.799 N de atracción", () => {
  const s = crear("coulomb");
  cerca(s.magnitud, 0.799, 1e-3, "F");
  verdadero(s.esAtraccion, "debería ser atracción");
  cerca(s.calcularFuerza().x, -0.799, 1e-3, "F sobre q₂ apunta hacia q₁");
});

prueba("Barra vertical (material): L=4 m, Q=8 μC, P=(3,0) → Ex ≈ 6.65×10³ N/C, Ey = 0", () => {
  const s = crear("barra-vertical"), E = s.calcularCampo(s.puntoP);
  cerca(E.x, 6648.97, 1e-3, "Ex");
  verdadero(Math.abs(E.y) < 1e-6, "Ey debe ser 0");
});

/* ---------- Cambiar variables produce resultados correctos ---------- */
prueba("Coulomb: duplicar q₁ duplica F; duplicar r la divide entre 4; restablecer vuelve al original", () => {
  const s = crear("coulomb"), F0 = s.magnitud;
  s.actualizarParametros({ q1: 8e-6 }); cerca(s.magnitud, 2 * F0, 1e-9, "doble carga");
  s.actualizarParametros({ q1: 4e-6, r: 0.6 }); cerca(s.magnitud, F0 / 4, 1e-9, "doble distancia");
  s.reiniciar(); cerca(s.magnitud, F0, 1e-12, "reinicio");
});

prueba("Barra: cualquier punto P coincide con la integral numérica (Simpson)", () => {
  const s = crear("barra-vertical");
  for (const [x, y] of [[1, 1.5], [-2, 3], [0.5, -0.4], [0, 3], [4, -5]]) {
    s.actualizarParametros({ px: x, py: y });
    const a = s.calcularCampo(s.puntoP), n = s.barra().campoNumerico(s.puntoP, 4000);
    cerca(a.x, n.x, 1e-6, `Ex en (${x},${y})`); cerca(a.y, n.y, 1e-6, `Ey en (${x},${y})`);
  }
});

prueba("Barra: muy lejos se comporta como carga puntual (kQ/x²)", () => {
  const s = crear("barra-vertical"); s.actualizarParametros({ px: 7.9, L: 0.5 });
  cerca(s.calcularCampo(s.puntoP).x, (k * 8e-6) / 7.9 ** 2, 2e-3, "límite puntual");
});

prueba("Barras colineales: E₁(x) = kQ₁/(x(x−L₁)) en extremos; fuerza numérica = analítica", () => {
  const s = crear("barras-colineales"), { L1, L2, Q1, d } = s.obtenerVariables();
  cerca(s.calcularCampo(s.puntoEn(0)).x, (k * Q1) / (d * (L1 + d)), 1e-9, "extremo izq");
  cerca(s.calcularCampo(s.puntoEn(1)).x, (k * Q1) / ((d + L2) * (L1 + d + L2)), 1e-9, "extremo der");
  cerca(s.calcularFuerza().x, s.fuerzaAnalitica(), 1e-6, "fuerza");
});

prueba("Barras paralelas: fórmula del material en punto medio y extremos; fuerza vertical nula", () => {
  const s = crear("barras-paralelas"), { L1, L2, Q1, d } = s.obtenerVariables();
  cerca(s.calcularCampo(s.puntoEn(0.5)).x, (k * Q1) / (d * Math.sqrt(d * d + (L1 / 2) ** 2)), 1e-9, "punto medio");
  const y = L2 / 2, a = y + L1 / 2, b = y - L1 / 2, E = s.calcularCampo(s.puntoEn(1));
  cerca(E.x, ((k * Q1) / (L1 * d)) * (a / Math.hypot(d, a) - b / Math.hypot(d, b)), 1e-9, "Ex extremo sup");
  cerca(E.y, ((k * Q1) / L1) * (1 / Math.hypot(d, b) - 1 / Math.hypot(d, a)), 1e-9, "Ey extremo sup");
  verdadero(Math.abs(s.calcularFuerza().y) < 1e-9 * Math.abs(s.calcularFuerza().x), "Fy debe anularse por simetría");
});

prueba("Barras perpendiculares: Ex = kQ₁/(x√(x²+L₁²)), Ey = −(kQ₁/L₁)(1/x − 1/√(x²+L₁²))", () => {
  const s = crear("barras-perpendiculares"), { L1, Q1 } = s.obtenerVariables();
  for (const t of [0, 0.5, 1]) {
    const x = s.puntoEn(t).x, r = Math.hypot(x, L1), E = s.calcularCampo(s.puntoEn(t));
    cerca(E.x, (k * Q1) / (x * r), 1e-9, `Ex t=${t}`); cerca(E.y, -((k * Q1) / L1) * (1 / x - 1 / r), 1e-9, `Ey t=${t}`);
  }
});

prueba("Anillo: sobre el eje, numérico = analítico kQz/(R²+z²)^(3/2); F = qE", () => {
  const s = crear("anillo"), { R, Q, q, z } = s.obtenerVariables();
  const esperado = (k * Q * z) / (R * R + z * z) ** 1.5;
  cerca(s.calcularCampo(s.puntoP).x, esperado, 1e-9, "Ez");
  cerca(s.calcularFuerza().x, q * esperado, 1e-9, "F");
});

prueba("Anillo: fuera del eje, la discretización converge a la solución con integrales elípticas", () => {
  const s = crear("anillo"); s.actualizarParametros({ y: 0.3, N: 360 });
  const { num, exacto, error } = s.comparacion();
  verdadero(error < 0.01, `error con N=360 demasiado alto: ${error}%`);
  s.actualizarParametros({ N: 6 }); verdadero(s.comparacion().error > error, "con N pequeño el error debe ser mayor");
});

/* ---------- Ley de Gauss ---------- */
prueba("Gauss: el flujo numérico vale q/ε₀ dentro (para cualquier radio y posición) y 0 fuera", () => {
  const s = crear("gauss-puntual"), q = s.obtenerVariables().q;
  for (const [rg, x0] of [[1, 0], [2.5, 0], [1, 0.7]]) { s.actualizarParametros({ rg, x0 }); cerca(s.flujoNumerico(), q / eps0, 5e-4, `rg=${rg} x0=${x0}`); } // 0.03 %: k = 8.99×10⁹ es un redondeo de 1/(4πε₀)
  s.actualizarParametros({ rg: 1, x0: 2 }); verdadero(Math.abs(s.flujoNumerico()) < 1e-6 * (q / eps0), "fuera debe ser 0"); verdadero(s.flujo() === 0, "Q_enc = 0");
});

prueba("Gauss: esfera continua en r = R; línea E = 2kλ/r; lámina E = σ/2ε₀", () => {
  const e = crear("gauss-esfera"), { Q, R } = e.obtenerVariables();
  cerca(e.campoRadial(R * 0.999999), (k * Q) / R ** 2, 1e-5, "continuidad"); cerca(e.campoRadial(R / 2), (k * Q) / (2 * R * R), 1e-9, "interior");
  const l = crear("gauss-linea"), { lambda, r } = l.obtenerVariables();
  cerca(l.campoRadial(r), (2 * k * lambda) / r, 2e-3, "línea (k vs 1/4πε₀)");
  const m = crear("gauss-lamina"); cerca(m.campo, m.obtenerVariables().sigma / (2 * eps0), 1e-12, "lámina");
});

/* ---------- Potencial ---------- */
prueba("Potencial: E calculado con −∇V coincide con el campo de Coulomb", () => {
  const s = crear("potencial-cargas");
  for (const [x, y] of [[0, 0.8], [1.2, -0.5], [-0.3, 0.2]]) {
    s.actualizarParametros({ px: x, py: y });
    const a = s.calcularCampo(s.puntoP), b = s.campoDesdePotencial(s.puntoP);
    cerca(b.x, a.x, 1e-5, "Ex"); cerca(b.y, a.y, 1e-5, "Ey");
  }
});

prueba("Movimiento: la energía K + U se conserva (variación < 0.1 %)", () => {
  const s = crear("movimiento"), E0 = s.energias().total;
  for (let i = 0; i < 200; i++) s.actualizar(0.002);
  verdadero(s.estado.t > 0 && s.energias().K > 0, "la carga debe moverse");
  cerca(s.energias().total, E0, 1e-3, "energía total");
});

/* ---------- Capacitancia ---------- */
prueba("Capacitor: C₀ = ε₀A/d; V constante → Q = κC₀V; Q constante → V = V₀/κ y U = U₀/κ", () => {
  const s = crear("capacitor"), { A, d, V0, kappa } = s.obtenerVariables(), C0 = (eps0 * A) / d;
  cerca(s.C0, C0, 1e-12, "C0");
  s.actualizarParametros({ dielectrico: true }); cerca(s.estado().Q, kappa * C0 * V0, 1e-12, "Q con V cte");
  s.actualizarParametros({ modo: "carga" }); cerca(s.estado().V, V0 / kappa, 1e-12, "V con Q cte"); cerca(s.energia(), (0.5 * C0 * V0 * V0) / kappa, 1e-12, "U con Q cte");
});

/* ---------- Arquitectura: validación, constantes, polimorfismo ---------- */
prueba("Validación: se rechazan geometrías inválidas y el estado no cambia", () => {
  const casos = [["barra-vertical", { px: 0, py: 1 }], ["barra-vertical", { L: -1 }], ["barras-colineales", { d: 0 }], ["anillo", { z: 0, y: 0.5 }], ["coulomb", { r: 0 }], ["anillo", { N: 2.5 }], ["gauss-puntual", { x0: 1 }]];
  for (const [id, cambio] of casos) {
    const s = crear(id), antes = JSON.stringify(s.obtenerVariables()), res = s.actualizarParametros(cambio);
    verdadero(!res.ok && res.errores.length > 0, `${id} debería rechazar ${JSON.stringify(cambio)}`);
    verdadero(JSON.stringify(s.obtenerVariables()) === antes, `${id}: el estado no debe cambiar`);
  }
});

prueba("Constantes: valores iniciales y constantes físicas son inmutables; cada simulador tiene su propio estado", () => {
  const c = ejercicio("coulomb");
  verdadero(Object.isFrozen(c.valoresIniciales) && Object.isFrozen(CONSTANTES), "deben estar congelados");
  lanza(() => { c.valoresIniciales.q1 = 1; }, "modificar una constante debe fallar");
  const a = crear("coulomb"), b = crear("coulomb");
  a.actualizarParametros({ q1: 1e-6 });
  verdadero(b.obtenerVariables().q1 === 4e-6 && c.valoresIniciales.q1 === 4e-6, "los simuladores no deben compartir estado");
});

prueba("Polimorfismo: CargaPuntual, BarraFinita y AnilloCargado responden a calcularCampo()", () => {
  const P = new Vector2(2, 1);
  const fuentes = [new CargaPuntual(Vector2.cero(), 1e-6), new BarraFinita(new Vector2(0, -1), new Vector2(0, 1), 1e-6), new AnilloCargado(Vector2.cero(), 0.5, 1e-6, 72)];
  for (const f of fuentes) { const E = f.calcularCampo(P); verdadero(E instanceof Vector2 && E.magnitud() > 0, `${f.constructor.name}`); }
  // Muy lejos, las tres se parecen a una carga puntual de 1 μC
  const lejos = new Vector2(400, 0), ref = fuentes[0].calcularCampo(lejos).x;
  fuentes.forEach((f) => cerca(f.calcularCampo(lejos).x, ref, 1e-4, f.constructor.name));
});

prueba("Clases abstractas: no se pueden instanciar directamente", () => {
  lanza(() => new SimulacionFisica({ valoresIniciales: {} }), "SimulacionFisica");
  lanza(() => new FuenteCarga(1), "FuenteCarga");
  lanza(() => new SimulacionDosBarras(ejercicio("barras-colineales")), "SimulacionDosBarras");
  lanza(() => new SimulacionGauss(ejercicio("gauss-puntual")), "SimulacionGauss");
});

prueba("Cargas puntuales: agregar, eliminar, mover y cambiar la carga seleccionada", () => {
  const s = crear("superposicion");
  verdadero(s.agregarCarga(2e-6).ok && s.obtenerVariables().cargas.length === 4, "agregar");
  verdadero(s.eliminarCarga().ok && s.obtenerVariables().cargas.length === 3, "eliminar");
  const cargas = s.obtenerVariables().cargas; cargas[0].x = -1;
  verdadero(s.actualizarParametros({ cargas }).ok, "mover");
  verdadero(s.actualizarParametros({ q: -5e-6 }).ok && s.obtenerVariables().q === -5e-6, "cambiar q");
  // Superposición: el campo total es la suma de los campos de cada carga
  const total = s.calcularCampo(s.puntoP), suma = s.contribuciones().reduce((a, c) => a.sumar(c.E), Vector2.cero());
  cerca(total.x, suma.x, 1e-12, "Ex"); cerca(total.y, suma.y, 1e-12, "Ey");
});

prueba("Todos los ejercicios generan resultados, pasos y escena sin errores", () => {
  for (const c of BP_EJERCICIOS) {
    const s = new CLASES_SIMULACION[c.clase](c);
    verdadero(s.resultados().length > 0 && s.pasos().length > 0 && s.escena(), c.id);
  }
});

/* ---------- Pruebas del libro interactivo ---------- */
prueba("Carga de prueba: E = kq/r² no depende de q₀ y F = q₀E (q=3 μC, r=0.5 m, q₀=1 μC → F ≈ 0.108 N)", () => {
  const s = crear("carga-prueba");
  cerca(s.calcularCampo(s.puntoP).magnitud(), 107880, 1e-9, "E");
  cerca(s.calcularFuerza().magnitud(), 0.10788, 1e-9, "F");
  s.actualizarParametros({ q0: 2e-6 });
  cerca(s.calcularCampo(s.puntoP).magnitud(), 107880, 1e-9, "E no cambia con q₀");
  cerca(s.calcularFuerza().magnitud(), 0.21576, 1e-9, "F se duplica");
  s.actualizarParametros({ q0: -1e-6 });
  verdadero(s.calcularFuerza().x < 0 && s.calcularCampo(s.puntoP).x > 0, "q₀ negativa: F opuesta a E");
});

prueba("Flujo plano: Φ = EA cos θ (500 N/C, 2 m², 30° → 866 N·m²/C; 90° → 0; 180° → −1000)", () => {
  const s = crear("flujo-plano");
  cerca(s.flujo(), 866.0254, 1e-6, "30°");
  s.actualizarParametros({ theta: 90 }); verdadero(Math.abs(s.flujo()) < 1e-9, "90°");
  s.actualizarParametros({ theta: 180 }); cerca(s.flujo(), -1000, 1e-12, "180°");
});

prueba("Potencial de una carga puntual: q=5 nC, r=1 m → V = 44.95 V; V ∝ 1/r y E ∝ 1/r²", () => {
  const s = crear("potencial-puntual");
  cerca(s.calcularPotencial(s.puntoP), 44.95, 1e-9, "V(1 m)");
  const E1 = s.calcularCampo(s.puntoP).magnitud();
  verdadero(s.actualizarParametros({ px: 2, py: 0 }).ok, "mover P a r = 2 m");
  cerca(s.calcularPotencial(s.puntoP), 44.95 / 2, 1e-9, "V(2 m)");
  cerca(s.calcularCampo(s.puntoP).magnitud(), E1 / 4, 1e-9, "E(2 m)");
});

prueba("Ejercicio resuelto: todas las simulaciones producen las 10 partes, sin partes vacías", () => {
  for (const c of BP_EJERCICIOS) {
    const partes = new CLASES_SIMULACION[c.clase](c).ejercicioResuelto();
    verdadero(partes.length === 10, `${c.id}: 10 partes`);
    for (const p of partes) verdadero(p.pasos.length > 0, `${c.id}: parte "${p.titulo}" vacía`);
  }
});

prueba("Original vs modificado: se detectan los cambios y \"restablecer\" vuelve al original", () => {
  const s = crear("coulomb");
  verdadero(s.esOriginal, "inicia original");
  s.actualizarParametros({ r: 0.6 });
  verdadero(!s.esOriginal && s.descripcionCambios()[0].includes("0.3") && s.descripcionCambios()[0].includes("0.6"), "describe el cambio");
  verdadero(s.ejercicioResuelto()[0].pasos.some((p) => p.texto.includes("Escenario modificado")), "enunciado avisa");
  s.reiniciar(); verdadero(s.esOriginal, "restablecido");
});

prueba("Práctica guiada: cada ejercicio tiene retos y las explicaciones se calculan sin errores", () => {
  for (const c of BP_EJERCICIOS) {
    const g = BP_GUIAS[c.id];
    verdadero(g && g.objetos && g.practica.length > 0, `${c.id}: falta guía`);
    for (const r of g.practica) {
      const m = new CLASES_SIMULACION[c.clase](c), ref = new CLASES_SIMULACION[c.clase](c);
      verdadero(typeof r.logrado(m, ref) === "boolean", `${c.id}: logrado`);
      verdadero(typeof r.explicacion(m, ref) === "string", `${c.id}: explicación`);
      if (r.opciones) verdadero(r.correcta >= 0 && r.correcta < r.opciones.length, `${c.id}: respuesta correcta`);
    }
  }
});

prueba("Simulador simple: los controles esenciales existen y son como máximo 4 por ejercicio", () => {
  for (const c of BP_EJERCICIOS) {
    const g = BP_GUIAS[c.id], claves = c.parametros.map((d) => d.clave);
    verdadero(g.basicos.length >= 1 && g.basicos.length <= 4, `${c.id}: cantidad`);
    for (const k of g.basicos) verdadero(claves.includes(k), `${c.id}: "${k}" no es un parámetro`);
    verdadero(typeof g.aprender === "string" && g.aprender.length > 10, `${c.id}: falta "aprender"`);
  }
});

prueba("Sin límites arbitrarios: se aceptan valores grandes; solo se rechaza lo que no tiene sentido físico", () => {
  const c = crear("coulomb");
  verdadero(c.actualizarParametros({ q1: 500e-6, q2: -300e-6, r: 50 }).ok, "valores grandes aceptados");
  verdadero(!c.actualizarParametros({ r: 0 }).ok, "r = 0 rechazado");
  verdadero(!c.actualizarParametros({ r: -2 }).ok, "r negativa rechazada");
  const cap = crear("capacitor");
  verdadero(cap.actualizarParametros({ A: 5, d: 0.5, V0: 1000 }).ok, "capacitor grande aceptado");
  verdadero(!cap.actualizarParametros({ kappa: 0.5 }).ok, "κ < 1 rechazado");
  const an = crear("anillo");
  verdadero(!an.actualizarParametros({ N: 100000 }).ok, "N demasiado grande rechazado");
  const sp = crear("superposicion");
  verdadero(sp.actualizarParametros({ q: 200e-6 }).ok, "carga de 200 μC aceptada");
});

prueba("Práctica guiada de Coulomb: duplicar r cumple el reto 1 (F pasa a la cuarta parte)", () => {
  const ref = crear("coulomb"), m = crear("coulomb"), reto = BP_GUIAS.coulomb.practica[0];
  verdadero(!reto.logrado(m, ref), "aún no");
  m.actualizarParametros({ r: 0.6 });
  verdadero(reto.logrado(m, ref), "cumplido");
  cerca(m.magnitud / ref.magnitud, 0.25, 1e-12, "1/4");
});

/** Ejecuta todas las pruebas y devuelve el resumen. */
function ejecutarPruebas() {
  return PRUEBAS.map(({ nombre, fn }) => {
    try { fn(); return { nombre, ok: true }; }
    catch (e) { return { nombre, ok: false, error: e.message }; }
  });
}
