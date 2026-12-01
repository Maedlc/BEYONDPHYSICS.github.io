"""Capítulo 4 — Potencial eléctrico."""
from comunes import *
import diagramas as D
import math

CAP = dict(
    clave="cap4", numero="4", titulo="Potencial eléctrico", url="capitulo-4.html",
    descripcion="La energía de las cargas: energía potencial, potencial, voltaje, equipotenciales y su relación con el campo eléctrico.",
    objetivos=[
        "Explicar la energía potencial eléctrica y calcularla para dos cargas puntuales.",
        "Distinguir potencial (V), energía potencial (U) y diferencia de potencial (voltaje).",
        "Calcular el potencial de una o varias cargas puntuales como suma de escalares.",
        "Relacionar el campo con el potencial (E = −∇V) e interpretar las equipotenciales.",
        "Usar la conservación de la energía para predecir el movimiento de una carga.",
    ],
    previo="Necesitas el campo eléctrico (capítulo 2) y, de Física I, las ideas de trabajo, energía cinética, energía potencial y conservación de la energía.",
)

U_ej = K * 4e-6 * (-2e-6) / 0.3
v_prot = math.sqrt(2 * 1.602e-19 * 1000 / 1.673e-27)
V1, V2 = K * 3e-9 / 0.5, K * (-2e-9) / 0.3


def lecciones():
    return [
        Leccion("l1", "Qué es el potencial eléctrico", "BC", f'''
{caja("conexion", "", "<p>Hasta ahora describimos las cargas con <b>vectores</b> (fuerza y campo). En este capítulo usaremos <b>energía</b>, que es un número sin dirección. Muchos problemas se vuelven más fáciles.</p>")}
<p>Recuerda la gravedad: una pelota en lo alto de una colina tiene energía potencial y, si la sueltas, rueda hacia abajo. La <b>altura</b> de cada punto nos dice cuánta energía tendría <b>cada kilogramo</b> allí.</p>
{figura(D.colina(), "El potencial eléctrico es como la altura de una colina: una carga positiva \"rueda\" de potencial alto a potencial bajo.")}
{caja("idea", "Definición", "<p>El <b>potencial eléctrico</b> V en un punto es la energía potencial eléctrica <b>por unidad de carga</b> que tendría una carga de prueba en ese punto:</p>" + TX(r"V = \dfrac{U}{q_0}") + "<p>Su unidad es el <b>voltio</b>: 1 V = 1 J/C.</p>")}
<ul><li>El potencial es un <b>escalar</b>: tiene valor y signo, pero no dirección. ¡No hay componentes!</li>
<li>Como el campo, es una propiedad del <b>lugar</b>: depende de las cargas fuente, no de la carga de prueba.</li>
<li>Las cargas positivas se mueven espontáneamente hacia potenciales <b>menores</b>; las negativas, hacia potenciales <b>mayores</b>.</li></ul>
''', 6, "qué es el potencial y por qué es útil."),

        Leccion("l2", "Energía potencial eléctrica", "CD", f'''
<p>Cuando la fuerza eléctrica mueve una carga, hace <b>trabajo</b>. Ese trabajo sale de una reserva de energía: la <b>energía potencial eléctrica</b> U. Como la fuerza eléctrica es <b>conservativa</b> (como la gravedad), se cumple:</p>
{TX(r"W_{\text{eléctrico}} = -\Delta U,\qquad K + U = \text{constante}")}
{formula("formula-energia", "Energía potencial de dos cargas puntuales", r"U = k\,\dfrac{q_1\,q_2}{r}",
    "La energía almacenada en la interacción de dos cargas separadas r (tomando U = 0 cuando están infinitamente lejos).",
    "Para pares de cargas puntuales. Con varias cargas, se suma U de cada par.",
    [("U", "Energía potencial eléctrica (con signo)", "J"), ("q_1,\\ q_2", "Cargas, CON su signo", "C"), ("r", "Distancia entre ellas", "m")],
    "J (joules).",
    f"las cargas del capítulo 1 (+4 μC y −2 μC a 0.30 m) tienen U = (8.99 × 10⁹)(4 × 10⁻⁶)(−2 × 10⁻⁶)/0.30 = {num(U_ej, 3, 'J')}.")}
{caja("idea", "¿Qué significa el signo de U?", "<ul><li><b>U &gt; 0</b> (cargas del mismo signo): hubo que hacer trabajo para acercarlas; si las sueltas, se separan y ganan energía cinética.</li><li><b>U &lt; 0</b> (signos opuestos): están \"ligadas\"; habría que hacer trabajo para separarlas.</li></ul>")}
{caja("cuidado", "", "<p>Aquí <b>no</b> se usa valor absoluto: el signo de las cargas es esencial. Y la distancia va a la primera potencia (1/r), no al cuadrado.</p>")}
''', 7, "a calcular la energía de un par de cargas."),

        Leccion("l3", "Diferencia de potencial", "CD", f'''
<p>En la práctica nos interesa la <b>diferencia</b> de potencial entre dos puntos (igual que en una montaña importa cuánto subes, no la altura absoluta):</p>
{formula("formula-diferencia", "Diferencia de potencial y trabajo", r"\Delta V = V_B - V_A = \dfrac{\Delta U}{q_0},\qquad W_{A\to B} = -q_0\,\Delta V",
    "Cuánto cambia la energía de cada coulomb al ir de A a B, y el trabajo que hace el campo sobre la carga en ese recorrido.",
    "Para calcular trabajo, energía ganada o perdida, y velocidades de cargas aceleradas.",
    [(r"\Delta V", "Diferencia de potencial", "V"), (r"q_0", "Carga que se mueve (con signo)", "C"), ("W", "Trabajo hecho por el campo", "J")],
    "V (voltios) para ΔV; J para el trabajo.",
    "un electrón (q = −1.602 × 10⁻¹⁹ C) va de un punto a 0 V a otro a +100 V: W = −qΔV = +1.602 × 10⁻¹⁷ J. El campo le da esa energía cinética.")}
{caja("extra", "Campo uniforme", "<p>Si el campo es uniforme (por ejemplo, entre las placas de un capacitor) y te mueves una distancia d en la dirección del campo:</p>" + TX(r"\Delta V = -E\,d") + "<p>El potencial <b>disminuye</b> en el sentido del campo.</p>")}
''', 6, "a relacionar diferencia de potencial, trabajo y energía."),

        Leccion("l4", "Voltaje", "C", f'''
<p>"Voltaje" es el nombre cotidiano de la <b>diferencia de potencial</b>. Cuando decimos que una pila es de 1.5 V, significa que entre sus terminales hay ΔV = 1.5 V: cada coulomb que pasa por ella gana 1.5 J.</p>
<table class="tabla-simple"><thead><tr><th>Situación</th><th>Voltaje aproximado</th></tr></thead><tbody>
<tr><td>Pila AA</td><td>1.5 V</td></tr><tr><td>Batería de celular</td><td>3.7 V</td></tr><tr><td>Batería de carro</td><td>12 V</td></tr>
<tr><td>Tomacorriente doméstico</td><td>110–120 V (alterna)</td></tr><tr><td>Rayo</td><td>cientos de millones de V</td></tr></tbody></table>
{caja("idea", "El electronvoltio (eV)", "<p>Es la energía que gana un electrón al atravesar 1 V: 1 eV = 1.602 × 10⁻¹⁹ J. Es la unidad natural en física atómica.</p>")}
{caja("ejemplo", "", "<p>Una batería no \"contiene electrones\" para gastar: funciona como una <b>bomba</b> que sube las cargas a un potencial mayor. Luego, al recorrer el circuito, las cargas \"bajan\" y entregan energía a la lámpara o al motor.</p>")}
''', 4, "qué significa el voltaje en la vida diaria."),

        Leccion("l5", "Potencial generado por cargas puntuales", "CDF", f'''
<p>Dividiendo la energía de dos cargas {tx(r"U = kqq_0/r")} entre la carga de prueba q₀ obtenemos el potencial de una carga puntual:</p>
{formula("formula-potencial-puntual", "Potencial de una carga puntual", r"V = k\,\dfrac{q}{r}",
    "El potencial a una distancia r de una carga puntual q (con V = 0 en el infinito).",
    "Para cargas puntuales o fuera de esferas con carga uniforme.",
    [("V", "Potencial (con signo)", "V"), ("q", "Carga fuente, CON su signo", "C"), ("r", "Distancia de la carga al punto", "m")],
    "V (voltios).",
    f"una carga de +5 nC produce a 1 m un potencial V = (8.99 × 10⁹)(5 × 10⁻⁹)/1 = {num(K * 5e-9, 4, 'V')}; a 2 m, la mitad.")}
<table class="tabla-simple"><thead><tr><th></th><th>Campo</th><th>Potencial</th></tr></thead><tbody>
<tr><td>Fórmula</td><td>{tx(r"E = k|q|/r^2")}</td><td>{tx(r"V = kq/r")}</td></tr><tr><td>Tipo</td><td>Vector</td><td>Escalar (con signo)</td></tr>
<tr><td>Disminuye como</td><td>1/r²</td><td>1/r</td></tr><tr><td>Unidad</td><td>N/C = V/m</td><td>V = J/C</td></tr></tbody></table>
{sim("potencial-puntual", "El fondo de color es un \"mapa de alturas\" del potencial: rojo = positivo, azul = negativo. Mueve el punto P y compara cómo cambian V y |E| al alejarte de la carga.")}
''', 8, "a calcular el potencial de una carga puntual."),

        Leccion("l6", "Principio de superposición del potencial", "CDF", f'''
<p>El potencial de varias cargas es la suma de los potenciales de cada una. Pero, a diferencia del campo, ¡es una suma de <b>números</b>, no de vectores!</p>
{TX(r"V_P = \sum_i k\,\dfrac{q_i}{r_i} = k\left(\dfrac{q_1}{r_1} + \dfrac{q_2}{r_2} + \dots\right)")}
{caja("idea", "La gran ventaja", "<p>No hay que descomponer en x e y ni preocuparse por direcciones: solo distancias y signos. Por eso muchas veces conviene calcular V primero y luego obtener E a partir de V (lección 7).</p>")}
{caja("ejemplo", "Un ejemplo rápido", f"<p>q₁ = +3 nC en (0, 0) y q₂ = −2 nC en (0.4, 0) m. En P = (0.4, 0.3) m: r₁ = 0.5 m y r₂ = 0.3 m. V = {num(V1, 4, 'V')} + ({num(V2, 4, 'V')}) = {num(V1 + V2, 3, 'V')}.</p>")}
{sim("potencial-cargas", "Dos cargas de signos opuestos. La línea oscura es la equipotencial V = 0. Mueve P y comprueba que el potencial total es la suma (con signo) de los dos aportes.")}
''', 8, "a sumar potenciales de varias cargas."),

        Leccion("l7", "Relación entre campo y potencial", "CDF", f'''
<p>Si el potencial es la "altura", el campo es la "pendiente": apunta hacia donde el potencial <b>baja más rápido</b>, y es más intenso donde el potencial cambia más rápido.</p>
{formula("formula-gradiente", "Campo a partir del potencial", r"E_x = -\dfrac{\partial V}{\partial x},\quad E_y = -\dfrac{\partial V}{\partial y}\qquad\Longleftrightarrow\qquad \vec E = -\nabla V",
    "El campo es menos la \"pendiente\" (gradiente) del potencial.",
    "Para obtener E cuando conoces V(x, y). En un campo uniforme se reduce a E = ΔV/d.",
    [(r"\vec E", "Campo eléctrico", "N/C = V/m"), ("V", "Potencial", "V"), (r"\nabla V", "Gradiente: cuánto y hacia dónde aumenta V", "V/m")],
    "V/m, que es lo mismo que N/C.",
    "entre dos placas separadas 2 mm con 12 V, el campo es E = 12/0.002 = 6000 V/m, apuntando de la placa de mayor potencial a la de menor.")}
{caja("extra", "Y al revés", "<p>Si conoces E, el potencial se obtiene integrando: " + tx(r"\Delta V = -\int_A^B \vec E\cdot d\vec s") + ". Para una carga puntual esta integral da exactamente V = kq/r.</p>")}
{sim("campo-potencial", "Los vectores de campo aparecen sobre el mapa de potencial. Comprueba que siempre apuntan \"cuesta abajo\" (de rojo a azul) y que el simulador obtiene el mismo E con Coulomb y con −∇V.")}
''', 8, "cómo se relacionan el campo y el potencial."),

        Leccion("l8", "Superficies equipotenciales", "CF", f'''
<p>Una <b>superficie equipotencial</b> está formada por todos los puntos que tienen el mismo potencial. En un dibujo plano se ven como curvas (como las curvas de nivel de un mapa topográfico).</p>
{figura(D.equipotenciales(), "Equipotenciales (rojo) y líneas de campo (morado) de una carga puntual.")}
<h3>Propiedades</h3>
<ol><li>El campo es <b>perpendicular</b> a las equipotenciales en cada punto.</li>
<li>Mover una carga sobre una equipotencial <b>no requiere trabajo</b> (ΔV = 0 → W = 0).</li>
<li>Donde las equipotenciales están <b>más juntas</b>, el campo es <b>más intenso</b>.</li>
<li>Dos equipotenciales distintas nunca se cruzan.</li>
<li>La superficie de un conductor en equilibrio es una equipotencial.</li></ol>
{sim("equipotenciales", "Dos cargas iguales. Observa la forma de las equipotenciales y cómo las líneas de campo las cortan en ángulo recto. Busca el punto donde E = 0 pero V ≠ 0.")}
''', 7, "qué son las equipotenciales y sus propiedades."),

        Leccion("l9", "Ejercicios y aplicaciones", "EFGH", f'''
{ejercicio_vivo("potencial-puntual", "Ejercicio 1 · Potencial de una carga puntual", "Ejercicio de ejemplo")}
{ejercicio10("Ejercicio 2 · Protón acelerado por un voltaje", "Ejercicio de práctica (intermedio)",
    enunciado="<p>Un protón parte del reposo y atraviesa una diferencia de potencial de 1000 V (de mayor a menor potencial). ¿Qué rapidez adquiere?</p>",
    datos=f"<p>{tx(r'q = +1.602\times10^{-19}\ \text{C},\ m = 1.673\times10^{-27}\ \text{kg},\ |\Delta V| = 1000\ \text{V},\ v_0 = 0')}</p>",
    incognita="<p>La rapidez final v del protón.</p>",
    formula=TX(r"K_f - K_i = -q\,\Delta V\quad\Rightarrow\quad \tfrac12 m v^2 = q\,|\Delta V|"),
    justificacion="<p>La fuerza eléctrica es conservativa: la energía potencial que pierde el protón (q|ΔV|) se convierte en energía cinética. No necesitamos conocer el campo ni la trayectoria.</p>",
    conversion="<p>Todos los datos ya están en el SI.</p>",
    sustitucion=TX(r"v = \sqrt{\dfrac{2q|\Delta V|}{m}} = \sqrt{\dfrac{2(1.602\times10^{-19})(1000)}{1.673\times10^{-27}}}"),
    operaciones=TX(r"\dfrac{3.204\times10^{-16}}{1.673\times10^{-27}} = 1.915\times10^{11}\ \text{m}^2/\text{s}^2"),
    resultado=TX(r"\boxed{v \approx " + tnum(v_prot) + r"\ \text{m/s}}"),
    interpretacion="<p>Unos 440 km/s con solo 1000 V: las partículas cargadas se aceleran con facilidad porque su masa es diminuta. Así funcionan los aceleradores y los antiguos televisores de tubo.</p>")}
{sim("movimiento", "Aplicación: una carga de prueba suelta cerca de dos cargas fijas. Pulsa ▶ para ver su movimiento y comprueba que la energía K + U se mantiene constante (el método numérico es de Verlet; la variación que verás es el pequeño error de cálculo).", "guiado", "cerrado", "Aplicación: movimiento y conservación de la energía")}
{sim("potencial-puntual,potencial-cargas,campo-potencial,equipotenciales,movimiento", "Todos los simuladores del capítulo en modo libre.", "libre", "cerrado", "Laboratorio de experimentación libre")}
{quiz("cap4-final", [
    dict(p="¿En qué se diferencian el potencial V y el campo E?", opciones=[("V es un vector y E un escalar", "Es al revés."), ("V es un escalar (energía por carga) y E un vector (fuerza por carga)", ""), ("Son lo mismo con distinta unidad", "Están relacionados (E = −∇V), pero no son lo mismo.")], correcta=1,
         razon="V = U/q₀ es energía por unidad de carga (escalar, en voltios); E = F/q₀ es fuerza por unidad de carga (vector, en N/C)."),
    dict(p="Si te alejas al doble de distancia de una carga puntual, el potencial…", opciones=[("se reduce a la mitad", ""), ("se reduce a la cuarta parte", "Eso le pasa al campo (1/r²)."), ("no cambia", "Sí cambia: V = kq/r.")], correcta=0,
         razon="V = kq/r depende de 1/r: al duplicar r, V se divide entre 2."),
    dict(p="En el punto medio entre +q y −q (iguales), ¿cuánto valen V y E?", opciones=[("V = 0 y E = 0", "Los campos apuntan en el mismo sentido y se suman."), ("V = 0 y E ≠ 0", ""), ("V ≠ 0 y E = 0", "Eso pasa entre dos cargas IGUALES del mismo signo.")], correcta=1,
         razon="Los potenciales kq/r y −kq/r se cancelan (escalares), pero los campos apuntan ambos hacia la carga negativa y se suman (vectores).", nivel="intermedio"),
    dict(p="¿Qué trabajo hace el campo al mover una carga a lo largo de una equipotencial?", opciones=[("Positivo", "No cambia la energía potencial."), ("Cero", ""), ("Depende de la carga", "Con ΔV = 0, W = −qΔV = 0 para cualquier q.")], correcta=1,
         razon="W = −qΔV y en una equipotencial ΔV = 0. Por eso el campo siempre es perpendicular a las equipotenciales."),
    dict(p="Un electrón se suelta en reposo en una región con potencial variable. ¿Hacia dónde se moverá?", opciones=[("Hacia potenciales menores", "Eso hacen las cargas positivas."), ("Hacia potenciales mayores", ""), ("No se mueve", "Si hay campo, hay fuerza.")], correcta=1,
         razon="U = qV; con q < 0, U disminuye cuando V aumenta. La carga se mueve espontáneamente hacia donde su energía potencial baja: potenciales mayores.", nivel="intermedio"),
], titulo="Autoevaluación del capítulo 4")}
{laboratorio("cargas-campos", "Cargas y campos", "<h3>Qué hacer en el laboratorio</h3><p>Coloca algunas cargas, activa \"Voltaje\" y \"Medidor de voltaje\", mueve el medidor y pulsa \"Trazar equipotencial\". Comprueba que las equipotenciales son perpendiculares al campo.</p>")}
''', 18, "a resolver problemas de potencial y energía."),

        Leccion("resumen", "Resumen del capítulo", "I", f'''
<div class="resumen-capitulo">
<ul>
<li>{tx(r"U = kq_1q_2/r")} (J, con signo). La fuerza eléctrica es conservativa: {tx(r"K+U")} constante.</li>
<li>{tx(r"V = U/q_0")} (V = J/C); de una carga puntual {tx(r"V = kq/r")}; de varias, {tx(r"V = \sum kq_i/r_i")} (suma de escalares).</li>
<li>Voltaje = diferencia de potencial; trabajo del campo {tx(r"W = -q\Delta V")}; en campo uniforme {tx(r"\Delta V = -Ed")}.</li>
<li>{tx(r"\vec E = -\nabla V")}: el campo apunta hacia donde V disminuye y es perpendicular a las equipotenciales.</li>
<li>Las cargas + van hacia V menor; las − hacia V mayor.</li>
</ul>
<p>En el capítulo 5 usaremos todo esto para entender cómo se <b>almacena</b> carga y energía: el <b>capacitor</b>.</p>
</div>
''', 3, "", "Resumen"),
    ]

APLICACIONES = [
    ("Baterías y pilas", "una pila AA mantiene 1.5 V entre sus terminales y la batería de un celular unos 3.7 V: cada coulomb que circula recibe 1.5 J o 3.7 J de energía."),
    ("Instalación eléctrica de la casa", "en República Dominicana los tomacorrientes entregan unos 110–120 V; el voltaje indica cuánta energía entrega cada coulomb a un abanico, una nevera o un cargador."),
    ("Pájaros sobre cables de alta tensión", "el pájaro toca un solo cable: sus dos patas están prácticamente al mismo potencial (ΔV ≈ 0), así que por su cuerpo casi no circula corriente. El peligro aparece si toca a la vez dos cables, o un cable y el poste."),
    ("Rayos X en el dentista", "el tubo acelera electrones con unos 60 000–70 000 V; cada electrón gana una energía qΔV de unos 60–70 keV, que se convierte en rayos X al chocar contra un metal."),
]
