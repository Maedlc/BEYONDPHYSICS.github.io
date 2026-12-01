"""Capítulo 1 — Ley de Coulomb."""
from comunes import *
import diagramas as D

CAP = dict(
    clave="cap1", numero="1", titulo="Ley de Coulomb", url="capitulo-1.html",
    descripcion="Qué es la carga eléctrica, por qué los cuerpos cargados se atraen o se repelen y cómo calcular exactamente esa fuerza.",
    objetivos=[
        "Explicar qué es la carga eléctrica y de dónde viene (protones y electrones).",
        "Predecir si dos cargas se atraen o se repelen a partir de sus signos.",
        "Calcular la magnitud de la fuerza eléctrica con la ley de Coulomb, convirtiendo las unidades al SI.",
        "Explicar cómo cambia la fuerza al modificar las cargas o la distancia (proporcionalidad e inverso del cuadrado).",
        "Sumar fuerzas eléctricas de varias cargas como vectores (superposición).",
    ],
    previo="No necesitas saber nada de electricidad. Solo usaremos ideas de Física I: qué es una <b>fuerza</b> (se mide en newtons), que las fuerzas son <b>vectores</b> (tienen magnitud y dirección) y la <b>tercera ley de Newton</b> (acción y reacción). También repasaremos la notación científica: 10⁻⁶ = 0.000001.",
)

# Valores del ejercicio del material (se verifican con el simulador)
q1, q2, r = 4e-6, -2e-6, 0.30
F_mat = K * abs(q1 * q2) / r**2


def lecciones():
    L = []
    L.append(Leccion("l1", "Introducción a las cargas eléctricas", "BC", f'''
<p>¿Alguna vez frotaste un globo en tu cabello y después lo pegaste a la pared? ¿O sentiste un pequeño "toque" al tocar la manija de una puerta después de caminar sobre una alfombra? Detrás de esos fenómenos hay una propiedad de la materia llamada <b>carga eléctrica</b>.</p>
{caja("idea", "¿Qué es la carga eléctrica?", "<p>La carga eléctrica es una <b>propiedad</b> de las partículas (como la masa) que hace que se ejerzan fuerzas entre ellas. Hay dos tipos: <b>positiva (+)</b> y <b>negativa (−)</b>.</p>")}
<h3>¿De dónde viene la carga?</h3>
<p>Toda la materia está hecha de átomos. Cada átomo tiene un <b>núcleo</b> con protones (carga +) y neutrones (sin carga), y a su alrededor se mueven los <b>electrones</b> (carga −).</p>
{figura(D.atomo(), "Un átomo neutro tiene tantos protones como electrones: sus cargas se compensan.")}
<p>La carga de un protón y la de un electrón tienen exactamente el mismo valor, pero signo contrario. Ese valor se llama <b>carga elemental</b>:</p>
{TX(r"e = 1.602\times10^{-19}\ \text{C}")}
<p>La letra <b>C</b> es el <b>coulomb</b>, la unidad de carga del Sistema Internacional. Un coulomb es muchísima carga: equivale a unos 6.24 × 10¹⁸ electrones. Por eso en los ejercicios usaremos casi siempre submúltiplos:</p>
<table class="tabla-simple"><thead><tr><th>Prefijo</th><th>Símbolo</th><th>Equivale a</th></tr></thead><tbody>
<tr><td>micro</td><td>μC</td><td>10⁻⁶ C</td></tr><tr><td>nano</td><td>nC</td><td>10⁻⁹ C</td></tr><tr><td>pico</td><td>pC</td><td>10⁻¹² C</td></tr></tbody></table>
<h3>Dos reglas que nunca fallan</h3>
<ul>
<li><b>La carga se conserva.</b> No se crea ni se destruye: solo pasa de un cuerpo a otro. Si un globo gana electrones, tu cabello los pierde.</li>
<li><b>La carga está cuantizada.</b> Cualquier carga es un número entero de veces e: no existe "medio electrón".</li>
</ul>
{caja("ejemplo", "", "<p>Cuando frotas el globo con tu cabello, algunos electrones pasan del cabello al globo. El globo queda con carga <b>negativa</b> (le sobran electrones) y tu cabello con carga <b>positiva</b> (le faltan). Por eso después el cabello \"persigue\" al globo.</p>")}
{quiz("cap1-l1", [
    dict(p="Un cuerpo tiene carga negativa. ¿Qué le pasó?", opciones=[("Ganó protones", "Los protones están en el núcleo y no se mueven en la electrización."), ("Ganó electrones", ""), ("Perdió electrones", "Si perdiera electrones quedaría con carga positiva.")], correcta=1,
         razon="Un cuerpo neutro tiene igual número de protones y electrones. Si gana electrones, tiene más carga − que +; los protones no se transfieren al frotar."),
    dict(p="¿Cuántos coulombs son 5 μC?", opciones=[("5 × 10⁻³ C", "Ese sería el prefijo mili (m), no micro."), ("5 × 10⁻⁶ C", ""), ("5 × 10⁶ C", "El prefijo micro divide, no multiplica.")], correcta=1,
         razon="El prefijo micro (μ) significa 10⁻⁶: 5 μC = 5 × 10⁻⁶ C. Siempre hay que convertir a coulombs antes de usar las fórmulas."),
], titulo="Comprueba")}
''', 6, "qué es la carga, de dónde viene y en qué unidades se mide."))

    L.append(Leccion("l2", "Cargas positivas y negativas", "C", f'''
{caja("conexion", "", "<p>En la lección anterior viste que la carga viene de protones (+) y electrones (−). Ahora veremos cómo un objeto <b>se carga</b> y por qué algunos materiales conducen la carga y otros no.</p>")}
<p>Un objeto está <b>neutro</b> cuando tiene la misma cantidad de carga positiva que negativa. Se <b>carga</b> cuando gana o pierde electrones (los electrones son las partículas que se pueden mover; los protones están fijos en los núcleos).</p>
<div class="dos-columnas">
  <div class="tarjeta-concepto"><h4 style="color:#C8385E">Carga positiva (+)</h4><p>El objeto <b>perdió electrones</b>. Ejemplo: el cabello después de frotarlo con un globo; el vidrio frotado con seda.</p></div>
  <div class="tarjeta-concepto"><h4 style="color:#3E6FC4">Carga negativa (−)</h4><p>El objeto <b>ganó electrones</b>. Ejemplo: el globo frotado con el cabello; un peine de plástico frotado con lana.</p></div>
</div>
<h3>Tres formas de cargar un objeto</h3>
<ol>
<li><b>Frotamiento:</b> al frotar dos materiales distintos, uno le "arranca" electrones al otro. Quedan con cargas iguales y opuestas.</li>
<li><b>Contacto:</b> un objeto cargado toca a uno neutro y comparte con él parte de su carga (ambos quedan con el mismo signo).</li>
<li><b>Inducción:</b> se acerca un objeto cargado <i>sin tocar</i>; las cargas del otro objeto se reacomodan (las opuestas se acercan). Si se conecta a tierra en ese momento, queda cargado con signo contrario.</li>
</ol>
<h3>Conductores y aislantes</h3>
<p>En los <b>conductores</b> (metales, el cuerpo humano, el agua con sales) algunos electrones se mueven libremente. En los <b>aislantes</b> (plástico, vidrio, goma, aire seco) los electrones están atados a sus átomos y la carga se queda donde se depositó.</p>
{caja("ejemplo", "", "<p>Los cables tienen el centro de cobre (conductor) para que circulen los electrones y un forro de plástico (aislante) para que la carga no pase a tu mano.</p>")}
{caja("cuidado", "", "<p>Decir que un cuerpo \"tiene carga positiva\" <b>no</b> significa que ganó protones. Significa que <b>perdió electrones</b>.</p>")}
{quiz("cap1-l2", [
    dict(p="Tocas una esfera metálica cargada negativamente con otra esfera metálica neutra. ¿Con qué signo queda la segunda?", opciones=[("Positiva", "Eso pasaría por inducción con conexión a tierra, no por contacto."), ("Negativa", ""), ("Sigue neutra", "Al tocarse, los electrones en exceso se reparten entre ambas.")], correcta=1,
         razon="En la carga por contacto, los electrones sobrantes de la primera esfera se reparten entre las dos, así que ambas quedan negativas."),
], titulo="Comprueba")}
''', 5, "cómo se carga un objeto y la diferencia entre conductores y aislantes."))

    L.append(Leccion("l3", "Atracción y repulsión eléctrica", "C", f'''
<p>La regla más importante de la electrostática cabe en una línea:</p>
{caja("idea", "Regla de los signos", "<p><b>Cargas del mismo signo se repelen. Cargas de signo opuesto se atraen.</b></p>")}
{figura(D.atraccion_repulsion(), "Las flechas verdes son las fuerzas que siente cada carga. Siempre aparecen en pares iguales y opuestos.")}
<h3>Siempre en pareja</h3>
<p>Si la carga A empuja a la carga B, entonces B empuja a A con <b>la misma fuerza</b> en sentido contrario. Es la <b>tercera ley de Newton</b>: no importa que una carga sea más grande que la otra; las dos fuerzas tienen la misma magnitud.</p>
{caja("ejemplo", "", "<p>Un peine cargado atrae trocitos de papel <i>neutros</i>. ¿Cómo, si el papel no tiene carga? El peine reacomoda las cargas del papel (inducción): las de signo contrario quedan un poco más cerca del peine que las del mismo signo. Como la fuerza es más intensa a menor distancia, gana la atracción.</p>")}
{caja("extra", "¿Y la gravedad?", "<p>La gravedad solo atrae. La fuerza eléctrica puede atraer <b>o</b> repeler. Por eso los objetos grandes suelen ser neutros: las atracciones y repulsiones de sus muchísimas cargas se compensan.</p>")}
{quiz("cap1-l3", [
    dict(p="Dos globos frotados con el mismo pañuelo cuelgan juntos. ¿Qué pasa?", opciones=[("Se atraen", "Para atraerse necesitarían cargas de signo opuesto."), ("Se repelen", ""), ("No interactúan", "Están cargados, así que sí hay fuerza eléctrica.")], correcta=1,
         razon="Ambos globos ganaron electrones del mismo pañuelo: tienen carga del mismo signo (negativa) y se repelen."),
    dict(p="La carga A (+8 μC) y la carga B (+2 μC) se repelen. ¿Cuál siente mayor fuerza?", opciones=[("A, porque tiene más carga", "La fuerza depende del producto de ambas cargas y es la misma para las dos."), ("B, porque tiene menos carga", "Una carga pequeña no siente más fuerza; lo que pasa es que se movería más si tuviera menos masa."), ("Ambas sienten la misma", "")], correcta=2,
         razon="Por la tercera ley de Newton, las fuerzas de interacción son iguales en magnitud y opuestas en dirección, sin importar el tamaño de las cargas.", nivel="intermedio"),
], titulo="Comprueba")}
''', 5, "cuándo las cargas se atraen y cuándo se repelen."))

    L.append(Leccion("l4", "Concepto de fuerza electrostática", "C", f'''
{caja("conexion", "", "<p>Ya sabes <b>si</b> dos cargas se atraen o se repelen. Ahora la pregunta es <b>con cuánta fuerza</b> y <b>en qué dirección</b>.</p>")}
<p>La <b>fuerza electrostática</b> es la fuerza que ejercen entre sí dos cargas <b>en reposo</b>. Tiene tres características:</p>
<ol>
<li><b>Actúa a distancia:</b> no hace falta que las cargas se toquen.</li>
<li><b>Es un vector:</b> tiene magnitud (cuántos newtons) y dirección. La dirección está sobre la <b>recta que une las dos cargas</b>.</li>
<li><b>Depende de dos cosas:</b> de cuánta carga hay y de qué tan lejos están.</li>
</ol>
<h3>¿Cómo depende de las cargas y de la distancia?</h3>
<p>Los experimentos (Charles-Augustin de Coulomb los hizo en 1785 con una balanza de torsión) muestran que:</p>
<ul>
<li>Si una de las cargas se <b>duplica</b>, la fuerza se <b>duplica</b>. La fuerza es proporcional al producto {tx(r"q_1 q_2")}.</li>
<li>Si la distancia se <b>duplica</b>, la fuerza se reduce a la <b>cuarta parte</b>. La fuerza es proporcional a {tx(r"1/r^2")} (ley del <b>inverso del cuadrado</b>).</li>
</ul>
{caja("ejemplo", "¿Por qué \"al cuadrado\"?", "<p>Piensa en una lámpara: su luz se reparte sobre esferas cada vez más grandes. A doble distancia, la misma luz cubre un área 4 veces mayor (el área de una esfera es 4πr²), así que ilumina 4 veces menos. La influencia eléctrica de una carga se \"diluye\" de la misma manera.</p>")}
{caja("historia", "", "<p>Coulomb colgó una barra de un hilo muy fino y midió cuánto se torcía el hilo cuando acercaba esferas cargadas. Así comprobó la dependencia 1/r², la misma forma que la ley de gravitación de Newton.</p>")}
''', 5, "qué es la fuerza electrostática y de qué depende."))

    L.append(Leccion("l5", "Ley de Coulomb", "CD", f'''
<p>Todo lo anterior se resume en una sola ecuación, la <b>ley de Coulomb</b>:</p>
{caja("idea", "Ley de Coulomb", TX(r"F = k\,\dfrac{|q_1\,q_2|}{r^2}") + "<p>La magnitud de la fuerza entre dos cargas puntuales es proporcional al producto de sus cargas e inversamente proporcional al cuadrado de la distancia que las separa.</p>")}
<p>La <b>constante de Coulomb</b> {tx("k")} hace que las unidades den newtons. En este curso usamos:</p>
{TX(r"k = 8.99\times10^{9}\ \dfrac{\text{N}\cdot\text{m}^2}{\text{C}^2} \qquad\text{también se escribe}\qquad k=\dfrac{1}{4\pi\varepsilon_0},\ \ \varepsilon_0 = 8.854\times10^{-12}\ \dfrac{\text{C}^2}{\text{N}\cdot\text{m}^2}")}
{caja("extra", "¿Qué es ε₀?", "<p>ε₀ es la <b>permitividad del vacío</b>: mide cómo \"deja pasar\" el vacío la influencia eléctrica. La usaremos mucho en la ley de Gauss y en capacitores. Fíjate: 1/(4π·8.854 × 10⁻¹²) = 8.988 × 10⁹, que redondeamos a 8.99 × 10⁹.</p>")}
<h3>¿Por qué el valor absoluto?</h3>
<p>La fórmula da la <b>magnitud</b> (siempre positiva). El signo de las cargas lo usamos aparte, solo para decidir el <b>sentido</b>: signos iguales → repulsión; signos opuestos → atracción.</p>
<h3>¿Qué tan fuerte es la fuerza eléctrica?</h3>
<p>Entre dos protones, la fuerza eléctrica es unas <b>1.24 × 10³⁶ veces</b> mayor que la gravitatoria. La gravedad solo domina a gran escala porque los cuerpos grandes son prácticamente neutros.</p>
{caja("extra", "Forma vectorial (para cuando necesites la dirección)", TX(r"\vec{F}_{12} = k\,\dfrac{q_1\,q_2}{r^2}\,\hat{r}_{12}") + "<p>Aquí <b>sí</b> se usan los signos: r̂₁₂ es un vector de longitud 1 que apunta de q₁ hacia q₂. Si q₁q₂ &gt; 0, la fuerza sobre q₂ apunta alejándose de q₁ (repulsión); si q₁q₂ &lt; 0, apunta hacia q₁ (atracción).</p>")}
''', 6, "la ley de Coulomb y el significado de la constante k."))

    L.append(Leccion("l6", "Explicación de la fórmula y sus variables", "D", f'''
{formula("formula-coulomb", "Ley de Coulomb", r"F = k\,\dfrac{|q_1\,q_2|}{r^2}",
    "La magnitud de la fuerza eléctrica que una carga puntual ejerce sobre otra (y viceversa: es la misma).",
    "Cuando las cargas se pueden considerar <b>puntuales</b> (su tamaño es pequeño frente a la distancia que las separa) y están <b>en reposo</b>. Para cuerpos grandes o cargas repartidas se divide en trozos pequeños (capítulo 2.2).",
    [("F", "Magnitud de la fuerza eléctrica", "N (newton)"), ("k", "Constante de Coulomb = 8.99 × 10⁹", "N·m²/C²"), ("q_1,\\ q_2", "Valores de las cargas (se usa su valor absoluto)", "C (coulomb)"), ("r", "Distancia entre los centros de las cargas", "m (metro)")],
    "newtons (N). Comprobación: (N·m²/C²)·C·C / m² = N.",
    f"dos cargas de 1 μC separadas 1 m se repelen con F = (8.99 × 10⁹)(10⁻⁶)(10⁻⁶)/1² = {num(K * 1e-12)} N ≈ 9 mN.")}
<h3>Antes de sustituir: convierte al SI</h3>
<table class="tabla-simple"><thead><tr><th>Si te dan…</th><th>Multiplica por</th><th>Ejemplo</th></tr></thead><tbody>
<tr><td>μC</td><td>10⁻⁶</td><td>4 μC = 4 × 10⁻⁶ C</td></tr><tr><td>nC</td><td>10⁻⁹</td><td>3 nC = 3 × 10⁻⁹ C</td></tr>
<tr><td>cm</td><td>10⁻²</td><td>30 cm = 0.30 m</td></tr><tr><td>mm</td><td>10⁻³</td><td>5 mm = 0.005 m</td></tr></tbody></table>
<h3>Razonar con proporciones (sin calculadora)</h3>
<table class="tabla-simple"><thead><tr><th>Si cambias…</th><th>La fuerza…</th><th>Porque…</th></tr></thead><tbody>
<tr><td>q₁ al doble</td><td>se duplica (×2)</td><td>F ∝ q₁</td></tr><tr><td>q₁ y q₂ al doble</td><td>se cuadruplica (×4)</td><td>F ∝ q₁q₂</td></tr>
<tr><td>r al doble</td><td>se divide entre 4</td><td>F ∝ 1/r²</td></tr><tr><td>r a la mitad</td><td>se multiplica por 4</td><td>(1/2)² = 1/4 en el denominador</td></tr>
<tr><td>r al triple</td><td>se divide entre 9</td><td>3² = 9</td></tr></tbody></table>
<h3>Varias cargas: superposición de fuerzas</h3>
<p>Si sobre una carga actúan varias otras, se calcula la fuerza de <b>cada una por separado</b> (como si las demás no existieran) y luego se <b>suman como vectores</b>:</p>
{TX(r"\vec{F}_{\text{total}} = \vec{F}_1 + \vec{F}_2 + \vec{F}_3 + \dots")}
{caja("cuidado", "", "<p>No sumes magnitudes de fuerzas que apuntan en direcciones distintas. Primero asigna un sentido (+ o −) a cada fuerza, o descompón en componentes x e y.</p>")}
''', 7, "a leer y aplicar la fórmula sin errores de unidades ni de signos."))

    F2 = K * 3e-9 * 5e-9 / 0.04**2
    F13, F23 = K * 2e-6 * 1e-6 / 0.2**2, K * 3e-6 * 1e-6 / 0.3**2
    L.append(Leccion("l7", "Ejercicios resueltos", "E", f'''
<p>Estudia cada ejercicio parte por parte. Fíjate en <b>por qué</b> se hace cada paso, no solo en las operaciones.</p>
{ejercicio10("Ejercicio 1 · Fuerza entre dos cargas puntuales", "Ejercicio del material",
    enunciado="<p>Dos cargas puntuales, q₁ = +4 μC y q₂ = −2 μC, están separadas 0.30 m. Calcula la fuerza eléctrica entre ellas e indica si es de atracción o de repulsión.</p>",
    datos=f"<p>{tx(r'q_1 = +4\ \mu\text{C}')}, {tx(r'q_2 = -2\ \mu\text{C}')}, {tx(r'r = 0.30\ \text{m}')}, {tx(r'k = 8.99\times10^{9}\ \text{N·m}^2/\text{C}^2')}</p>".replace("N·m", r"N}\cdot\text{m"),
    incognita="<p>La magnitud de la fuerza F (en N) y su tipo (atracción o repulsión).</p>",
    formula=TX(r"F = k\,\dfrac{|q_1 q_2|}{r^2}"),
    justificacion="<p>Las cargas son puntuales y están en reposo: es exactamente la situación de la ley de Coulomb.</p>",
    conversion=TX(r"q_1 = 4\ \mu\text{C} = 4\times10^{-6}\ \text{C},\qquad q_2 = -2\ \mu\text{C} = -2\times10^{-6}\ \text{C}") + "<p>La distancia ya está en metros.</p>",
    sustitucion=TX(r"F = (8.99\times10^{9})\,\dfrac{|(4\times10^{-6})(-2\times10^{-6})|}{(0.30)^2}"),
    operaciones="<p>Numerador: el producto de las cargas en valor absoluto y luego por k. Denominador: la distancia al cuadrado.</p>" + TX(r"|q_1q_2| = 8\times10^{-12}\ \text{C}^2,\quad k|q_1q_2| = 7.192\times10^{-2}\ \text{N·m}^2,\quad r^2 = 0.09\ \text{m}^2".replace("N·m", r"N}\cdot\text{m")) + TX(r"F = \dfrac{7.192\times10^{-2}}{0.09}"),
    resultado=TX(r"\boxed{F \approx " + tnum(F_mat) + r"\ \text{N}}") + "<p>Fuerza de <b>atracción</b>.</p>",
    interpretacion="<p>Las cargas tienen signos opuestos, por eso se atraen: q₂ es jalada hacia q₁ y q₁ hacia q₂, ambas con 0.799 N (tercera ley de Newton). Es una fuerza comparable al peso de un objeto de unos 80 g, ¡producida por cargas de millonésimas de coulomb!</p>")}

{ejercicio10("Ejercicio 2 · Practica la conversión de unidades", "Ejercicio de práctica",
    enunciado="<p>Dos esferas pequeñas con cargas q₁ = +3 nC y q₂ = +5 nC están separadas 4 cm. ¿Qué fuerza se ejercen?</p>",
    datos=f"<p>{tx(r'q_1 = 3\ \text{nC}')}, {tx(r'q_2 = 5\ \text{nC}')}, {tx(r'r = 4\ \text{cm}')}</p>",
    incognita="<p>La magnitud de la fuerza y su tipo.</p>",
    formula=TX(r"F = k\,\dfrac{|q_1 q_2|}{r^2}"),
    justificacion="<p>Esferas pequeñas frente a 4 cm → se tratan como cargas puntuales.</p>",
    conversion=TX(r"q_1 = 3\times10^{-9}\ \text{C},\quad q_2 = 5\times10^{-9}\ \text{C},\quad r = 4\ \text{cm} = 0.04\ \text{m}") + caja("cuidado", "", "<p>Olvidar pasar los centímetros a metros es el error más común: daría una fuerza 10 000 veces menor.</p>"),
    sustitucion=TX(r"F = (8.99\times10^{9})\,\dfrac{(3\times10^{-9})(5\times10^{-9})}{(0.04)^2}"),
    operaciones=TX(r"F = \dfrac{(8.99\times10^{9})(1.5\times10^{-17})}{1.6\times10^{-3}} = \dfrac{1.3485\times10^{-7}}{1.6\times10^{-3}}"),
    resultado=TX(r"\boxed{F \approx " + tnum(F2) + r"\ \text{N}}") + "<p>Fuerza de <b>repulsión</b>.</p>",
    interpretacion="<p>Las dos cargas son positivas y se repelen. La fuerza es pequeña (≈ 0.08 mN) porque las cargas son de nanocoulombs.</p>")}

{ejercicio10("Ejercicio 3 · Superposición: tres cargas en línea", "Ejercicio de práctica (intermedio)",
    enunciado="<p>Sobre el eje x hay tres cargas: q₁ = +2 μC en x = 0, q₃ = −1 μC en x = 0.20 m y q₂ = +3 μC en x = 0.50 m. Calcula la fuerza neta sobre q₃.</p>",
    datos=f"<p>{tx(r'q_1 = +2\ \mu\text{C},\ x_1=0')}; {tx(r'q_3 = -1\ \mu\text{C},\ x_3=0.20\ \text{m}')}; {tx(r'q_2 = +3\ \mu\text{C},\ x_2=0.50\ \text{m}')}</p>",
    incognita="<p>La fuerza neta sobre q₃ (magnitud y sentido).</p>",
    formula=TX(r"\vec{F}_3 = \vec{F}_{13} + \vec{F}_{23},\qquad F_{i3} = k\,\dfrac{|q_i\,q_3|}{r_{i3}^2}"),
    justificacion="<p>Principio de superposición: cada carga actúa sobre q₃ como si la otra no existiera; luego se suman los vectores. Como todo está sobre el eje x, basta con asignar signo + (derecha) o − (izquierda).</p>",
    conversion=TX(r"q_1 = 2\times10^{-6}\,\text{C},\ q_2 = 3\times10^{-6}\,\text{C},\ q_3 = -1\times10^{-6}\,\text{C};\quad r_{13} = 0.20\,\text{m},\ r_{23} = 0.30\,\text{m}"),
    sustitucion=TX(r"F_{13} = \dfrac{(8.99\times10^{9})(2\times10^{-6})(1\times10^{-6})}{(0.20)^2},\qquad F_{23} = \dfrac{(8.99\times10^{9})(3\times10^{-6})(1\times10^{-6})}{(0.30)^2}"),
    operaciones=TX(r"F_{13} = " + tnum(F13, 4) + r"\ \text{N}\ (\text{hacia } q_1:\ -x),\qquad F_{23} = " + tnum(F23, 4) + r"\ \text{N}\ (\text{hacia } q_2:\ +x)") + "<p>q₃ es negativa y ambas son positivas: q₃ es <b>atraída</b> por las dos, una hacia la izquierda y otra hacia la derecha.</p>" + TX(r"F_{3,x} = -" + tnum(F13, 4) + " + " + tnum(F23, 4)),
    resultado=TX(r"\boxed{\vec{F}_3 \approx -" + tnum(F13 - F23) + r"\,\hat{i}\ \text{N}}") + "<p>0.150 N hacia la izquierda (hacia q₁).</p>",
    interpretacion="<p>Aunque q₂ tiene más carga, está más lejos: su atracción (0.300 N) es menor que la de q₁ (0.450 N), porque la distancia está al cuadrado. Gana q₁.</p>")}
''', 12, "a resolver problemas de Coulomb con el procedimiento completo."))

    L.append(Leccion("l8", "Simulación interactiva de la ley de Coulomb", "FG", f'''
{caja("conexion", "", "<p>Ya conoces la ley de Coulomb y resolviste el ejercicio del material. Ahora vas a <b>verla funcionar</b>.</p>")}
{sim("coulomb", "Ahora que conoces cómo interactúan las cargas eléctricas, vamos a comprobarlo. En la siguiente simulación podrás modificar sus valores y observar cómo cambia la fuerza. Empieza en <b>Aprendizaje guiado</b>: te pediremos que hagas un cambio, que predigas el resultado y luego te explicaremos lo que ocurrió. Después pasa a <b>Experimentación libre</b>.", "guiado", "cerrado")}
{caja("idea", "Qué deberías haber observado", "<ul><li>Las dos flechas de fuerza siempre tienen el mismo tamaño (3.ª ley de Newton).</li><li>Al duplicar r, F se divide entre 4.</li><li>El signo de las cargas cambia el sentido (atracción/repulsión), no la magnitud.</li></ul>")}
''', 10, "a usar el simulador en modo guiado y libre."))

    L.append(Leccion("l9", "Actividades de práctica y autoevaluación", "GH", f'''
<h3>Retos de experimentación libre</h3>
<p>Vuelve al simulador de la lección 8 (modo <b>Experimentación libre</b>) e intenta resolver estos retos. Primero calcula en papel, luego comprueba.</p>
<ol class="retos">
<li>¿A qué distancia deben estar q₁ = +4 μC y q₂ = −2 μC para que la fuerza sea 0.2 N? <details><summary>Ver respuesta</summary><p>{tx(r"r = \sqrt{k|q_1q_2|/F} = \sqrt{0.07192/0.2} \approx 0.60\ \text{m}")}: el doble de 0.30 m, porque la fuerza es la cuarta parte.</p></details></li>
<li>Con r = 0.30 m, ¿qué valor de q₂ da una fuerza de repulsión de 1.2 N? <details><summary>Ver respuesta</summary><p>{tx(r"|q_2| = Fr^2/(k q_1) = (1.2)(0.09)/(8.99\times10^9\cdot4\times10^{-6}) \approx 3\ \mu\text{C}")}, positiva para que haya repulsión.</p></details></li>
<li>Encuentra dos combinaciones distintas de cargas y distancia que den <b>la misma</b> fuerza que el ejercicio original. ¿Qué tienen en común? <details><summary>Ver respuesta</summary><p>Todas cumplen |q₁q₂|/r² = 8.89 × 10⁻¹¹ C²/m². Por ejemplo, duplicar q₁ y multiplicar r por √2.</p></details></li>
</ol>
{quiz("cap1-final", [
    dict(p="¿Qué sucede cuando dos cargas tienen el mismo signo?", opciones=[("Se atraen", "La atracción ocurre entre signos opuestos."), ("Se repelen", ""), ("No se ejercen fuerza", "Toda pareja de cargas (no nulas) interactúa.")], correcta=1,
         razon="Cargas del mismo signo se repelen. En la ley de Coulomb vectorial, q₁q₂ > 0 da una fuerza que apunta alejándose de la otra carga."),
    dict(p="¿Cómo cambia la fuerza si la distancia entre dos cargas aumenta al triple?", opciones=[("Se reduce a 1/3", "Eso sería si F dependiera de 1/r, pero depende de 1/r²."), ("Se reduce a 1/9", ""), ("Aumenta 9 veces", "Más distancia significa menos fuerza.")], correcta=1,
         razon="F ∝ 1/r². Si r → 3r, entonces r² → 9r² y la fuerza se divide entre 9."),
    dict(p="Si duplicas ambas cargas y también duplicas la distancia, la fuerza…", opciones=[("Se cuadruplica", "Olvidaste el efecto de la distancia."), ("Se reduce a la cuarta parte", "Olvidaste el efecto de las cargas."), ("No cambia", "")], correcta=2,
         razon="Las cargas multiplican la fuerza por 2·2 = 4 y la distancia la divide entre 2² = 4. El efecto neto es ×1: no cambia.", nivel="intermedio"),
    dict(p="Convierte y calcula: dos cargas de 1 μC separadas 10 cm. ¿Cuál es la fuerza?", opciones=[("0.899 N", ""), ("8.99 × 10⁻³ N", "Ese resultado corresponde a r = 1 m, no a 0.1 m."), ("899 N", "Revisa la conversión de μC: 1 μC = 10⁻⁶ C.")], correcta=0,
         razon="F = (8.99 × 10⁹)(10⁻⁶)(10⁻⁶)/(0.1)² = 8.99 × 10⁻³ / 0.01 = 0.899 N. Hay que pasar 10 cm a 0.1 m.", nivel="intermedio"),
    dict(p="Una carga de 2 μC y otra de 8 μC se repelen. ¿Cuál de las dos siente más fuerza?", opciones=[("La de 8 μC", "La fuerza depende del producto de ambas, que es el mismo para las dos."), ("La de 2 μC", "Sentiría más aceleración solo si su masa fuera menor, pero la fuerza es igual."), ("Las dos sienten la misma", "")], correcta=2,
         razon="Tercera ley de Newton: la fuerza que A ejerce sobre B es igual en magnitud y opuesta a la que B ejerce sobre A."),
    dict(p="Una carga negativa está entre dos positivas iguales, exactamente en el punto medio. ¿Cuál es la fuerza neta sobre ella?", opciones=[("Hacia la derecha", "Las dos atracciones son iguales."), ("Cero", ""), ("Hacia la izquierda", "Las dos atracciones son iguales.")], correcta=1,
         razon="Cada positiva la atrae con la misma fuerza (misma carga y misma distancia) pero en sentidos opuestos: los vectores se cancelan (superposición).", nivel="intermedio"),
], titulo="Autoevaluación del capítulo 1")}
{laboratorio("coulomb", "Ley de Coulomb", "<h3>Qué hacer en el laboratorio</h3><p>Cambia q₁ y q₂, arrastra una de las cargas sobre la regla y observa las flechas de fuerza. Comprueba que al duplicar la distancia la fuerza se reduce a la cuarta parte y que las dos fuerzas siempre son iguales y opuestas.</p>")}
''', 12, "a comprobar lo aprendido y a experimentar por tu cuenta."))

    L.append(Leccion("resumen", "Resumen del capítulo", "I", f'''
<div class="resumen-capitulo">
<h3>Conceptos clave</h3>
<ul>
<li>La <b>carga eléctrica</b> es una propiedad de la materia; hay cargas positivas (protones) y negativas (electrones). Se mide en coulombs (C) y se conserva.</li>
<li>Un objeto se carga al <b>ganar</b> (−) o <b>perder</b> (+) electrones, por frotamiento, contacto o inducción.</li>
<li>Cargas iguales se <b>repelen</b>; opuestas se <b>atraen</b>. Las fuerzas aparecen en pares iguales y opuestos.</li>
<li>La fuerza es <b>proporcional al producto de las cargas</b> e <b>inversamente proporcional al cuadrado de la distancia</b>.</li>
<li>Con varias cargas, las fuerzas se suman como <b>vectores</b> (superposición).</li>
</ul>
<h3>Fórmulas</h3>
<table class="tabla-simple"><tbody>
<tr><td>Ley de Coulomb (magnitud)</td><td>{tx(r"F = k\dfrac{|q_1q_2|}{r^2}")}</td></tr>
<tr><td>Forma vectorial</td><td>{tx(r"\vec F_{12} = k\dfrac{q_1q_2}{r^2}\hat r_{12}")}</td></tr>
<tr><td>Constantes</td><td>{tx(r"k = 8.99\times10^{9}\ \text{N}\cdot\text{m}^2/\text{C}^2 = \dfrac{1}{4\pi\varepsilon_0}")}</td></tr>
<tr><td>Superposición</td><td>{tx(r"\vec F_{\text{total}} = \sum_i \vec F_i")}</td></tr>
</tbody></table>
<h3>Lo que viene</h3>
<p>En el capítulo 2 daremos un paso clave: en lugar de hablar de la fuerza entre dos cargas, hablaremos del <b>campo eléctrico</b> que una carga crea a su alrededor, aunque no haya otra carga para sentirlo.</p>
</div>
''', 4, "", "Resumen"))
    return L

APLICACIONES = [
    ("Impresoras láser y fotocopiadoras", "un rayo láser deja zonas con carga en un tambor; las partículas de tóner, cargadas con signo opuesto, son atraídas solo a esas zonas y luego se pasan al papel. Es atracción de Coulomb dibujando cada letra."),
    ("Pintura electrostática de carros y electrodomésticos", "la pistola carga las gotas de pintura y la carrocería se conecta a tierra; las gotas son atraídas incluso hacia las partes que no están de frente, y se desperdicia mucha menos pintura que con un aerosol común."),
    ("Filtros de chimeneas (precipitadores electrostáticos)", "en plantas eléctricas y cementeras se carga el humo al pasar por alambres a alto voltaje; las partículas de ceniza cargadas son atraídas a placas metálicas y retiradas antes de salir al aire."),
    ("Mascarillas N95", "su capa filtrante está hecha de fibras con carga eléctrica permanente; atraen y retienen partículas más pequeñas que los huecos entre fibras, que de otro modo pasarían."),
    ("Pulseras antiestáticas en electrónica", "al reparar una computadora, la carga acumulada en el cuerpo puede saltar y dañar un chip; la pulsera conectada a tierra descarga el cuerpo de forma continua."),
]
