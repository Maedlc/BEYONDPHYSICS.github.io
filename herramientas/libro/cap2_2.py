"""Capítulo 2 · Tema 2.2 — Cargas continuas."""
from comunes import *
import diagramas as D
import math

CAP = dict(
    clave="cap2-2", numero="2.2", titulo="Campo eléctrico de distribuciones continuas", url="capitulo-2-2.html", parte="Capítulo 2 · Campo eléctrico",
    descripcion="Cuando la carga está repartida en una barra, un anillo o una placa, se divide en trozos dq y se suman sus campos con una integral.",
    objetivos=[
        "Explicar qué es una distribución continua de carga y en qué se diferencia de una carga puntual.",
        "Calcular e interpretar las densidades λ, σ y ρ, y escribir el elemento dq de cada geometría.",
        "Plantear el campo de una distribución continua como integral, usando la simetría para simplificarla.",
        "Resolver el campo de una barra finita y de un anillo, y comparar el resultado con el de una carga puntual.",
        "Interpretar los resultados de los simuladores de barras y anillo, incluida la aproximación numérica.",
    ],
    previo="Necesitas el tema 2.1 (campo de una carga puntual y superposición por componentes) y, de Cálculo, la idea de integral como \"suma de muchos trozos pequeños\".",
)

L_, Q_, X_ = 4.0, 8e-6, 3.0
EX_BARRA = K * Q_ / (X_ * math.sqrt(X_**2 + (L_ / 2) ** 2))
R_, QA, ZA, QP = 0.5, 5e-6, 0.8, 1e-6
EZ_ANILLO = K * QA * ZA / (R_**2 + ZA**2) ** 1.5


def lecciones():
    return [
        Leccion("l1", "Qué es una distribución continua de carga", "BC", f'''
{caja("conexion", "", "<p>En el tema 2.1 sumamos los campos de 2, 3 o 6 cargas. Pero una barra cargada con 8 μC tiene unos <b>5 × 10¹³</b> electrones de más. Nadie puede sumar 50 billones de términos… salvo con una integral.</p>")}
<p>Una <b>distribución continua de carga</b> es un objeto en el que la carga está repartida por toda una línea, una superficie o un volumen. Las cargas individuales están tan juntas que podemos tratar la carga como si fuera una "pasta" continua, igual que tratamos el agua como un fluido continuo aunque esté hecha de moléculas.</p>
{figura(D.puntual_vs_continua(), "Una carga puntual frente a una barra con carga repartida. dq representa un trocito muy pequeño de la barra.")}
{caja("ejemplo", "", "<p>Una playa vista de lejos parece una superficie lisa, aunque está hecha de granos de arena. De la misma forma, a la escala de centímetros o metros la carga de una barra se ve \"lisa\" y continua.</p>")}
''', 5, "qué es una distribución continua de carga."),

        Leccion("l2", "Diferencia entre cargas puntuales y continuas", "C", f'''
<table class="tabla-simple"><thead><tr><th></th><th>Cargas puntuales (2.1)</th><th>Distribución continua (2.2)</th></tr></thead><tbody>
<tr><td>¿Dónde está la carga?</td><td>En puntos aislados</td><td>Repartida en una línea, superficie o volumen</td></tr>
<tr><td>Distancia al punto P</td><td>Una distancia r por carga</td><td>Cada trozo dq tiene su propia distancia r</td></tr>
<tr><td>Superposición</td><td>Suma: {tx(r"\sum_i kq_i\hat r_i/r_i^2")}</td><td>Integral: {tx(r"\int k\,dq\,\hat r/r^2")}</td></tr>
<tr><td>Ejemplos</td><td>Electrón, esfera pequeña</td><td>Barra, anillo, disco, placa, esfera grande</td></tr></tbody></table>
{caja("idea", "La pregunta clave", "<p>¿Todas las partes del objeto están <b>a la misma distancia</b> del punto P? Si no, no puedes usar E = kQ/r² con una sola r: tienes que dividir el objeto en trozos.</p>")}
{caja("ejemplo", "Comprobación con números", f"<p>Para la barra del material (L = 4 m, Q = 8 μC) y P a 3 m, la fórmula de carga puntual daría kQ/x² = {num(K * Q_ / 9, 3, 'N/C')}, pero el valor correcto es {num(EX_BARRA, 3, 'N/C')}: ¡un 20 % de error! La barra no se puede tratar como puntual a esa distancia.</p>")}
{sim("barra-vertical", "Esta es la barra del material (L = 4 m, Q = +8 μC): una distribución continua. Los puntitos son algunos elementos dq. Aleja el punto P hasta x = 8 m y compara el campo con el de una carga puntual (kQ/x²): lejos se parecen; cerca, no. En los resultados verás también λ = Q/L.")}
''', 4, "cuándo hay que integrar en lugar de sumar."),

        Leccion("l3", "Densidad lineal de carga (λ)", "CD", f'''
{figura(D.densidades(), "Las tres densidades de carga: lineal (λ), superficial (σ) y volumétrica (ρ).")}
<p>Cuando la carga está en un objeto largo y delgado (barra, hilo, anillo), decimos cuánta carga hay <b>por cada metro</b>: la <b>densidad lineal</b> λ (lambda).</p>
{formula("formula-lambda", "Densidad lineal de carga", r"\lambda = \dfrac{Q}{L}\qquad\Rightarrow\qquad dq = \lambda\,dx",
    "La carga por unidad de longitud. Si la carga es uniforme, λ es constante.",
    "En barras, hilos y anillos (objetos con una dimensión mucho mayor que las otras).",
    [(r"\lambda", "Densidad lineal", "C/m"), ("Q", "Carga total", "C"), ("L", "Longitud", "m"), ("dx", "Longitud de un trocito", "m")],
    "C/m.",
    f"la barra del material tiene Q = 8 μC en L = 4 m: λ = 8 × 10⁻⁶ / 4 = 2 × 10⁻⁶ C/m. Un trocito de 1 mm tiene dq = (2 × 10⁻⁶)(10⁻³) = 2 × 10⁻⁹ C.")}
''', 5, "a describir la carga de una barra o de un anillo."),

        Leccion("l4", "Densidad superficial de carga (σ)", "CD", f'''
<p>Si la carga está repartida sobre una superficie (una placa, un disco, la superficie de un conductor), usamos la carga <b>por metro cuadrado</b>: la <b>densidad superficial</b> σ (sigma).</p>
{formula("formula-sigma", "Densidad superficial de carga", r"\sigma = \dfrac{Q}{A}\qquad\Rightarrow\qquad dq = \sigma\,dA",
    "La carga por unidad de área.",
    "En placas, discos, láminas y en las placas de los capacitores (capítulo 5).",
    [(r"\sigma", "Densidad superficial", "C/m²"), ("Q", "Carga total", "C"), ("A", "Área", "m²"), ("dA", "Área de un trocito", "m²")],
    "C/m².",
    "una placa de 50 cm × 50 cm (A = 0.25 m²) con Q = 5 μC tiene σ = 5 × 10⁻⁶ / 0.25 = 2 × 10⁻⁵ C/m².")}
{caja("cuidado", "", "<p>Si te dan el área en cm², conviértela: 1 cm² = 10⁻⁴ m² (no 10⁻²).</p>")}
{sim("gauss-lamina", "Una lámina muy grande con densidad superficial σ. Cambia σ y observa que el campo es proporcional a ella; aleja el punto P y comprueba que el campo no cambia con la distancia.")}
''', 4, "a describir la carga de una placa o superficie."),

        Leccion("l5", "Densidad volumétrica de carga (ρ)", "CD", f'''
<p>Si la carga ocupa todo un volumen (una esfera aislante cargada, una nube de carga), usamos la carga <b>por metro cúbico</b>: la <b>densidad volumétrica</b> ρ (rho).</p>
{formula("formula-rho", "Densidad volumétrica de carga", r"\rho = \dfrac{Q}{V}\qquad\Rightarrow\qquad dq = \rho\,dV",
    "La carga por unidad de volumen.",
    "En sólidos aislantes cargados en todo su volumen (en un conductor la carga se va a la superficie).",
    [(r"\rho", "Densidad volumétrica", "C/m³"), ("Q", "Carga total", "C"), ("V", "Volumen", "m³"), ("dV", "Volumen de un trocito", "m³")],
    "C/m³.",
    f"una esfera aislante de radio 10 cm con 4 nC: V = (4/3)π(0.1)³ = 4.19 × 10⁻³ m³ y ρ = {num(4e-9 / (4 / 3 * math.pi * 0.001), 3, 'C/m³')}.")}
{caja("conexion", "Lo usarás en Gauss", "<p>En el capítulo 3 calcularemos el campo de una esfera con ρ uniforme: dentro de ella, la carga encerrada será ρ·(4/3)πr³.</p>")}
{sim("gauss-esfera", "Una esfera aislante con su carga repartida en todo el volumen (ρ uniforme). Mueve el radio r dentro de la esfera: la carga encerrada es ρ por el volumen de radio r, por eso crece como r³.")}
''', 4, "a describir la carga repartida en un volumen."),

        Leccion("l6", "Concepto de elemento diferencial dq", "C", f'''
<p>La idea central del tema: <b>dividir</b> el objeto en trozos tan pequeños que cada uno se comporte como una <b>carga puntual</b>. Cada trozo tiene una carga diminuta dq y produce un campo diminuto dE:</p>
{TX(r"d\vec{E} = k\,\dfrac{dq}{r^2}\,\hat{r}")}
<p>Aquí r es la distancia <b>de ese trozo</b> al punto P. Cambia de un trozo a otro: por eso la integral es necesaria.</p>
<table class="tabla-simple"><thead><tr><th>Geometría</th><th>Elemento dq</th><th>Qué recorre la integral</th></tr></thead><tbody>
<tr><td>Barra sobre el eje x</td><td>{tx(r"dq = \lambda\,dx")}</td><td>la posición x a lo largo de la barra</td></tr>
<tr><td>Anillo de radio R</td><td>{tx(r"dq = \lambda\,R\,d\phi")}</td><td>el ángulo φ de 0 a 2π</td></tr>
<tr><td>Disco (anillos de radio r′)</td><td>{tx(r"dq = \sigma\,2\pi r'\,dr'")}</td><td>el radio r′ de 0 a R</td></tr>
<tr><td>Esfera (cáscaras)</td><td>{tx(r"dq = \rho\,4\pi r'^2\,dr'")}</td><td>el radio r′</td></tr></tbody></table>
{caja("extra", "¿Qué tan pequeño es \"pequeño\"?", "<p>Lo suficiente para que, dentro del trozo, la distancia a P casi no cambie. Matemáticamente, el límite cuando el tamaño tiende a cero: eso es la integral. En el simulador del anillo verás lo que pasa si los trozos <b>no</b> son suficientemente pequeños (pocos segmentos N).</p>")}
{sim("anillo", "El anillo es una distribución continua; para calcular, el simulador lo divide en N trozos dq. Cambia N y compara el resultado numérico con el exacto: con más trozos (dq más pequeños) el error se hace casi cero.")}
''', 5, "la idea de dividir el objeto en trozos dq."),

        Leccion("l7", "Uso de integrales en el campo eléctrico", "CDEF", f'''
<p>Sumar infinitos trozos dq es exactamente lo que hace una integral:</p>
{TX(r"\vec{E} = \int d\vec{E} = \int k\,\dfrac{dq}{r^2}\,\hat{r}")}
{caja("idea", "Receta en 6 pasos", "<ol><li><b>Dibuja</b> el objeto, el punto P y un trozo dq cualquiera.</li><li><b>Escribe dq</b> con la densidad (λdx, σdA o ρdV).</li><li><b>Escribe dE</b> y la distancia r de dq a P.</li><li><b>Busca simetría</b>: ¿alguna componente se cancela?</li><li><b>Integra por componentes</b> (Eₓ e Eᵧ por separado: son números, no vectores).</li><li><b>Pon los límites</b>: de un extremo del objeto al otro.</li></ol>")}
<h3>Aplicación: la barra vertical del material</h3>
<p>Barra de longitud L sobre el eje y (de −L/2 a +L/2) con carga Q uniforme. Queremos E en P = (x, 0).</p>
{figura(D.barra_dq(), "Cada dq tiene un compañero simétrico. Las componentes verticales se cancelan; las horizontales se suman.")}
<ol class="pasos-texto">
<li>{tx(r"dq = \lambda\,dy',\quad \lambda = Q/L")}. Distancia: {tx(r"r = \sqrt{x^2 + y'^2}")}.</li>
<li>Por simetría {tx("E_y = 0")}. Solo se integra la componente x: {tx(r"dE_x = dE\cos\theta = k\dfrac{\lambda\,dy'}{r^2}\cdot\dfrac{x}{r}")}.</li>
<li>Integral: {tx(r"E_x = k\lambda x\displaystyle\int_{-L/2}^{L/2}\dfrac{dy'}{(x^2+y'^2)^{3/2}}")}.</li>
<li>Con la sustitución {tx(r"y' = x\tan\theta")} (o una tabla de integrales): {tx(r"\displaystyle\int\dfrac{dy'}{(x^2+y'^2)^{3/2}} = \dfrac{y'}{x^2\sqrt{x^2+y'^2}}")}.</li>
<li>Evaluando entre −L/2 y L/2 y usando λL = Q:</li>
</ol>
{TX(r"E_x = \dfrac{k\,Q}{x\sqrt{x^2 + (L/2)^2}}")}
{caja("extra", "Comprobación de límite", "<p>Si x ≫ L, entonces √(x² + (L/2)²) ≈ x y E ≈ kQ/x²: muy lejos, la barra se ve como una carga puntual. ¡Siempre comprueba tus resultados con un caso conocido!</p>")}
{caja("nota", "Verificación del resultado del material", f"<p>Con L = 4 m, Q = 8 μC y x = 3 m: E = (8.99 × 10⁹)(8 × 10⁻⁶)/(3√13) = <b>{EX_BARRA:.1f} N/C ≈ 6.65 × 10³ N/C</b>. El material muestra 6648.97 N/C; la diferencia en la segunda cifra decimal se debe solo a redondear √13 en un paso intermedio. No es un error de método; el simulador usa el valor sin redondear.</p>")}
{sim("barra-vertical", "Ahora verás la barra dividida en elementos dq, el aporte dE de uno de ellos y el campo total en P. En el panel \"Ejercicio resuelto paso a paso\" aparece la integral con tus valores. Empieza con el ejercicio original (Eₓ ≈ 6.65 × 10³ N/C) y sigue los retos.", "guiado", "abierto")}
''', 14, "a plantear y resolver la integral del campo de una barra."),

        Leccion("l8", "Aplicaciones a barras, anillos y otras geometrías", "CD", f'''
<p>La misma receta sirve para cualquier geometría. Estos son los resultados más usados (no hace falta memorizarlos: importa saber <b>plantearlos</b>):</p>
<table class="tabla-simple"><thead><tr><th>Geometría</th><th>Campo</th><th>Dónde</th></tr></thead><tbody>
<tr><td>Barra finita (mediatriz)</td><td>{tx(r"E = \dfrac{kQ}{x\sqrt{x^2+(L/2)^2}}")}</td><td>a distancia x del centro</td></tr>
<tr><td>Barra muy larga</td><td>{tx(r"E = \dfrac{2k\lambda}{r}")}</td><td>a distancia r</td></tr>
<tr><td>Anillo (en su eje)</td><td>{tx(r"E_z = \dfrac{kQz}{(R^2+z^2)^{3/2}}")}</td><td>a distancia z del centro</td></tr>
<tr><td>Disco (en su eje)</td><td>{tx(r"E_z = \dfrac{\sigma}{2\varepsilon_0}\left(1-\dfrac{z}{\sqrt{z^2+R^2}}\right)")}</td><td>a distancia z</td></tr>
<tr><td>Plano infinito</td><td>{tx(r"E = \dfrac{\sigma}{2\varepsilon_0}")}</td><td>a cualquier distancia</td></tr></tbody></table>
<h3>El anillo: un caso con mucha simetría</h3>
{figura(D.anillo_eje(), "Todos los dq del anillo están a la misma distancia de un punto del eje.")}
<p>Para un punto del eje, todos los dq están a la misma distancia {tx(r"r=\sqrt{R^2+z^2}")} y forman el mismo ángulo. Las componentes perpendiculares se cancelan de dos en dos y las axiales se suman: {tx(r"E_z = \int k\dfrac{dq}{r^2}\cos\theta = \dfrac{k z}{(R^2+z^2)^{3/2}}\int dq = \dfrac{kQz}{(R^2+z^2)^{3/2}}")}.</p>
<p>En las siguientes cuatro lecciones (8.1 a 8.4) explorarás los ejercicios del material con un simulador cada uno.</p>
''', 6, "los resultados de las geometrías más comunes.", 8),

        Leccion("l8-1", "8.1 Dos barras horizontales colineales", "CF", f'''
<p>Dos barras sobre la misma recta. La barra 1 crea el campo y queremos saber cuánto vale en los puntos de la barra 2 (y, como ampliación, la fuerza total sobre la barra 2).</p>
<ul><li>dq₁ = λ₁dx₁ en la posición x₁ (de 0 a L₁); P en x (sobre la barra 2).</li>
<li>Todos los dE apuntan sobre el eje x: no hay componentes que cancelar.</li>
<li>{tx(r"E_1(x) = \dfrac{kQ_1}{L_1}\displaystyle\int_0^{L_1}\dfrac{dx_1}{(x-x_1)^2} = \dfrac{kQ_1}{L_1}\left[\dfrac{1}{x-L_1}-\dfrac{1}{x}\right]")}</li></ul>
{caja("nota", "", "<p>El material resuelve este ejercicio de forma <b>algebraica</b> (sin números). En el simulador usamos valores ilustrativos (L₁ = 2 m, L₂ = 1.5 m, Q₁ = 6 μC, Q₂ = 3 μC, d = 0.5 m) para que puedas ver resultados concretos.</p>")}
{sim("barras-colineales", "Observa cómo cambia el campo de la barra 1 a lo largo de la barra 2: mueve el punto P de un extremo al otro y mira la gráfica |E| contra la posición.", "guiado")}
''', 8, "el campo de una barra sobre otra alineada.", "8.1"),

        Leccion("l8-2", "8.2 Dos barras verticales paralelas", "CF", f'''
<p>Ahora las barras son paralelas y están separadas una distancia d. El vector de dq₁ a P tiene componente horizontal <b>y</b> vertical, así que se integran Eₓ y Eᵧ por separado:</p>
{TX(r"E_x = \dfrac{k\lambda_1}{d}\left[\dfrac{y+L_1/2}{\sqrt{d^2+(y+L_1/2)^2}} - \dfrac{y-L_1/2}{\sqrt{d^2+(y-L_1/2)^2}}\right],\quad E_y = k\lambda_1\left[\dfrac{1}{\sqrt{d^2+(y-L_1/2)^2}} - \dfrac{1}{\sqrt{d^2+(y+L_1/2)^2}}\right]")}
<p>En el <b>centro</b> de la barra 2 (y = 0), Eᵧ = 0 por simetría; en los <b>extremos</b> aparece Eᵧ.</p>
{sim("barras-paralelas", "Vas a comparar el campo en el centro y en los extremos de la barra 2. Fíjate en las componentes Eₓ y Eᵧ (flechas punteadas).", "guiado")}
''', 8, "a integrar por componentes cuando no hay cancelación completa.", "8.2"),

        Leccion("l8-3", "8.3 Dos barras perpendiculares", "CF", f'''
<p>La barra 1 es vertical (de y = 0 a L₁) y la barra 2 horizontal (de x = d a d + L₂). Toda la barra 1 está por encima de la barra 2, así que el campo empuja hacia la derecha <b>y hacia abajo</b>:</p>
{TX(r"E_x = \dfrac{k\lambda_1}{x}\,\dfrac{L_1}{\sqrt{x^2+L_1^2}},\qquad E_y = -k\lambda_1\left[\dfrac{1}{x} - \dfrac{1}{\sqrt{x^2+L_1^2}}\right]")}
{sim("barras-perpendiculares", "Recorre la barra 2 con el punto P. Observa que Eᵧ siempre es negativa y que, al alejarte, Eᵧ se vuelve pequeña frente a Eₓ.", "guiado")}
''', 8, "el campo de una barra sobre otra perpendicular.", "8.3"),

        Leccion("l8-4", "8.4 Anillo uniformemente cargado", "CF", f'''
<p>El material del anillo cargado plantea el campo sobre el eje (solución analítica) y el método numérico de dividir el anillo en N cargas. Fuera del eje, la solución exacta requiere <b>integrales elípticas</b> (fuera del nivel del curso, pero el simulador la usa para comparar).</p>
{caja("idea", "Analítico vs numérico", "<p><b>Analítico:</b> se resuelve la integral y se obtiene una fórmula exacta. <b>Numérico:</b> se reemplaza la integral por una suma de N trozos (cada uno como carga puntual). Con N grande, el resultado numérico se acerca al exacto. El anillo <b>sigue siendo una distribución continua</b>: los N puntos son solo una herramienta de cálculo.</p>")}
{caja("nota", "", "<p>El material no da valores numéricos; los del simulador (R = 0.5 m, Q = 5 μC, q = 1 μC) son ilustrativos.</p>")}
{sim("anillo", "Vas a mover la carga de prueba por el eje y fuera de él. Compara el campo numérico (con N segmentos) con el exacto, y observa la fuerza F = qE sobre la carga de prueba.", "guiado")}
''', 10, "el campo del anillo, de forma analítica y numérica.", "8.4"),

        Leccion("l9", "Ejercicios resueltos y simulaciones", "EGH", f'''
{ejercicio_vivo("barra-vertical", "Ejercicio 1 · Barra vertical (material)", "Ejercicio del material", "Generado por el motor del simulador con los valores originales (L = 4 m, Q = +8 μC, P = (3, 0) m).")}
{ejercicio10("Ejercicio 2 · Anillo cargado: campo y fuerza en el eje", "Ejercicio de práctica",
    enunciado="<p>Un anillo de radio R = 0.5 m tiene una carga Q = +5 μC uniforme. Una carga q = +1 μC está sobre el eje, a z = 0.8 m del centro. Calcula el campo del anillo en esa posición y la fuerza sobre q.</p>",
    datos=f"<p>{tx(r'R = 0.5\ \text{m},\ Q = 5\ \mu\text{C},\ q = 1\ \mu\text{C},\ z = 0.8\ \text{m}')}</p>",
    incognita="<p>E_z del anillo en el punto y la fuerza F sobre q.</p>",
    formula=TX(r"E_z = \dfrac{k\,Q\,z}{(R^2+z^2)^{3/2}},\qquad \vec F = q\,\vec E"),
    justificacion="<p>Todos los dq están a la misma distancia √(R² + z²) del punto, y las componentes perpendiculares al eje se cancelan por simetría. Así la integral se resuelve sin dificultad (ver lección 8).</p>",
    conversion=TX(r"Q = 5\times10^{-6}\ \text{C},\qquad q = 1\times10^{-6}\ \text{C}"),
    sustitucion=TX(r"E_z = \dfrac{(8.99\times10^{9})(5\times10^{-6})(0.8)}{(0.5^2+0.8^2)^{3/2}}"),
    operaciones=TX(r"R^2+z^2 = 0.25+0.64 = 0.89\ \text{m}^2,\quad (0.89)^{3/2} = 0.8396\ \text{m}^3,\quad kQz = 3.596\times10^{4}\ \text{N}\cdot\text{m}^2/\text{C}") + TX(r"E_z = \dfrac{3.596\times10^{4}}{0.8396}"),
    resultado=TX(r"\boxed{E_z \approx " + tnum(EZ_ANILLO) + r"\ \text{N/C},\qquad F = qE_z \approx " + tnum(QP * EZ_ANILLO) + r"\ \text{N}}") + "<p>Ambos apuntan a lo largo del eje, alejándose del anillo.</p>",
    interpretacion="<p>Anillo y carga son positivos: q es repelida a lo largo del eje. El campo vale 0 en el centro, es máximo en z = R/√2 ≈ 0.35 m y luego disminuye; a z = 0.8 m ya estamos más allá del máximo. Muy lejos (z ≫ R), E ≈ kQ/z², como una carga puntual.</p>")}
{ejercicio_vivo("barras-colineales", "Ejercicio 3 · Barras colineales (valores ilustrativos)", "Ejercicio del material")}
{sim("barra-vertical,barras-colineales,barras-paralelas,barras-perpendiculares,anillo", "Todos los simuladores del tema en modo libre. Cambia geometrías, cargas y posiciones y compara con las fórmulas de la lección 8.", "libre", "cerrado", "Laboratorio de experimentación libre")}
{quiz("cap2-2-final", [
    dict(p="¿Qué diferencia existe entre una carga puntual y una distribución continua?", opciones=[("La continua tiene más carga", "La cantidad no importa: importa cómo está repartida."), ("En la continua cada parte está a una distancia distinta del punto", ""), ("La puntual no produce campo", "Toda carga produce campo.")], correcta=1,
         razon="En una distribución continua la carga está repartida en el espacio, así que cada trozo dq está a una distancia diferente de P. Por eso hay que integrar en vez de usar una sola r."),
    dict(p="Una barra de 2 m tiene 6 μC repartidos uniformemente. ¿Cuánto vale λ?", opciones=[("12 μC/m", "Se divide, no se multiplica."), ("3 μC/m", ""), ("3 μC/m²", "λ es por unidad de longitud: C/m.")], correcta=1,
         razon="λ = Q/L = 6 μC / 2 m = 3 μC/m = 3 × 10⁻⁶ C/m."),
    dict(p="En la mediatriz de una barra uniforme, ¿por qué Eᵧ = 0?", opciones=[("Porque la barra es vertical", "No basta: fuera de la mediatriz sí hay Eᵧ."), ("Porque cada dq tiene un compañero simétrico que cancela su componente vertical", ""), ("Porque λ es constante", "λ constante ayuda, pero la razón es la posición simétrica del punto.")], correcta=1,
         razon="Desde un punto de la mediatriz, la mitad superior y la inferior de la barra son simétricas: sus componentes verticales son iguales y opuestas."),
    dict(p="¿Cuánto vale el campo en el centro de un anillo cargado uniformemente?", opciones=[("kQ/R²", "Ese sería el campo de cada trocito si estuviera solo; se cancelan."), ("Cero", ""), ("Es máximo", "El máximo está en z = R/√2.")], correcta=1,
         razon="En el centro, cada dq tiene otro diametralmente opuesto cuyo campo es igual y opuesto: la suma es cero (z = 0 en la fórmula).", nivel="intermedio"),
    dict(p="Muy lejos de una barra o un anillo, su campo se parece al de…", opciones=[("una lámina infinita", "El campo de la lámina no disminuye con la distancia."), ("una carga puntual Q", ""), ("nada: es cero", "Disminuye, pero no es cero.")], correcta=1,
         razon="Lejos, todos los dq están prácticamente a la misma distancia y en la misma dirección, así que E ≈ kQ/r². Es una buena forma de comprobar fórmulas.", nivel="intermedio"),
], titulo="Autoevaluación del tema 2.2")}
''', 15, "a resolver y comprobar ejercicios completos de distribuciones continuas.", 9),

        Leccion("resumen", "Resumen del capítulo 2", "I", f'''
<div class="resumen-capitulo">
<h3>Tema 2.2</h3>
<ul>
<li>Densidades: {tx(r"\lambda = Q/L")} (C/m), {tx(r"\sigma = Q/A")} (C/m²), {tx(r"\rho = Q/V")} (C/m³); elementos {tx(r"dq = \lambda dx,\ \sigma dA,\ \rho dV")}.</li>
<li>Cada dq es una carga puntual: {tx(r"d\vec E = k\,dq\,\hat r/r^2")}; el campo total es {tx(r"\vec E = \int d\vec E")} (por componentes).</li>
<li>La <b>simetría</b> elimina componentes y simplifica la integral.</li>
<li>Barra (mediatriz): {tx(r"E = kQ/(x\sqrt{x^2+(L/2)^2})")}; anillo (eje): {tx(r"E_z = kQz/(R^2+z^2)^{3/2}")}.</li>
<li>Lejos de cualquier distribución finita, {tx(r"E\approx kQ/r^2")}.</li>
</ul>
<h3>Todo el capítulo 2</h3>
<p>El campo {tx(r"\vec E = \vec F/q_0")} se calcula sumando (cargas puntuales) o integrando (distribuciones continuas) los aportes de cada carga. En el capítulo 3 veremos un atajo poderoso cuando hay mucha simetría: la <b>ley de Gauss</b>.</p>
</div>
''', 3, "", "Resumen"),
    ]


# Números explícitos (este tema tiene sub-lecciones 8.1–8.4)
def _numerar(lista):
    nums = [1, 2, 3, 4, 5, 6, 7, 8, "8.1", "8.2", "8.3", "8.4", 9, "Resumen"]
    for l, n in zip(lista, nums):
        l.numero = n
    return lista


_lecciones_base = lecciones


def lecciones():  # noqa: F811
    return _numerar(_lecciones_base())

APLICACIONES = [
    ("Cable coaxial (televisión por cable e internet)", "el alambre central es una línea cargada y la malla exterior lo rodea; el campo queda encerrado entre ambos, como el de una línea de carga (E ∝ 1/r), y la señal no se escapa ni recibe interferencias."),
    ("Líneas de alta tensión", "el campo cerca de cada cable depende de su carga por metro (λ) y de su radio; si es demasiado intenso, el aire se ioniza (efecto corona: el zumbido que se oye bajo las torres) y se pierde energía. Por eso se usan varios conductores juntos en haz, que reparten la carga."),
    ("Tambor de las impresoras láser", "el tambor tiene una carga repartida en su superficie (σ); el láser borra la carga punto por punto y el tóner solo se pega donde σ sigue siendo distinta de cero."),
    ("Lentes electrostáticas de microscopios electrónicos", "anillos metálicos cargados crean campos en su eje (como el anillo de la lección 8.4) que enfocan haces de electrones, igual que una lupa enfoca la luz."),
]
