"""Capítulo 2 · Tema 2.1 — Cargas puntuales."""
from comunes import *
import diagramas as D
import math

CAP = dict(
    clave="cap2-1", numero="2.1", titulo="Campo eléctrico de cargas puntuales", url="capitulo-2-1.html", parte="Capítulo 2 · Campo eléctrico",
    descripcion="Cómo calcular el campo de una carga puntual, de dos cargas y de varias cargas usando vectores y el principio de superposición.",
    objetivos=[
        "Reconocer cuándo una carga se puede tratar como puntual.",
        "Calcular el campo E = kq/r² de una carga puntual y dibujar su dirección.",
        "Calcular la fuerza sobre una carga de prueba a partir del campo (F = q₀E).",
        "Sumar los campos de varias cargas por componentes (superposición).",
        "Expresar el campo en componentes, magnitud y ángulo.",
    ],
    previo="Necesitas la ley de Coulomb (capítulo 1) y la introducción al campo eléctrico (capítulo 2): definición E = F/q₀, dirección del campo y superposición.",
)


def lecciones():
    E_pos = K * 2e-6 / 0.52
    r_pos = math.sqrt(0.52)
    Ed = K * 2e-6 / 0.5
    return [
        Leccion("l1", "Concepto de carga puntual", "BC", f'''
{caja("conexion", "", "<p>En la introducción viste qué es el campo. Ahora lo calcularemos para el caso más sencillo: cargas <b>puntuales</b>.</p>")}
<p>Una <b>carga puntual</b> es un modelo: imaginamos que toda la carga está concentrada en un solo punto, sin tamaño. Es una aproximación excelente cuando el tamaño del objeto es <b>mucho menor</b> que la distancia a la que medimos el campo.</p>
<div class="dos-columnas">
  <div class="tarjeta-concepto"><h4>✔ Se puede tratar como puntual</h4><p>Un electrón o un protón; una esfera de 1 mm vista desde 30 cm; una gota cargada lejos de la placa que la mide.</p></div>
  <div class="tarjeta-concepto"><h4>✘ No es puntual</h4><p>Una barra de 4 m vista desde 3 m; un cable largo; una placa de un capacitor. Para estos casos está el tema 2.2.</p></div>
</div>
{caja("extra", "¿Y una esfera grande?", "<p>Una esfera con carga uniforme produce <b>fuera de ella</b> exactamente el mismo campo que una carga puntual en su centro. Lo demostraremos con la ley de Gauss en el capítulo 3.</p>")}
''', 4, "cuándo podemos usar el modelo de carga puntual."),

        Leccion("l2", "Campo eléctrico de una carga puntual", "CDF", f'''
<p>Usemos la definición {tx(r"E = F/q_0")} con la ley de Coulomb. Una carga fuente q ejerce sobre una carga de prueba q₀, a una distancia r, una fuerza {tx(r"F = k|q\,q_0|/r^2")}. Dividiendo entre q₀:</p>
{TX(r"E = \dfrac{F}{q_0} = \dfrac{k\,|q|\,q_0/r^2}{q_0} = k\,\dfrac{|q|}{r^2}")}
<p>¡La carga de prueba desapareció! El campo depende solo de la carga fuente y de la distancia.</p>
{formula("formula-campo-puntual", "Campo de una carga puntual", r"E = k\,\dfrac{|q|}{r^2}\qquad\qquad \vec{E} = k\,\dfrac{q}{r^2}\,\hat{r}",
    "La magnitud (izquierda) y el vector (derecha) del campo que una carga puntual q crea a una distancia r. r̂ es un vector de longitud 1 que apunta desde la carga hacia el punto.",
    "Para cualquier carga que pueda considerarse puntual. Con varias cargas, se aplica a cada una y se suman los vectores.",
    [("E", "Magnitud del campo", "N/C"), ("q", "Carga fuente (en la forma vectorial, con su signo)", "C"), ("r", "Distancia de la carga al punto", "m"), (r"\hat r", "Vector unitario de la carga hacia el punto", "—")],
    "N/C (equivalente a V/m, como veremos en el capítulo 4).",
    f"una carga de +3 μC crea a 0.5 m un campo E = (8.99 × 10⁹)(3 × 10⁻⁶)/(0.5)² = {num(K * 3e-6 / 0.25, 3, 'N/C')}, apuntando alejándose de la carga.")}
{sim("carga-prueba", "Vas a ver juntos el <b>campo</b> E (creado por la carga fuente) y la <b>fuerza</b> F = q₀E que siente una carga de prueba colocada en P. Observa qué cambia y qué no cambia al modificar la carga de prueba.")}
''', 9, "a calcular el campo de una carga puntual y la fuerza que produce."),

        Leccion("l3", "Campo de cargas positivas y negativas", "CF", f'''
<p>La fórmula vectorial {tx(r"\vec E = kq\hat r/r^2")} ya incluye el sentido: si q &gt; 0, E tiene el mismo sentido que r̂ (alejándose); si q &lt; 0, el sentido opuesto (hacia la carga).</p>
{figura(D.campos_positiva_negativa(), "Mismo tamaño de carga, signo distinto: la magnitud es igual en cada punto, el sentido se invierte.")}
<h3>Tres propiedades que vas a observar</h3>
<ol><li>El campo tiene <b>simetría esférica</b>: depende solo de la distancia, no de la dirección.</li>
<li>Disminuye rápidamente: a doble distancia, la cuarta parte.</li>
<li>Cambiar el signo de q invierte todos los vectores sin cambiar su tamaño.</li></ol>
{sim("carga-positiva,carga-negativa", "Compara las dos pestañas: \"Campo de una carga positiva\" y \"Campo de una carga negativa\". Mira las flechas de fondo (más opacas = campo más intenso) y las líneas de campo. Arrastra el punto P alrededor de la carga.")}
''', 7, "a ver cómo el signo de la carga decide el sentido del campo."),

        Leccion("l4", "Campo eléctrico de varias cargas", "CF", f'''
<p>Con dos o más cargas, cada una crea su campo y en cada punto los vectores se suman. El caso más famoso es el <b>dipolo eléctrico</b>: una carga positiva y una negativa del mismo valor, separadas una pequeña distancia. Muchas moléculas (como el agua) se comportan como dipolos.</p>
{figura(D.lineas_dipolo(), "Líneas de campo de un dipolo.")}
{caja("idea", "El método en tres pasos", "<ol><li>Calcula la magnitud del campo de cada carga en el punto: E = k|q|/r².</li><li>Dibuja su dirección: alejándose de las positivas, hacia las negativas.</li><li>Suma los vectores (por componentes, lección 6).</li></ol>")}
{sim("dos-cargas", "Ahora hay dos cargas. En el punto P verás en gris el campo de cada carga y en naranja el campo total. Mueve P por la mediatriz, por el punto medio y por fuera del par para ver cuándo los campos se refuerzan y cuándo se cancelan.")}
''', 7, "a analizar el campo de un dipolo."),

        Leccion("l5", "Principio de superposición", "CDF", f'''
<p>El principio de superposición dice que el campo de un conjunto de cargas es la suma vectorial de los campos de cada carga, calculados <b>como si estuviera sola</b>:</p>
{formula("formula-superposicion", "Superposición del campo eléctrico", r"\vec{E}_P = \sum_{i=1}^{N} k\,\dfrac{q_i}{r_i^{2}}\,\hat{r}_i",
    "El campo total en el punto P producido por N cargas puntuales.",
    "Siempre que haya más de una carga fuente puntual. (Si la carga está repartida de forma continua, la suma se convierte en integral: tema 2.2.)",
    [(r"q_i", "Carga i (con su signo)", "C"), (r"r_i", "Distancia de la carga i al punto P", "m"), (r"\hat r_i", "Unitario de la carga i hacia P", "—"), (r"\vec E_P", "Campo total en P", "N/C")],
    "N/C, como vector (componentes Eₓ, Eᵧ).",
    "si q₁ produce en P un campo (300, 0) N/C y q₂ produce (−100, 200) N/C, el total es (200, 200) N/C, de magnitud 283 N/C a 45°.")}
{caja("cuidado", "", "<p>No sumes las <b>magnitudes</b> E₁ + E₂ si los vectores apuntan en direcciones distintas. Suma sus componentes x por un lado y sus componentes y por otro.</p>")}
{sim("superposicion", "En este simulador puedes <b>agregar, eliminar y mover</b> cargas. Los vectores grises son los aportes individuales y el naranja es la suma. Comprueba que cada nueva carga solo agrega un término a la suma.")}
''', 9, "a usar la superposición con muchas cargas."),

        Leccion("l6", "Componentes vectoriales del campo", "CD", f'''
<p>Para sumar vectores con precisión, se descompone cada uno en sus componentes x e y.</p>
{figura(D.componentes(), "Un vector E y sus componentes. θ se mide desde el eje +x.")}
<h3>Componentes del campo de una carga puntual</h3>
<p>Si la carga está en (x_q, y_q) y el punto en (x, y), el vector de la carga al punto es {tx(r"\vec r = (x-x_q,\ y-y_q)")} y su longitud {tx(r"r = \sqrt{(x-x_q)^2+(y-y_q)^2}")}. Entonces:</p>
{TX(r"E_x = k\,\dfrac{q\,(x-x_q)}{r^3},\qquad E_y = k\,\dfrac{q\,(y-y_q)}{r^3}")}
{caja("extra", "¿Por qué r³?", "<p>Porque r̂ = r⃗/r. Así, kq·r̂/r² = kq·r⃗/r³: una r viene de la fórmula (r²) y la otra de convertir r⃗ en unitario.</p>")}
<h3>De componentes a magnitud y ángulo</h3>
{TX(r"|\vec E| = \sqrt{E_x^2 + E_y^2},\qquad \theta = \tan^{-1}\!\left(\dfrac{E_y}{E_x}\right)\ \ (\text{revisa el cuadrante})")}
{caja("ejemplo", "Aplicación rápida", f"<p>Carga +2 μC en el origen; punto P = (0.6, 0.4) m. r = √0.52 = {r_pos:.4f} m; E = k(2 × 10⁻⁶)/0.52 = {num(E_pos, 4, 'N/C')}. Eₓ = E·(0.6/r) = {num(E_pos * 0.6 / r_pos, 3, 'N/C')} y Eᵧ = E·(0.4/r) = {num(E_pos * 0.4 / r_pos, 3, 'N/C')}; θ = 33.7°.</p>")}
''', 8, "a trabajar el campo por componentes."),

        Leccion("l7", "Ejercicios resueltos", "E", f'''
{ejercicio_vivo("carga-positiva", "Ejercicio 1 · Campo de una carga puntual", "Ejercicio de ejemplo", "Este procedimiento lo genera el mismo motor de cálculo que usa el simulador, con los valores originales del ejercicio.")}
{ejercicio10("Ejercicio 2 · Campo de un dipolo en su mediatriz", "Ejercicio de práctica (intermedio)",
    enunciado="<p>Una carga q₁ = +2 μC está en (−0.5, 0) m y otra q₂ = −2 μC en (0.5, 0) m. Calcula el campo eléctrico en P = (0, 0.5) m.</p>",
    datos=f"<p>{tx(r'q_1 = +2\ \mu\text{C}\ \text{en}\ (-0.5,\,0)')}, {tx(r'q_2 = -2\ \mu\text{C}\ \text{en}\ (0.5,\,0)')}, {tx(r'P = (0,\,0.5)\ \text{m}')}</p>",
    incognita="<p>El vector campo total en P: componentes, magnitud y dirección.</p>",
    formula=TX(r"\vec E_P = \vec E_1 + \vec E_2,\qquad E_x = k\dfrac{q(x-x_q)}{r^3},\ \ E_y = k\dfrac{q(y-y_q)}{r^3}"),
    justificacion="<p>Dos cargas puntuales → superposición. Como los campos tienen direcciones distintas, se suman por componentes.</p>",
    conversion=TX(r"q_1 = 2\times10^{-6}\,\text{C},\qquad q_2 = -2\times10^{-6}\,\text{C}"),
    sustitucion="<p>Vectores de cada carga a P: {0} y {1}, ambos de longitud {2}.</p>".format(tx(r"\vec r_1 = (0.5,\ 0.5)"), tx(r"\vec r_2 = (-0.5,\ 0.5)"), tx(r"r = \sqrt{0.5} = 0.7071\ \text{m}")) + TX(r"\vec E_1 = \dfrac{(8.99\times10^{9})(2\times10^{-6})}{(0.7071)^3}(0.5,\ 0.5),\qquad \vec E_2 = \dfrac{(8.99\times10^{9})(-2\times10^{-6})}{(0.7071)^3}(-0.5,\ 0.5)"),
    operaciones=TX(r"\dfrac{k|q|}{r^3} = \dfrac{1.798\times10^{4}}{0.3536} = 5.085\times10^{4}\ \text{N/(C·m)}".replace("C·m", r"C}\cdot\text{m")) + TX(r"\vec E_1 = (" + tnum(Ed / math.sqrt(2), 4) + ",\\ " + tnum(Ed / math.sqrt(2), 4) + r")\ \text{N/C},\qquad \vec E_2 = (" + tnum(Ed / math.sqrt(2), 4) + ",\\ -" + tnum(Ed / math.sqrt(2), 4) + r")\ \text{N/C}"),
    resultado=TX(r"\boxed{\vec E_P = (" + tnum(2 * Ed / math.sqrt(2), 4) + r",\ 0)\ \text{N/C}}") + "<p>Magnitud 5.09 × 10⁴ N/C, horizontal hacia +x (de la carga positiva hacia la negativa).</p>",
    interpretacion="<p>Las componentes verticales se cancelan (una sube, la otra baja) y las horizontales se suman: ambas apuntan hacia la carga negativa. Puedes comprobarlo en el simulador \"Campo de dos cargas puntuales\" de la lección 4.</p>")}
{ejercicio_vivo("carga-prueba", "Ejercicio 3 · Campo y fuerza sobre una carga de prueba", "Ejercicio de ejemplo")}
''', 12, "a resolver ejercicios completos de cargas puntuales."),

        Leccion("l8", "Simulaciones y actividades", "GH", f'''
{sim("carga-positiva,carga-negativa,dos-cargas,superposicion,carga-prueba", "Aquí están juntas todas las simulaciones del tema 2.1, sin instrucciones: elige una pestaña y cambia lo que quieras. Puedes agregar y eliminar cargas en \"Superposición\", mover cualquier elemento con borde punteado y activar o desactivar vectores, líneas y etiquetas.", "libre", "cerrado", "Laboratorio de experimentación libre")}
<h3>Retos</h3>
<ol class="retos">
<li>En "Superposición", coloca dos cargas positivas iguales y encuentra el punto donde el campo se anula. <details><summary>Ver respuesta</summary><p>Justo en el punto medio entre ellas.</p></details></li>
<li>Con +2 μC y +8 μC separadas 0.9 m, ¿dónde se anula el campo? <details><summary>Ver respuesta</summary><p>Entre ellas, más cerca de la menor: a 0.3 m de la de 2 μC (porque 2/x² = 8/(0.9 − x)² → x = 0.3 m).</p></details></li>
</ol>
{quiz("cap2-1-final", [
    dict(p="La distancia a una carga puntual se reduce a la mitad. El campo…", opciones=[("se duplica", "Sería así si E ∝ 1/r."), ("se cuadruplica", ""), ("se reduce a la mitad", "Más cerca, más intenso.")], correcta=1,
         razon="E = k|q|/r². Con r/2, el denominador es r²/4, así que E se multiplica por 4."),
    dict(p="¿Hacia dónde apunta el campo de una carga negativa en un punto a su derecha?", opciones=[("Hacia la derecha", "Eso pasa con cargas positivas."), ("Hacia la izquierda (hacia la carga)", ""), ("Hacia arriba", "Para una carga puntual el campo está sobre la recta carga–punto.")], correcta=1,
         razon="El campo indica la fuerza sobre una carga de prueba positiva, que es atraída por la carga negativa: apunta hacia ella."),
    dict(p="Dos cargas iguales y positivas. En el punto medio, el campo es…", opciones=[("el doble del de una", "Los vectores apuntan en sentidos opuestos."), ("cero", ""), ("perpendicular a la línea que las une", "En el punto medio exacto los dos vectores son colineales y opuestos.")], correcta=1,
         razon="Cada una empuja hacia afuera con la misma magnitud (misma carga, misma distancia) y en sentidos opuestos: se cancelan por superposición."),
    dict(p="Un campo tiene Eₓ = 300 N/C y Eᵧ = −400 N/C. ¿Cuál es su magnitud?", opciones=[("100 N/C", "No se restan las componentes."), ("500 N/C", ""), ("700 N/C", "No se suman las componentes directamente.")], correcta=1,
         razon="|E| = √(300² + 400²) = √250000 = 500 N/C (el signo no afecta al cuadrado).", nivel="intermedio"),
    dict(p="Una carga de prueba de −2 μC está donde E = 3 × 10⁴ N/C hacia +x. ¿Qué fuerza siente?", opciones=[("0.06 N hacia +x", "La carga es negativa."), ("0.06 N hacia −x", ""), ("1.5 × 10¹⁰ N", "Se multiplica, no se divide.")], correcta=1,
         razon="F = qE = (2 × 10⁻⁶)(3 × 10⁴) = 0.06 N; como q < 0, la fuerza es opuesta al campo.", nivel="intermedio"),
], titulo="Autoevaluación del tema 2.1")}
{laboratorio("cargas-campos", "Cargas y campos", "<h3>Qué hacer en el laboratorio</h3><p>Arrastra cargas de +1 nC y −1 nC desde la bandeja, activa \"Campo eléctrico\" y coloca sensores para medir E en varios puntos. Compara con tus cálculos: a 1 m de una carga de 1 nC, E = kq/r² ≈ 9 N/C (usa la cinta métrica para medir r).</p>")}
''', 12, "a experimentar libremente y comprobar tu aprendizaje."),

        Leccion("resumen", "Resumen del tema 2.1", "I", f'''
<div class="resumen-capitulo">
<ul>
<li>Una carga es <b>puntual</b> si su tamaño es despreciable frente a la distancia de interés.</li>
<li>Campo de una carga puntual: {tx(r"E = k|q|/r^2")}; vectorialmente {tx(r"\vec E = kq\hat r/r^2")}. Se aleja de las positivas y apunta hacia las negativas.</li>
<li>La fuerza sobre una carga de prueba es {tx(r"\vec F = q_0\vec E")}; el campo no depende de q₀.</li>
<li><b>Superposición:</b> {tx(r"\vec E_P = \sum_i kq_i\hat r_i/r_i^2")}, sumando por componentes.</li>
<li>Componentes: {tx(r"E_x = kq(x-x_q)/r^3,\ E_y = kq(y-y_q)/r^3")}; magnitud {tx(r"\sqrt{E_x^2+E_y^2}")}.</li>
</ul>
<p>Continúa con <a href="capitulo-2-2.html"><b>2.2 Cargas continuas</b></a>: ¿qué pasa cuando hay tantas cargas que la suma se convierte en integral?</p>
</div>
''', 3, "", "Resumen"),
    ]

APLICACIONES = [
    ("Horno de microondas", "la molécula de agua es un dipolo (un lado +, otro −). El horno crea un campo que cambia de sentido unos 2 450 millones de veces por segundo; las moléculas giran para alinearse con él y ese movimiento calienta la comida."),
    ("Por qué la sal se disuelve en agua", "cada ion Na⁺ y Cl⁻ actúa como una carga puntual y las moléculas de agua (dipolos) se orientan a su alrededor; la suma de esos campos separa el cristal de sal."),
    ("Computadoras cuánticas de iones atrapados", "los iones se mantienen suspendidos en el vacío con campos de electrodos cercanos; sus posiciones se calculan sumando, carga por carga, campos como los de este tema."),
    ("Detectar a otros seres vivos", "tiburones y rayas tienen órganos (ampollas de Lorenzini) que sienten campos eléctricos diminutos producidos por los músculos de sus presas, aun enterradas en la arena."),
]
