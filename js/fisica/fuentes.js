/* =========================================================
   BEYOND PHYSICS — Fuentes de carga (polimorfismo)
   Todas heredan de FuenteCarga y responden a los mismos mensajes:
     calcularCampo(punto)     → Vector2 (N/C)
     calcularPotencial(punto) → número (V)
     distanciaA(punto)        → número (m), para evitar singularidades
     semillasLineas()         → puntos donde nacen las líneas de campo
   Quien las usa no necesita saber si es una carga puntual,
   una barra o un anillo: cada clase hace su propio cálculo.
   ========================================================= */
"use strict";

/** Clase abstracta: contrato común de cualquier objeto cargado. */
class FuenteCarga {
  constructor(carga) {
    if (new.target === FuenteCarga) throw new TypeError("FuenteCarga es abstracta: usa una subclase.");
    this.carga = carga; // C
  }
  calcularCampo(punto) { throw new Error(`${this.constructor.name} debe implementar calcularCampo()`); }
  calcularPotencial(punto) { throw new Error(`${this.constructor.name} debe implementar calcularPotencial()`); }
  distanciaA(punto) { throw new Error(`${this.constructor.name} debe implementar distanciaA()`); }
  semillasLineas() { return []; }
  /** Fuerza sobre una carga q situada en un punto: F = q·E (válido para cualquier fuente). */
  fuerzaSobre(q, punto) { return this.calcularCampo(punto).escalar(q); }
}

/* ---------------------------------------------------------
   1. CARGA PUNTUAL:  E = k q (r − r₀) / |r − r₀|³
   --------------------------------------------------------- */
class CargaPuntual extends FuenteCarga {
  constructor(posicion, carga) {
    super(carga);
    this.posicion = posicion;
  }
  calcularCampo(punto) {
    const r = punto.restar(this.posicion);
    const d = r.magnitud();
    if (d < 1e-9) return Vector2.cero();
    return r.escalar((CONSTANTES.k * this.carga) / d ** 3);
  }
  calcularPotencial(punto) {
    const d = this.posicion.distanciaA(punto);
    return d < 1e-9 ? Infinity : (CONSTANTES.k * this.carga) / d;
  }
  distanciaA(punto) { return this.posicion.distanciaA(punto); }
  semillasLineas(n = 12, radio = 0.02) {
    return Array.from({ length: n }, (_, i) => this.posicion.sumar(Vector2.desdeAngulo((2 * Math.PI * i) / n, radio)));
  }
}

/* ---------------------------------------------------------
   2. BARRA FINITA con carga uniforme (λ = Q / L)
   Solución analítica para CUALQUIER punto del plano.
   Coordenadas locales: u = dirección de la barra (de A hacia B),
   n = perpendicular. Para el punto P: s = (P−A)·u, d = (P−A)·n.
     E∥ = kλ [ 1/√((s−L)²+d²) − 1/√(s²+d²) ]
     E⊥ = (kλ/d) [ s/√(s²+d²) − (s−L)/√((s−L)²+d²) ]
   Con la barra vertical del material (A=(0,−2), B=(0,2), P=(3,0))
   se reduce a Ex = kQ / (x√(x²+(L/2)²)).
   --------------------------------------------------------- */
class BarraFinita extends FuenteCarga {
  constructor(a, b, carga) {
    super(carga);
    this.a = a;
    this.b = b;
  }
  get longitud() { return this.a.distanciaA(this.b); }
  get lambda() { return this.carga / this.longitud; }
  get direccion() { return this.b.restar(this.a).unitario(); }

  /** Coordenadas locales (s, d) del punto respecto a la barra. */
  local(punto) {
    const u = this.direccion, n = u.perpendicular(), ap = punto.restar(this.a);
    return { s: ap.punto(u), d: ap.punto(n), u, n };
  }

  calcularCampo(punto) {
    const L = this.longitud, kl = CONSTANTES.k * this.lambda;
    const { s, d, u, n } = this.local(punto);
    if (this.distanciaA(punto) < 1e-9) return Vector2.cero();
    const r1 = Math.hypot(s, d), r2 = Math.hypot(s - L, d);
    const paralelo = kl * (1 / r2 - 1 / r1);
    const perpendicular = Math.abs(d) < 1e-12 ? 0 : (kl / d) * (s / r1 - (s - L) / r2);
    return u.escalar(paralelo).sumar(n.escalar(perpendicular));
  }

  calcularPotencial(punto) {
    const L = this.longitud, kl = CONSTANTES.k * this.lambda;
    const { s, d } = this.local(punto);
    if (Math.abs(d) > 1e-12) return kl * (Math.asinh(s / Math.abs(d)) - Math.asinh((s - L) / Math.abs(d)));
    if (s > L) return kl * Math.log(s / (s - L));
    if (s < 0) return kl * Math.log((L - s) / -s);
    return Infinity;
  }

  /** Comprobación: misma integral resuelta numéricamente (regla de Simpson). */
  campoNumerico(punto, divisiones = 2000) {
    const L = this.longitud, u = this.direccion, k = CONSTANTES.k, l = this.lambda;
    return Numerico.simpsonVectorial((t) => {
      const r = punto.restar(this.a.sumar(u.escalar(t)));
      return r.escalar((k * l) / r.magnitud() ** 3);
    }, 0, L, divisiones);
  }

  distanciaA(punto) {
    const L = this.longitud, { s, d } = this.local(punto);
    if (s < 0) return this.a.distanciaA(punto);
    if (s > L) return this.b.distanciaA(punto);
    return Math.abs(d);
  }

  /** Puntos a lo largo de la barra (para dibujar los elementos dq). */
  elementos(n = 10) {
    const u = this.direccion, L = this.longitud;
    return Array.from({ length: n }, (_, i) => this.a.sumar(u.escalar(((i + 0.5) * L) / n)));
  }

  semillasLineas(n = 8) {
    const normal = this.direccion.perpendicular().escalar(0.03);
    return this.elementos(n).flatMap((p) => [p.sumar(normal), p.restar(normal)]);
  }
}

/* ---------------------------------------------------------
   3. ANILLO con carga uniforme, visto de perfil.
   El anillo está en un plano perpendicular a la pantalla; su eje
   es horizontal y pasa por "centro". Para un punto P:
     z = distancia a lo largo del eje, ρ = distancia al eje.
   - calcularCampo(): suma de N cargas puntuales q = Q/N (método
     numérico del documento "El Anillo Cargado").
   - campoExacto(): sobre el eje E = kQz/(R²+z²)^(3/2); fuera del eje,
     solución exacta con integrales elípticas K(m) y E(m).
   Aunque se programe con N cargas, físicamente es una DISTRIBUCIÓN
   CONTINUA de carga.
   --------------------------------------------------------- */
class AnilloCargado extends FuenteCarga {
  constructor(centro, radio, carga, segmentos = 36) {
    super(carga);
    this.centro = centro;
    this.radio = radio;
    this.segmentos = Math.max(3, Math.round(segmentos));
  }

  /** Coordenadas cilíndricas del punto: z (axial) y ρ (con signo). */
  cilindricas(punto) { const r = punto.restar(this.centro); return { z: r.x, rho: r.y }; }

  /** Nodos del anillo en 3D: (axial, vertical, profundidad). */
  nodos3D() {
    const N = this.segmentos;
    return Array.from({ length: N }, (_, i) => {
      const fi = (2 * Math.PI * i) / N;
      return { y: this.radio * Math.cos(fi), w: this.radio * Math.sin(fi) };
    });
  }

  /** Campo por discretización: E = Σ k qᵢ (r − rᵢ) / |r − rᵢ|³. */
  calcularCampo(punto) {
    const { z, rho } = this.cilindricas(punto), q = this.carga / this.segmentos, k = CONSTANTES.k;
    let ez = 0, ey = 0;
    for (const nodo of this.nodos3D()) {
      const dy = rho - nodo.y, dw = -nodo.w, r3 = (z * z + dy * dy + dw * dw) ** 1.5;
      if (r3 < 1e-27) continue;
      ez += (k * q * z) / r3;
      ey += (k * q * dy) / r3; // la componente de profundidad se cancela por simetría
    }
    return new Vector2(ez, ey);
  }

  /** Campo exacto (analítico en el eje, integrales elípticas fuera de él). */
  campoExacto(punto) {
    const { z, rho } = this.cilindricas(punto), R = this.radio, kQ = CONSTANTES.k * this.carga;
    const p = Math.abs(rho);
    if (p < 1e-9) return new Vector2((kQ * z) / (R * R + z * z) ** 1.5, 0);
    const beta = Math.sqrt((R + p) ** 2 + z * z), alfa2 = (R - p) ** 2 + z * z;
    if (alfa2 < 1e-18) return new Vector2(NaN, NaN); // sobre el propio anillo
    const { K, E } = Numerico.elipticas((4 * R * p) / (beta * beta));
    const ez = (2 * kQ * z * E) / (Math.PI * alfa2 * beta);
    const erho = (kQ / (Math.PI * p * beta)) * (K - (E * (R * R - p * p + z * z)) / alfa2);
    return new Vector2(ez, Math.sign(rho) * erho);
  }

  calcularPotencial(punto) {
    const { z, rho } = this.cilindricas(punto), q = this.carga / this.segmentos;
    return this.nodos3D().reduce((v, n) => v + (CONSTANTES.k * q) / Math.sqrt(z * z + (rho - n.y) ** 2 + n.w ** 2), 0);
  }

  distanciaA(punto) {
    const { z, rho } = this.cilindricas(punto);
    return Math.hypot(z, Math.abs(rho) - this.radio);
  }

  /** Nodos proyectados en la pantalla (el anillo se ve como una elipse). */
  nodosProyectados(inclinacion = 0.32) {
    return this.nodos3D().map((n) => ({ pos: this.centro.sumar(new Vector2(n.w * inclinacion, n.y)), delante: n.w >= 0 }));
  }

  semillasLineas() {
    // En el plano de la pantalla el anillo corta en dos puntos: (0, +R) y (0, −R)
    return [1, -1].flatMap((lado) => {
      const borde = this.centro.sumar(new Vector2(0, lado * this.radio));
      return Array.from({ length: 10 }, (_, i) => borde.sumar(Vector2.desdeAngulo((2 * Math.PI * i) / 10, 0.02 * this.radio + 0.01)));
    });
  }
}
