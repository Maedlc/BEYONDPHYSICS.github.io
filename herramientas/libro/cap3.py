"""Capítulo 3 — Ley de Gauss."""
from comunes import *
import diagramas as D
import math

CAP = dict(
    clave="cap3", numero="3", titulo="Ley de Gauss", url="capitulo-3.html",
    descripcion="Una forma distinta y muy poderosa de calcular el campo eléctrico: contar cuánto campo \"sale\" de una superficie cerrada.",
    objetivos=[
        "Explicar qué es el flujo eléctrico y calcularlo para un campo uniforme (Φ = EA cos θ).",
        "Reconocer superficies cerradas y elegir superficies gaussianas adecuadas.",
        "Enunciar e interpretar la ley de Gauss: el flujo neto depende solo de la carga encerrada.",
        "Calcular el campo de distribuciones con simetría esférica, cilíndrica y plana.",
        "Decidir cuándo conviene la ley de Gauss y cuándo hay que integrar directamente.",
    ],
    previo="Necesitas el campo eléctrico (capítulo 2), en especial las densidades λ, σ y ρ del tema 2.2, y el producto punto de vectores (A·B = AB cos θ).",
)

E_dentro = K * 5e-6 * 0.5
E_lin = 2e-6 / (2 * math.pi * EPS0 * 0.5)
E_lam = 3e-6 / (2 * EPS0)


def lecciones():
    return [
        Leccion("l1", "Introducción al flujo eléctrico", "BCDF", f'''
{caja("conexion", "", "<p>En el capítulo 2 calculamos el campo sumando o integrando los aportes de cada carga. Funciona siempre, pero las integrales pueden ser largas. La ley de Gauss es un <b>atajo</b> que se basa en una nueva idea: el <b>flujo</b>.</p>")}
<p>Imagina que sostienes un aro bajo la lluvia. La cantidad de agua que pasa por el aro depende de tres cosas: cuánto llueve, el tamaño del aro y cómo lo inclinas. Si lo pones horizontal, pasa mucha agua; si lo pones vertical (de canto), casi nada.</p>
<p>El <b>flujo eléctrico</b> Φ mide lo mismo para el campo eléctrico: "cuánto campo atraviesa" una superficie. Visualmente, es proporcional al <b>número de líneas de campo</b> que la cruzan.</p>
{figura(D.flujo_angulo(), "Campo uniforme atravesando una superficie inclinada. n̂ es el vector normal (perpendicular a la superficie).")}
{formula("formula-flujo", "Flujo de un campo uniforme a través de una superficie plana", r"\Phi_E = \vec E\cdot\vec A = E\,A\cos\theta",
    "Cuánto campo atraviesa la superficie. A cos θ es el área \"de frente\" al campo.",
    "Cuando el campo es uniforme y la superficie es plana. En general se suma sobre trozos pequeños: Φ = ∫ E·dA.",
    [(r"\Phi_E", "Flujo eléctrico", "N·m²/C"), ("E", "Magnitud del campo", "N/C"), ("A", "Área de la superficie", "m²"), (r"\theta", "Ángulo entre E y la normal n̂", "° o rad")],
    "N·m²/C.",
    "E = 500 N/C, A = 2 m², θ = 30°: Φ = (500)(2)cos 30° = 866 N·m²/C.")}
{sim("flujo-plano", "Vas a inclinar una superficie dentro de un campo uniforme y contar cuántas líneas la atraviesan. Observa cuándo el flujo es máximo, cuándo es cero y cuándo se vuelve negativo.")}
''', 10, "qué es el flujo eléctrico y cómo depende del ángulo."),

        Leccion("l2", "Concepto de superficie cerrada", "C", f'''
<p>Una <b>superficie cerrada</b> encierra completamente un volumen: tiene un "adentro" y un "afuera". Una esfera, un cubo o una lata cerrada lo son; una hoja o un cilindro sin tapas, no.</p>
<p>En una superficie cerrada, la normal n̂ se elige siempre <b>hacia afuera</b>. Así:</p>
<ul><li>Donde el campo <b>sale</b>, el flujo es positivo.</li><li>Donde el campo <b>entra</b>, el flujo es negativo.</li>
<li>El <b>flujo neto</b> es la suma de todo: {tx(r"\Phi_E = \oint \vec E\cdot d\vec A")} (el círculo en la integral indica superficie cerrada).</li></ul>
{figura(D.superficie_cerrada(), "Izquierda: la carga está dentro y todas las líneas salen. Derecha: la carga está fuera; las líneas que entran también salen.")}
{caja("ejemplo", "", "<p>Piensa en una habitación con gente: si nadie entra ni sale, el \"flujo neto\" de personas es cero aunque mucha gente pase por la puerta de entrada y de salida. Solo hay flujo neto si dentro hay una \"fuente\" (alguien que llega por otra vía) o un \"sumidero\".</p>")}
''', 5, "qué es una superficie cerrada y el signo del flujo."),

        Leccion("l3", "Superficies gaussianas", "C", f'''
<p>Una <b>superficie gaussiana</b> es una superficie cerrada <b>imaginaria</b> que elegimos nosotros para aplicar la ley de Gauss. No es un objeto real: es una herramienta de cálculo.</p>
{figura(D.gaussianas(), "Las tres superficies gaussianas más usadas, cada una adaptada a una simetría.")}
{caja("idea", "Cómo elegirla", "<p>La elegimos para que, en cada parte de la superficie, se cumpla una de estas dos condiciones:</p><ol><li>E es <b>perpendicular</b> a la superficie y tiene el <b>mismo valor</b> en toda esa parte → el flujo es simplemente E·A.</li><li>E es <b>paralelo</b> a la superficie → no hay flujo por esa parte (cos 90° = 0).</li></ol>")}
<p>Así la integral {tx(r"\oint\vec E\cdot d\vec A")} se convierte en una multiplicación y podemos <b>despejar E</b>.</p>
''', 4, "a elegir la superficie gaussiana adecuada."),

        Leccion("l4", "Ley de Gauss", "CDF", f'''
<p>Para una carga puntual q en el centro de una esfera de radio r, el campo es perpendicular a la esfera y vale lo mismo en toda ella ({tx(r"E = kq/r^2")}). El flujo es:</p>
{TX(r"\Phi_E = E\cdot(4\pi r^2) = \dfrac{kq}{r^2}\,4\pi r^2 = 4\pi k\,q = \dfrac{q}{\varepsilon_0}")}
<p>¡El radio desapareció! El flujo no depende del tamaño de la esfera. Y se puede demostrar que tampoco depende de su forma ni de dónde esté la carga, mientras esté dentro. Este es el contenido de la ley de Gauss:</p>
{formula("formula-gauss", "Ley de Gauss", r"\Phi_E = \oint \vec{E}\cdot d\vec{A} = \dfrac{Q_{\text{enc}}}{\varepsilon_0}",
    "El flujo eléctrico neto a través de CUALQUIER superficie cerrada es igual a la carga neta encerrada dividida entre ε₀.",
    "Siempre es válida. Para despejar E es útil solo cuando hay mucha simetría (esférica, cilíndrica o plana).",
    [(r"\oint\vec E\cdot d\vec A", "Flujo neto a través de la superficie cerrada", "N·m²/C"), (r"Q_{\text{enc}}", "Carga neta dentro de la superficie (con signo)", "C"), (r"\varepsilon_0", "Permitividad del vacío = 8.854 × 10⁻¹²", "C²/(N·m²)")],
    "N·m²/C.",
    f"una carga de 5 nC dentro de cualquier superficie cerrada produce Φ = 5 × 10⁻⁹ / 8.854 × 10⁻¹² = {num(5e-9 / EPS0, 3, 'N·m²/C')}.")}
{caja("extra", "¿Por qué el flujo no depende del radio?", "<p>Al agrandar la esfera, el campo disminuye como 1/r² pero el área crece como r². Un efecto compensa exactamente al otro. Por eso la ley de Gauss y la ley de Coulomb (1/r²) son dos caras de la misma física.</p>")}
{sim("gauss-puntual", "Vas a comprobar que el flujo no cambia al agrandar la superficie ni al mover la carga dentro de ella. El simulador calcula el flujo de dos formas: con la ley de Gauss y sumando E·dA sobre la superficie.")}
''', 10, "la ley de Gauss y por qué funciona."),

        Leccion("l5", "Carga encerrada", "CF", f'''
<p>En la ley de Gauss solo cuenta la carga <b>dentro</b> de la superficie: {tx(r"Q_{\text{enc}}")}. Las cargas de afuera producen campo en la superficie, pero su flujo neto es cero: todo lo que entra, sale.</p>
<h3>Cómo calcular la carga encerrada</h3>
<ul><li>Cargas puntuales: suma (con signo) solo las que están dentro.</li>
<li>Distribución continua: {tx(r"Q_{\text{enc}} = \lambda\,\ell")} (línea), {tx(r"\sigma A")} (superficie) o {tx(r"\rho\,V_{\text{enc}}")} (volumen).</li></ul>
{caja("cuidado", "", "<p>Flujo neto cero <b>no</b> significa que el campo sea cero en la superficie. Significa que entra tanto campo como sale.</p>")}
{sim("gauss-carga-fuera", "Ahora la carga empieza fuera de la superficie. Comprueba que el flujo neto es cero y observa qué pasa exactamente cuando la carga cruza la superficie.")}
''', 7, "qué cuenta como carga encerrada y qué no."),

        Leccion("l6", "Simetría esférica", "CDF", f'''
<p>Una esfera aislante de radio R tiene una carga Q repartida uniformemente en su volumen. Por simetría, el campo es <b>radial</b> y depende solo de la distancia r al centro. Usamos una esfera gaussiana de radio r:</p>
{TX(r"\oint\vec E\cdot d\vec A = E\,(4\pi r^2)")}
<div class="dos-columnas">
<div class="tarjeta-concepto"><h4>Fuera (r ≥ R)</h4><p>Se encierra toda la carga: {tx(r"Q_{\text{enc}} = Q")}</p>{TX(r"E = \dfrac{Q}{4\pi\varepsilon_0 r^2} = \dfrac{kQ}{r^2}")}<p>¡Igual que una carga puntual en el centro!</p></div>
<div class="tarjeta-concepto"><h4>Dentro (r &lt; R)</h4><p>Solo se encierra la fracción del volumen: {tx(r"Q_{\text{enc}} = Q\,(r/R)^3")}</p>{TX(r"E = \dfrac{kQ\,r}{R^3}")}<p>Crece linealmente con r.</p></div>
</div>
{caja("extra", "Esfera conductora", "<p>En un conductor en equilibrio la carga se va a la superficie y <b>E = 0 dentro</b>. Fuera, el campo es igual: kQ/r².</p>")}
{sim("gauss-esfera", "Arrastra el radio de la superficie gaussiana dentro y fuera de la esfera cargada. Observa la gráfica E(r): sube en línea recta dentro y baja como 1/r² fuera.")}
''', 9, "el campo de una esfera cargada, dentro y fuera."),

        Leccion("l7", "Simetría cilíndrica", "CDF", f'''
<p>Una línea muy larga con densidad λ. Por simetría, E apunta alejándose de la línea (radialmente) y depende solo de la distancia r. Usamos un <b>cilindro coaxial</b> de radio r y largo ℓ:</p>
<ul><li>Tapas: E es paralelo a ellas → flujo 0.</li><li>Superficie lateral (área 2πrℓ): E perpendicular y constante → flujo E·2πrℓ.</li><li>Carga encerrada: λℓ.</li></ul>
{TX(r"E\,(2\pi r\ell) = \dfrac{\lambda\ell}{\varepsilon_0}\quad\Rightarrow\quad E = \dfrac{\lambda}{2\pi\varepsilon_0 r} = \dfrac{2k\lambda}{r}")}
{caja("conexion", "", "<p>Es el mismo resultado de la \"barra muy larga\" del tema 2.2, pero ¡sin integrar! El largo ℓ del cilindro se cancela.</p>")}
{sim("gauss-linea", "Cambia el radio y el largo del cilindro gaussiano. Comprueba que el campo no depende del largo y que disminuye como 1/r.")}
''', 8, "el campo de una línea infinita con Gauss."),

        Leccion("l8", "Simetría plana", "CDF", f'''
<p>Una lámina muy grande con densidad σ. El campo es perpendicular a la lámina, apunta hacia afuera a ambos lados y tiene el mismo valor a la misma distancia. Usamos una <b>caja (o cilindro) que atraviesa la lámina</b> con tapas de área A:</p>
<ul><li>Lados: E paralelo → flujo 0.</li><li>Dos tapas: flujo E·A cada una → 2EA.</li><li>Carga encerrada: σA.</li></ul>
{TX(r"2EA = \dfrac{\sigma A}{\varepsilon_0}\quad\Rightarrow\quad E = \dfrac{\sigma}{2\varepsilon_0}")}
{caja("idea", "Un resultado sorprendente", "<p>El campo de un plano infinito <b>no depende de la distancia</b>. Es uniforme. Dos placas con cargas opuestas producen E = σ/ε₀ entre ellas y casi cero afuera: es el <b>capacitor de placas paralelas</b> del capítulo 5.</p>")}
{sim("gauss-lamina", "Aleja el punto P de la lámina y observa que el campo no cambia. Cambia la densidad σ y el área de las tapas.")}
''', 8, "el campo de un plano infinito con Gauss."),

        Leccion("l9", "Ejercicios resueltos y cuándo usar Gauss", "E", f'''
<h3>¿Gauss o integración directa?</h3>
<table class="tabla-simple"><thead><tr><th>Usa la ley de Gauss cuando…</th><th>Integra directamente cuando…</th></tr></thead><tbody>
<tr><td>Hay simetría esférica, cilíndrica (línea infinita) o plana (plano infinito).</td><td>El objeto es finito y sin esa simetría: barra finita, anillo, disco, varias barras.</td></tr>
<tr><td>Puedes encontrar una superficie donde E sea constante y perpendicular (o paralelo).</td><td>E cambia de dirección o de magnitud sobre cualquier superficie que elijas.</td></tr>
<tr><td>Ejemplos: esfera, cascarón, cilindro largo, plano grande, conductores.</td><td>Ejemplos: los ejercicios de barras y anillo del tema 2.2.</td></tr></tbody></table>
{caja("cuidado", "", "<p>La ley de Gauss <b>siempre</b> es cierta, pero solo permite <b>despejar E</b> cuando hay simetría. Una barra finita no tiene simetría cilíndrica completa (sus extremos la rompen): por eso en el tema 2.2 hubo que integrar.</p>")}
{ejercicio_vivo("gauss-esfera", "Ejercicio 1 · Esfera aislante: campo fuera", "Ejercicio de ejemplo")}
{ejercicio10("Ejercicio 2 · Esfera aislante: campo dentro", "Ejercicio de práctica",
    enunciado="<p>La misma esfera aislante (R = 1 m, Q = +5 μC uniforme). Calcula el campo a r = 0.5 m del centro.</p>",
    datos=f"<p>{tx(r'R = 1\ \text{m},\ Q = 5\ \mu\text{C},\ r = 0.5\ \text{m}\ (r<R)')}</p>",
    incognita="<p>El campo E a 0.5 m del centro (dentro de la esfera).</p>",
    formula=TX(r"\oint\vec E\cdot d\vec A = \dfrac{Q_{\text{enc}}}{\varepsilon_0},\qquad Q_{\text{enc}} = Q\left(\dfrac{r}{R}\right)^3"),
    justificacion="<p>Simetría esférica: con una esfera gaussiana de radio r, E es radial y constante sobre ella. Como r &lt; R, solo se encierra la carga del volumen interior (proporcional a r³).</p>",
    conversion=TX(r"Q = 5\times10^{-6}\ \text{C}"),
    sustitucion=TX(r"E\,(4\pi r^2) = \dfrac{Q\,(r/R)^3}{\varepsilon_0}\ \Rightarrow\ E = \dfrac{kQr}{R^3} = \dfrac{(8.99\times10^{9})(5\times10^{-6})(0.5)}{(1)^3}"),
    operaciones=TX(r"Q_{\text{enc}} = (5\times10^{-6})(0.5)^3 = 6.25\times10^{-7}\ \text{C};\qquad kQr = 2.2475\times10^{4}"),
    resultado=TX(r"\boxed{E \approx " + tnum(E_dentro) + r"\ \text{N/C}}") + "<p>Radial, hacia afuera.</p>",
    interpretacion="<p>Es la mitad del campo en la superficie (kQ/R² = 4.50 × 10⁴ N/C), porque dentro E crece linealmente con r. La carga de afuera de la esfera gaussiana no contribuye al flujo.</p>")}
{ejercicio_vivo("gauss-linea", "Ejercicio 3 · Línea infinita", "Ejercicio de ejemplo")}
{ejercicio10("Ejercicio 4 · Lámina infinita", "Ejercicio de práctica",
    enunciado="<p>Una lámina muy grande tiene σ = +3 μC/m². Calcula el campo a 0.6 m y a 2 m de ella.</p>",
    datos=f"<p>{tx(r'\sigma = 3\ \mu\text{C/m}^2,\ h_1 = 0.6\ \text{m},\ h_2 = 2\ \text{m}')}</p>",
    incognita="<p>El campo E a ambas distancias.</p>",
    formula=TX(r"E = \dfrac{\sigma}{2\varepsilon_0}"),
    justificacion="<p>Simetría plana: la caja gaussiana solo tiene flujo por las dos tapas (2EA) y encierra σA. El resultado no depende de h.</p>",
    conversion=TX(r"\sigma = 3\times10^{-6}\ \text{C/m}^2"),
    sustitucion=TX(r"E = \dfrac{3\times10^{-6}}{2\,(8.854\times10^{-12})}"),
    operaciones=TX(r"E = \dfrac{3\times10^{-6}}{1.7708\times10^{-11}}"),
    resultado=TX(r"\boxed{E \approx " + tnum(E_lam) + r"\ \text{N/C}\ \text{en ambos puntos}}"),
    interpretacion="<p>El campo es el mismo a 0.6 m y a 2 m: una lámina infinita produce un campo uniforme. En la realidad, esto vale mientras la distancia sea pequeña comparada con el tamaño de la lámina.</p>")}
''', 15, "a resolver problemas con Gauss y a decidir cuándo usarla."),

        Leccion("l10", "Simulaciones interactivas", "GH", f'''
{sim("flujo-plano,gauss-puntual,gauss-carga-fuera,gauss-esfera,gauss-linea,gauss-lamina", "Laboratorio libre del capítulo 3. Todas las simulaciones de flujo y de las tres simetrías.", "libre", "cerrado", "Laboratorio de experimentación libre")}
{quiz("cap3-final", [
    dict(p="¿Cuándo conviene utilizar la ley de Gauss para calcular E?", opciones=[("Siempre, es más fácil que integrar", "Siempre es válida, pero solo sirve para despejar E con simetría."), ("Cuando la distribución tiene simetría esférica, cilíndrica o plana", ""), ("Solo con cargas puntuales", "Funciona con cualquier distribución simétrica, no solo puntuales.")], correcta=1,
         razon="Con simetría se puede elegir una superficie gaussiana donde E es constante y perpendicular (o paralelo), y la integral se convierte en E·A. Sin simetría, hay que integrar directamente."),
    dict(p="Una carga de 2 nC está dentro de un cubo. Si duplicas el tamaño del cubo, el flujo…", opciones=[("se duplica", "El flujo no depende del tamaño de la superficie."), ("no cambia", ""), ("se reduce a la cuarta parte", "Eso le pasaría al campo en un punto, no al flujo total.")], correcta=1,
         razon="Φ = Q_enc/ε₀ depende solo de la carga encerrada, que sigue siendo 2 nC."),
    dict(p="Una superficie cerrada no encierra carga pero hay cargas afuera. ¿Qué es cierto?", opciones=[("E = 0 en toda la superficie", "Las cargas externas sí producen campo en la superficie."), ("El flujo neto es cero", ""), ("El flujo neto es negativo", "Entra tanto como sale.")], correcta=1,
         razon="Q_enc = 0, así que Φ = 0. Las líneas de las cargas externas entran por un lado y salen por otro."),
    dict(p="¿Cómo varía el campo de una línea infinita con la distancia?", opciones=[("1/r²", "Eso es para cargas puntuales o esferas."), ("1/r", ""), ("No varía", "Eso es para un plano infinito.")], correcta=1,
         razon="E = λ/(2πε₀r): el área lateral del cilindro gaussiano crece como r (no r²), así que E ∝ 1/r.", nivel="intermedio"),
    dict(p="Dentro de una esfera conductora cargada en equilibrio, el campo es…", opciones=[("kQ/r²", "Esa expresión vale fuera."), ("cero", ""), ("kQr/R³", "Eso vale para una esfera AISLANTE con carga en volumen.")], correcta=1,
         razon="En un conductor la carga se va a la superficie. Una esfera gaussiana interior no encierra carga, así que E = 0 dentro.", nivel="intermedio"),
], titulo="Autoevaluación del capítulo 3")}
''', 12, "a experimentar libremente y evaluar tu comprensión."),

        Leccion("resumen", "Resumen del capítulo", "I", f'''
<div class="resumen-capitulo">
<ul>
<li><b>Flujo:</b> {tx(r"\Phi_E = \oint\vec E\cdot d\vec A")}; para campo uniforme y superficie plana {tx(r"\Phi = EA\cos\theta")}. Unidad: N·m²/C.</li>
<li><b>Ley de Gauss:</b> {tx(r"\oint\vec E\cdot d\vec A = Q_{\text{enc}}/\varepsilon_0")}. Siempre válida; sirve para despejar E solo con simetría.</li>
<li>Esfera: fuera {tx(r"E = kQ/r^2")}; dentro (aislante uniforme) {tx(r"E = kQr/R^3")}; dentro de un conductor E = 0.</li>
<li>Línea infinita: {tx(r"E = \lambda/(2\pi\varepsilon_0 r)")}. Plano infinito: {tx(r"E = \sigma/(2\varepsilon_0)")} (uniforme).</li>
<li>Sin simetría (barras finitas, anillos) → integración directa (capítulo 2.2).</li>
</ul>
<p>En el capítulo 4 cambiaremos de los vectores a los escalares: el <b>potencial eléctrico</b>, que relaciona el campo con la energía.</p>
</div>
''', 3, "", "Resumen"),
    ]

APLICACIONES = [
    ("Jaula de Faraday: un carro durante una tormenta", "la carrocería metálica es un conductor: la ley de Gauss muestra que el campo dentro de un conductor en equilibrio es cero, así que si cae un rayo la corriente viaja por el exterior y los pasajeros quedan protegidos."),
    ("Por qué el celular pierde señal en un ascensor", "las paredes metálicas del ascensor actúan como jaula de Faraday y bloquean en gran parte las ondas electromagnéticas."),
    ("Puerta del horno de microondas", "tiene una malla metálica con agujeros más pequeños que la onda: funciona como jaula de Faraday y mantiene el campo dentro del horno, pero deja pasar la luz para que veas la comida."),
    ("Esferas en equipos de alta tensión", "fuera de una esfera cargada E = kQ/R²: con un radio grande el campo en la superficie es menor y no salta chispa. Por eso los generadores Van de Graaff y algunos terminales de subestaciones tienen forma de esfera grande y lisa."),
]
