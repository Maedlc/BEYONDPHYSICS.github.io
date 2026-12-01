"""Capítulo 2 — Campo eléctrico (introducción común a 2.1 y 2.2)."""
from comunes import *
import diagramas as D

CAP = dict(
    clave="cap2", numero="2", titulo="Campo eléctrico", url="capitulo-2.html", parte="Introducción",
    descripcion="El campo eléctrico es la \"huella\" que una carga deja en el espacio a su alrededor. Este capítulo se divide en dos temas: 2.1 Cargas puntuales y 2.2 Cargas continuas.",
    objetivos=[
        "Explicar qué es el campo eléctrico y cómo lo genera una carga.",
        "Distinguir entre campo eléctrico (propiedad del lugar) y fuerza eléctrica (lo que siente una carga en ese lugar).",
        "Determinar la dirección y el sentido del campo según el signo de la carga que lo produce.",
        "Interpretar vectores y líneas de campo.",
        "Aplicar el principio de superposición para sumar campos.",
    ],
    previo="Necesitas la ley de Coulomb del capítulo 1 y saber sumar vectores (componentes x e y).",
)


def lecciones():
    E1 = K * 4e-9 / 0.2**2
    return [
        Leccion("l1", "¿Qué es el campo eléctrico y cómo se genera?", "BC", f'''
{caja("conexion", "", "<p>En el capítulo 1 calculamos la fuerza entre <b>dos</b> cargas. Pero ¿cómo \"sabe\" una carga que la otra está ahí, si no se tocan? La respuesta moderna es el <b>campo eléctrico</b>.</p>")}
<p>Imagina que cada carga modifica el espacio que la rodea, como una persona que perfuma una habitación: el perfume llega a todos los rincones, haya o no alguien que lo huela. Esa "modificación" es el <b>campo eléctrico</b>. Cuando otra carga entra en esa región, siente una fuerza.</p>
{caja("idea", "Definición", "<p>El campo eléctrico en un punto es la <b>fuerza por unidad de carga</b> que sentiría una pequeña carga de prueba positiva q₀ colocada en ese punto:</p>" + TX(r"\vec{E} = \dfrac{\vec{F}}{q_0}"))}
<h3>¿Cómo se genera?</h3>
<p><b>Toda carga genera un campo eléctrico</b> a su alrededor. Las cargas que crean el campo se llaman <b>cargas fuente</b>. El campo es más intenso cerca de ellas y se debilita al alejarse.</p>
{caja("ejemplo", "El campo gravitatorio, que ya conoces", "<p>La Tierra crea a su alrededor un campo gravitatorio g ≈ 9.8 N/kg. Cualquier masa m que pongas allí siente un peso F = m·g. El campo eléctrico funciona igual: E es \"cuánta fuerza por cada coulomb\" y la fuerza sobre una carga q es F = q·E.</p>")}
<h3>¿Por qué usar el campo en lugar de la fuerza?</h3>
<ul><li>Permite describir el efecto de muchas cargas fuente <b>una sola vez</b>, sin saber qué carga vendrá después.</li>
<li>Se puede dibujar: con vectores y líneas de campo vemos "la forma" de la influencia eléctrica.</li>
<li>Es la base del resto del curso: ley de Gauss, potencial y capacitores se construyen sobre el campo.</li></ul>
{sim("carga-positiva", "Una carga positiva crea un campo en todo el espacio que la rodea, aunque allí no haya nada. Las flechas muestran ese campo en muchos puntos: mueve el punto P y la carga para ver que el campo existe en todas partes y es más intenso cerca de la carga.")}
''', 6, "qué es el campo eléctrico y quién lo produce."),

        Leccion("l2", "Diferencia entre fuerza y campo eléctrico", "CD", f'''
{figura(D.fuerza_vs_campo(), "Izquierda: la carga fuente crea un campo E en el punto P, aunque P esté vacío. Derecha: al colocar una carga de prueba q₀, aparece la fuerza F = q₀E.")}
<table class="tabla-simple"><thead><tr><th></th><th>Campo eléctrico E</th><th>Fuerza eléctrica F</th></tr></thead><tbody>
<tr><td>¿Qué es?</td><td>Propiedad de un <b>punto del espacio</b></td><td>Interacción que siente <b>una carga</b></td></tr>
<tr><td>¿Quién lo determina?</td><td>Solo las cargas fuente</td><td>Las cargas fuente <b>y</b> la carga que lo siente</td></tr>
<tr><td>¿Existe sin carga de prueba?</td><td>Sí</td><td>No</td></tr>
<tr><td>Unidad</td><td>N/C</td><td>N</td></tr></tbody></table>
{formula("formula-campo", "Fuerza que un campo ejerce sobre una carga", r"\vec{F} = q\,\vec{E}",
    "La fuerza que siente una carga q colocada en un punto donde el campo vale E.",
    "Siempre que conozcas el campo en un punto y quieras saber la fuerza sobre una carga que pongas allí (o al revés: E = F/q₀).",
    [(r"\vec F", "Fuerza sobre la carga", "N"), ("q", "Carga colocada en el punto (con su signo)", "C"), (r"\vec E", "Campo eléctrico en ese punto", "N/C")],
    "N. Si q > 0, F tiene el mismo sentido que E; si q < 0, sentido opuesto.",
    f"en un punto el campo vale 2 × 10⁴ N/C hacia el este. Una carga q = −3 μC siente F = (3 × 10⁻⁶)(2 × 10⁴) = 0.06 N, pero hacia el <b>oeste</b>, porque es negativa.")}
{caja("cuidado", "", "<p>Duplicar la carga de prueba duplica la fuerza, pero <b>no</b> cambia el campo: E = F/q₀ se mantiene igual porque F y q₀ crecen juntas.</p>")}
{sim("carga-prueba", "Aquí ves juntos el campo E (lo crea la carga fuente) y la fuerza F = q₀E (la siente la carga de prueba). Cambia la carga de prueba y comprueba que F cambia pero E no.")}
''', 6, "a no confundir campo con fuerza."),

        Leccion("l3", "Dirección, sentido y vectores de campo", "C", f'''
<p>El campo eléctrico es un <b>vector</b>. En cada punto tiene una magnitud (en N/C) y una dirección. Por convenio, la dirección del campo es la de la fuerza que sentiría una carga de prueba <b>positiva</b>:</p>
{figura(D.campos_positiva_negativa(), "El campo de una carga positiva apunta alejándose de ella; el de una negativa apunta hacia ella.")}
<ul><li><b>Carga fuente positiva:</b> una carga de prueba + sería empujada hacia afuera → E apunta <b>alejándose</b>.</li>
<li><b>Carga fuente negativa:</b> una carga de prueba + sería atraída → E apunta <b>hacia la carga</b>.</li></ul>
<h3>Vectores de campo</h3>
<p>Una forma de representar el campo es dibujar flechas en muchos puntos: la <b>dirección</b> de cada flecha es la del campo y su <b>longitud</b> (o intensidad del color, en nuestros simuladores) indica la magnitud. Cerca de la carga las flechas son más intensas.</p>
{caja("extra", "Dirección y sentido", "<p>La <b>dirección</b> es la recta sobre la que actúa el vector (por ejemplo, horizontal); el <b>sentido</b> indica hacia qué lado de esa recta apunta (derecha o izquierda). Para una carga puntual, la dirección siempre es la recta que une la carga con el punto.</p>")}
{sim("carga-positiva,carga-negativa", "Compara las dos pestañas: con la carga positiva el campo se aleja; con la negativa apunta hacia ella. Arrastra P alrededor de la carga y observa la dirección del vector.")}
''', 5, "cómo saber hacia dónde apunta el campo."),

        Leccion("l4", "Líneas de campo", "C", f'''
<p>Las <b>líneas de campo</b> son otra forma de dibujar el campo: curvas que en cada punto son tangentes al vector E. Las inventó Michael Faraday para "ver" el campo.</p>
{figura(D.lineas_dipolo(), "Líneas de campo de un dipolo (una carga positiva y una negativa).")}
<h3>Reglas de las líneas de campo</h3>
<ol>
<li>Salen de las cargas <b>positivas</b> y terminan en las <b>negativas</b> (o en el infinito).</li>
<li>En cada punto, el campo es <b>tangente</b> a la línea y apunta en el sentido de las flechas.</li>
<li>Donde las líneas están <b>más juntas</b>, el campo es <b>más intenso</b>.</li>
<li><b>Nunca se cruzan</b>: si lo hicieran, el campo tendría dos direcciones en el mismo punto.</li>
<li>El número de líneas que sale de una carga es proporcional a su valor.</li>
</ol>
{caja("cuidado", "", "<p>Las líneas de campo <b>no</b> son trayectorias: una carga soltada en reposo no tiene por qué seguir una línea curva (su velocidad no siempre apunta como su aceleración).</p>")}
{sim("dos-cargas", "Observa las líneas de campo de un dipolo: salen de la carga positiva y llegan a la negativa, y nunca se cruzan. Mueve las cargas y mira cómo se reorganizan las líneas.")}
''', 5, "a leer y dibujar líneas de campo."),

        Leccion("l5", "Principio de superposición", "CD", f'''
<p>¿Qué pasa cuando hay varias cargas fuente? Cada una crea su propio campo, como si las demás no existieran. El campo total es la <b>suma vectorial</b> de todos:</p>
{TX(r"\vec{E}_{\text{total}} = \vec{E}_1 + \vec{E}_2 + \vec{E}_3 + \dots = \sum_i \vec{E}_i")}
{figura(D.superposicion(), "Superposición: el campo en P es la suma de los vectores E₁ (de q₁) y E₂ (de q₂).")}
{caja("ejemplo", "Un ejemplo rápido", f"<p>Una carga +4 nC en x = 0 y otra −4 nC en x = 0.40 m. En el punto medio (x = 0.20 m), cada una crea un campo de magnitud {tx(r'k(4\times10^{-9})/(0.20)^2')} = {num(E1, 3, 'N/C')}. La positiva empuja hacia +x (lejos de ella) y la negativa atrae hacia +x (hacia ella): ¡los dos apuntan igual! E = {num(2 * E1, 3, 'N/C')} hacia +x.</p>")}
<h3>Dos caminos a partir de aquí</h3>
<div class="dos-columnas">
  <a class="tarjeta-concepto enlace-tarjeta" href="capitulo-2-1.html"><h4>2.1 Cargas puntuales →</h4><p>La superposición es una <b>suma</b> de unos pocos términos: una carga, dos cargas, varias cargas.</p></a>
  <a class="tarjeta-concepto enlace-tarjeta" href="capitulo-2-2.html"><h4>2.2 Cargas continuas →</h4><p>La carga está repartida en barras, anillos o placas: la suma se convierte en una <b>integral</b>.</p></a>
</div>
{sim("superposicion", "Agrega, elimina y mueve cargas. En P, los vectores grises son el campo de cada carga y el naranja es su suma vectorial.")}
''', 6, "a sumar campos de varias cargas."),

        Leccion("l6", "Autoevaluación de la introducción", "H", f'''
{quiz("cap2-intro", [
    dict(p="¿Qué representa un vector de campo eléctrico en un punto?", opciones=[("La fuerza que siente cualquier carga allí", "La fuerza depende de qué carga pongas; el campo no."), ("La fuerza por unidad de carga sobre una carga positiva de prueba", ""), ("La velocidad de las cargas en ese punto", "El campo no es una velocidad: en electrostática las cargas fuente están quietas.")], correcta=1,
         razon="E = F/q₀: indica la magnitud y la dirección de la fuerza por cada coulomb que sentiría una carga de prueba positiva."),
    dict(p="En un punto el campo vale 500 N/C hacia arriba. ¿Qué fuerza siente un electrón allí?", opciones=[("8.0 × 10⁻¹⁷ N hacia arriba", "El electrón es negativo: la fuerza va contra el campo."), ("8.0 × 10⁻¹⁷ N hacia abajo", ""), ("500 N hacia abajo", "Hay que multiplicar por la carga del electrón.")], correcta=1,
         razon="F = qE = (1.602 × 10⁻¹⁹)(500) = 8.0 × 10⁻¹⁷ N. Como q es negativa, el sentido es opuesto a E: hacia abajo.", nivel="intermedio"),
    dict(p="¿Por qué dos líneas de campo nunca se cruzan?", opciones=[("Porque se repelen", "Las líneas no son objetos físicos que se empujen."), ("Porque el campo tendría dos direcciones en un mismo punto", ""), ("Sí se cruzan cerca de las cargas", "El campo en cada punto es único.")], correcta=1,
         razon="El campo total en cada punto es un único vector (la suma de todos los aportes). Una línea es tangente a ese vector, así que solo puede pasar una línea por cada punto."),
    dict(p="Duplicas la carga de prueba q₀ en un punto. ¿Qué pasa con el campo en ese punto?", opciones=[("Se duplica", "Lo que se duplica es la fuerza."), ("Se reduce a la mitad", "E = F/q₀, pero F también se duplica."), ("No cambia", "")], correcta=2,
         razon="El campo lo crean las cargas fuente. La carga de prueba solo lo \"mide\": al duplicar q₀ se duplica F y el cociente F/q₀ no cambia."),
], titulo="Autoevaluación: introducción al campo eléctrico")}
''', 6, "a comprobar que dominas las ideas básicas del campo."),

        Leccion("resumen", "Resumen de la introducción", "I", f'''
<div class="resumen-capitulo">
<ul>
<li>El <b>campo eléctrico</b> {tx(r"\vec E = \vec F/q_0")} es la fuerza por unidad de carga en un punto. Unidad: N/C.</li>
<li>Lo generan las <b>cargas fuente</b>; existe aunque no haya carga de prueba.</li>
<li>La fuerza sobre una carga q es {tx(r"\vec F = q\vec E")}: mismo sentido que E si q &gt; 0, opuesto si q &lt; 0.</li>
<li>Apunta <b>alejándose</b> de cargas positivas y <b>hacia</b> las negativas.</li>
<li>Las <b>líneas de campo</b> salen de + y llegan a −, no se cruzan y están más juntas donde E es mayor.</li>
<li><b>Superposición:</b> {tx(r"\vec E = \sum_i \vec E_i")} (suma vectorial).</li>
</ul>
<p>Continúa con <a href="capitulo-2-1.html"><b>2.1 Cargas puntuales</b></a>.</p>
</div>
''', 3, "", "Resumen"),
    ]

APLICACIONES = [
    ("Pantallas táctiles de los celulares", "la pantalla mantiene un campo eléctrico sobre su superficie; tu dedo (conductor) lo deforma en el punto que tocas y el teléfono detecta dónde cambió el campo. Por eso no funcionan con un guante de lana."),
    ("Pararrayos", "el campo eléctrico es mucho más intenso cerca de las puntas de un conductor; la punta del pararrayos facilita que la descarga ocurra allí y se conduzca a tierra por un cable, en lugar de atravesar el edificio."),
    ("Impresoras de inyección continua (códigos en botellas y cajas)", "cada gotita de tinta recibe una carga y pasa entre dos placas con un campo eléctrico que la desvía; cambiando la carga de cada gota se decide dónde cae. Así se imprimen las fechas de vencimiento en las botellas."),
    ("Electrocardiograma y electroencefalograma", "el corazón y el cerebro producen campos eléctricos que llegan hasta la piel; los electrodos detectan esos cambios y los convierten en las curvas que lee el médico."),
]
