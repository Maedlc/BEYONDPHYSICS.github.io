/* =========================================================
   BEYOND PHYSICS — Configuración de los ejercicios (simuladores)
   Cada ejercicio declara:
   - valoresIniciales: CONSTANTES del ejercicio original (congeladas).
     El estudiante cambia los valores en la interfaz, pero estas
     constantes no se modifican: se usan para "Restablecer valores
     originales" y para saber si el escenario fue modificado.
   - parametros: cómo se muestra cada variable (unidad, escala, rango).
     Internamente todo está en unidades del SI; "escala" solo convierte
     para mostrar (1e-6 → μC).
   - enunciado, incognita, justificacion: partes del ejercicio resuelto
     en 10 pasos que la clase de física no conoce (texto didáctico).
   - origen: "material" (ejercicio de los archivos del curso) o
     "ampliacion" (simulación educativa adicional).
   La física está en js/fisica; los textos de la práctica guiada en
   js/config/guias.js. Aquí solo hay DATOS.
   ========================================================= */
"use strict";

// ---- Definiciones de parámetros reutilizables ----
const pCarga = (clave, etiqueta, unidad = "μC", escala = 1e-6, max = 50) => ({ clave, etiqueta, unidad, escala, min: -max * escala, max: max * escala, paso: 0.5 * escala });
const pLongitud = (clave, etiqueta, min, max, paso = 0.01) => ({ clave, etiqueta, unidad: "m", escala: 1, min, max, paso });
const pPosicion = { clave: "t", etiqueta: "Posición de P en la barra 2", unidad: "%", escala: 0.01, min: 0, max: 1, paso: 0.01, ayuda: "0 % = primer extremo · 100 % = segundo extremo", minDuro: 0, maxDuro: 1 };
const PARAMS_CARGAS = [pCarga("q", "Carga seleccionada", "μC", 1e-6, 10), pLongitud("px", "Punto P: x", -1.5, 1.5), pLongitud("py", "Punto P: y", -1, 1)];
const PARAMS_BARRAS = [pLongitud("L1", "Longitud L₁", 0.2, 5, 0.1), pLongitud("L2", "Longitud L₂", 0.2, 5, 0.1), pCarga("Q1", "Carga Q₁"), pCarga("Q2", "Carga Q₂"), pLongitud("d", "Separación d", 0.05, 3), pPosicion];
const PARAMS_POTENCIAL = [pCarga("q1", "Carga q₁", "nC", 1e-9, 20), pCarga("q2", "Carga q₂", "nC", 1e-9, 20), pLongitud("px", "Punto P: x", -2.2, 2.2), pLongitud("py", "Punto P: y", -1.5, 1.5)];
const PARAMS_CAPACITOR = [
  { clave: "modo", etiqueta: "Situación", tipo: "opcion", opciones: [{ valor: "voltaje", texto: "Batería conectada (V constante)" }, { valor: "carga", texto: "Batería desconectada (Q constante)" }] },
  { clave: "dielectrico", etiqueta: "Insertar dieléctrico", tipo: "interruptor" },
  { clave: "A", etiqueta: "Área de las placas A", unidad: "cm²", escala: 1e-4, min: 10e-4, max: 400e-4, paso: 1e-4 },
  { clave: "d", etiqueta: "Separación d", unidad: "mm", escala: 1e-3, min: 0.5e-3, max: 10e-3, paso: 0.1e-3 },
  { clave: "V0", etiqueta: "Voltaje de la batería V₀", unidad: "V", escala: 1, min: 1, max: 24, paso: 0.5 },
  { clave: "kappa", etiqueta: "Constante dieléctrica κ", unidad: "", escala: 1, min: 1, max: 10, paso: 0.1, minDuro: 1 },
];

const PREGUNTAS_BARRAS = [
  { p: "¿Qué sucede con el campo si duplicas Q₁?", r: "Se duplica en todos los puntos, porque E es proporcional a Q₁." },
  { p: "¿Cambia el campo E₁ si modificas Q₂?", r: "No. E₁ solo depende de la barra 1; Q₂ solo cambia la fuerza que siente la barra 2." },
  { p: "¿Qué ocurre si aumentas la separación d?", r: "El campo disminuye; si d es mucho mayor que L₁, la barra 1 se comporta como una carga puntual." },
  { p: "¿Qué pasa si inviertes el signo de Q₁?", r: "Todos los vectores de campo cambian de sentido y la fuerza sobre la barra 2 pasa a ser de atracción (si Q₂ > 0)." },
];
const JUST_BARRAS = "Las barras no son cargas puntuales: cada trozo dq de la barra 1 produce un campo dE que apunta en otra dirección. Por eso se divide la barra en elementos dq = λ₁dx, se escribe la ley de Coulomb para uno de ellos y se suman (integran) todos.";

const BP_EJERCICIOS = congelarProfundo([
  /* ================= CAPÍTULO 1: LEY DE COULOMB ================= */
  {
    id: "coulomb", clase: "SimulacionCoulomb", titulo: "Fuerza entre dos cargas puntuales", origen: "material",
    descripcion: "Dos cargas puntuales separadas 30 cm: q₁ = +4 μC y q₂ = −2 μC. Arrastra q₂ para cambiar la distancia.",
    enunciado: "Dos cargas puntuales, q₁ = +4 μC y q₂ = −2 μC, están separadas una distancia r = 0.30 m. Calcula la magnitud de la fuerza eléctrica entre ellas e indica si es de atracción o de repulsión.",
    incognita: "La magnitud de la fuerza eléctrica F (en newtons) y su tipo: atracción o repulsión.",
    justificacion: "Las dos cargas son puntuales (su tamaño es despreciable frente a 0.30 m) y están en reposo: es exactamente la situación que describe la ley de Coulomb.",
    valoresIniciales: { q1: 4e-6, q2: -2e-6, r: 0.3 },
    parametros: [pCarga("q1", "Carga q₁", "μC", 1e-6, 10), pCarga("q2", "Carga q₂", "μC", 1e-6, 10), pLongitud("r", "Distancia r", 0.02, 2)],
    capas: { vectores: false, lineas: true },
    preguntas: [
      { p: "¿Qué sucede si duplicas una de las cargas?", r: "La fuerza se duplica, porque F es proporcional al producto q₁q₂." },
      { p: "¿Qué ocurre si duplicas la distancia?", r: "La fuerza se reduce a la cuarta parte (1/r²)." },
      { p: "¿Qué sucede si inviertes el signo de q₂?", r: "La magnitud no cambia, pero la fuerza pasa de atracción a repulsión." },
      { p: "¿Por qué las dos flechas tienen el mismo tamaño?", r: "Por la tercera ley de Newton: la interacción es mutua." },
    ],
  },

  /* ================= CAPÍTULO 2.1: CARGAS PUNTUALES ================= */
  {
    id: "carga-prueba", clase: "SimulacionCargaDePrueba", titulo: "Interacción con una carga de prueba", origen: "ampliacion",
    descripcion: "Una carga fuente crea el campo E; la carga de prueba q₀ colocada en P siente la fuerza F = q₀E. Arrastra q₀ o la carga fuente.",
    enunciado: "Una carga q = +3 μC está en el origen. En el punto P = (0.5, 0) m se coloca una carga de prueba q₀ = +1 μC. Calcula el campo eléctrico en P y la fuerza sobre q₀.",
    incognita: "El campo eléctrico E en P (vector, en N/C) y la fuerza F sobre la carga de prueba (vector, en N).",
    justificacion: "El campo de una carga puntual sale de la ley de Coulomb dividida entre la carga de prueba (E = F/q₀). Conocido E, la fuerza sobre cualquier carga colocada en P es F = q₀E.",
    valoresIniciales: { cargas: [{ x: 0, y: 0, q: 3e-6 }], seleccion: 0, px: 0.5, py: 0, q0: 1e-6 },
    parametros: [pCarga("q", "Carga fuente seleccionada", "μC", 1e-6, 10), pCarga("q0", "Carga de prueba q₀", "μC", 1e-6, 5), pLongitud("px", "Posición de q₀: x", -1.5, 1.5), pLongitud("py", "Posición de q₀: y", -1, 1)],
    capas: { vectores: true, lineas: true },
    preguntas: [
      { p: "Duplica q₀. ¿Qué cambia: E, F o ambos?", r: "Solo F. El campo lo crea la carga fuente y no depende de la carga de prueba." },
      { p: "Cambia q₀ a un valor negativo. ¿Qué le pasa a la flecha de la fuerza?", r: "Apunta en sentido contrario al campo: una carga negativa es empujada contra E." },
      { p: "Aleja q₀ al doble de distancia. ¿Cuánto cambian E y F?", r: "Ambos se reducen a la cuarta parte, porque E ∝ 1/r²." },
    ],
  },
  {
    id: "carga-positiva", clase: "SimulacionCargaPuntual", titulo: "Campo de una carga positiva", origen: "ampliacion",
    descripcion: "Observa el campo de una carga positiva. Arrastra el punto P o la carga para ver cómo cambian la magnitud y la dirección.",
    enunciado: "Una carga puntual q = +2 μC está en el origen. Calcula el campo eléctrico (magnitud y dirección) en el punto P = (0.6, 0.4) m.",
    incognita: "El vector campo eléctrico E en P: sus componentes Eₓ y Eᵧ, su magnitud |E| y su ángulo.",
    justificacion: "El campo de una carga puntual es E = kq/r² en la dirección de la recta que une la carga con P. Hay una sola fuente, así que la suma tiene un solo término.",
    valoresIniciales: { cargas: [{ x: 0, y: 0, q: 2e-6 }], seleccion: 0, px: 0.6, py: 0.4 },
    parametros: PARAMS_CARGAS, capas: { vectores: true, lineas: true },
    preguntas: [
      { p: "¿Qué sucede si duplicas la carga?", r: "El campo se duplica en todos los puntos." },
      { p: "¿Qué ocurre si alejas P al doble de distancia?", r: "El campo se reduce a la cuarta parte." },
      { p: "¿Cómo cambia la dirección del campo si la carga es negativa?", r: "Apunta hacia la carga en lugar de alejarse de ella." },
    ],
  },
  {
    id: "carga-negativa", clase: "SimulacionCargaPuntual", titulo: "Campo de una carga negativa", origen: "ampliacion",
    descripcion: "Compara con la carga positiva: ahora los vectores apuntan hacia la carga.",
    enunciado: "Una carga puntual q = −2 μC está en el origen. Calcula el campo eléctrico en P = (0.6, 0.4) m y compáralo con el de una carga positiva del mismo valor.",
    incognita: "El vector campo eléctrico E en P (componentes, magnitud y dirección).",
    justificacion: "Se usa la misma fórmula que para la carga positiva; el signo negativo de q invierte el sentido del vector: el campo apunta hacia la carga.",
    valoresIniciales: { cargas: [{ x: 0, y: 0, q: -2e-6 }], seleccion: 0, px: 0.6, py: 0.4 },
    parametros: PARAMS_CARGAS, capas: { vectores: true, lineas: true },
    preguntas: [
      { p: "¿Qué sucede si inviertes el signo de la carga?", r: "Todos los vectores cambian de sentido; la magnitud no cambia." },
      { p: "¿Dónde es más intenso el campo?", r: "Cerca de la carga: disminuye con 1/r²." },
    ],
  },
  {
    id: "dos-cargas", clase: "SimulacionCargaPuntual", titulo: "Campo de dos cargas puntuales", origen: "ampliacion",
    descripcion: "Una carga positiva y una negativa (un dipolo). El campo total en P es la suma de dos vectores (en gris, cada aporte).",
    enunciado: "Dos cargas, q₁ = +2 μC en (−0.5, 0) m y q₂ = −2 μC en (0.5, 0) m, forman un dipolo. Calcula el campo eléctrico total en P = (0, 0.5) m.",
    incognita: "El campo total E en P = (0, 0.5) m (componentes, magnitud y dirección).",
    justificacion: "Cada carga produce su propio campo como si estuviera sola (ley de Coulomb). El principio de superposición dice que el campo total es la suma VECTORIAL de ambos.",
    valoresIniciales: { cargas: [{ x: -0.5, y: 0, q: 2e-6 }, { x: 0.5, y: 0, q: -2e-6 }], seleccion: 0, px: 0, py: 0.5 },
    parametros: PARAMS_CARGAS, capas: { vectores: false, lineas: true },
    preguntas: [
      { p: "¿Por qué en P = (0, 0.5) el campo total es horizontal?", r: "Las componentes verticales de los dos aportes son iguales y opuestas; las horizontales apuntan ambas hacia la carga negativa y se suman." },
      { p: "Cambia q₂ a +2 μC. ¿Qué ocurre en el punto medio entre las cargas?", r: "El campo se anula: dos cargas iguales empujan en sentidos opuestos con la misma intensidad." },
    ],
  },
  {
    id: "superposicion", clase: "SimulacionCargaPuntual", titulo: "Superposición de varias cargas", origen: "ampliacion",
    descripcion: "Agrega, elimina y arrastra cargas. El campo en P es la suma vectorial de los campos de cada carga (vectores grises).",
    enunciado: "Tres cargas: q₁ = +2 μC en (−0.6, 0) m, q₂ = −2 μC en (0.6, 0) m y q₃ = +1 μC en (0, 0.7) m. Calcula el campo eléctrico total en P = (0, −0.5) m.",
    incognita: "El campo total E en P (suma vectorial de los tres aportes).",
    justificacion: "Principio de superposición: el campo total es la suma vectorial de los campos de cada carga, calculados por separado con E = kq/r².",
    valoresIniciales: { cargas: [{ x: -0.6, y: 0, q: 2e-6 }, { x: 0.6, y: 0, q: -2e-6 }, { x: 0, y: 0.7, q: 1e-6 }], seleccion: 0, px: 0, py: -0.5 },
    parametros: PARAMS_CARGAS, capas: { vectores: true, lineas: true },
    preguntas: [
      { p: "Coloca P justo entre una carga + y una − iguales. ¿Los campos se suman o se restan?", r: "Se suman: ambos apuntan hacia la carga negativa." },
      { p: "¿Puedes encontrar un punto donde el campo sea cero?", r: "Sí, entre dos cargas del mismo signo, más cerca de la menor." },
      { p: "¿Qué sucede si agregas una carga muy lejos de P?", r: "Su aporte es pequeño, porque disminuye con el cuadrado de la distancia." },
    ],
  },

  /* ================= CAPÍTULO 2.2: CARGAS CONTINUAS ================= */
  {
    id: "barra-vertical", clase: "SimulacionBarraFinita", titulo: "Barra vertical uniformemente cargada", origen: "material",
    descripcion: "Barra de L = 4 m sobre el eje y (de −2 m a +2 m) con Q = +8 μC. Campo en P = (3, 0). Arrastra P para evaluar otros puntos.",
    enunciado: "Una barra de longitud L = 4 m está sobre el eje y, desde y = −2 m hasta y = +2 m, con carga Q = +8 μC distribuida uniformemente. Calcula el campo eléctrico en el punto P = (3, 0) m.",
    incognita: "El campo eléctrico E en P: componentes Eₓ y Eᵧ (N/C).",
    justificacion: "La barra no es una carga puntual: sus partes están a distintas distancias de P. Se divide en trozos dq = λdy, cada uno se trata como carga puntual y se suman (integran) todos los aportes.",
    valoresIniciales: { L: 4, Q: 8e-6, px: 3, py: 0 },
    parametros: [pLongitud("L", "Longitud L", 0.5, 10, 0.1), pCarga("Q", "Carga Q", "μC", 1e-6, 20), pLongitud("px", "Punto P: x", -8, 8, 0.1), pLongitud("py", "Punto P: y", -6, 6, 0.1)],
    capas: { vectores: true, lineas: false },
    preguntas: [
      { p: "¿Qué sucede si duplicas la carga Q?", r: "Eₓ se duplica (pasa a ≈ 1.33 × 10⁴ N/C)." },
      { p: "¿Qué ocurre si alejas P a x = 30 m?", r: "El resultado se acerca a kQ/x²: la barra se ve como una carga puntual." },
      { p: "Mueve P a (3, 1). ¿Por qué aparece Eᵧ?", r: "Porque se pierde la simetría: la parte superior de la barra está más cerca de P." },
      { p: "¿Qué pasa si inviertes el signo de Q?", r: "El campo apunta hacia la barra en lugar de alejarse." },
    ],
  },
  {
    id: "barras-colineales", clase: "SimulacionBarrasColineales", titulo: "Dos barras horizontales colineales", origen: "material",
    descripcion: "Campo de la barra 1 sobre la barra 2. El material resuelve el ejercicio de forma algebraica; los valores numéricos son ilustrativos.",
    enunciado: "Dos barras están sobre el eje x: la barra 1 (L₁ = 2 m, Q₁ = +6 μC) desde x = 0 hasta x = L₁, y la barra 2 (L₂ = 1.5 m, Q₂ = +3 μC) a continuación, separada d = 0.5 m. Calcula el campo de la barra 1 en los puntos de la barra 2 (valores ilustrativos; el material lo resuelve en forma algebraica).",
    incognita: "El campo E₁ que crea la barra 1 en un punto P de la barra 2 (y, como ampliación, la fuerza total sobre la barra 2).",
    justificacion: JUST_BARRAS,
    valoresIniciales: { L1: 2, L2: 1.5, Q1: 6e-6, Q2: 3e-6, d: 0.5, t: 0 },
    parametros: PARAMS_BARRAS, capas: { vectores: true, lineas: false }, preguntas: PREGUNTAS_BARRAS,
  },
  {
    id: "barras-paralelas", clase: "SimulacionBarrasParalelas", titulo: "Dos barras verticales paralelas", origen: "material",
    descripcion: "Barras paralelas centradas en el eje x. Observa la descomposición en Eₓ y Eᵧ al mover P por la barra 2. Valores numéricos ilustrativos.",
    enunciado: "Dos barras verticales paralelas están centradas en el eje x y separadas d = 1 m: la barra 1 (L₁ = 2 m, Q₁ = +6 μC) en x = 0 y la barra 2 (L₂ = 1.5 m) en x = d. Calcula el campo de la barra 1 en el centro y en los extremos de la barra 2 (valores ilustrativos).",
    incognita: "Las componentes Eₓ y Eᵧ del campo de la barra 1 en un punto P de la barra 2.",
    justificacion: JUST_BARRAS + " Aquí dE tiene dos componentes, así que se integran Eₓ y Eᵧ por separado.",
    valoresIniciales: { L1: 2, L2: 1.5, Q1: 6e-6, Q2: 3e-6, d: 1, t: 1 },
    parametros: PARAMS_BARRAS, capas: { vectores: true, lineas: false },
    preguntas: [{ p: "¿Por qué en el punto medio de la barra 2 no hay componente vertical?", r: "Por simetría: la mitad superior y la inferior de la barra 1 se compensan." }, ...PREGUNTAS_BARRAS],
  },
  {
    id: "barras-perpendiculares", clase: "SimulacionBarrasPerpendiculares", titulo: "Dos barras perpendiculares", origen: "material",
    descripcion: "Barra 1 vertical y barra 2 horizontal. Mira cómo cambian Eₓ y Eᵧ a lo largo de la barra 2. Valores numéricos ilustrativos.",
    enunciado: "La barra 1 (L₁ = 2 m, Q₁ = +6 μC) está sobre el eje y, de y = 0 a y = L₁. La barra 2 (L₂ = 1.5 m) está sobre el eje x, de x = d = 0.5 m a x = d + L₂. Calcula el campo de la barra 1 sobre la barra 2 (valores ilustrativos).",
    incognita: "Las componentes Eₓ y Eᵧ del campo de la barra 1 en un punto P de la barra 2.",
    justificacion: JUST_BARRAS + " Como la barra 1 está toda por encima de la barra 2, dE tiene componente horizontal y vertical.",
    valoresIniciales: { L1: 2, L2: 1.5, Q1: 6e-6, Q2: 3e-6, d: 0.5, t: 0 },
    parametros: PARAMS_BARRAS, capas: { vectores: true, lineas: false },
    preguntas: [{ p: "¿Por qué Eᵧ es negativa?", r: "Porque toda la barra 1 está por encima de la barra 2." }, ...PREGUNTAS_BARRAS],
  },
  {
    id: "anillo", clase: "SimulacionAnillo", titulo: "Anillo uniformemente cargado", origen: "material",
    descripcion: "Anillo visto de perfil (su eje es horizontal). Arrastra la carga de prueba dentro o fuera del eje y cambia N para comparar la solución numérica con la exacta. Valores numéricos ilustrativos.",
    enunciado: "Un anillo de radio R = 0.5 m tiene una carga Q = +5 μC repartida uniformemente. Una carga de prueba q = +1 μC está sobre el eje del anillo, a z = 0.8 m de su centro. Calcula el campo del anillo en esa posición y la fuerza sobre q (valores ilustrativos; el material plantea el método).",
    incognita: "El campo E del anillo en la posición de q y la fuerza F = qE.",
    justificacion: "El anillo es una distribución continua: cada trozo dq está a la misma distancia √(R² + z²) de un punto del eje. Las componentes perpendiculares al eje se cancelan por simetría y solo se suman las componentes axiales. Fuera del eje esa cancelación no es completa y se usa la solución con integrales elípticas o la suma numérica.",
    valoresIniciales: { R: 0.5, Q: 5e-6, q: 1e-6, z: 0.8, y: 0, N: 24 },
    parametros: [pLongitud("R", "Radio R", 0.1, 2), pCarga("Q", "Carga del anillo Q"), pCarga("q", "Carga de prueba q", "μC", 1e-6, 10),
      pLongitud("z", "Posición de q: z (eje)", -4, 4), pLongitud("y", "Distancia al eje ρ", -3, 3), { clave: "N", etiqueta: "Segmentos N (cálculo numérico)", unidad: "", escala: 1, min: 4, max: 360, paso: 1, minDuro: 3, maxDuro: 5000, ayuda: "Entre 3 y 5 000 (más trozos vuelven lento el cálculo)." }],
    capas: { vectores: true, lineas: true },
    preguntas: [
      { p: "¿Dónde es máximo el campo sobre el eje?", r: "En z = R/√2; en el centro del anillo (z = 0) es cero." },
      { p: "Saca la carga del eje y usa N = 6. ¿Por qué el error es grande?", r: "Con pocos segmentos la aproximación numérica es pobre cerca del anillo; con N grande se acerca a la solución exacta." },
      { p: "¿Qué sucede con la fuerza si duplicas q?", r: "Se duplica; el campo del anillo no cambia." },
      { p: "¿Qué ocurre si inviertes el signo de Q?", r: "El campo y la fuerza cambian de sentido." },
    ],
  },

  /* ================= CAPÍTULO 3: LEY DE GAUSS (ampliaciones) ================= */
  {
    id: "flujo-plano", clase: "SimulacionFlujoPlano", titulo: "Flujo a través de una superficie plana", origen: "ampliacion",
    descripcion: "Campo uniforme (líneas naranjas) y una superficie vista de canto. Arrastra el borde de la superficie para inclinarla y observa cuántas líneas la atraviesan.",
    enunciado: "Un campo eléctrico uniforme de 500 N/C atraviesa una superficie plana de 2 m². La normal de la superficie forma un ángulo de 30° con el campo. Calcula el flujo eléctrico.",
    incognita: "El flujo eléctrico Φ (en N·m²/C).",
    justificacion: "El campo es uniforme y la superficie es plana: el flujo es el producto punto E·A, es decir, E por la parte del área que queda de frente al campo (A cos θ).",
    valoresIniciales: { E: 500, A: 2, theta: 30 },
    parametros: [{ clave: "E", etiqueta: "Campo E", unidad: "N/C", escala: 1, min: 0, max: 2000, paso: 10 }, { clave: "A", etiqueta: "Área A", unidad: "m²", escala: 1, min: 0.1, max: 4, paso: 0.1 }, { clave: "theta", etiqueta: "Ángulo θ entre E y la normal", unidad: "°", escala: 1, min: 0, max: 180, paso: 1, maxDuro: 180 }],
    capas: {},
    preguntas: [
      { p: "¿Con qué ángulo el flujo es máximo?", r: "Con θ = 0°: la superficie está de frente al campo." },
      { p: "¿Qué pasa con θ = 90°?", r: "El flujo es cero: las líneas pasan rozando la superficie sin atravesarla." },
      { p: "¿Por qué el flujo es negativo para θ > 90°?", r: "Las líneas atraviesan la superficie en sentido contrario a la normal elegida." },
    ],
  },
  {
    id: "gauss-puntual", clase: "GaussCargaPuntual", titulo: "Carga puntual dentro de una superficie gaussiana", origen: "ampliacion",
    descripcion: "Mueve la carga dentro y fuera de la esfera gaussiana y cambia su radio. El flujo se calcula de dos formas: con la ley de Gauss y sumando E·dA.",
    enunciado: "Una carga q = +5 nC está en el centro de una superficie esférica imaginaria de radio 1 m. Calcula el flujo eléctrico a través de la superficie y el campo en ella.",
    incognita: "El flujo Φ a través de la esfera y el campo E en su superficie.",
    justificacion: "La superficie es cerrada, así que se aplica la ley de Gauss: el flujo depende solo de la carga encerrada. Con la carga en el centro, E tiene el mismo valor en toda la esfera y se puede despejar.",
    valoresIniciales: { q: 5e-9, rg: 1, x0: 0 },
    parametros: [pCarga("q", "Carga q", "nC", 1e-9, 20), pLongitud("rg", "Radio de la superficie", 0.2, 3), pLongitud("x0", "Posición de la carga x₀", -4, 4)],
    capas: { vectores: false, lineas: true },
    preguntas: [
      { p: "¿Cambia el flujo si aumentas el radio de la esfera?", r: "No: depende solo de la carga encerrada." },
      { p: "¿Y si mueves la carga sin sacarla?", r: "Tampoco; aunque E varía en la superficie, el flujo total es el mismo." },
      { p: "¿Qué pasa al sacar la carga?", r: "El flujo neto se vuelve cero: las líneas que entran también salen." },
    ],
  },
  {
    id: "gauss-carga-fuera", clase: "GaussCargaPuntual", titulo: "Flujo a través de una superficie cerrada (carga fuera)", origen: "ampliacion",
    descripcion: "Ahora la carga empieza FUERA de la superficie. Cuenta las líneas que entran y las que salen; luego arrastra la carga hacia adentro.",
    enunciado: "Una carga q = +5 nC está en x₀ = 1.6 m, fuera de una superficie esférica de radio 1 m centrada en el origen. ¿Cuál es el flujo neto a través de la superficie?",
    incognita: "El flujo neto Φ a través de la superficie cerrada.",
    justificacion: "La ley de Gauss relaciona el flujo NETO (lo que sale menos lo que entra) con la carga ENCERRADA. Una carga exterior no está encerrada, aunque su campo atraviese la superficie.",
    valoresIniciales: { q: 5e-9, rg: 1, x0: 1.6 },
    parametros: [pCarga("q", "Carga q", "nC", 1e-9, 20), pLongitud("rg", "Radio de la superficie", 0.2, 3), pLongitud("x0", "Posición de la carga x₀", -4, 4)],
    capas: { vectores: false, lineas: true },
    preguntas: [
      { p: "Si el flujo neto es cero, ¿significa que E es cero en la superficie?", r: "No. E no es cero; lo que ocurre es que el flujo que entra es igual al que sale." },
      { p: "¿Qué cambia exactamente cuando la carga cruza la superficie?", r: "La carga encerrada pasa de 0 a q, y el flujo salta de 0 a q/ε₀." },
    ],
  },
  {
    id: "gauss-esfera", clase: "GaussEsfera", titulo: "Distribución esférica uniforme", origen: "ampliacion",
    descripcion: "Esfera aislante con carga uniforme. Arrastra el radio r de la superficie gaussiana dentro y fuera de la esfera.",
    enunciado: "Una esfera aislante de radio R = 1 m tiene una carga Q = +5 μC distribuida uniformemente en su volumen. Calcula el campo eléctrico a r = 1.5 m del centro.",
    incognita: "La magnitud del campo E a la distancia r del centro.",
    justificacion: "Hay simetría esférica: el campo es radial y vale lo mismo en todos los puntos a la misma distancia del centro. Una esfera gaussiana de radio r permite sacar E de la integral.",
    formula: "\\oint \\vec{E}\\cdot d\\vec{A} = \\dfrac{Q_{\\text{enc}}}{\\varepsilon_0}",
    valoresIniciales: { Q: 5e-6, R: 1, r: 1.5 },
    parametros: [pCarga("Q", "Carga Q"), pLongitud("R", "Radio de la esfera R", 0.2, 3), pLongitud("r", "Radio gaussiano r", 0.01, 6)],
    capas: { vectores: false, lineas: true },
    preguntas: [
      { p: "¿Cómo varía E dentro de la esfera?", r: "Crece linealmente con r." },
      { p: "¿Dónde es máximo el campo?", r: "En la superficie (r = R)." },
    ],
  },
  {
    id: "gauss-linea", clase: "GaussLinea", titulo: "Línea infinita uniformemente cargada", origen: "ampliacion",
    descripcion: "Cilindro gaussiano coaxial con la línea. Cambia su radio y su largo.",
    enunciado: "Una línea muy larga tiene una densidad de carga λ = +2 μC/m. Calcula el campo eléctrico a r = 0.5 m de la línea.",
    incognita: "La magnitud del campo E a la distancia r de la línea.",
    justificacion: "Hay simetría cilíndrica: E es radial (se aleja de la línea) y vale lo mismo a la misma distancia. Un cilindro gaussiano coaxial permite sacar E de la integral.",
    formula: "\\oint \\vec{E}\\cdot d\\vec{A} = \\dfrac{Q_{\\text{enc}}}{\\varepsilon_0}",
    valoresIniciales: { lambda: 2e-6, r: 0.5, largo: 2 },
    parametros: [pCarga("lambda", "Densidad λ", "μC/m", 1e-6, 10), pLongitud("r", "Radio r", 0.05, 3), pLongitud("largo", "Largo del cilindro ℓ", 0.2, 4)],
    capas: { vectores: true, lineas: false },
    preguntas: [
      { p: "¿Influye el largo ℓ del cilindro en el campo?", r: "No: se cancela al despejar E." },
      { p: "¿Qué pasa si duplicas r?", r: "El campo se reduce a la mitad (1/r)." },
    ],
  },
  {
    id: "gauss-lamina", clase: "GaussLamina", titulo: "Lámina infinita uniformemente cargada", origen: "ampliacion",
    descripcion: "Caja gaussiana que atraviesa la lámina. Cambia la distancia h y el área de las tapas.",
    enunciado: "Una lámina plana muy grande tiene una densidad superficial de carga σ = +3 μC/m². Calcula el campo eléctrico a h = 0.6 m de la lámina.",
    incognita: "La magnitud del campo E a la distancia h de la lámina.",
    justificacion: "Hay simetría plana: E es perpendicular a la lámina y vale lo mismo a ambos lados. Una caja (o cilindro) que atraviesa la lámina solo tiene flujo por sus dos tapas.",
    formula: "\\oint \\vec{E}\\cdot d\\vec{A} = \\dfrac{Q_{\\text{enc}}}{\\varepsilon_0}",
    valoresIniciales: { sigma: 3e-6, h: 0.6, area: 1 },
    parametros: [pCarga("sigma", "Densidad σ", "μC/m²", 1e-6, 10), pLongitud("h", "Distancia h", 0.05, 3), pLongitud("area", "Área de las tapas A (m²)", 0.1, 4)],
    capas: { vectores: true, lineas: false },
    preguntas: [{ p: "¿Por qué el campo no depende de h?", r: "Porque la lámina es infinita: al alejarse, todas sus partes se ven igual." }],
  },

  /* ================= CAPÍTULO 4: POTENCIAL (ampliaciones) ================= */
  {
    id: "potencial-puntual", clase: "SimulacionPotencialPuntual", titulo: "Potencial de una carga puntual", origen: "ampliacion",
    descripcion: "Mapa de colores del potencial (rojo = positivo, azul = negativo) y equipotenciales circulares. Arrastra P y compara V con |E|.",
    enunciado: "Una carga q = +5 nC está en el origen. Calcula el potencial eléctrico en el punto P = (0.6, 0.8) m.",
    incognita: "El potencial eléctrico V en P (en voltios).",
    justificacion: "El potencial de una carga puntual (con V = 0 en el infinito) es V = kq/r. Es un escalar: no hace falta descomponer en componentes.",
    valoresIniciales: { q: 5e-9, px: 0.6, py: 0.8 },
    parametros: [pCarga("q", "Carga q", "nC", 1e-9, 20), pLongitud("px", "Punto P: x", -2.2, 2.2), pLongitud("py", "Punto P: y", -1.5, 1.5)],
    capas: { vectores: false, lineas: false, potencial: true },
    preguntas: [
      { p: "Duplica la distancia r. ¿Cuánto cambia V? ¿Y |E|?", r: "V se reduce a la mitad (1/r); |E| a la cuarta parte (1/r²)." },
      { p: "Mueve P alrededor de la carga sin cambiar r. ¿Cambia V?", r: "No: todos los puntos a la misma distancia están en la misma equipotencial." },
    ],
  },
  {
    id: "potencial-cargas", clase: "SimulacionPotencial", titulo: "Potencial de varias cargas", origen: "ampliacion",
    descripcion: "Mapa de potencial (rojo positivo, azul negativo) y líneas equipotenciales. Arrastra las cargas y el punto P.",
    enunciado: "Dos cargas, q₁ = +5 nC en (−0.8, 0) m y q₂ = −5 nC en (0.8, 0) m. Calcula el potencial eléctrico en P = (0, 0.8) m.",
    incognita: "El potencial total V en P.",
    justificacion: "El potencial cumple el principio de superposición y es un escalar: el potencial total es la suma algebraica (con signo) de kqᵢ/rᵢ de cada carga.",
    valoresIniciales: { q1: 5e-9, x1: -0.8, y1: 0, q2: -5e-9, x2: 0.8, y2: 0, px: 0, py: 0.8 },
    parametros: PARAMS_POTENCIAL, capas: { vectores: false, lineas: false, potencial: true },
    preguntas: [
      { p: "¿Cuánto vale el potencial en la línea vertical del medio cuando q₁ = −q₂?", r: "Cero: los aportes +kq/r y −kq/r se cancelan." },
      { p: "¿Qué pasa con V si duplicas ambas cargas?", r: "Se duplica en todos los puntos." },
    ],
  },
  {
    id: "campo-potencial", clase: "SimulacionPotencial", titulo: "Relación entre campo eléctrico y potencial", origen: "ampliacion",
    descripcion: "Vectores de campo sobre el mapa de potencial. Comprueba que E apunta \"cuesta abajo\" en V y que es perpendicular a las equipotenciales.",
    enunciado: "Con las mismas cargas (q₁ = +5 nC en (−0.8, 0) m y q₂ = −5 nC en (0.8, 0) m), calcula el campo en P = (0, 0.8) m de dos maneras: con Coulomb y como E = −∇V.",
    incognita: "El vector E en P obtenido con la ley de Coulomb y con E = −∇V (deben coincidir).",
    justificacion: "El campo es el \"desnivel\" del potencial: apunta hacia donde V disminuye más rápido y su magnitud es la rapidez de ese cambio, E = −∇V.",
    valoresIniciales: { q1: 5e-9, x1: -0.8, y1: 0, q2: -5e-9, x2: 0.8, y2: 0, px: 0, py: 0.8 },
    parametros: PARAMS_POTENCIAL, capas: { vectores: true, lineas: false, potencial: true },
    preguntas: [
      { p: "¿Qué ángulo forma el vector E con las equipotenciales?", r: "Siempre 90°." },
      { p: "¿Dónde están más juntas las equipotenciales, y qué dice eso del campo?", r: "Cerca de las cargas; allí el potencial cambia rápido y el campo es más intenso." },
    ],
  },
  {
    id: "equipotenciales", clase: "SimulacionPotencial", titulo: "Superficies equipotenciales", origen: "ampliacion",
    descripcion: "Dos cargas iguales. Observa la forma de las equipotenciales y mueve P a lo largo de una de ellas: V no cambia.",
    enunciado: "Dos cargas iguales, q₁ = q₂ = +5 nC, están en (−0.8, 0) m y (0.8, 0) m. Calcula el potencial en P = (0, 0.8) m y describe las equipotenciales.",
    incognita: "El potencial V en P y la forma de las superficies equipotenciales.",
    justificacion: "Se suma el potencial de cada carga (escalar). Una equipotencial es el conjunto de puntos con el mismo V; el campo es siempre perpendicular a ellas.",
    valoresIniciales: { q1: 5e-9, x1: -0.8, y1: 0, q2: 5e-9, x2: 0.8, y2: 0, px: 0, py: 0.8 },
    parametros: PARAMS_POTENCIAL, capas: { vectores: false, lineas: true, potencial: true },
    preguntas: [
      { p: "¿Qué trabajo hace el campo al mover una carga a lo largo de una equipotencial?", r: "Cero: W = −qΔV y ΔV = 0." },
      { p: "¿Pueden cruzarse dos equipotenciales distintas?", r: "No: un punto no puede tener dos valores de potencial a la vez." },
    ],
  },
  {
    id: "movimiento", clase: "SimulacionMovimiento", titulo: "Movimiento de una carga de prueba", origen: "ampliacion", escalaTiempo: 0.05,
    descripcion: "Una carga de prueba parte del reposo y se mueve por la fuerza eléctrica. Pulsa ▶ y comprueba que K + U se mantiene constante.",
    enunciado: "Una carga de prueba q₀ = +1 nC de masa 1 μg parte del reposo en (−0.4, 0.9) m, cerca de las cargas q₁ = +5 nC en (−0.8, 0) m y q₂ = −5 nC en (0.8, 0) m. ¿Qué rapidez tiene en cada instante?",
    incognita: "La rapidez v de la carga de prueba en cada posición (y la comprobación de que K + U es constante).",
    justificacion: "La única fuerza es la eléctrica, que es conservativa: la energía cinética que gana la carga es la energía potencial que pierde (½mv² = −q₀ΔV). El movimiento se calcula con la segunda ley de Newton paso a paso (método numérico de Verlet).",
    valoresIniciales: { q1: 5e-9, x1: -0.8, y1: 0, q2: -5e-9, x2: 0.8, y2: 0, q0: 1e-9, m: 1e-9, x0: -0.4, y0: 0.9 },
    parametros: [pCarga("q1", "Carga q₁", "nC", 1e-9, 20), pCarga("q2", "Carga q₂", "nC", 1e-9, 20), pCarga("q0", "Carga de prueba q₀", "nC", 1e-9, 5),
      { clave: "m", etiqueta: "Masa de q₀", unidad: "μg", escala: 1e-9, min: 0.1e-9, max: 10e-9, paso: 0.1e-9 }, pLongitud("x0", "Inicio: x₀", -2.2, 2.2), pLongitud("y0", "Inicio: y₀", -1.5, 1.5)],
    capas: { vectores: false, lineas: true, potencial: true },
    preguntas: [
      { p: "¿Hacia dónde se mueve una carga de prueba positiva?", r: "Hacia potenciales menores (hacia la carga negativa)." },
      { p: "¿Qué sucede si cambias el signo de q₀?", r: "Se mueve en sentido contrario, hacia potenciales mayores." },
      { p: "Si duplicas la masa, ¿cambia la trayectoria?", r: "No cambia la forma (parte del reposo), pero recorre el camino más despacio." },
    ],
  },

  /* ================= CAPÍTULO 5: CAPACITANCIA (ampliaciones) ================= */
  {
    id: "capacitor-placas", clase: "SimulacionCapacitor", titulo: "Capacitor de placas paralelas: área y separación", origen: "ampliacion",
    descripcion: "Capacitor en el vacío conectado a una batería. Cambia la separación d y el área A y observa la capacitancia.",
    enunciado: "Un capacitor de placas paralelas tiene placas de 100 cm² separadas 2 mm (vacío entre ellas) y está conectado a una batería de 12 V. Calcula su capacitancia y su carga.",
    incognita: "La capacitancia C (en pF) y la carga Q de cada placa.",
    justificacion: "Para placas paralelas grandes y cercanas el campo entre ellas es uniforme (E = σ/ε₀); de ahí sale C = ε₀A/d. Con la batería conectada, Q = CV.",
    valoresIniciales: { A: 0.01, d: 0.002, V0: 12, kappa: 3.5, modo: "voltaje", dielectrico: false },
    parametros: PARAMS_CAPACITOR, capas: {},
    preguntas: [
      { p: "¿Qué ocurre con C si duplicas la separación d?", r: "Se reduce a la mitad." },
      { p: "¿Y si duplicas el área?", r: "Se duplica." },
    ],
  },
  {
    id: "capacitor-voltaje", clase: "SimulacionCapacitor", titulo: "Relación entre carga, voltaje y capacitancia", origen: "ampliacion",
    descripcion: "Cambia el voltaje de la batería y observa la carga. La capacitancia no cambia: depende solo de la geometría.",
    enunciado: "El mismo capacitor (A = 100 cm², d = 2 mm, vacío) se conecta a baterías de distintos voltajes. ¿Cómo cambian su carga y su capacitancia?",
    incognita: "La carga Q para cada voltaje y el valor de la capacitancia C.",
    justificacion: "La capacitancia se define como C = Q/V. Para un capacitor dado, Q es proporcional a V: C es la constante de proporcionalidad y depende solo de A, d y el material.",
    valoresIniciales: { A: 0.01, d: 0.002, V0: 12, kappa: 3.5, modo: "voltaje", dielectrico: false },
    parametros: PARAMS_CAPACITOR, capas: {},
    preguntas: [
      { p: "Si duplicas el voltaje, ¿qué pasa con Q y con C?", r: "Q se duplica; C no cambia." },
      { p: "¿Qué pasa con el campo entre las placas si duplicas V?", r: "Se duplica, porque E = V/d." },
    ],
  },
  {
    id: "capacitor", clase: "SimulacionCapacitor", titulo: "Inserción de un dieléctrico: V constante y Q constante", origen: "ampliacion",
    descripcion: "Inserta un dieléctrico y compara los dos casos: batería conectada (V constante) y desconectada (Q constante).",
    enunciado: "Un capacitor de placas (A = 100 cm², d = 2 mm) se carga con una batería de 12 V. Luego se introduce un dieléctrico de κ = 3.5. Calcula C, Q, V y U (a) si la batería sigue conectada y (b) si se desconectó antes de introducir el dieléctrico.",
    incognita: "La nueva capacitancia C y los valores de Q, V, E y U en cada caso.",
    justificacion: "El dieléctrico multiplica la capacitancia por κ (C = κC₀). Lo que pasa con Q y V depende de qué se mantiene fijo: con la batería conectada V no cambia; con el capacitor aislado Q no puede cambiar.",
    valoresIniciales: { A: 0.01, d: 0.002, V0: 12, kappa: 3.5, modo: "voltaje", dielectrico: false },
    parametros: PARAMS_CAPACITOR, capas: {},
    preguntas: [
      { p: "Con la batería conectada, ¿qué pasa con Q al insertar el dieléctrico?", r: "Aumenta κ veces; V se mantiene." },
      { p: "Con la batería desconectada, ¿qué pasa con V y con U?", r: "Ambos disminuyen κ veces; Q se mantiene." },
    ],
  },
  {
    id: "capacitor-energia", clase: "SimulacionCapacitor", titulo: "Energía almacenada en un capacitor", origen: "ampliacion",
    descripcion: "Observa la energía U = ½CV². Cambia el voltaje, la separación y el dieléctrico, en los dos modos.",
    enunciado: "Calcula la energía almacenada en un capacitor de placas (A = 100 cm², d = 2 mm, vacío) conectado a 12 V. ¿Cómo cambia si se duplica el voltaje?",
    incognita: "La energía almacenada U (en nJ).",
    justificacion: "Cargar un capacitor requiere trabajo: cada carga nueva se lleva contra el voltaje que ya existe. Ese trabajo queda almacenado como energía U = ½CV² = ½QV = Q²/(2C).",
    valoresIniciales: { A: 0.01, d: 0.002, V0: 12, kappa: 3.5, modo: "voltaje", dielectrico: false },
    parametros: PARAMS_CAPACITOR, capas: {},
    preguntas: [
      { p: "Si duplicas el voltaje, ¿cuánto cambia la energía?", r: "Se multiplica por 4, porque U ∝ V²." },
      { p: "Con Q constante, ¿la energía sube o baja al insertar el dieléctrico?", r: "Baja κ veces: el dieléctrico es atraído hacia dentro y el campo hace trabajo." },
    ],
  },
]);

/** Busca un ejercicio por su id (lanza un error claro si no existe). */
function ejercicioPorId(id) {
  const e = BP_EJERCICIOS.find((x) => x.id === id);
  if (!e) throw new Error(`No existe el ejercicio "${id}" en js/config/ejercicios.js`);
  return e;
}
