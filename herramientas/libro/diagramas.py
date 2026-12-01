"""
BEYOND PHYSICS — Diagramas SVG de las lecciones.
Colores iguales a los del simulador: positiva #C8385E, negativa #3E6FC4,
campo #E8590C, fuerza #2B8A3E, superficie gaussiana #2B8A3E, violeta #613D90.
Todos los diagramas son vectoriales (se ven nítidos en el celular).
"""
import math

POS, NEG, CAMPO, FUERZA, VIOLETA, GRIS = "#C8385E", "#3E6FC4", "#E8590C", "#2B8A3E", "#613D90", "#8E8496"

DEFS = f'''<defs>
  <marker id="fc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{CAMPO}"/></marker>
  <marker id="ff" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{FUERZA}"/></marker>
  <marker id="fv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{VIOLETA}"/></marker>
  <marker id="fg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{GRIS}"/></marker>
</defs>'''


def svg(ancho, alto, cuerpo, etiqueta):
    return (f'<svg viewBox="0 0 {ancho} {alto}" role="img" aria-label="{etiqueta}" class="svg-diagrama">'
            f'{DEFS}<rect width="{ancho}" height="{alto}" rx="12" fill="#FBF8FA"/>{cuerpo}</svg>')


def carga(x, y, signo, r=18, etiqueta=""):
    col = POS if signo > 0 else NEG if signo < 0 else GRIS
    s = "+" if signo > 0 else "−" if signo < 0 else "0"
    t = f'<text x="{x}" y="{y + r + 17}" text-anchor="middle" class="d-txt">{etiqueta}</text>' if etiqueta else ""
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>'
            f'<text x="{x}" y="{y + r * 0.38}" text-anchor="middle" fill="#fff" font-size="{r * 1.2:.0f}" font-weight="700">{s}</text>{t}')


def flecha(x1, y1, x2, y2, color="campo", ancho=3, etiqueta="", dx=0, dy=-8, discontinua=False):
    m = {"campo": ("fc", CAMPO), "fuerza": ("ff", FUERZA), "violeta": ("fv", VIOLETA), "gris": ("fg", GRIS)}[color]
    dash = ' stroke-dasharray="6 4"' if discontinua else ""
    t = f'<text x="{(x1 + x2) / 2 + dx}" y="{(y1 + y2) / 2 + dy}" text-anchor="middle" class="d-txt" fill="{m[1]}">{etiqueta}</text>' if etiqueta else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{m[1]}" stroke-width="{ancho}" marker-end="url(#{m[0]})"{dash}/>{t}'


def texto(x, y, t, anclaje="middle", clase="d-txt", color=None):
    c = f' fill="{color}"' if color else ""
    return f'<text x="{x}" y="{y}" text-anchor="{anclaje}" class="{clase}"{c}>{t}</text>'


# ---------------------------------------------------------------- Capítulo 1

def atomo():
    c = ['<g fill="none" stroke="#B177B0" stroke-width="1.6">',
         '<ellipse cx="150" cy="110" rx="110" ry="40"/>', '<ellipse cx="150" cy="110" rx="110" ry="40" transform="rotate(60 150 110)"/>',
         '<ellipse cx="150" cy="110" rx="110" ry="40" transform="rotate(120 150 110)"/></g>']
    for dx, dy, s in [(-9, -6, 1), (8, -7, 0), (0, 8, 1), (-10, 8, 0), (10, 6, 1), (0, -1, 0)]:
        c.append(carga(150 + dx, 110 + dy, s, 7))
    for ang in (20, 140, 260):
        a = math.radians(ang)
        c.append(carga(150 + 110 * math.cos(a) * 0.98, 110 + 40 * math.sin(a), -1, 8))
    c.append(texto(420, 70, "Núcleo: protones (+) y neutrones (0)", "middle"))
    c.append(texto(420, 95, "Electrones (−) alrededor del núcleo", "middle"))
    c.append(texto(420, 140, "Carga del protón: +1.602 × 10⁻¹⁹ C", "middle"))
    c.append(texto(420, 165, "Carga del electrón: −1.602 × 10⁻¹⁹ C", "middle"))
    return svg(560, 220, "".join(c), "Átomo con protones, neutrones y electrones")


def atraccion_repulsion():
    c = []
    filas = [(1, 1, "Repulsión: cargas iguales se alejan"), (-1, -1, "Repulsión: cargas iguales se alejan"), (1, -1, "Atracción: cargas opuestas se acercan")]
    for i, (a, b, t) in enumerate(filas):
        y = 50 + i * 75
        c.append(carga(170, y, a, 16)); c.append(carga(290, y, b, 16))
        if a * b > 0:
            c.append(flecha(150, y, 100, y, "fuerza")); c.append(flecha(310, y, 360, y, "fuerza"))
        else:
            c.append(flecha(190, y, 225, y, "fuerza")); c.append(flecha(270, y, 235, y, "fuerza"))
        c.append(texto(390, y + 5, t, "start"))
    return svg(640, 230, "".join(c), "Atracción y repulsión entre cargas")


def coulomb():
    c = [carga(150, 100, 1, 20, "q₁ = +4 μC"), carga(450, 100, -1, 16, "q₂ = −2 μC"),
         '<line x1="150" y1="165" x2="450" y2="165" stroke="#8E8496" stroke-width="1.2" marker-start="url(#fg)" marker-end="url(#fg)"/>',
         texto(300, 185, "r = 0.30 m"),
         flecha(175, 100, 245, 100, "fuerza", 3.5, "F₂₁ (sobre q₁)", 0, -12),
         flecha(428, 100, 358, 100, "fuerza", 3.5, "F₁₂ (sobre q₂)", 0, -12),
         texto(300, 30, "Fuerzas iguales en magnitud y opuestas (3.ª ley de Newton)")]
    return svg(600, 205, "".join(c), "Dos cargas de signo opuesto separadas una distancia r se atraen")


# ---------------------------------------------------------------- Capítulo 2

def campo_radial(signo=1, x=0, etiqueta=True):
    c = [carga(150 + x, 120, signo, 20)]
    for k in range(12):
        a = k * math.pi / 6
        r1, r2 = 34, 95
        x1, y1, x2, y2 = 150 + x + r1 * math.cos(a), 120 + r1 * math.sin(a), 150 + x + r2 * math.cos(a), 120 + r2 * math.sin(a)
        c.append(flecha(x1, y1, x2, y2, "campo", 2) if signo > 0 else flecha(x2, y2, x1, y1, "campo", 2))
    if etiqueta:
        c.append(texto(150 + x, 236, "Carga positiva: E sale" if signo > 0 else "Carga negativa: E entra"))
    return "".join(c)


def campos_positiva_negativa():
    return svg(600, 250, campo_radial(1) + campo_radial(-1, 300), "Campo de una carga positiva (sale) y de una negativa (entra)")


def fuerza_vs_campo():
    c = [carga(110, 120, 1, 22, "carga fuente Q"),
         '<circle cx="330" cy="120" r="5" fill="#1E1530"/>', texto(330, 150, "punto P (vacío)"),
         flecha(336, 120, 420, 120, "campo", 3, "E", 0, -10),
         texto(270, 40, "El campo existe en P aunque no haya nada allí"),
         carga(560, 120, 1, 10, "q₀ de prueba"), flecha(572, 120, 640, 120, "campo", 2.5, "E", 0, -12), flecha(572, 132, 620, 132, "fuerza", 3, "F = q₀E", 20, 22),
         texto(600, 40, "Si ponemos q₀ en P, aparece F")]
    return svg(700, 210, "".join(c), "Diferencia entre campo y fuerza: el campo existe en el punto; la fuerza aparece al colocar una carga de prueba")


def lineas_dipolo():
    c = ['<g fill="none" stroke="#B177B0" stroke-width="1.8">']
    for h in (-110, -70, -35, 0, 35, 70, 110):
        c.append(f'<path d="M190 130 C 250 {130 + h * 1.15}, 350 {130 + h * 1.15}, 410 130"/>')
    for ang in (150, 180, 210):
        a = math.radians(ang)
        c.append(f'<line x1="190" y1="130" x2="{190 + 150 * math.cos(a)}" y2="{130 + 150 * math.sin(a)}"/>')
        c.append(f'<line x1="410" y1="130" x2="{410 - 150 * math.cos(a)}" y2="{130 + 150 * math.sin(a)}"/>')
    c.append("</g>")
    for h in (-70, 0, 70):
        y = 130 + h * 1.15 * 0.75
        c.append(f'<path d="M296 {y - 6} L310 {y} L296 {y + 6}" fill="{VIOLETA}"/>')
    c += [carga(190, 130, 1, 20), carga(410, 130, -1, 20),
          texto(300, 252, "Las líneas salen de la carga positiva y llegan a la negativa; nunca se cruzan.")]
    return svg(600, 265, "".join(c), "Líneas de campo de un dipolo")


def superposicion():
    c = [carga(90, 200, 1, 18, "q₁ (+)"), carga(470, 200, -1, 18, "q₂ (−)"),
         '<circle cx="280" cy="90" r="5" fill="#1E1530"/>', texto(292, 82, "P", "start"),
         flecha(280, 90, 340, 55, "gris", 2.5, "E₁", 12, -2),
         flecha(280, 90, 345, 125, "gris", 2.5, "E₂", 16, 10),
         '<line x1="340" y1="55" x2="405" y2="90" stroke="#8E8496" stroke-dasharray="4 4"/>',
         '<line x1="345" y1="125" x2="405" y2="90" stroke="#8E8496" stroke-dasharray="4 4"/>',
         flecha(280, 90, 403, 90, "campo", 3.5, "E = E₁ + E₂", 30, -10),
         '<line x1="108" y1="190" x2="272" y2="96" stroke="#D9BCC6" stroke-dasharray="3 5"/>',
         '<line x1="452" y1="190" x2="288" y2="96" stroke="#D9BCC6" stroke-dasharray="3 5"/>',
         texto(280, 255, "Cada carga aporta su vector; el campo total es la suma VECTORIAL (regla del paralelogramo).")]
    return svg(560, 270, "".join(c), "Principio de superposición: suma de vectores de campo")


def componentes():
    c = ['<line x1="80" y1="200" x2="420" y2="200" stroke="#8E8496"/>', '<line x1="100" y1="230" x2="100" y2="30" stroke="#8E8496"/>',
         texto(425, 205, "x", "start"), texto(100, 24, "y"),
         flecha(100, 200, 330, 70, "campo", 3.5, "E", -10, -12),
         flecha(100, 200, 330, 200, "campo", 2, "Eₓ = E cos θ", 0, 22, True),
         flecha(330, 200, 330, 70, "campo", 2, "Eᵧ = E sen θ", 70, 0, True),
         '<path d="M160 200 A60 60 0 0 0 152 170" fill="none" stroke="#613D90" stroke-width="2"/>', texto(172, 186, "θ", "start", color=VIOLETA),
         texto(250, 255, "|E| = √(Eₓ² + Eᵧ²)   ·   θ = tan⁻¹(Eᵧ/Eₓ)")]
    return svg(520, 270, "".join(c), "Descomposición de un vector de campo en componentes x e y")


def puntual_vs_continua():
    c = [carga(130, 110, 1, 16), texto(130, 175, "Carga puntual: toda la carga"), texto(130, 193, "en un punto (tamaño despreciable)"),
         '<line x1="300" y1="110" x2="560" y2="110" stroke="#C8385E" stroke-width="12" stroke-linecap="round"/>']
    for i in range(12):
        c.append(f'<circle cx="{310 + i * 22}" cy="110" r="3" fill="#fff"/>')
    c += ['<path d="M376 92 h22" stroke="#613D90" stroke-width="2"/>', texto(387, 84, "dq", color=VIOLETA),
          texto(430, 175, "Distribución continua: la carga se reparte"), texto(430, 193, "en una línea, superficie o volumen")]
    return svg(620, 215, "".join(c), "Comparación entre una carga puntual y una distribución continua")


def densidades():
    c = ['<line x1="40" y1="120" x2="190" y2="120" stroke="#C8385E" stroke-width="10" stroke-linecap="round"/>',
         texto(115, 160, "λ = Q/L  (C/m)"), texto(115, 180, "línea: barra, hilo, anillo"),
         '<polygon points="250,150 380,150 420,90 290,90" fill="#C8385E" fill-opacity="0.35" stroke="#C8385E"/>',
         texto(335, 180, "σ = Q/A  (C/m²)"), texto(335, 200, "superficie: placa, disco, lámina"),
         '<polygon points="480,150 570,150 570,80 480,80" fill="#C8385E" fill-opacity="0.35" stroke="#C8385E"/>',
         '<polygon points="480,80 510,55 600,55 570,80" fill="#C8385E" fill-opacity="0.2" stroke="#C8385E"/>',
         '<polygon points="570,150 600,125 600,55 570,80" fill="#C8385E" fill-opacity="0.25" stroke="#C8385E"/>',
         texto(540, 180, "ρ = Q/V  (C/m³)"), texto(540, 200, "volumen: esfera, cilindro")]
    return svg(640, 215, "".join(c), "Densidades de carga lineal, superficial y volumétrica")


def barra_dq():
    c = ['<line x1="140" y1="30" x2="140" y2="250" stroke="#C8385E" stroke-width="10" stroke-linecap="round"/>',
         texto(118, 34, "+L/2", "end"), texto(118, 252, "−L/2", "end"),
         '<line x1="140" y1="140" x2="470" y2="140" stroke="#8E8496" stroke-dasharray="3 4"/>',
         '<rect x="133" y="70" width="14" height="14" fill="#613D90"/>', texto(122, 82, "dq = λ dy′", "end", color=VIOLETA),
         '<rect x="133" y="196" width="14" height="14" fill="#613D90" fill-opacity="0.5"/>', texto(122, 208, "dq simétrico", "end", color=VIOLETA),
         '<line x1="147" y1="77" x2="400" y2="140" stroke="#613D90" stroke-dasharray="5 4"/>', texto(270, 98, "r", color=VIOLETA),
         '<circle cx="400" cy="140" r="5" fill="#1E1530"/>', texto(400, 165, "P = (x, 0)"),
         flecha(400, 140, 470, 157, "campo", 2.5, "dE", 20, -4),
         flecha(400, 140, 470, 123, "campo", 2.5, "dE′", 22, 0),
         flecha(400, 140, 520, 140, "campo", 3.5, "", 0, 0),
         texto(560, 145, "Eₓ (sobrevive)", "middle", color=CAMPO),
         texto(330, 270, "Las componentes verticales de dE y dE′ se cancelan; las horizontales se suman.")]
    return svg(640, 285, "".join(c), "Barra vertical dividida en elementos dq y campo en un punto de su mediatriz")


def anillo_eje():
    c = ['<ellipse cx="160" cy="140" rx="35" ry="100" fill="none" stroke="#C8385E" stroke-width="6"/>',
         '<line x1="60" y1="140" x2="580" y2="140" stroke="#8E8496" stroke-dasharray="5 5"/>', texto(585, 135, "eje z", "start"),
         '<circle cx="160" cy="40" r="6" fill="#613D90"/>', texto(176, 34, "dq", "start", color=VIOLETA),
         '<line x1="160" y1="40" x2="420" y2="140" stroke="#613D90" stroke-dasharray="5 4"/>', texto(300, 80, "r = √(R² + z²)", color=VIOLETA),
         '<line x1="160" y1="40" x2="160" y2="140" stroke="#8E8496"/>', texto(150, 95, "R", "end"),
         '<circle cx="420" cy="140" r="5" fill="#1E1530"/>', texto(420, 165, "P"),
         flecha(420, 140, 500, 171, "campo", 2.5, "dE", 18, 2),
         flecha(420, 140, 500, 140, "campo", 2, "dE_z", 0, -10, True),
         texto(300, 262, "Por simetría, las componentes perpendiculares al eje se cancelan: solo se suman las dE_z.")]
    return svg(640, 275, "".join(c), "Anillo cargado: elemento dq y su campo en un punto del eje")


# ---------------------------------------------------------------- Capítulo 3

def flujo_angulo():
    c = []
    for y in range(40, 241, 25):
        c.append(flecha(30, y, 600, y, "campo", 1.6))
    c += ['<line x1="270" y1="70" x2="330" y2="210" stroke="#5E5568" stroke-width="10" stroke-linecap="round"/>',
          flecha(300, 140, 370, 110, "violeta", 3, "normal n", 30, -8),
          '<path d="M345 140 A45 45 0 0 0 340 121" fill="none" stroke="#613D90" stroke-width="2"/>', texto(356, 136, "θ", "start", color=VIOLETA),
          '<rect x="440" y="88" width="150" height="40" rx="8" fill="#fff" stroke="#E6DCE4"/>', texto(515, 113, "Φ = E A cos θ")]
    return svg(620, 260, "".join(c), "Flujo eléctrico de un campo uniforme a través de una superficie inclinada")


def superficie_cerrada():
    c = ['<path d="M80 130 C 80 40, 260 30, 270 120 C 280 210, 90 230, 80 130Z" fill="#2B8A3E" fill-opacity="0.07" stroke="#2B8A3E" stroke-width="2" stroke-dasharray="7 5"/>',
         carga(175, 128, 1, 14)]
    for k in range(8):
        a = k * math.pi / 4
        c.append(flecha(175 + 20 * math.cos(a), 128 + 20 * math.sin(a), 175 + 120 * math.cos(a) * 0.95, 128 + 105 * math.sin(a), "campo", 1.8))
    c.append(texto(175, 252, "Carga dentro: el flujo neto sale (Φ > 0)"))
    c += ['<circle cx="470" cy="128" r="80" fill="#2B8A3E" fill-opacity="0.07" stroke="#2B8A3E" stroke-width="2" stroke-dasharray="7 5"/>',
          carga(330, 128, 1, 12)]
    for y in (95, 128, 161):
        c.append(flecha(350, 128 + (y - 128) * 0.3, 600, y, "campo", 1.8))
    c.append(texto(470, 252, "Carga fuera: lo que entra, sale (Φ neto = 0)"))
    return svg(640, 268, "".join(c), "Superficie cerrada con una carga dentro y con una carga fuera")


def gaussianas():
    c = ['<circle cx="110" cy="120" r="70" fill="#2B8A3E" fill-opacity="0.07" stroke="#2B8A3E" stroke-width="2" stroke-dasharray="7 5"/>',
         '<ellipse cx="110" cy="120" rx="70" ry="18" fill="none" stroke="#2B8A3E" stroke-opacity="0.5" stroke-dasharray="4 4"/>', carga(110, 120, 1, 10),
         texto(110, 225, "Esfera"), texto(110, 243, "carga puntual, esfera cargada"),
         '<line x1="250" y1="120" x2="420" y2="120" stroke="#C8385E" stroke-width="6"/>',
         '<rect x="285" y="70" width="100" height="100" fill="#2B8A3E" fill-opacity="0.07" stroke="#2B8A3E" stroke-width="2" stroke-dasharray="7 5"/>',
         '<ellipse cx="285" cy="120" rx="14" ry="50" fill="none" stroke="#2B8A3E" stroke-width="2"/>', '<ellipse cx="385" cy="120" rx="14" ry="50" fill="none" stroke="#2B8A3E" stroke-width="2" stroke-dasharray="4 4"/>',
         texto(335, 225, "Cilindro coaxial"), texto(335, 243, "línea infinita, cilindro"),
         '<polygon points="520,40 600,20 600,200 520,220" fill="#C8385E" fill-opacity="0.3" stroke="#C8385E"/>',
         '<rect x="505" y="95" width="110" height="50" fill="#2B8A3E" fill-opacity="0.07" stroke="#2B8A3E" stroke-width="2" stroke-dasharray="7 5"/>',
         texto(560, 245, "Caja que atraviesa la lámina")]
    return svg(660, 260, "".join(c), "Tres superficies gaussianas: esfera, cilindro y caja")


# ---------------------------------------------------------------- Capítulo 4

def colina():
    c = ['<path d="M30 220 C 150 220, 180 60, 240 60 C 300 60, 330 220, 450 220" fill="#C8385E" fill-opacity="0.15" stroke="#C8385E" stroke-width="2.5"/>',
         '<circle cx="190" cy="104" r="11" fill="#2B8A3E"/>', flecha(198, 112, 238, 158, "fuerza", 2.5, "", 0, 0),
         texto(240, 40, "Potencial alto (cerca de una carga +)"), texto(240, 245, "Potencial bajo (lejos)"),
         texto(470, 100, "Una carga + \"rueda cuesta abajo\":", "start"), texto(470, 122, "va de mayor a menor V", "start"),
         texto(470, 150, "Como una pelota en una colina:", "start"), texto(470, 172, "pierde U y gana K", "start")]
    return svg(700, 260, "".join(c), "Analogía de la colina: el potencial es como la altura")


def equipotenciales():
    c = []
    for r in (40, 65, 95, 130):
        c.append(f'<circle cx="170" cy="140" r="{r}" fill="none" stroke="#C8385E" stroke-opacity="0.6" stroke-width="1.6"/>')
    for k in range(8):
        a = k * math.pi / 4
        c.append(f'<line x1="{170 + 24 * math.cos(a)}" y1="{140 + 24 * math.sin(a)}" x2="{170 + 135 * math.cos(a)}" y2="{140 + 135 * math.sin(a)}" stroke="#B177B0" stroke-width="1.4"/>')
    c += [carga(170, 140, 1, 18), texto(420, 90, "Círculos rojos: equipotenciales (V = kq/r", "middle"),
          texto(420, 110, "constante en cada uno)"), texto(420, 150, "Líneas moradas: líneas de campo"),
          texto(420, 190, "Se cortan siempre en ángulo recto (90°)")]
    return svg(600, 285, "".join(c), "Equipotenciales circulares y líneas de campo radiales de una carga puntual")


# ---------------------------------------------------------------- Capítulo 5

def capacitor(dielectrico=False):
    c = ['<rect x="150" y="40" width="12" height="180" fill="#5E5568"/>', '<rect x="338" y="40" width="12" height="180" fill="#5E5568"/>']
    if dielectrico:
        c.append('<rect x="175" y="45" width="150" height="170" fill="#D9BCC6" fill-opacity="0.6"/>')
        for y in range(65, 210, 36):
            for x in (210, 285):
                c.append(f'<ellipse cx="{x}" cy="{y}" rx="20" ry="9" fill="#fff" stroke="#92599C"/><text x="{x - 11}" y="{y + 4}" font-size="11" fill="{NEG}">−</text><text x="{x + 6}" y="{y + 4}" font-size="11" fill="{POS}">+</text>')
    for y in range(55, 215, 30):
        c.append(f'<text x="138" y="{y + 5}" font-size="16" font-weight="700" fill="{POS}">+</text><text x="354" y="{y + 5}" font-size="16" font-weight="700" fill="{NEG}">−</text>')
        if not dielectrico:
            c.append(flecha(170, y, 330, y, "campo", 1.8))
    c += ['<path d="M156 40 V18 H230" fill="none" stroke="#1E1530" stroke-width="2"/>', '<path d="M344 40 V18 H270" fill="none" stroke="#1E1530" stroke-width="2"/>',
          '<line x1="232" y1="6" x2="232" y2="30" stroke="#1E1530" stroke-width="3"/>', '<line x1="245" y1="11" x2="245" y2="25" stroke="#1E1530" stroke-width="3"/>',
          texto(239, 50, "batería V", clase="d-txt"),
          '<line x1="156" y1="240" x2="344" y2="240" stroke="#8E8496" marker-start="url(#fg)" marker-end="url(#fg)"/>', texto(250, 258, "separación d"),
          texto(450, 100, "Área de cada placa: A", "middle"),
          texto(450, 130, "E uniforme entre las placas" if not dielectrico else "El dieléctrico se polariza", "middle"),
          texto(450, 155, "C = ε₀A/d" if not dielectrico else "y debilita el campo: C = κε₀A/d", "middle")]
    return svg(580, 270, "".join(c), "Capacitor de placas paralelas" + (" con dieléctrico" if dielectrico else ""))
