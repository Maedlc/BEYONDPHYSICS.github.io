"""Capítulo 5 — Capacitancia y dieléctricos."""
from comunes import *
import diagramas as D

CAP = dict(
    clave="cap5", numero="5", titulo="Capacitancia y dieléctricos", url="capitulo-5.html",
    descripcion="Cómo se almacenan carga y energía en un capacitor, de qué depende su capacitancia y qué hace un dieléctrico.",
    objetivos=[
        "Explicar qué es un capacitor y para qué se usa.",
        "Definir la capacitancia (C = Q/V) y calcularla para placas paralelas (C = ε₀A/d).",
        "Relacionar carga, voltaje, campo y capacitancia.",
        "Explicar qué hace un dieléctrico y distinguir los casos de voltaje constante y carga constante.",
        "Calcular la energía almacenada en un capacitor.",
    ],
    previo="Necesitas el campo de un plano infinito (capítulo 3: E = σ/2ε₀) y la relación entre campo y potencial en un campo uniforme (capítulo 4: ΔV = Ed).",
)

C0 = EPS0 * 0.01 / 0.002
KAP = 3.5


def lecciones():
    return [
        Leccion("l1", "Qué es un capacitor", "BC", f'''
{caja("conexion", "", "<p>En el capítulo 3 viste que un plano cargado produce un campo uniforme, y en el 4 que un campo uniforme implica una diferencia de potencial ΔV = Ed. Si juntamos dos placas con cargas opuestas obtenemos el dispositivo más usado de la electrónica después del resistor: el <b>capacitor</b>.</p>")}
<p>Un <b>capacitor</b> (o condensador) son dos conductores separados por un aislante (aire, vacío, plástico, cerámica). Cuando se conecta a una batería, la batería pasa electrones de una placa a la otra: una queda con carga +Q y la otra con −Q. Entre ellas aparece un campo eléctrico que <b>almacena energía</b>.</p>
{figura(D.capacitor(), "Capacitor de placas paralelas conectado a una batería.")}
''', 5, "qué es un capacitor y dónde se usa."),

        Leccion("l2", "Concepto de capacitancia", "CD", f'''
<p>Si duplicas el voltaje de la batería, el capacitor almacena el doble de carga: Q es proporcional a V. La constante de proporcionalidad es la <b>capacitancia</b>:</p>
{formula("formula-capacitancia", "Definición de capacitancia", r"C = \dfrac{Q}{V}\qquad\Longleftrightarrow\qquad Q = C\,V",
    "Cuánta carga almacena el capacitor por cada voltio de diferencia de potencial entre sus placas.",
    "Para cualquier capacitor. Q es la carga de UNA placa (la otra tiene −Q) y V la diferencia de potencial entre ellas.",
    [("C", "Capacitancia", "F (faradio) = C/V"), ("Q", "Carga de la placa positiva", "C"), ("V", "Diferencia de potencial entre las placas", "V")],
    "F (faradio). Como 1 F es enorme, se usan pF (10⁻¹²), nF (10⁻⁹) y μF (10⁻⁶).",
    "un capacitor de 47 μF conectado a 9 V almacena Q = (47 × 10⁻⁶)(9) = 4.23 × 10⁻⁴ C.")}
{caja("ejemplo", "", "<p>Piensa en recipientes de agua: la capacitancia es como el <b>ancho</b> del recipiente y el voltaje como la <b>altura</b> del agua. Un recipiente ancho guarda más agua con la misma altura.</p>")}
{caja("cuidado", "", "<p>C <b>no depende</b> de Q ni de V: depende solo de la forma, el tamaño y el material del capacitor. Si duplicas V, Q se duplica y C queda igual.</p>")}
''', 5, "qué mide la capacitancia y sus unidades."),

        Leccion("l3", "Capacitores de placas paralelas", "CDF", f'''
<p>Dos placas de área A separadas una distancia d pequeña. Usamos lo que ya sabemos:</p>
<ol class="pasos-texto">
<li><b>Campo</b> (Gauss, dos planos con cargas opuestas): entre las placas los campos de ambas se suman → {tx(r"E = \sigma/\varepsilon_0 = Q/(\varepsilon_0 A)")}. Afuera se cancelan.</li>
<li><b>Voltaje</b> (campo uniforme): {tx(r"V = E\,d = Qd/(\varepsilon_0 A)")}.</li>
<li><b>Capacitancia:</b> {tx(r"C = Q/V")}.</li>
</ol>
{formula("formula-placas", "Capacitancia de placas paralelas (vacío)", r"C_0 = \dfrac{\varepsilon_0\,A}{d}",
    "La capacitancia de dos placas paralelas grandes y cercanas, con vacío (o aire) entre ellas.",
    "Cuando la separación d es mucho menor que el tamaño de las placas (así el campo es uniforme).",
    [("C_0", "Capacitancia en el vacío", "F"), (r"\varepsilon_0", "Permitividad del vacío = 8.854 × 10⁻¹²", "F/m"), ("A", "Área de UNA placa", "m²"), ("d", "Separación entre placas", "m")],
    "F. (Observa que F/m · m²/m = F.)",
    f"A = 100 cm² = 0.01 m², d = 2 mm = 0.002 m: C₀ = (8.854 × 10⁻¹²)(0.01)/0.002 = {num(C0, 4, 'F')} = 44.27 pF.")}
{caja("idea", "Para aumentar C", "<ul><li><b>Más área</b> → caben más cargas → C ∝ A.</li><li><b>Menos separación</b> → el mismo voltaje produce más campo y atrae más carga → C ∝ 1/d.</li><li><b>Un dieléctrico</b> → multiplica C por κ (lección 6).</li></ul>")}
{sim("capacitor-placas", "Vas a cambiar la separación y el área de las placas, con la batería conectada, y observar cómo cambian la capacitancia y la carga.")}
''', 9, "a calcular la capacitancia de placas paralelas."),

        Leccion("l4", "Relación entre carga, voltaje y capacitancia", "CDF", f'''
<p>Con {tx(r"Q = CV")} y {tx(r"E = V/d")} puedes encontrar todo lo demás:</p>
<table class="tabla-simple"><thead><tr><th>Magnitud</th><th>Fórmula</th><th>Ejemplo (C₀ = 44.27 pF, V = 12 V, d = 2 mm)</th></tr></thead><tbody>
<tr><td>Carga</td><td>{tx("Q = CV")}</td><td>{num(C0 * 12, 4, 'C')} = 0.531 nC</td></tr>
<tr><td>Campo entre placas</td><td>{tx("E = V/d")}</td><td>6000 V/m</td></tr>
<tr><td>Densidad de carga</td><td>{tx(r"\sigma = Q/A = \varepsilon_0 E")}</td><td>{num(C0 * 12 / 0.01, 3, 'C/m²')}</td></tr></tbody></table>
<h3>¿Qué se mantiene constante?</h3>
<div class="dos-columnas">
<div class="tarjeta-concepto"><h4>Batería conectada</h4><p>La batería fija el <b>voltaje</b>. Si cambias el capacitor (d, A o material), la batería entrega o retira la carga que haga falta: <b>V constante, Q cambia</b>.</p></div>
<div class="tarjeta-concepto"><h4>Batería desconectada</h4><p>El capacitor queda aislado: la carga no tiene por dónde irse. Si cambias el capacitor, <b>Q constante, V cambia</b>.</p></div>
</div>
{sim("capacitor-voltaje", "Cambia el voltaje de la batería y observa que la carga cambia en proporción mientras la capacitancia no se mueve.")}
''', 8, "a relacionar Q, V, E y C, y la diferencia entre V constante y Q constante."),

        Leccion("l5", "Materiales dieléctricos", "C", f'''
<p>Un <b>dieléctrico</b> es un material aislante (plástico, vidrio, papel, cerámica). No tiene cargas libres, pero sus moléculas se <b>polarizan</b>: el campo empuja un poco sus cargas positivas hacia un lado y las negativas hacia el otro.</p>
{figura(D.capacitor(True), "Dieléctrico entre las placas: las moléculas se orientan y crean un campo propio que se opone al de las placas.")}
<p>Las cargas inducidas en las caras del dieléctrico (cargas "ligadas") producen un campo opuesto al de las placas. Resultado: el campo dentro del dieléctrico es <b>κ veces menor</b>.</p>
<table class="tabla-simple"><thead><tr><th>Material</th><th>Constante dieléctrica κ</th></tr></thead><tbody>
<tr><td>Vacío</td><td>1 (exacto)</td></tr><tr><td>Aire</td><td>1.0006</td></tr><tr><td>Papel</td><td>≈ 3.7</td></tr><tr><td>Vidrio</td><td>≈ 5–10</td></tr><tr><td>Agua</td><td>≈ 80</td></tr></tbody></table>
{caja("extra", "Rigidez dieléctrica", "<p>Si el campo es demasiado intenso, el aislante se \"rompe\" y deja pasar una chispa. El aire lo hace a unos 3 × 10⁶ V/m (así se producen los rayos). Los dieléctricos sólidos aguantan campos mayores: permiten placas más juntas sin que salte la chispa.</p>")}
''', 6, "qué es un dieléctrico y por qué se polariza."),

        Leccion("l6", "Efecto de introducir un dieléctrico", "CDF", f'''
{formula("formula-dielectrico", "Capacitancia con dieléctrico", r"C = \kappa\,C_0 = \kappa\,\dfrac{\varepsilon_0 A}{d}",
    "La capacitancia cuando el espacio entre las placas está lleno de un dieléctrico de constante κ.",
    "Cuando el dieléctrico llena todo el espacio entre las placas.",
    [(r"\kappa", "Constante dieléctrica del material (sin unidades, κ ≥ 1)", "—"), ("C_0", "Capacitancia sin dieléctrico", "F"), ("C", "Capacitancia con dieléctrico", "F")],
    "F.",
    f"con κ = 3.5, el capacitor de 44.27 pF pasa a {num(KAP * C0 * 1e12, 4, 'pF')}.")}
<h3>¿Qué le pasa a Q, V, E y U? Depende del caso</h3>
<table class="tabla-simple tabla-comparar"><thead><tr><th>Al insertar el dieléctrico…</th><th>V constante (batería conectada)</th><th>Q constante (batería desconectada)</th></tr></thead><tbody>
<tr><td>Capacitancia C</td><td>× κ</td><td>× κ</td></tr>
<tr><td>Carga Q</td><td><b>× κ</b> (la batería aporta más)</td><td>igual</td></tr>
<tr><td>Voltaje V</td><td>igual</td><td><b>÷ κ</b></td></tr>
<tr><td>Campo E = V/d</td><td>igual</td><td>÷ κ</td></tr>
<tr><td>Energía U</td><td>× κ (½CV²)</td><td>÷ κ (Q²/2C)</td></tr></tbody></table>
{caja("cuidado", "", "<p>No basta con saber que \"C aumenta κ veces\". Siempre pregúntate primero: <b>¿la batería sigue conectada?</b> Eso decide qué se mantiene constante.</p>")}
{sim("capacitor", "Inserta el dieléctrico en los dos casos (batería conectada y desconectada) y compara qué cambia y qué se mantiene: carga, voltaje, campo y energía.")}
''', 10, "a predecir qué cambia al insertar un dieléctrico."),

        Leccion("l7", "Energía almacenada", "CDF", f'''
<p>Cargar un capacitor cuesta trabajo: cada nueva carga debe llevarse contra el voltaje que ya existe (que va creciendo de 0 a V). Sumando ese trabajo se obtiene la energía almacenada:</p>
{formula("formula-energia-capacitor", "Energía almacenada en un capacitor", r"U = \dfrac12 C V^2 = \dfrac12 Q V = \dfrac{Q^2}{2C}",
    "La energía guardada en el campo eléctrico del capacitor.",
    "Siempre. Elige la forma según lo que se mantiene constante: con V fijo usa ½CV²; con Q fija usa Q²/2C.",
    [("U", "Energía almacenada", "J"), ("C", "Capacitancia", "F"), ("V", "Voltaje entre placas", "V"), ("Q", "Carga de una placa", "C")],
    "J.",
    f"el capacitor de 44.27 pF a 12 V guarda U = ½(44.27 × 10⁻¹²)(12)² = {num(0.5 * C0 * 144, 4, 'J')} ≈ 3.19 nJ.")}
{caja("extra", "¿Por qué ½ y no QV?", "<p>Porque al principio el voltaje es 0 y al final V: en promedio, cada carga \"subió\" V/2. Gráficamente, U es el área del triángulo bajo la recta V(Q).</p>")}
{caja("extra", "La energía está en el campo", "<p>Para placas paralelas, U = ½ε₀E²·(Ad). El factor ½ε₀E² es la <b>densidad de energía</b> (J/m³): el campo eléctrico mismo almacena energía.</p>")}
{sim("capacitor-energia", "Observa la energía almacenada al cambiar el voltaje y al insertar el dieléctrico con la batería conectada o desconectada.")}
''', 8, "a calcular la energía almacenada en un capacitor."),

        Leccion("l8", "Ejercicios y aplicaciones", "EGH", f'''
{ejercicio_vivo("capacitor-placas", "Ejercicio 1 · Capacitor de placas paralelas", "Ejercicio de ejemplo")}
{ejercicio10("Ejercicio 2 · Dieléctrico con V constante y con Q constante", "Ejercicio de práctica (intermedio)",
    enunciado="<p>Un capacitor de placas paralelas (A = 100 cm², d = 2 mm, vacío) se carga con una batería de 12 V. Luego se llena el espacio con un dieléctrico de κ = 3.5. Calcula C, Q, V y U (a) si la batería sigue conectada y (b) si se desconectó antes de insertar el dieléctrico.</p>",
    datos=f"<p>{tx(r'A = 100\ \text{cm}^2,\ d = 2\ \text{mm},\ V_0 = 12\ \text{V},\ \kappa = 3.5')}</p>",
    incognita="<p>C, Q, V y U después de insertar el dieléctrico, en los dos casos.</p>",
    formula=TX(r"C_0 = \dfrac{\varepsilon_0A}{d},\quad C = \kappa C_0,\quad Q = CV,\quad U = \tfrac12 CV^2 = \dfrac{Q^2}{2C}"),
    justificacion="<p>La capacitancia depende solo de la geometría y el material, así que en ambos casos C = κC₀. Lo que cambia es la condición: (a) la batería fija V; (b) el capacitor aislado conserva Q.</p>",
    conversion=TX(r"A = 100\ \text{cm}^2 = 100\times10^{-4}\ \text{m}^2 = 0.01\ \text{m}^2,\qquad d = 2\ \text{mm} = 0.002\ \text{m}"),
    sustitucion=TX(r"C_0 = \dfrac{(8.854\times10^{-12})(0.01)}{0.002},\qquad C = (3.5)\,C_0"),
    operaciones=TX(r"C_0 = " + tnum(C0, 4) + r"\ \text{F},\quad C = " + tnum(KAP * C0, 4) + r"\ \text{F},\quad Q_0 = C_0V_0 = " + tnum(C0 * 12, 4) + r"\ \text{C}")
        + "<p><b>(a) V constante:</b></p>" + TX(r"Q = CV_0 = (" + tnum(KAP * C0, 4) + r")(12) = " + tnum(KAP * C0 * 12, 4) + r"\ \text{C},\quad U = \tfrac12 C V_0^2 = " + tnum(0.5 * KAP * C0 * 144, 4) + r"\ \text{J}")
        + "<p><b>(b) Q constante:</b></p>" + TX(r"Q = Q_0 = " + tnum(C0 * 12, 4) + r"\ \text{C},\quad V = \dfrac{Q_0}{C} = \dfrac{V_0}{\kappa} = " + tnum(12 / KAP, 3) + r"\ \text{V},\quad U = \dfrac{Q_0^2}{2C} = " + tnum(0.5 * C0 * 144 / KAP, 4) + r"\ \text{J}"),
    resultado="<table class='tabla-simple'><thead><tr><th></th><th>Antes</th><th>(a) V constante</th><th>(b) Q constante</th></tr></thead><tbody>"
        + f"<tr><td>C</td><td>44.27 pF</td><td>{num(KAP * C0 * 1e12, 4)} pF</td><td>{num(KAP * C0 * 1e12, 4)} pF</td></tr>"
        + f"<tr><td>Q</td><td>0.531 nC</td><td>{num(KAP * C0 * 12e9, 4)} nC</td><td>0.531 nC</td></tr>"
        + f"<tr><td>V</td><td>12 V</td><td>12 V</td><td>{num(12 / KAP, 3)} V</td></tr>"
        + f"<tr><td>U</td><td>3.187 nJ</td><td>{num(0.5 * KAP * C0 * 144e9, 4)} nJ</td><td>{num(0.5 * C0 * 144e9 / KAP, 3)} nJ</td></tr></tbody></table>",
    interpretacion="<p>Con la batería conectada, el dieléctrico permite guardar κ veces más carga y energía (la batería aporta la energía extra). Con el capacitor aislado, la carga no cambia, el voltaje cae κ veces y la energía también: el campo \"jala\" al dieléctrico hacia adentro y gasta esa energía en hacerlo. Compruébalo en el simulador de la lección 6.</p>")}
{sim("capacitor-placas,capacitor-voltaje,capacitor,capacitor-energia", "Todos los simuladores del capítulo en modo libre.", "libre", "cerrado", "Laboratorio de experimentación libre")}
{quiz("cap5-final", [
    dict(p="Si duplicas la separación entre las placas (batería conectada), la capacitancia…", opciones=[("se duplica", "C es inversamente proporcional a d."), ("se reduce a la mitad", ""), ("no cambia", "C depende de la geometría, y d es parte de ella.")], correcta=1,
         razon="C = ε₀A/d: al duplicar d, C se divide entre 2. Con V fijo, la carga también se reduce a la mitad."),
    dict(p="Duplicas el voltaje aplicado a un capacitor. ¿Qué pasa con C?", opciones=[("Se duplica", "Lo que se duplica es Q."), ("No cambia", ""), ("Se reduce a la mitad", "C no depende del voltaje.")], correcta=1,
         razon="C = Q/V es una propiedad del capacitor: al duplicar V, Q se duplica y el cociente no cambia."),
    dict(p="Insertas un dieléctrico con la batería DESCONECTADA. ¿Qué se mantiene constante?", opciones=[("El voltaje", "Sin batería, nada fija el voltaje."), ("La carga", ""), ("La energía", "La energía disminuye κ veces.")], correcta=1,
         razon="Con el capacitor aislado, la carga no tiene por dónde salir: Q constante. Como C aumenta κ veces, V = Q/C disminuye κ veces.", nivel="intermedio"),
    dict(p="Si duplicas el voltaje de un capacitor, la energía almacenada…", opciones=[("se duplica", "U depende de V²."), ("se cuadruplica", ""), ("no cambia", "Más voltaje, más energía.")], correcta=1,
         razon="U = ½CV²: con 2V, U se multiplica por 2² = 4."),
    dict(p="¿Por qué un dieléctrico aumenta la capacitancia?", opciones=[("Porque conduce la carga entre las placas", "Un dieléctrico es aislante: no conduce."), ("Porque se polariza y reduce el campo entre las placas", ""), ("Porque aumenta el área", "El área de las placas no cambia.")], correcta=1,
         razon="Las moléculas polarizadas crean un campo opuesto; con menos campo, el voltaje para la misma carga es menor, así que C = Q/V aumenta (κ veces).", nivel="intermedio"),
], titulo="Autoevaluación del capítulo 5")}
{laboratorio("capacitor", "Laboratorio de capacitores", "<h3>Qué hacer en el laboratorio</h3><p>Cambia el área y la separación de las placas (también puedes arrastrar la placa superior), conecta y desconecta la batería y observa la carga, el campo y la energía en los medidores.</p>")}
''', 18, "a resolver problemas completos de capacitores."),

        Leccion("resumen", "Resumen del capítulo y del libro", "I", f'''
<div class="resumen-capitulo">
<h3>Capítulo 5</h3>
<ul>
<li>{tx(r"C = Q/V")} (F); para placas paralelas {tx(r"C_0 = \varepsilon_0A/d")}; con dieléctrico {tx(r"C = \kappa C_0")}.</li>
<li>Entre las placas el campo es uniforme: {tx(r"E = V/d = \sigma/\varepsilon_0")}.</li>
<li>Batería conectada → V constante; desconectada → Q constante.</li>
<li>{tx(r"U = \tfrac12CV^2 = \tfrac12QV = Q^2/2C")}; densidad de energía {tx(r"u = \tfrac12\varepsilon_0E^2")}.</li>
</ul>
<h3>El hilo de todo el libro</h3>
<p><b>Coulomb</b> (fuerza entre cargas) → <b>campo</b> (fuerza por unidad de carga; sumas e integrales) → <b>Gauss</b> (atajo con simetría) → <b>potencial</b> (energía por unidad de carga) → <b>capacitores</b> (almacenar carga y energía). ¡Has recorrido toda la electrostática!</p>
</div>
''', 4, "", "Resumen"),
    ]

APLICACIONES = [
    ("Flash de la cámara", "la batería carga lentamente un capacitor durante unos segundos; al tomar la foto, el capacitor entrega su energía (U = ½CV²) en una milésima de segundo para encender la lámpara."),
    ("Desfibrilador", "almacena en un capacitor unos 150–200 J y los descarga a través del pecho del paciente en pocos milisegundos para reiniciar el ritmo del corazón."),
    ("Memoria RAM de las computadoras", "cada bit es un capacitor diminuto: cargado vale 1 y descargado vale 0. Como pierde carga poco a poco, la memoria lo vuelve a cargar miles de veces por segundo."),
    ("Teclas y pantallas táctiles", "al acercar el dedo o presionar una tecla cambia la separación o el material entre dos placas; el circuito detecta el cambio de capacitancia."),
    ("Micrófono de condensador", "el sonido mueve una membrana que es una de las placas; al cambiar la separación d cambia C = ε₀A/d y con ella el voltaje, que reproduce la forma de la onda sonora."),
]
