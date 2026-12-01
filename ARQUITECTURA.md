# BeyondPhysics — Arquitectura del módulo de Electrostática

Se abre con doble clic en `index.html` (no necesita servidor ni instalación). KaTeX está incluido en `lib/katex`, así que las fórmulas se ven también sin internet.

## Carpetas

```
js/fisica/      1. MOTOR DE CÁLCULO Y MODELOS (no toca el HTML)
  nucleo.js          CONSTANTES (k, ε₀, e) · Vector2 · Simpson · integrales elípticas · formato
  fuentes.js         FuenteCarga (abstracta) → CargaPuntual, BarraFinita, AnilloCargado
  simulacion-base.js SimulacionFisica (abstracta) → SimulacionDeCampo (abstracta)
  sim-puntuales.js   SimulacionCoulomb, SimulacionCargaPuntual
  sim-continuas.js   SimulacionBarraFinita, SimulacionDosBarras (abstracta) →
                     Colineales / Paralelas / Perpendiculares, SimulacionAnillo
  sim-gauss.js       SimulacionGauss (abstracta) → GaussCargaPuntual, GaussEsfera, GaussLinea, GaussLamina
  sim-potencial.js   SimulacionPotencial → SimulacionMovimiento
  sim-capacitor.js   SimulacionCapacitor
  registro.js        nombre de clase → clase (para crear simuladores sin if/else)
js/config/ejercicios.js   2. CONFIGURACIÓN: valores iniciales (constantes congeladas), controles,
                             enunciado / incógnita / justificación del ejercicio resuelto
js/config/guias.js        3. CONTENIDO DE LOS SIMULADORES: tutorial y retos del modo guiado
js/vista/                 4. COMPONENTES VISUALES: lienzo, gráfica, paneles (controles, resultados, 10 partes)
js/app/simulador.js       5. CONTROLADOR: modos guiado/libre, original vs. modificado, montaje en lecciones
js/app/tutorial.js           "¡Vamos a experimentar!" (resalta cada elemento; solo la 1.ª vez; reabrible)
js/app/practica-guiada.js    Aprendizaje guiado: instrucción → predicción → detección del cambio → explicación
js/libro/                 6. LIBRO: navegación por lecciones, progreso (localStorage), autoevaluaciones
capitulos/*.html          7. CONTENIDO EDUCATIVO: 5 capítulos (2 = intro + 2.1 + 2.2), GENERADOS por
herramientas/libro/          generar.py a partir de cap1.py … cap5.py (editar allí y volver a generar)
temas/*.html                 redirecciones a los capítulos (los enlaces antiguos siguen funcionando)
pruebas/                  Pruebas automáticas (abrir pruebas/index.html o `node pruebas/ejecutar-node.js`)
```

## Polimorfismo (el punto clave)

- `FuenteCarga.calcularCampo(punto)` lo implementan `CargaPuntual`, `BarraFinita` y `AnilloCargado`, cada una con su propia física. `SimulacionDeCampo.calcularCampo()` suma lo que devuelva cada fuente sin preguntar qué tipo es.
- La vista dibuja vectores y líneas de campo llamando a `modelo.calcularCampo()`; funciona igual para cualquier simulación.
- El controlador solo usa el contrato de `SimulacionFisica`: `actualizarParametros`, `validarParametros`, `reiniciar`, `obtenerVariables`, `resultados`, `pasos`, `escena`, `grafica`.
- Métodos opcionales: `calcularFuerza()` solo existe donde tiene sentido (Coulomb, dos barras, anillo, movimiento) y `actualizar(dt)` solo en la simulación con movimiento. El capacitor no implementa `calcularCampo(punto)`: su campo es uniforme y se informa con `campoEntrePlacas()`.

## Variables

- **Constantes físicas** (`CONSTANTES`) y **valores iniciales de cada ejercicio** (`valoresIniciales`) están congelados con `Object.freeze`: no se pueden modificar.
- Cada simulador trabaja con una **copia** propia de sus parámetros; "Restablecer valores originales" vuelve a copiar las constantes.
- Todo se guarda en unidades SI; `escala` en la configuración solo cambia cómo se muestra (μC, nC, cm², mm).

## Decisiones

- **JavaScript con clases en lugar de TypeScript:** el proyecto no tiene un paso de compilación y debe abrirse con doble clic. Los contratos están documentados en los comentarios.
- **k = 8.99 × 10⁹** como en el curso. Como es un redondeo de 1/(4πε₀), al comparar con fórmulas que usan ε₀ aparece una diferencia de ≈ 0.03 % (se explica en el simulador de Gauss).
- **Ejercicios del material** (Coulomb, barra vertical, dos barras, anillo) tienen prioridad y se marcan "Ejercicio del material". Los de dos barras y el anillo son algebraicos en los PDF, por eso sus valores numéricos son ilustrativos.
- **Ampliaciones educativas** (Gauss, potencial, capacitor y campos de cargas puntuales) se marcan como tales: los temas 4, 5 y 6 no tenían ejercicios en el material.

## Libro interactivo (5 capítulos)

- Cada capítulo sigue la estructura A–I: portada con objetivos e índice (A), introducción (B), teoría (C), fichas de fórmulas (D: qué representa, cuándo se usa, variables, unidades, ejemplo), ejercicios resueltos en 10 partes (E), simulación guiada (F), experimentación libre (G), autoevaluación con razón física (H) y resumen (I). Cada lección indica sus letras.
- Las simulaciones están **dentro de la lección** donde se necesitan y siempre van precedidas por el mensaje "Ahora, compruébalo en la simulación". La última lección de cada capítulo tiene un laboratorio libre con todos los simuladores.
- **Mismo motor, dos modos:** el modo guiado solo lee el modelo (`logrado(m, ref)`, `explicacion(m, ref)`); no tiene física propia.
- **Ejercicio resuelto en 10 partes:** `SimulacionFisica.ejercicioResuelto()` (plantilla común) reutiliza `pasos()` de cada clase y completa enunciado, incógnita, justificación y conversión de unidades. Se recalcula con cada cambio y avisa si el escenario fue modificado.
- **Original vs. modificado:** `cambiosRespectoOriginal()` compara con `valoresIniciales` (congelados).
- Nuevas clases: `SimulacionCargaDePrueba` (hereda de SimulacionCargaPuntual), `SimulacionFlujoPlano`, `SimulacionPotencialPuntual`.

## Revisión de los documentos del material

- Barra vertical: el material muestra Eₓ = 6648.97 N/C; el valor exacto es 6649.0 N/C (≈ 6.65 × 10³). La diferencia viene de redondear √13 en un paso intermedio; no es un error de método.
- Dos barras y anillo: los PDF son algebraicos (sin números); los valores del simulador son ilustrativos y así se indica.

## Rediseño: una idea a la vez

- **Lecciones por partes** (`js/libro/libro.js`, `dividirEnPartes`): cada lección se divide automáticamente en partes (una nueva empieza en cada subtítulo, fórmula, ejercicio, simulación o autoevaluación). Se ve una parte a la vez con "Continuar: …"; "Ver la lección completa" muestra todo para repasar. "Siguiente lección" solo aparece al terminar la lección.
- **Menú de lecciones** plegable en una sola línea (capítulo, lección actual, progreso) y una columna de lectura.
- **Apoyos simplificados** (`herramientas/libro/comunes.py`): sin íconos, pocas variantes; lo avanzado ("Profundizar", historia, unidades y ejemplo de cada fórmula) va plegado.
- **Simulador en 3 partes** (`js/app/simulador.js`): 1 · Visualización, 2 · Controles (solo los esenciales: `basicos` en `guias.js`), 3 · Resultado (valor, comparación con el original y "¿Por qué?"). Capas, zoom, parámetros secundarios, gráfica, todos los resultados y "Reiniciar simulación" están en "Opciones avanzadas". Antes del simulador: qué observar, qué modificar y qué aprender.
- **Ejercicios en 6 pasos** (`organizarEnPasos` en `js/vista/paneles.js`): identificar datos, qué se busca, fórmula, sustitución, operaciones, interpretación; con "Ver el procedimiento completo". Las 10 partes se conservan dentro de esos pasos.
- **Autoevaluación**: una pregunta a la vez.


## Laboratorios interactivos propios (js/vista/laboratorios.js)

Al final de los capítulos 1, 2.1, 4 y 5 hay un laboratorio opcional de experimentación libre, escrito por el equipo (sin simulaciones externas ni internet).

| Clase | Capítulo | Qué permite |
|---|---|---|
| `LaboratorioInteractivo` | — | Clase base abstracta: lienzo, arrastre con ratón o dedo, deslizadores, casillas y lecturas. |
| `LabCoulomb` | 1 | Dos cargas sobre una regla; flechas de fuerza iguales y opuestas; F = k·q₁q₂/r². |
| `LabCargasCampos` | 2.1 y 4 | Bandeja de cargas ±1 nC y sensores; campo, mapa de voltaje, cuadrícula, cinta métrica, medidor de voltaje y trazado de equipotenciales. |
| `LabCapacitor` | 5 | Batería, placas de área y separación variables, conectar/desconectar; C = ε₀A/d, Q = CV, E = V/d, U = ½CV². |

El HTML lo genera `laboratorio(tipo, nombre, guia)` en `herramientas/libro/comunes.py`; cada laboratorio se crea al abrir su sección.
