"""
BEYOND PHYSICS — Generador del libro interactivo.

Uso (desde la carpeta del proyecto):
    python3 herramientas/libro/generar.py

Produce:
    capitulos/capitulo-*.html   (una página por capítulo; cada lección es una sección)
    js/libro/estructura.js      (índice general que usa la portada del sitio)

El contenido educativo está en cap1.py … cap5.py. Los simuladores se
configuran en js/config/ejercicios.js y js/config/guias.js.
"""
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
sys.path.insert(0, AQUI)

from comunes import pagina  # noqa: E402
import cap1, cap2, cap2_1, cap2_2, cap3, cap4, cap5  # noqa: E402,E401

MODULOS = [cap1, cap2, cap2_1, cap2_2, cap3, cap4, cap5]


def subnav_cap2(actual):
    """Navegación interna del capítulo 2 (introducción, 2.1 y 2.2)."""
    items = [("cap2", "capitulo-2.html", "Introducción al campo"), ("cap2-1", "capitulo-2-1.html", "2.1 Cargas puntuales"), ("cap2-2", "capitulo-2-2.html", "2.2 Cargas continuas")]
    enl = "".join(f'<a href="{u}"{" aria-current=page" if k == actual else ""}>{t}</a>' for k, u, t in items)
    return f'<nav class="subnav-capitulo" aria-label="Partes del capítulo 2">{enl}</nav>'


def main():
    os.makedirs(os.path.join(RAIZ, "capitulos"), exist_ok=True)
    estructura = []
    datos = []
    for m in MODULOS:
        lecciones = m.lecciones()
        n = 0
        for l in lecciones:
            if l.numero is None:
                n += 1
                l.numero = n
        apl = getattr(m, "APLICACIONES", None)
        if apl:  # aplicaciones reales al final de la primera lección (antes de su autoevaluación)
            from comunes import aplicaciones
            l0, bloque = lecciones[0], aplicaciones(apl)
            i = l0.cuerpo.find('<section class="quiz"')
            l0.cuerpo = l0.cuerpo[:i] + bloque + "\n" + l0.cuerpo[i:] if i >= 0 else l0.cuerpo + "\n" + bloque
        ids = [l.id for l in lecciones]
        assert len(ids) == len(set(ids)), f"ids repetidos en {m.CAP['clave']}"
        datos.append((m, lecciones))
        estructura.append(dict(clave=m.CAP["clave"], numero=m.CAP["numero"], titulo=m.CAP["titulo"], url=f"capitulos/{m.CAP['url']}",
                               descripcion=m.CAP["descripcion"], lecciones=[dict(id=l.id, titulo=l.titulo, numero=str(l.numero)) for l in lecciones]))
    for i, (m, lecciones) in enumerate(datos):
        ant = datos[i - 1][0].CAP if i > 0 else None
        sig = datos[i + 1][0].CAP if i + 1 < len(datos) else None
        sub = subnav_cap2(m.CAP["clave"]) if m.CAP["clave"].startswith("cap2") else ""
        html = pagina(m.CAP, lecciones,
                      anterior=(ant["url"], f"Capítulo {ant['numero']}: {ant['titulo']}") if ant else None,
                      siguiente=(sig["url"], f"Capítulo {sig['numero']}: {sig['titulo']}") if sig else None, subnav=sub)
        with open(os.path.join(RAIZ, "capitulos", m.CAP["url"]), "w", encoding="utf-8") as f:
            f.write(html)
        print(f"✓ capitulos/{m.CAP['url']}: {len(lecciones)} lecciones")
    with open(os.path.join(RAIZ, "js", "libro", "estructura.js"), "w", encoding="utf-8") as f:
        f.write("/* GENERADO por herramientas/libro/generar.py: índice general del libro (no editar a mano). */\n\"use strict\";\n\n")
        f.write("const BP_LIBRO = Object.freeze(" + json.dumps(estructura, ensure_ascii=False, indent=1) + ");\n")
    print("✓ js/libro/estructura.js")
    escribir_indice(estructura)


def escribir_indice(estructura):
    """Índice general en la portada del sitio (index.html), entre las marcas INDICE."""
    from html import escape
    bloques = []
    for c in estructura:
        sub = " sub" if "." in c["numero"] else ""
        lis = "".join(f'<li data-leccion="{l["id"]}"><a href="{c["url"]}#{l["id"]}">{escape(l["numero"])}. {escape(l["titulo"])}</a></li>'
                      if l["numero"] != "Resumen" else f'<li data-leccion="{l["id"]}"><a href="{c["url"]}#{l["id"]}">{escape(l["titulo"])}</a></li>' for l in c["lecciones"])
        bloques.append(f'''<details class="capitulo-indice{sub}" data-cap="{c["clave"]}">
  <summary><span class="cap-num">{c["numero"]}</span><div><h3>{escape(c["titulo"])}</h3><p>{escape(c["descripcion"])}</p></div>
    <div class="cap-progreso"><span>{len(c["lecciones"])} lecciones</span><div class="barra-progreso"><i></i></div></div></summary>
  <ol>{lis}</ol>
  <p class="abrir"><a class="boton boton-chico" href="{c["url"]}">Abrir el capítulo {c["numero"]} →</a></p>
</details>''')
    html = '<div class="indice-libro">\n' + "\n".join(bloques) + '\n</div>'
    ruta = os.path.join(RAIZ, "index.html")
    with open(ruta, encoding="utf-8") as f:
        texto = f.read()
    a, b = texto.index("<!-- INDICE:INICIO -->"), texto.index("<!-- INDICE:FIN -->")
    texto = texto[:a] + "<!-- INDICE:INICIO -->\n" + html + "\n" + texto[b:]
    with open(ruta, "w", encoding="utf-8") as f:
        f.write(texto)
    print("✓ index.html (índice del libro)")


if __name__ == "__main__":
    main()
