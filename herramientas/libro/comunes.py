"""
BEYOND PHYSICS — Ayudas para escribir el libro interactivo.

Cada capítulo (cap1.py, cap2.py, ...) usa estas funciones para producir HTML
con una estructura idéntica. Así todas las lecciones se ven igual y el
contenido educativo queda separado del código de la simulación.

Convenciones:
- tx(r"...")  fórmula en línea (KaTeX)      TX(r"...")  fórmula centrada
- caja("ejemplo"|"idea"|"extra"|"conexion"|"cuidado", titulo, html)
- formula(...)     ficha de fórmula: qué representa, cuándo, variables, unidades, ejemplo
- ejercicio10(...) ejercicio resuelto en 10 partes
- sim(ids, mensaje) simulador dentro de la lección, precedido por un mensaje
- quiz(id, preguntas) autoevaluación con la razón física de cada respuesta
"""
from html import escape
import math

K = 8.99e9
EPS0 = 8.854e-12

# ---------------------------------------------------------------- números

def sup(n):
    return str(n).translate(str.maketrans("-0123456789", "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"))


def partes(v, cifras=3):
    if v == 0:
        return 0.0, 0
    e = math.floor(math.log10(abs(v)))
    m = round(v / 10 ** e, cifras - 1)
    if abs(m) >= 10:
        m /= 10
        e += 1
    return m, e


def fm(m, cifras):
    s = f"{m:.{cifras - 1}f}".rstrip("0").rstrip(".")
    return s


def num(v, cifras=3, unidad=""):
    """Número legible para texto: 0.799 · 6.65 × 10³."""
    m, e = partes(v, cifras)
    if -2 <= e <= 2:
        s = f"{v:.{max(0, cifras - 1 - e)}f}"
        if "." in s:
            s = s.rstrip("0").rstrip(".")
    else:
        s = f"{fm(m, cifras)} × 10{sup(e)}"
    s = s.replace("-", "−")
    return f"{s} {unidad}".strip()


def tnum(v, cifras=3):
    """Número para TeX: 6.65\\times10^{3}."""
    m, e = partes(v, cifras)
    if -2 <= e <= 2:
        s = f"{v:.{max(0, cifras - 1 - e)}f}"
        if "." in s:
            s = s.rstrip("0").rstrip(".")
        return s
    return f"{fm(m, cifras)}\\times10^{{{e}}}"


# ---------------------------------------------------------------- bloques

def tx(t):
    return f'<span class="tex">{escape(t)}</span>'


def TX(t):
    return f'<div class="tex-bloque">{escape(t)}</div>'


# ---------------------------------------------------------------- cajas
# Pocas variantes y sin íconos: la jerarquía la dan el título y el borde.
# "extra" e "historia" son contenido para profundizar: van plegados.

NOMBRES = {
    "ejemplo": "Ejemplo", "idea": "Idea clave", "extra": "Profundizar", "conexion": "Lo que ya sabes",
    "cuidado": "Error frecuente", "historia": "Un poco de historia", "aplicacion": "Aplicación", "nota": "Nota sobre el material",
}
ESTILO = {"ejemplo": "ejemplo", "aplicacion": "ejemplo", "idea": "idea", "cuidado": "cuidado", "nota": "nota", "conexion": "conexion"}


def caja(tipo, titulo, cuerpo):
    titulo = titulo or NOMBRES[tipo]
    if tipo in ("extra", "historia"):
        return f'<details class="profundizar"><summary>{"Profundizar: " if tipo == "extra" and titulo != "Profundizar" else ""}{titulo}</summary><div class="profundizar-cuerpo">{cuerpo}</div></details>'
    if tipo == "conexion":
        return f'<div class="nota-conexion"><span>{titulo}.</span> {cuerpo}</div>'
    return f'<aside class="caja caja-{ESTILO[tipo]}"><p class="caja-titulo">{titulo}</p>{cuerpo}</aside>'


def figura(svg, pie):
    return f'<figure class="diagrama">{svg}<figcaption>{pie}</figcaption></figure>'


def formula(ident, nombre, tex, representa, cuando, variables, unidades, ejemplo):
    """Ficha de fórmula: primero la fórmula y su significado; variables a la vista;
    el "cuándo se usa", las unidades y el ejemplo, plegados para no saturar."""
    filas = "".join(f"<tr><td>{tx(s)}</td><td>{sig}</td><td>{u}</td></tr>" for s, sig, u in variables)
    return f'''
<section class="ficha-formula" id="{ident}">
  <h3>{nombre}</h3>
  {TX(tex)}
  <p>{representa}</p>
  <table class="tabla-variables"><thead><tr><th>Símbolo</th><th>Significado</th><th>Unidad</th></tr></thead><tbody>{filas}</tbody></table>
  <details class="profundizar"><summary>Cuándo se usa, unidades y un ejemplo</summary><div class="profundizar-cuerpo">
    <p><b>Cuándo se utiliza:</b> {cuando}</p>
    <p><b>Unidades del resultado:</b> {unidades}</p>
    <p><b>Ejemplo:</b> {ejemplo}</p>
  </div></details>
</section>'''


PARTES10 = [
    ("enunciado", "Enunciado"), ("datos", "Datos conocidos"), ("incognita", "Incógnita"), ("formula", "Fórmula"),
    ("justificacion", "Justificación de la fórmula"), ("conversion", "Conversión de unidades"), ("sustitucion", "Sustitución"),
    ("operaciones", "Operaciones matemáticas"), ("resultado", "Resultado"), ("interpretacion", "Interpretación física"),
]


def ejercicio10(titulo, origen, **p):
    """Ejercicio resuelto con las 10 partes. En la página se recorre en 6 pasos (js/vista/paneles.js)."""
    faltan = [k for k, _ in PARTES10 if k not in p]
    assert not faltan, f"Faltan partes en \"{titulo}\": {faltan}"
    items = "".join(f'<li class="parte parte-{k}"><h4>{i + 1}. {nombre}</h4>{p[k]}</li>' for i, (k, nombre) in enumerate(PARTES10))
    return f'''
<section class="ejercicio-resuelto">
  <h3>{titulo}</h3>
  <p class="origen-ejercicio">{origen}</p>
  <ol class="ejercicio-10">{items}</ol>
</section>'''


def ejercicio_vivo(ident, titulo, origen, nota=""):
    """Ejercicio resuelto generado por el MISMO motor del simulador con los valores originales."""
    return f'''
<section class="ejercicio-resuelto">
  <h3>{titulo}</h3>
  <p class="origen-ejercicio">{origen}{(' · ' + nota) if nota else ''}</p>
  <div class="ejercicio-vivo" data-ejercicio="{ident}"><p class="cargando">Cargando el procedimiento…</p></div>
</section>'''


def sim(ids, mensaje, modo="guiado", procedimiento="cerrado", titulo="Ahora, compruébalo en la simulación"):
    """Simulador incrustado en la lección. El simulador muestra antes una explicación breve:
    qué vas a observar (este mensaje), qué debes modificar y qué vas a aprender (js/config/guias.js)."""
    return f'''
<section class="bloque-simulacion">
  <h3>{titulo}</h3>
  <div class="simulador" data-ejercicios="{ids}" data-modo="{modo}" data-procedimiento="{procedimiento}"><p class="sim-mensaje">{mensaje}</p></div>
</section>'''


def quiz(ident, preguntas, titulo="Comprueba lo que aprendiste"):
    """preguntas: lista de dict(p, opciones=[(texto, por_que_si_la_eligen)], correcta, razon, nivel).
    En la página se muestra UNA pregunta a la vez."""
    bloques = []
    for i, q in enumerate(preguntas):
        ops = "".join(
            f'<button type="button" data-i="{j}" data-porque="{escape(pq, quote=True)}">{t}</button>' for j, (t, pq) in enumerate(q["opciones"]))
        nivel = q.get("nivel", "básico")
        bloques.append(f'''
  <div class="pregunta" data-correcta="{q['correcta']}" data-razon="{escape(q['razon'], quote=True)}">
    <p class="enunciado"><span class="nivel">Pregunta {i + 1} de {len(preguntas)} · {nivel}</span>{q['p']}</p>
    <div class="opciones">{ops}</div>
    <div class="retro" hidden aria-live="polite"></div>
  </div>''')
    return f'''
<section class="quiz" data-quiz="{ident}">
  <h3>{titulo}</h3>
  {''.join(bloques)}
  <div class="quiz-pie"><p class="quiz-marcador" aria-live="polite"></p><button type="button" class="boton boton-claro boton-chico quiz-siguiente" hidden>Siguiente pregunta →</button><button type="button" class="boton boton-claro boton-chico quiz-reintentar" hidden>Reintentar</button></div>
</section>'''


def laboratorio(tipo, nombre, guia):
    """Laboratorio interactivo propio (js/vista/laboratorios.js), plegado al final del capítulo."""
    return f'''
<section class="lab-extra">
  <details class="profundizar">
    <summary>Opcional: laboratorio interactivo "{nombre}"</summary>
    <div class="profundizar-cuerpo">
      <div class="lab-libre" data-lab="{tipo}" role="application" aria-label="Laboratorio interactivo: {nombre}"></div>
      <div class="simulacion-botones">
        <button type="button" class="boton boton-claro boton-chico" data-pantalla-completa>Pantalla completa</button>
      </div>
      <div class="guia">{guia}</div>
    </div>
  </details>
</section>'''


# Partes del capítulo (A–I) que cubre cada lección: se conservan como dato
# (atributo data-partes) para documentar la estructura, sin saturar la vista.
LETRAS = {
    "B": "Introducción", "C": "Teoría", "D": "Fórmulas", "E": "Ejercicios resueltos",
    "F": "Simulación guiada", "G": "Experimentación libre", "H": "Autoevaluación", "I": "Resumen",
}


class Leccion:
    def __init__(self, ident, titulo, tipos, cuerpo, minutos=6, aprenderas="", numero=None):
        self.id, self.titulo, self.tipos, self.cuerpo = ident, titulo, tipos, cuerpo
        self.minutos, self.aprenderas, self.numero = minutos, aprenderas, numero


def etiqueta_leccion(l, total):
    return f"Lección {l.numero} de {total}" if str(l.numero).replace('.', '').isdigit() else str(l.numero)


import re as _re

# Símbolos vectoriales escritos como texto (r̂, r⃗, n̂) no se ven bien en todas las
# fuentes: se convierten a KaTeX. Los diagramas SVG no se tocan.
_SIMBOLOS = [("r̂₁₂", r"\hat{r}_{12}"), ("r⃗", r"\vec{r}"), ("r̂", r"\hat{r}"), ("n̂", r"\hat{n}"), ("E⃗", r"\vec{E}")]


def simbolos(html):
    partes = _re.split(r"(<svg.*?</svg>|<[^>]+>|<span class=\"tex\">.*?</span>|<div class=\"tex-bloque\">.*?</div>)", html, flags=_re.S)
    for i in range(0, len(partes), 2):
        for a, b in _SIMBOLOS:
            partes[i] = partes[i].replace(a, f'<span class="tex">{b}</span>')
    return "".join(partes)


def aplicaciones(lista, titulo="¿Para qué sirve en la vida real?"):
    """Aplicaciones concretas: (nombre, explicación precisa de qué hace la física allí)."""
    items = "".join(f"<li><b>{n}.</b> {t[:1].upper() + t[1:]}</li>" for n, t in lista)
    return f'<h3>{titulo}</h3>\n<ul class="aplicaciones">{items}</ul>'


def portada(cap, lecciones):
    previo = f'<p class="portada-previo"><b>Antes de empezar.</b> {cap["previo"]}</p>' if cap.get("previo") else ""
    return f'''
<section class="leccion" id="portada" data-titulo="Portada del capítulo" data-partes="A">
  <header class="leccion-cabecera">
    <p class="leccion-num">Capítulo {cap["numero"]}</p>
    <h2>{cap["titulo"]}</h2>
    <p class="leccion-meta">{cap["descripcion"]}</p>
  </header>
  <div class="leccion-cuerpo">
    {previo}
  </div>
</section>'''


def seccion_leccion(l, total):
    aprende = f'<p class="leccion-meta">Aprenderás {l.aprenderas}</p>' if l.aprenderas else ""
    return f'''
<section class="leccion" id="{l.id}" data-titulo="{escape(l.titulo, quote=True)}" data-etiqueta="{etiqueta_leccion(l, total)}" data-partes="{l.tipos}">
  <header class="leccion-cabecera">
    <p class="leccion-num">{etiqueta_leccion(l, total)}</p>
    <h2>{l.titulo}</h2>
    {aprende}
  </header>
  <div class="leccion-cuerpo">
{simbolos(l.cuerpo)}
  </div>
</section>'''


# ---------------------------------------------------------------- plantilla de página

LOGO = '<span class="logo-icono"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="3.7"/><ellipse cx="12" cy="12" rx="9" ry="3.7" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.7" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg></span>'

MENU = [
    ("cap1", "capitulo-1.html", "1. Coulomb"), ("cap2", "capitulo-2.html", "2. Campo"),
    ("cap3", "capitulo-3.html", "3. Gauss"), ("cap4", "capitulo-4.html", "4. Potencial"), ("cap5", "capitulo-5.html", "5. Capacitancia"),
]

SCRIPTS = ["lib/katex/katex.min.js", "js/libro/almacen.js", "js/fisica/nucleo.js", "js/fisica/fuentes.js", "js/fisica/simulacion-base.js",
           "js/fisica/sim-puntuales.js", "js/fisica/sim-continuas.js", "js/fisica/sim-gauss.js", "js/fisica/sim-potencial.js",
           "js/fisica/sim-capacitor.js", "js/fisica/registro.js", "js/config/ejercicios.js", "js/config/guias.js",
           "js/vista/lienzo.js", "js/vista/grafica.js", "js/vista/paneles.js", "js/app/tutorial.js", "js/app/practica-guiada.js",
           "js/app/simulador.js", "js/vista/laboratorios.js", "js/libro/libro.js", "js/main.js"]


def pagina(cap, lecciones, anterior=None, siguiente=None, subnav=""):
    activo = "cap2" if cap["clave"].startswith("cap2") else cap["clave"]
    clase = lambda k: ' class="activo"' if k == activo else ""
    menu = "".join(f'<li><a href="{u}"{clase(k)}>{t}</a></li>' for k, u, t in MENU)
    total = len([x for x in lecciones if isinstance(x.numero, int)])
    indice = "".join(
        f'<li><a href="#{l.id}" data-leccion="{l.id}"><span class="num">{l.numero if str(l.numero).replace(".", "").isdigit() else "·"}</span><span class="tit">{l.titulo}</span></a></li>' for l in lecciones)
    secciones = portada(cap, lecciones) + "".join(seccion_leccion(l, total) for l in lecciones)
    datos_nav = ""
    if anterior:
        datos_nav += f' data-anterior-url="{anterior[0]}" data-anterior-titulo="{escape(anterior[1], quote=True)}"'
    if siguiente:
        datos_nav += f' data-siguiente-url="{siguiente[0]}" data-siguiente-titulo="{escape(siguiente[1], quote=True)}"'
    scripts = "\n  ".join(f'<script src="../{s}"></script>' for s in SCRIPTS)
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Capítulo {cap["numero"]}: {cap["titulo"]} | Beyond Physics</title>
  <meta name="description" content="{escape(cap["descripcion"], quote=True)}">
  <script>document.documentElement.classList.add("js");</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/estilos.css">
  <link rel="stylesheet" href="../lib/katex/katex.min.css">
  <link rel="stylesheet" href="../css/simulador.css">
  <link rel="stylesheet" href="../css/libro.css">
</head>
<!-- Página GENERADA por herramientas/libro/generar.py — edita el contenido allí y vuelve a generar. -->
<body>
  <a class="saltar" href="#contenido">Saltar al contenido</a>
  <header class="barra">
    <nav class="contenedor">
      <a href="../index.html" class="logo">{LOGO} Beyond <span>Physics</span></a>
      <button class="boton-menu" aria-label="Abrir menú">☰</button>
      <ul class="menu"><li><a href="../index.html#indice">Índice</a></li>{menu}</ul>
    </nav>
  </header>

  <div class="libro-cuerpo" data-libro data-capitulo="{cap["clave"]}" data-titulo-capitulo="{escape(cap["titulo"], quote=True)}"{datos_nav}>
    <aside class="libro-lateral">
      <nav class="libro-indice" aria-label="Lecciones del capítulo" hidden>
        <p class="libro-indice-titulo">Capítulo {cap["numero"]}</p>
        <a href="#portada" data-leccion="portada"><span class="num">·</span><span class="tit">Portada</span></a>
        <ol>{indice}</ol>
        <p class="libro-indice-pie"><span class="texto-progreso"></span></p>
      </nav>
    </aside>
    <div class="libro-principal">
      <div class="libro-ubicacion">
        <p class="libro-capitulo">Capítulo {cap["numero"]}: {cap["titulo"]}</p>
        <button type="button" class="boton-indice-lecciones" aria-expanded="false">Lecciones <span class="contador-lecciones"></span></button>
        <div class="libro-progreso" aria-label="Progreso de lectura del capítulo"><div class="barra-progreso"><i></i></div></div>
        {subnav}
      </div>
      <main class="libro-contenido" id="contenido">
{secciones}
        <nav class="leccion-nav" aria-label="Navegación entre lecciones"></nav>
      </main>
    </div>
  </div>

  <footer class="pie">
    <div class="contenedor">
      <span>© 2026 BeyondPhysics · Proyecto de Física II — PUCMM</span>
    </div>
  </footer>

  {scripts}
</body>
</html>
'''
