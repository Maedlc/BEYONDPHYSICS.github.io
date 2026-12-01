/* =========================================================
   BEYOND PHYSICS — Contenido educativo de los simuladores
   Para cada ejercicio (mismo id que en ejercicios.js):
   - objetos:   qué se ve en el escenario (paso 1 del tutorial).
   - controles: [control A, control B] que el tutorial resalta en los
                pasos "modifica…" (claves de los parámetros).
   - basicos:   controles esenciales que se ven siempre; el resto va en
                "Opciones avanzadas".
   - aprender:  qué aprenderá el estudiante (se muestra antes del simulador).
   - practica:  retos del MODO APRENDIZAJE GUIADO. Cada reto tiene:
       instruccion   qué debe hacer el estudiante
       pregunta      predicción (opcional) con opciones y respuesta correcta
       logrado(m, ref)       → true cuando el estudiante hizo el cambio
       explicacion(m, ref)   → texto con los valores medidos
     m   = modelo actual (el mismo motor que el modo libre)
     ref = copia del modelo al empezar el reto (para comparar antes/después)
   Aquí no hay fórmulas nuevas: solo se leen los métodos del modelo.
   ========================================================= */
"use strict";

// Todo va dentro de una función para que las ayudas (cerca, fmt...) no sean variables globales.
const BP_GUIAS = (() => {
/** ¿a está cerca de b? (tolerancia relativa) */
const cerca = (a, b, tol = 0.02) => Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-30);
const fmt = (v, u = "", c = 3) => Formato.num(v, c, u);
const razon = (a, b) => (b === 0 ? "—" : Formato.decimal(a / b, 2));
const campoP = (m) => m.calcularCampo(m.puntoP);

const PRACTICA_DOS_BARRAS = (nombrePunto) => [
  {
    instruccion: "Mueve el punto P a lo largo de la barra 2 con el control \"Posición de P\" (o arrastrándolo) hasta el otro extremo (100 %).",
    pregunta: "¿Dónde crees que el campo de la barra 1 es más intenso?", opciones: ["En el extremo más cercano a la barra 1", "En el extremo más lejano", "Es igual en toda la barra 2"], correcta: 0,
    logrado: (m, ref) => Math.abs(m.p.t - ref.p.t) >= 0.95,
    explicacion: (m, ref) => `|E| pasó de ${fmt(campoP(ref).magnitud(), "N/C")} a ${fmt(campoP(m).magnitud(), "N/C")}. El campo es más intenso donde P está más cerca de los trozos dq de la barra 1, porque cada aporte disminuye como 1/r². ${nombrePunto}`,
  },
  {
    instruccion: "Duplica la carga Q₁ de la barra 1 (de 6 μC a 12 μC).",
    pregunta: "¿Qué le pasará al campo en P?", opciones: ["Se duplica", "Se cuadruplica", "No cambia"], correcta: 0,
    logrado: (m, ref) => cerca(m.p.Q1, 2 * ref.p.Q1),
    explicacion: (m, ref) => `El campo pasó de ${fmt(campoP(ref).magnitud(), "N/C")} a ${fmt(campoP(m).magnitud(), "N/C")} (razón ${razon(campoP(m).magnitud(), campoP(ref).magnitud())}). Cada dq = λ₁dx se duplica, así que la integral completa se duplica: E es proporcional a Q₁.`,
  },
  {
    instruccion: "Ahora cambia Q₂ (la carga de la barra 2) a cualquier otro valor.",
    pregunta: "¿Cambiará el campo E₁ que la barra 1 crea en P?", opciones: ["Sí, aumenta", "Sí, disminuye", "No cambia"], correcta: 2,
    logrado: (m, ref) => !cerca(m.p.Q2, ref.p.Q2, 1e-6),
    explicacion: (m, ref) => `E₁ sigue valiendo ${fmt(campoP(m).magnitud(), "N/C")}: el campo lo crea solo la barra 1. Q₂ cambia la FUERZA sobre la barra 2 (mira "Fuerza sobre la barra 2" en los resultados), no el campo.`,
  },
  {
    instruccion: "Aumenta la separación d hasta 3 m.",
    pregunta: "¿Qué esperas del campo?", opciones: ["Aumenta", "Disminuye", "No cambia"], correcta: 1,
    logrado: (m) => m.p.d >= 2.95,
    explicacion: (m, ref) => `El campo bajó de ${fmt(campoP(ref).magnitud(), "N/C")} a ${fmt(campoP(m).magnitud(), "N/C")}. Al alejarse, todos los dq quedan más lejos; si d es mucho mayor que L₁, la barra 1 se comporta casi como una carga puntual.`,
  },
];

const PRACTICA_CAPACITOR_BASE = [
  {
    instruccion: "Duplica la separación entre las placas: cambia d de 2 mm a 4 mm.",
    pregunta: "¿Qué le pasará a la capacitancia?", opciones: ["Se duplica", "Se reduce a la mitad", "No cambia"], correcta: 1,
    logrado: (m, ref) => cerca(m.p.d, 2 * ref.p.d),
    explicacion: (m, ref) => `C pasó de ${fmt(ref.C * 1e12, "pF")} a ${fmt(m.C * 1e12, "pF")} (razón ${razon(m.C, ref.C)}). Como C = ε₀A/d, separar las placas reduce C: con más distancia, el mismo voltaje produce un campo más débil y las placas retienen menos carga.`,
  },
  {
    instruccion: "Vuelve a d = 2 mm y duplica el área: cambia A de 100 cm² a 200 cm².",
    pregunta: "¿Qué le pasará a la capacitancia?", opciones: ["Se duplica", "Se reduce a la mitad", "Se cuadruplica"], correcta: 0,
    logrado: (m, ref) => cerca(m.p.A, 0.02) && cerca(m.p.d, 0.002),
    explicacion: (m) => `Ahora C = ${fmt(m.C * 1e12, "pF")}, el doble que con 100 cm². Más área significa más espacio para repartir la carga con la misma densidad: C es proporcional a A.`,
  },
];

return congelarProfundo({
  /* ---------- Capítulo 1 ---------- */
  coulomb: {
    basicos: ["q1", "q2", "r"],
    aprender: "que la fuerza es proporcional al producto de las cargas, inversamente proporcional al cuadrado de la distancia, y que su sentido depende de los signos.",
    objetos: "Las dos esferas son las cargas: q₁ (roja, positiva) está fija en el origen y q₂ (azul, negativa) se puede arrastrar. Las flechas naranjas son las fuerzas F₁₂ y F₂₁ que cada una ejerce sobre la otra.",
    controles: ["q2", "r"],
    practica: [
      {
        instruccion: "Duplica la distancia entre las cargas: cambia r de 0.30 m a 0.60 m (con el control o arrastrando q₂).",
        pregunta: "Si duplicamos la distancia, ¿qué sucederá con la fuerza?", opciones: ["Se duplica", "Se reduce a la mitad", "Se reduce a la cuarta parte"], correcta: 2,
        logrado: (m, ref) => cerca(m.p.r, 2 * ref.p.r),
        explicacion: (m, ref) => `La fuerza pasó de ${fmt(ref.magnitud, "N")} a ${fmt(m.magnitud, "N")}: la razón es ${razon(m.magnitud, ref.magnitud)} = 1/4. En la ley de Coulomb la distancia está al cuadrado en el denominador: (2r)² = 4r², por eso la fuerza se divide entre 4.`,
      },
      {
        instruccion: "Ahora duplica el valor de q₁ (por ejemplo, de 4 μC a 8 μC).",
        pregunta: "¿Qué le pasará a la fuerza?", opciones: ["Se duplica", "Se cuadruplica", "No cambia"], correcta: 0,
        logrado: (m, ref) => cerca(Math.abs(m.p.q1), 2 * Math.abs(ref.p.q1)),
        explicacion: (m, ref) => `La fuerza pasó de ${fmt(ref.magnitud, "N")} a ${fmt(m.magnitud, "N")} (razón ${razon(m.magnitud, ref.magnitud)}). F es proporcional al producto q₁q₂: si una de las cargas se duplica, la fuerza se duplica. Fíjate en que las DOS flechas crecen igual (3.ª ley de Newton).`,
      },
      {
        instruccion: "Cambia el signo de q₂ para que sea positiva (por ejemplo, +2 μC).",
        pregunta: "¿Qué tipo de fuerza aparecerá?", opciones: ["Atracción", "Repulsión", "Ninguna"], correcta: 1,
        logrado: (m) => m.p.q2 > 0 && m.p.q1 > 0,
        explicacion: (m) => `Ahora las dos cargas son positivas y la fuerza es de <b>${m.esAtraccion ? "atracción" : "repulsión"}</b> (${fmt(m.magnitud, "N")}). Las flechas apuntan hacia afuera: cargas del mismo signo se repelen. El signo no cambia la magnitud, solo el sentido.`,
      },
    ],
  },

  /* ---------- Capítulo 2.1 ---------- */
  "carga-prueba": {
    basicos: ["q0", "px", "py"],
    aprender: "que el campo E lo crean las cargas fuente y que la fuerza F = q₀E depende también de la carga de prueba.",
    objetos: "La esfera grande es la carga FUENTE (crea el campo). La esfera pequeña es la carga de PRUEBA q₀, colocada en el punto P: siente la fuerza. La flecha naranja es el campo E en P y la flecha roja es la fuerza F = q₀E.",
    controles: ["q0", "px"],
    practica: [
      {
        instruccion: "Duplica la carga de prueba q₀ (de 1 μC a 2 μC).",
        pregunta: "¿Qué cambiará?", opciones: ["Solo el campo E", "Solo la fuerza F", "Ambos"], correcta: 1,
        logrado: (m, ref) => cerca(m.p.q0, 2 * ref.p.q0),
        explicacion: (m, ref) => `E sigue siendo ${fmt(campoP(m).magnitud(), "N/C")}, pero F pasó de ${fmt(ref.calcularFuerza().magnitud(), "N")} a ${fmt(m.calcularFuerza().magnitud(), "N")}. El campo es una propiedad del lugar (lo crea la carga fuente); la fuerza depende también de quién lo siente: F = q₀E.`,
      },
      {
        instruccion: "Haz negativa la carga de prueba (por ejemplo, q₀ = −1 μC).",
        pregunta: "¿Hacia dónde apuntará la fuerza?", opciones: ["En el mismo sentido que E", "En sentido opuesto a E", "Será cero"], correcta: 1,
        logrado: (m) => m.p.q0 < 0,
        explicacion: () => "La flecha de F se dio vuelta y ahora apunta contra E. Por convenio, E indica la fuerza sobre una carga POSITIVA; una carga negativa es empujada en sentido contrario.",
      },
      {
        instruccion: "Aleja la carga de prueba al doble de distancia: pon P en x = 1.0 m (y = 0).",
        pregunta: "¿Cuánto cambiará el campo en P?", opciones: ["Se reduce a la mitad", "Se reduce a la cuarta parte", "No cambia"], correcta: 1,
        logrado: (m) => cerca(m.p.px, 1.0, 0.03) && Math.abs(m.p.py) < 0.03,
        explicacion: (m, ref) => `E pasó de ${fmt(campoP(ref).magnitud(), "N/C")} a ${fmt(campoP(m).magnitud(), "N/C")} (razón ${razon(campoP(m).magnitud(), campoP(ref).magnitud())}). Igual que la fuerza de Coulomb, el campo de una carga puntual disminuye como 1/r².`,
      },
    ],
  },
  "carga-positiva": {
    basicos: ["q", "px", "py"],
    aprender: "que el campo de una carga positiva apunta alejándose de ella y disminuye como 1/r².",
    objetos: "La esfera roja es una carga positiva. Las flechas pequeñas muestran el campo en muchos puntos (más opacas = más intenso) y las líneas moradas son las líneas de campo. El punto P (borde punteado) es donde calculamos E.",
    controles: ["q", "px"],
    practica: [
      {
        instruccion: "Arrastra el punto P alrededor de la carga, sin acercarlo ni alejarlo mucho.",
        pregunta: "¿Hacia dónde apunta siempre el campo de una carga positiva?", opciones: ["Hacia la carga", "Alejándose de la carga", "Siempre hacia la derecha"], correcta: 1,
        logrado: (m, ref) => Math.abs(campoP(m).anguloGrados() - campoP(ref).anguloGrados()) > 60,
        explicacion: (m) => `El ángulo del campo cambió a ${campoP(m).anguloGrados().toFixed(0)}°, pero siempre apunta en la recta que une la carga con P, ALEJÁNDOSE de ella. El campo es radial.`,
      },
      {
        instruccion: "Duplica la carga (de 2 μC a 4 μC).",
        pregunta: "¿Qué pasa con |E| en P?", opciones: ["Se duplica", "Se cuadruplica", "No cambia"], correcta: 0,
        logrado: (m, ref) => cerca(m.p.cargas[0].q, 2 * ref.p.cargas[0].q),
        explicacion: (m, ref) => `|E| pasó de ${fmt(campoP(ref).magnitud(), "N/C")} a ${fmt(campoP(m).magnitud(), "N/C")}. E = k|q|/r²: es proporcional a la carga.`,
      },
    ],
  },
  "carga-negativa": {
    basicos: ["q", "px", "py"],
    aprender: "que el signo de la carga invierte el sentido del campo sin cambiar su magnitud.",
    objetos: "La esfera azul es una carga negativa. Compara las flechas y las líneas con las de la carga positiva: ahora todo apunta HACIA la carga.",
    controles: ["q", "px"],
    practica: [
      {
        instruccion: "Cambia el signo de la carga para hacerla positiva (+2 μC).",
        pregunta: "¿Qué le pasará al campo en P?", opciones: ["Cambia de magnitud", "Cambia de sentido, misma magnitud", "No cambia"], correcta: 1,
        logrado: (m) => m.p.cargas[0].q > 0,
        explicacion: (m, ref) => `La magnitud sigue siendo ${fmt(campoP(m).magnitud(), "N/C")}, pero el vector giró 180°: de ${campoP(ref).anguloGrados().toFixed(0)}° a ${campoP(m).anguloGrados().toFixed(0)}°. El signo de la carga solo decide el sentido.`,
      },
      {
        instruccion: "Acerca P a la carga hasta la mitad de su distancia actual (arrástralo).",
        pregunta: "¿Cuánto crecerá |E|?", opciones: ["El doble", "Cuatro veces", "Ocho veces"], correcta: 1,
        logrado: (m, ref) => m.puntoP.magnitud() <= 0.55 * ref.puntoP.magnitud(),
        explicacion: (m, ref) => `|E| pasó de ${fmt(campoP(ref).magnitud(), "N/C")} a ${fmt(campoP(m).magnitud(), "N/C")} (razón ${razon(campoP(m).magnitud(), campoP(ref).magnitud())}). A la mitad de distancia, 1/r² se multiplica por 4 (si no es exacto, es porque no la dejaste justo a la mitad).`,
      },
    ],
  },
  "dos-cargas": {
    basicos: ["q", "px", "py"],
    aprender: "a sumar los campos de dos cargas como vectores (superposición).",
    objetos: "Una carga positiva (izquierda) y una negativa (derecha). En P se dibujan en gris los campos E₁ y E₂ de cada carga y en naranja el campo total. Las líneas salen de la positiva y llegan a la negativa.",
    controles: ["q", "py"],
    practica: [
      {
        instruccion: "Observa P = (0, 0.5). Ahora mueve P al punto medio entre las cargas, P = (0, 0).",
        pregunta: "En el punto medio, ¿los dos campos se suman o se cancelan?", opciones: ["Se suman", "Se cancelan", "Depende de la distancia"], correcta: 0,
        logrado: (m) => Math.abs(m.p.px) < 0.06 && Math.abs(m.p.py) < 0.06,
        explicacion: (m) => `En el punto medio |E| = ${fmt(campoP(m).magnitud(), "N/C")}. La positiva empuja hacia la derecha (alejándose de ella) y la negativa atrae hacia la derecha (hacia ella): los dos vectores apuntan igual y se SUMAN.`,
      },
      {
        instruccion: "Selecciona la carga 2 (haz clic sobre ella o arrástrala un poco) y cámbiala a +2 μC.",
        pregunta: "Con dos cargas positivas iguales, ¿cuánto vale el campo en el punto medio?", opciones: ["El doble que antes", "Cero", "Lo mismo que antes"], correcta: 1,
        logrado: (m) => m.p.cargas.length === 2 && m.p.cargas[0].q > 0 && m.p.cargas[1].q > 0,
        explicacion: (m) => `Ahora |E| en P = ${fmt(campoP(m).magnitud(), "N/C")}${Math.hypot(m.p.px, m.p.py) < 0.06 ? " (prácticamente cero)" : ""}. Cada carga empuja hacia afuera con la misma intensidad y en sentidos opuestos: los vectores se cancelan. Superposición significa sumar VECTORES, no números.`,
      },
    ],
  },
  superposicion: {
    basicos: ["q", "px", "py"],
    aprender: "que cada carga aporta su campo como si estuviera sola y el total es la suma vectorial.",
    objetos: "Tres cargas fuente y el punto P. Los vectores grises son los aportes E₁, E₂, E₃; el naranja es su suma. Con los botones puedes agregar o eliminar cargas.",
    controles: ["q", "px"],
    practica: [
      {
        instruccion: "Agrega una carga positiva con el botón \"+ Agregar carga positiva\".",
        pregunta: "¿Qué ocurre con los aportes de las cargas que ya estaban?", opciones: ["Cambian", "No cambian; solo se agrega un vector más", "Se anulan"], correcta: 1,
        logrado: (m, ref) => m.p.cargas.length > ref.p.cargas.length,
        explicacion: (m) => `Ahora hay ${m.p.cargas.length} cargas y |E| total = ${fmt(campoP(m).magnitud(), "N/C")}. Cada carga produce su campo como si estuviera sola; la nueva solo añade un término a la suma. Ese es el principio de superposición.`,
      },
      {
        instruccion: "Elimina la carga seleccionada con el botón \"Eliminar carga seleccionada\".",
        logrado: (m, ref) => m.p.cargas.length < ref.p.cargas.length,
        explicacion: (m) => `Quedan ${m.p.cargas.length} cargas; el campo total ahora es ${fmt(campoP(m).magnitud(), "N/C")}. Quitar una carga equivale a restar su vector de la suma.`,
      },
      {
        instruccion: "Arrastra una de las cargas lejos de P (por ejemplo, hasta un borde).",
        pregunta: "¿Cómo cambia el aporte de esa carga?", opciones: ["Aumenta", "Disminuye mucho", "No cambia"], correcta: 1,
        logrado: (m, ref) => m.p.cargas.some((c, i) => ref.p.cargas[i] && Math.hypot(c.x - ref.p.cargas[i].x, c.y - ref.p.cargas[i].y) > 0.4),
        explicacion: () => "Su vector gris se hizo mucho más corto: el aporte de cada carga disminuye como 1/r². Las cargas lejanas influyen poco en el campo total.",
      },
    ],
  },

  /* ---------- Capítulo 2.2 ---------- */
  "barra-vertical": {
    basicos: ["Q", "px", "py"],
    aprender: "cómo se suman los aportes dq de una barra y por qué la simetría elimina una componente.",
    objetos: "La barra roja vertical tiene la carga Q repartida uniformemente; los puntitos blancos son algunos elementos dq. P es el punto de evaluación. En P se dibujan E (naranja) y sus componentes Eₓ y Eᵧ (punteadas). El vector \"dE\" es el aporte de un solo dq.",
    controles: ["Q", "px"],
    practica: [
      {
        instruccion: "Observa el resultado del ejercicio original: Eₓ ≈ 6.65 × 10³ N/C y Eᵧ = 0. Ahora mueve P hacia arriba hasta y = 1 m (con el control \"Punto P: y\" o arrastrándolo).",
        pregunta: "Fuera de la mediatriz, ¿seguirá siendo Eᵧ = 0?", opciones: ["Sí, siempre", "No, aparece una componente vertical", "El campo se anula"], correcta: 1,
        logrado: (m) => cerca(m.p.py, 1, 0.05),
        explicacion: (m) => `Ahora Eᵧ = ${fmt(campoP(m).y, "N/C")}. En y = 0 cada dq de arriba tenía un compañero simétrico abajo y sus componentes verticales se cancelaban. Al subir P, la parte superior de la barra queda más cerca y "gana": se pierde la simetría.`,
      },
      {
        instruccion: "Vuelve a poner P en (3, 0) y duplica la carga Q (de 8 μC a 16 μC).",
        pregunta: "¿Qué pasará con Eₓ?", opciones: ["Se duplica", "Se cuadruplica", "No cambia"], correcta: 0,
        logrado: (m) => cerca(m.p.Q, 16e-6) && Math.abs(m.p.py) < 0.05 && cerca(m.p.px, 3, 0.03),
        explicacion: (m) => `Eₓ = ${fmt(campoP(m).x, "N/C")}, el doble del original. Con más carga, λ = Q/L se duplica y cada dq aporta el doble.`,
      },
      {
        instruccion: "Aleja P a x = 8 m (el máximo del control).",
        pregunta: "Muy lejos, ¿a qué se parece el campo de la barra?", opciones: ["Al de una carga puntual Q", "Al de una lámina infinita", "Se hace cero exacto"], correcta: 0,
        logrado: (m) => m.p.px >= 7.9,
        explicacion: (m) => { const E = campoP(m).magnitud(), Ep = (CONSTANTES.k * Math.abs(m.p.Q)) / m.p.px ** 2; return `|E| = ${fmt(E, "N/C")} y kQ/x² = ${fmt(Ep, "N/C")}: difieren solo ${(((Ep - E) / Ep) * 100).toFixed(1)} %. Lejos, todos los dq están casi a la misma distancia y la barra "se ve" como una carga puntual.`; },
      },
    ],
  },
  "barras-colineales": {
    basicos: ["Q1", "Q2", "d", "t"],
    aprender: "cómo varía el campo de una barra a lo largo de otra y que solo depende de la carga que lo crea.",
    objetos: "Dos barras horizontales sobre el eje x. La barra 1 (izquierda) crea el campo; la barra 2 (derecha, más clara) es donde lo medimos. P es el punto de la barra 2 que estamos evaluando.",
    controles: ["Q1", "t"],
    practica: PRACTICA_DOS_BARRAS("Como las barras están alineadas, el campo es siempre horizontal."),
  },
  "barras-paralelas": {
    basicos: ["Q1", "Q2", "d", "t"],
    aprender: "a leer las componentes Eₓ y Eᵧ del campo de una barra en distintos puntos.",
    objetos: "Dos barras verticales y paralelas. La barra 1 (izquierda) crea el campo; P recorre la barra 2. En P verás E y sus componentes Eₓ y Eᵧ.",
    controles: ["Q1", "t"],
    practica: [
      {
        instruccion: "Mueve P al punto medio de la barra 2 (posición 50 %).",
        pregunta: "En el punto medio, ¿cuánto vale Eᵧ?", opciones: ["Es máxima", "Es cero", "Es igual a Eₓ"], correcta: 1,
        logrado: (m) => Math.abs(m.p.t - 0.5) < 0.02,
        explicacion: (m) => `Eᵧ = ${fmt(campoP(m).y, "N/C")} (≈ 0). El punto medio está frente al centro de la barra 1: cada dq de arriba tiene uno simétrico abajo y sus componentes verticales se cancelan.`,
      },
      ...PRACTICA_DOS_BARRAS("En los extremos el campo se inclina alejándose del centro de la barra 1.").slice(1),
    ],
  },
  "barras-perpendiculares": {
    basicos: ["Q1", "Q2", "d", "t"],
    aprender: "por qué el campo de una barra vertical tiene componente hacia abajo sobre una barra horizontal.",
    objetos: "La barra 1 es vertical (sobre el eje y) y la barra 2 es horizontal (sobre el eje x). P recorre la barra 2 y en él se dibujan E, Eₓ y Eᵧ.",
    controles: ["Q1", "t"],
    practica: PRACTICA_DOS_BARRAS("Como toda la barra 1 está arriba, Eᵧ siempre es negativa (empuja hacia abajo)."),
  },
  anillo: {
    basicos: ["z", "y", "N"],
    aprender: "el campo de un anillo en su eje y fuera de él, y cuándo es buena la aproximación numérica.",
    objetos: "El anillo se ve de perfil (una elipse con N puntos de carga). La línea punteada es su eje. La esfera pequeña es la carga de prueba q; en ella se dibujan el campo E y la fuerza F = qE. La gráfica compara la solución exacta con la numérica.",
    controles: ["z", "N"],
    practica: [
      {
        instruccion: "Lleva la carga de prueba al centro del anillo: z = 0 (con ρ = 0).",
        pregunta: "¿Cuánto vale el campo en el centro del anillo?", opciones: ["Es máximo", "Es cero", "Es kQ/R²"], correcta: 1,
        logrado: (m) => Math.abs(m.p.z) < 0.02 && Math.abs(m.p.y) < 0.02,
        explicacion: (m) => `|E| = ${fmt(campoP(m).magnitud(), "N/C")} (≈ 0). En el centro, cada dq tiene otro exactamente opuesto que lo cancela. Por eso el campo en el eje vale cero en z = 0, crece y luego vuelve a disminuir.`,
      },
      {
        instruccion: "Mueve q a z = R/√2 ≈ 0.35 m (sobre el eje). Observa la gráfica.",
        pregunta: "¿Qué tiene de especial ese punto?", opciones: ["El campo es máximo", "El campo es cero", "La fuerza cambia de sentido"], correcta: 0,
        logrado: (m) => cerca(m.p.z, m.p.R / Math.SQRT2, 0.06) && Math.abs(m.p.y) < 0.02,
        explicacion: (m) => `Ahí Eₓ = ${fmt(campoP(m).x, "N/C")}, el máximo de la curva. Derivando E_z = kQz/(R² + z²)^{3/2} e igualando a cero se obtiene z = R/√2.`,
      },
      {
        instruccion: "Saca la carga del eje (ρ = 0.4 m, z = 0.2 m) y baja los segmentos a N = 6.",
        pregunta: "¿Qué pasará con el error del cálculo numérico?", opciones: ["Disminuye", "Aumenta", "No cambia"], correcta: 1,
        logrado: (m) => m.p.N <= 8 && Math.abs(m.p.y) > 0.2,
        explicacion: (m) => `El error es ${m.comparacion().error.toPrecision(3)} %. Con pocos puntos, una carga cercana al anillo "ve" cargas individuales en lugar de un aro continuo. Sube N a 200 y verás que el error casi desaparece: así se justifica la aproximación numérica.`,
      },
    ],
  },

  /* ---------- Capítulo 3 ---------- */
  "flujo-plano": {
    basicos: ["theta", "A"],
    aprender: "que el flujo mide cuántas líneas atraviesan una superficie y depende de su orientación.",
    objetos: "Las líneas naranjas son un campo uniforme que va hacia la derecha. La barra gris es una superficie plana vista de canto, y la flecha punteada es su normal n) es su vector normal. La cota \"A cos θ\" muestra cuánta superficie queda de frente al campo.",
    controles: ["theta", "A"],
    practica: [
      {
        instruccion: "Pon la superficie de frente al campo: θ = 0° (arrastra el borde de la superficie o usa el control).",
        pregunta: "¿Cómo será el flujo?", opciones: ["Máximo", "Cero", "Negativo"], correcta: 0,
        logrado: (m) => m.p.theta <= 1,
        explicacion: (m) => `Φ = ${fmt(m.flujo(), "N·m²/C")} = E·A: todas las líneas que caben en el área la atraviesan. Es el flujo máximo.`,
      },
      {
        instruccion: "Gira la superficie hasta θ = 90°.",
        pregunta: "¿Cuántas líneas atraviesan ahora la superficie?", opciones: ["Todas", "La mitad", "Ninguna"], correcta: 2,
        logrado: (m) => Math.abs(m.p.theta - 90) <= 1,
        explicacion: () => "Φ = 0: la superficie quedó paralela a las líneas, que pasan rozándola sin atravesarla (cos 90° = 0). Hay campo, pero no hay flujo.",
      },
      {
        instruccion: "Sigue girando hasta θ = 180°.",
        pregunta: "¿Qué signo tendrá el flujo?", opciones: ["Positivo", "Negativo", "Cero"], correcta: 1,
        logrado: (m) => m.p.theta >= 179,
        explicacion: (m) => `Φ = ${fmt(m.flujo(), "N·m²/C")}: el campo atraviesa la superficie en sentido contrario a la normal. En una superficie cerrada esto significa que el campo ENTRA.`,
      },
    ],
  },
  "gauss-puntual": {
    basicos: ["rg", "x0"],
    aprender: "que el flujo a través de una superficie cerrada depende solo de la carga encerrada.",
    objetos: "El círculo verde punteado es la superficie gaussiana (una esfera imaginaria). La esfera de color es la carga q. Las flechas grises muestran el campo sobre la superficie y las líneas moradas salen de la carga.",
    controles: ["rg", "x0"],
    practica: [
      {
        instruccion: "Duplica el radio de la superficie gaussiana (de 1 m a 2 m).",
        pregunta: "¿Qué pasará con el flujo?", opciones: ["Se duplica", "Se cuadruplica", "No cambia"], correcta: 2,
        logrado: (m, ref) => cerca(m.p.rg, 2 * ref.p.rg),
        explicacion: (m, ref) => `Φ sigue siendo ${fmt(m.flujo(), "N·m²/C")}. En la superficie, E se redujo a la cuarta parte (1/r²) pero el área creció 4 veces (4πr²): el producto no cambia. Las mismas líneas atraviesan una esfera más grande.`,
      },
      {
        instruccion: "Mueve la carga dentro de la esfera sin sacarla (por ejemplo, x₀ = 0.5 m).",
        pregunta: "¿Cambia el flujo total?", opciones: ["Sí, aumenta", "Sí, disminuye", "No cambia"], correcta: 2,
        logrado: (m) => Math.abs(m.p.x0) > 0.2 && m.dentro,
        explicacion: (m) => `Φ = ${fmt(m.flujo(), "N·m²/C")} y la suma numérica da ${fmt(m.flujoNumerico(), "N·m²/C", 4)}. Las flechas grises ya no son iguales (E no es uniforme sobre la esfera), pero el flujo TOTAL solo depende de la carga encerrada.`,
      },
      {
        instruccion: "Saca la carga de la superficie (arrástrala fuera del círculo).",
        pregunta: "¿Cuál será el flujo neto?", opciones: ["El mismo", "Cero", "Negativo"], correcta: 1,
        logrado: (m) => !m.dentro,
        explicacion: (m) => `Φ = 0 (la suma numérica da ${fmt(m.flujoNumerico(), "N·m²/C", 2)}, prácticamente cero). Cada línea que entra por un lado sale por el otro: el flujo neto es cero porque la carga encerrada es cero.`,
      },
    ],
  },
  "gauss-carga-fuera": {
    basicos: ["q", "rg", "x0"],
    aprender: "que una carga exterior no aporta flujo neto, aunque su campo atraviese la superficie.",
    objetos: "La carga está FUERA de la superficie gaussiana (círculo verde). Algunas líneas atraviesan la superficie: entran por un lado y salen por el otro.",
    controles: ["x0", "rg"],
    practica: [
      {
        instruccion: "Observa el flujo con la carga fuera. Luego agranda la superficie (radio) hasta que encierre la carga.",
        pregunta: "¿Qué pasará con el flujo cuando la carga quede dentro?", opciones: ["Sigue en cero", "Salta a q/ε₀", "Se vuelve negativo"], correcta: 1,
        logrado: (m) => m.dentro,
        explicacion: (m) => `Ahora Φ = ${fmt(m.flujo(), "N·m²/C")} = q/ε₀. El flujo no cambió poco a poco: saltó en el instante en que la carga cruzó la superficie. Lo único que importa es si la carga está encerrada o no.`,
      },
      {
        instruccion: "Cambia el signo de la carga (hazla negativa).",
        pregunta: "¿Qué signo tendrá el flujo?", opciones: ["Positivo", "Negativo", "Cero"], correcta: 1,
        logrado: (m) => m.p.q < 0,
        explicacion: (m) => `Φ = ${fmt(m.flujo(), "N·m²/C")}${m.dentro ? "" : " (es cero porque la carga quedó fuera)"}. Con carga negativa encerrada, las líneas ENTRAN: el flujo es negativo.`,
      },
    ],
  },
  "gauss-esfera": {
    basicos: ["r", "Q"],
    aprender: "cómo cambia el campo de una esfera cargada dentro y fuera de ella.",
    objetos: "La esfera de color es la esfera cargada (radio R). El círculo verde es la superficie gaussiana de radio r: arrástrala con el punto \"r\". La gráfica muestra E(r) dentro y fuera.",
    controles: ["r", "Q"],
    practica: [
      {
        instruccion: "Lleva la superficie gaussiana dentro de la esfera: r = 0.5 m.",
        pregunta: "¿Cuánta carga encierra ahora?", opciones: ["Toda", "La mitad", "Un octavo"], correcta: 2,
        logrado: (m) => cerca(m.p.r, 0.5, 0.03),
        explicacion: (m) => `Q_enc = ${fmt(m.cargaEncerrada() * 1e6, "μC")} = Q/8. La carga encerrada es proporcional al VOLUMEN: (r/R)³ = (0.5)³ = 1/8. Por eso dentro de la esfera E = kQr/R³ crece con r.`,
      },
      {
        instruccion: "Coloca r justo en la superficie de la esfera (r = R = 1 m).",
        pregunta: "¿Dónde es máximo el campo?", opciones: ["En el centro", "En la superficie", "Muy lejos"], correcta: 1,
        logrado: (m) => cerca(m.p.r, m.p.R, 0.02),
        explicacion: (m) => `E(R) = ${fmt(m.campoRadial(m.p.r), "N/C")}, el máximo de la gráfica. Dentro crece linealmente y fuera disminuye como 1/r².`,
      },
    ],
  },
  "gauss-linea": {
    basicos: ["r", "largo"],
    aprender: "que el campo de una línea infinita disminuye como 1/r y no depende del largo del cilindro.",
    objetos: "La línea horizontal de color es la línea de carga (muy larga). El rectángulo verde es el corte de un cilindro gaussiano coaxial; arrastra P para cambiar su radio r.",
    controles: ["r", "largo"],
    practica: [
      {
        instruccion: "Cambia el largo ℓ del cilindro.",
        pregunta: "¿Cambia el campo en P?", opciones: ["Sí", "No"], correcta: 1,
        logrado: (m, ref) => !cerca(m.p.largo, ref.p.largo, 0.01),
        explicacion: (m) => `E sigue siendo ${fmt(m.campoRadial(m.p.r), "N/C")}. Un cilindro más largo encierra más carga (λℓ), pero también tiene más área lateral (2πrℓ): ℓ se cancela.`,
      },
      {
        instruccion: "Duplica la distancia r (de 0.5 m a 1 m).",
        pregunta: "¿Cuánto cambia E?", opciones: ["Se reduce a la mitad", "Se reduce a la cuarta parte", "No cambia"], correcta: 0,
        logrado: (m, ref) => cerca(m.p.r, 2 * ref.p.r),
        explicacion: (m, ref) => `E pasó de ${fmt(ref.campoRadial(ref.p.r), "N/C")} a ${fmt(m.campoRadial(m.p.r), "N/C")}. El campo de una línea disminuye como 1/r, más lento que el de una carga puntual (1/r²).`,
      },
    ],
  },
  "gauss-lamina": {
    basicos: ["h", "sigma"],
    aprender: "que el campo de un plano infinito es uniforme.",
    objetos: "La línea vertical de color es una lámina infinita vista de canto. El rectángulo verde es una caja gaussiana que la atraviesa; P está a la distancia h.",
    controles: ["h", "sigma"],
    practica: [
      {
        instruccion: "Aleja P de la lámina: cambia h a 2 m o más.",
        pregunta: "¿Qué le pasa al campo?", opciones: ["Disminuye", "Aumenta", "No cambia"], correcta: 2,
        logrado: (m) => m.p.h >= 1.95,
        explicacion: (m) => `E sigue siendo ${fmt(m.campo, "N/C")} = σ/(2ε₀). Una lámina infinita se ve igual desde cualquier distancia: el campo es uniforme. Esta es la base del capacitor de placas paralelas.`,
      },
      {
        instruccion: "Duplica la densidad σ.",
        logrado: (m, ref) => cerca(m.p.sigma, 2 * ref.p.sigma),
        explicacion: (m, ref) => `E pasó de ${fmt(ref.campo, "N/C")} a ${fmt(m.campo, "N/C")}: es proporcional a σ.`,
      },
    ],
  },

  /* ---------- Capítulo 4 ---------- */
  "potencial-puntual": {
    basicos: ["q", "px", "py"],
    aprender: "que el potencial es un escalar que disminuye como 1/r.",
    objetos: "El color de fondo indica el potencial: rojo positivo, azul negativo, blanco cerca de cero. Las curvas son equipotenciales (V constante). P muestra el valor de V; la flecha naranja es el campo E.",
    controles: ["q", "px"],
    practica: [
      {
        instruccion: "Arrastra P alrededor de la carga siguiendo una de las curvas (a la misma distancia).",
        pregunta: "¿Cambia el potencial?", opciones: ["Sí", "No"], correcta: 1,
        logrado: (m, ref) => cerca(m.r, ref.r, 0.06) && m.puntoP.restar(ref.puntoP).magnitud() > 0.4,
        explicacion: (m) => `V = ${fmt(m.calcularPotencial(m.puntoP), "V")}, igual que antes (lo que cambió es la dirección de E). V depende solo de la distancia r: los círculos alrededor de la carga son equipotenciales.`,
      },
      {
        instruccion: "Aleja P al doble de su distancia a la carga (de r = 1 m a r = 2 m).",
        pregunta: "¿Cuánto cambia V comparado con |E|?", opciones: ["V a la mitad, E a la cuarta parte", "Ambos a la cuarta parte", "Ambos a la mitad"], correcta: 0,
        logrado: (m, ref) => cerca(m.r, 2 * ref.r, 0.04),
        explicacion: (m, ref) => `V: ${fmt(ref.calcularPotencial(ref.puntoP), "V")} → ${fmt(m.calcularPotencial(m.puntoP), "V")} (razón ${razon(m.calcularPotencial(m.puntoP), ref.calcularPotencial(ref.puntoP))}). |E|: razón ${razon(campoP(m).magnitud(), campoP(ref).magnitud())}. V ∝ 1/r y E ∝ 1/r².`,
      },
      {
        instruccion: "Haz negativa la carga.",
        logrado: (m) => m.p.q < 0,
        explicacion: (m) => `V = ${fmt(m.calcularPotencial(m.puntoP), "V")}: con carga negativa el potencial es negativo en todas partes y el mapa se vuelve azul. El potencial conserva el signo de la carga.`,
      },
    ],
  },
  "potencial-cargas": {
    basicos: ["q2", "px", "py"],
    aprender: "a sumar potenciales como números con signo.",
    objetos: "Dos cargas de signos opuestos sobre el mapa de potencial. La línea oscura es la equipotencial V = 0. Arrastra P y las cargas.",
    controles: ["q2", "px"],
    practica: [
      {
        instruccion: "Mueve P sobre la línea vertical del medio (x = 0), a cualquier altura.",
        pregunta: "¿Cuánto vale V allí?", opciones: ["Positivo", "Cero", "Negativo"], correcta: 1,
        logrado: (m, ref) => Math.abs(m.p.px) < 0.03 && Math.abs(m.p.py - ref.p.py) > 0.2,
        explicacion: (m) => `V = ${fmt(m.calcularPotencial(m.puntoP), "V")} ≈ 0. Cada punto de esa línea está a la misma distancia de las dos cargas, y +kq/r − kq/r = 0. ¡Ojo! El campo allí NO es cero: V = 0 no implica E = 0.`,
      },
      {
        instruccion: "Duplica la carga q₂ en valor absoluto (de −5 nC a −10 nC).",
        logrado: (m, ref) => cerca(m.p.q2, 2 * ref.p.q2),
        explicacion: (m) => `Ahora V en P = ${fmt(m.calcularPotencial(m.puntoP), "V")}. El potencial total es la suma de dos números con signo: el aporte de q₂ se duplicó y la equipotencial V = 0 se desplazó hacia q₁.`,
      },
    ],
  },
  "campo-potencial": {
    basicos: ["q1", "px", "py"],
    aprender: "que el campo apunta hacia donde el potencial disminuye y es perpendicular a las equipotenciales.",
    objetos: "Las flechas naranjas (vectores de campo) están sobre el mapa de potencial. Mira cómo cortan las equipotenciales.",
    controles: ["px", "q1"],
    practica: [
      {
        instruccion: "Arrastra P a varios lugares y compara las dos filas de resultados: \"E (Coulomb)\" y \"E = −∇V\".",
        pregunta: "¿Hacia dónde apunta siempre E respecto al potencial?", opciones: ["Hacia donde V aumenta", "Hacia donde V disminuye más rápido", "Paralelo a las equipotenciales"], correcta: 1,
        logrado: (m, ref) => m.puntoP.restar(ref.puntoP).magnitud() > 0.5,
        explicacion: (m) => { const a = m.calcularCampo(m.puntoP), b = m.campoDesdePotencial(m.puntoP); return `Coulomb da ${fmt(a.magnitud(), "N/C")} y −∇V da ${fmt(b.magnitud(), "N/C")}: coinciden. E apunta "cuesta abajo" en el mapa (de rojo a azul) y es perpendicular a las equipotenciales.`; },
      },
      {
        instruccion: "Acerca P a una de las cargas, donde las equipotenciales están muy juntas.",
        pregunta: "Equipotenciales más juntas significan un campo…", opciones: ["Más intenso", "Más débil", "Igual"], correcta: 0,
        logrado: (m) => m.distanciaMinima(m.puntoP) < 0.35,
        explicacion: (m) => `|E| = ${fmt(campoP(m).magnitud(), "N/C")}. Donde V cambia mucho en poca distancia, la "pendiente" es grande y el campo es intenso: |E| ≈ ΔV/Δs.`,
      },
    ],
  },
  equipotenciales: {
    basicos: ["q2", "px", "py"],
    aprender: "qué son las equipotenciales y por qué E = 0 no implica V = 0.",
    objetos: "Dos cargas positivas iguales. Las curvas rojas son equipotenciales y las líneas moradas son líneas de campo. Fíjate en cómo se cruzan.",
    controles: ["q2", "px"],
    practica: [
      {
        instruccion: "Lleva P al punto medio entre las cargas (0, 0).",
        pregunta: "En el punto medio, ¿cuánto vale E? ¿Y V?", opciones: ["E = 0 y V = 0", "E = 0 pero V ≠ 0", "Ambos máximos"], correcta: 1,
        logrado: (m) => Math.abs(m.p.px) < 0.05 && Math.abs(m.p.py) < 0.05,
        explicacion: (m) => `|E| = ${fmt(campoP(m).magnitud(), "N/C")} (≈ 0) pero V = ${fmt(m.calcularPotencial(m.puntoP), "V")}. Los campos se cancelan (son vectores opuestos), pero los potenciales se SUMAN (son escalares positivos).`,
      },
      {
        instruccion: "Cambia q₂ a −5 nC y observa cómo cambia la forma de las equipotenciales.",
        logrado: (m) => m.p.q2 < 0,
        explicacion: () => "Con cargas opuestas aparece la equipotencial V = 0 (línea oscura en el medio). Las líneas de campo siempre cortan las equipotenciales en ángulo recto.",
      },
    ],
  },
  movimiento: {
    basicos: ["q0", "x0", "y0"],
    aprender: "que una carga se mueve hacia donde baja su energía potencial y que K + U se conserva.",
    objetos: "La carga pequeña q₀ es la carga de prueba (parte del reposo). Pulsa ▶ Iniciar para que se mueva: la flecha roja es la fuerza y la azul la velocidad. La línea azul es su trayectoria.",
    controles: ["q0", "x0"],
    practica: [
      {
        instruccion: "Pulsa \"▶ Iniciar\" y deja que la carga se mueva un momento; luego pausa.",
        pregunta: "¿Hacia dónde se moverá una carga de prueba positiva?", opciones: ["Hacia potenciales mayores (rojo)", "Hacia potenciales menores (azul)", "No se mueve"], correcta: 1,
        logrado: (m) => m.estado.t > 0.02,
        explicacion: (m) => { const e = m.energias(); return `Se movió hacia la zona azul (potencial menor). K = ${fmt(e.K, "J")} y U = ${fmt(e.U, "J")}: la energía cinética que gana es la potencial que pierde, y K + U se mantiene constante.`; },
      },
      {
        instruccion: "Pulsa \"↺ Reiniciar movimiento\", cambia q₀ a un valor negativo y vuelve a iniciar.",
        pregunta: "¿Qué cambiará?", opciones: ["Se mueve en sentido contrario", "Va más rápido por el mismo camino", "No se mueve"], correcta: 0,
        logrado: (m) => m.p.q0 < 0 && m.estado.t > 0.02,
        explicacion: () => "Ahora va hacia la zona roja: una carga negativa se mueve espontáneamente hacia potenciales MAYORES, porque su energía U = q₀V disminuye cuando V aumenta.",
      },
    ],
  },

  /* ---------- Capítulo 5 ---------- */
  "capacitor-placas": {
    basicos: ["d", "A"],
    aprender: "que la capacitancia depende del área y de la separación de las placas.",
    objetos: "Las dos barras grises son las placas del capacitor; los signos + y − muestran la carga y las flechas naranjas el campo (uniforme) entre ellas. La batería está conectada: el voltaje es constante.",
    controles: ["d", "A"],
    practica: PRACTICA_CAPACITOR_BASE,
  },
  "capacitor-voltaje": {
    basicos: ["V0", "d"],
    aprender: "que la carga es proporcional al voltaje y que C no depende del voltaje.",
    objetos: "El mismo capacitor conectado a una batería. Observa la fila \"Carga Q\" en los resultados mientras cambias el voltaje.",
    controles: ["V0", "d"],
    practica: [
      {
        instruccion: "Duplica el voltaje de la batería (de 12 V a 24 V).",
        pregunta: "¿Qué pasa con la carga y con la capacitancia?", opciones: ["Q se duplica y C no cambia", "Ambas se duplican", "Q no cambia y C se duplica"], correcta: 0,
        logrado: (m, ref) => cerca(m.p.V0, 2 * ref.p.V0),
        explicacion: (m, ref) => `Q pasó de ${fmt(ref.estado().Q * 1e9, "nC")} a ${fmt(m.estado().Q * 1e9, "nC")}, pero C sigue en ${fmt(m.C * 1e12, "pF")}. C = Q/V es una propiedad del capacitor (su geometría), no del voltaje aplicado.`,
      },
      {
        instruccion: "Con V = 24 V, reduce la separación a la mitad (d = 1 mm).",
        logrado: (m) => cerca(m.p.d, 0.001),
        explicacion: (m) => `C = ${fmt(m.C * 1e12, "pF")} y Q = ${fmt(m.estado().Q * 1e9, "nC")}: con las placas más cerca, el capacitor "acepta" el doble de carga al mismo voltaje. El campo E = V/d también se duplicó (${fmt(m.campoEntrePlacas(), "V/m")}).`,
      },
    ],
  },
  capacitor: {
    basicos: ["modo", "dielectrico", "kappa"],
    aprender: "qué cambia al insertar un dieléctrico con voltaje constante y con carga constante.",
    objetos: "El capacitor con su batería. El interruptor \"Insertar dieléctrico\" coloca un material aislante (rosado) entre las placas; las marcas pequeñas son sus cargas ligadas (polarización). El selector \"Situación\" elige si la batería sigue conectada.",
    controles: ["dielectrico", "modo"],
    practica: [
      {
        instruccion: "Con la batería conectada (V constante), activa \"Insertar dieléctrico\".",
        pregunta: "¿Qué le pasará a la carga Q?", opciones: ["Aumenta κ veces", "Disminuye κ veces", "No cambia"], correcta: 0,
        logrado: (m) => m.p.dielectrico && m.p.modo === "voltaje",
        explicacion: (m, ref) => `Q pasó de ${fmt(ref.estado().Q * 1e9, "nC")} a ${fmt(m.estado().Q * 1e9, "nC")} (×${Formato.decimal(m.p.kappa, 2)}). El dieléctrico debilita el campo interno, así que la batería empuja más carga para mantener los ${fmt(m.p.V0, "V")}.`,
      },
      {
        instruccion: "Quita el dieléctrico, cambia la situación a \"Batería desconectada (Q constante)\" y vuelve a insertar el dieléctrico.",
        pregunta: "Ahora, ¿qué le pasará al voltaje?", opciones: ["Aumenta κ veces", "Disminuye κ veces", "No cambia"], correcta: 1,
        logrado: (m) => m.p.dielectrico && m.p.modo === "carga",
        explicacion: (m) => `V bajó a ${fmt(m.estado().V, "V")} = V₀/κ y Q se mantuvo en ${fmt(m.estado().Q * 1e9, "nC")}. Sin batería la carga no puede cambiar; como C aumentó κ veces, V = Q/C disminuye κ veces. La energía también baja: U = ${fmt(m.energia() * 1e9, "nJ")}.`,
      },
    ],
  },
  "capacitor-energia": {
    basicos: ["V0", "modo", "dielectrico"],
    aprender: "cómo se calcula la energía almacenada y cómo cambia con V y con el dieléctrico.",
    objetos: "El capacitor conectado a la batería. La última fila de resultados muestra la energía almacenada U y, entre paréntesis, la que tendría sin dieléctrico.",
    controles: ["V0", "dielectrico"],
    practica: [
      {
        instruccion: "Duplica el voltaje (de 12 V a 24 V).",
        pregunta: "¿Cuánto cambia la energía almacenada?", opciones: ["Se duplica", "Se cuadruplica", "No cambia"], correcta: 1,
        logrado: (m, ref) => cerca(m.p.V0, 2 * ref.p.V0),
        explicacion: (m, ref) => `U pasó de ${fmt(ref.energia() * 1e9, "nJ")} a ${fmt(m.energia() * 1e9, "nJ")} (razón ${razon(m.energia(), ref.energia())}). U = ½CV²: al duplicar V, U se cuadruplica.`,
      },
      {
        instruccion: "Cambia a \"Batería desconectada (Q constante)\" e inserta el dieléctrico.",
        pregunta: "¿La energía sube o baja?", opciones: ["Sube", "Baja", "No cambia"], correcta: 1,
        logrado: (m) => m.p.modo === "carga" && m.p.dielectrico,
        explicacion: (m) => `U = ${fmt(m.energia() * 1e9, "nJ")}, κ veces menor que sin dieléctrico. Con Q fija, U = Q²/(2C) y C aumentó: el campo "tira" del dieléctrico hacia dentro y gasta esa energía en hacerlo.`,
      },
    ],
  },
});
})();
