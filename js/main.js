/* =========================================================
   BEYOND PHYSICS — JavaScript de la página
   Solo hace 4 cosas sencillas:
     1. Abrir y cerrar el menú en el celular.
     2. Poner el enlace del canal de YouTube en todos los botones.
     3. Mostrar los laboratorios interactivos en pantalla completa.
     4. Mostrar en la portada el progreso de lectura del libro.
   ========================================================= */

// Enlace del canal del profesor (si cambia, se cambia solo aquí)
const CANAL_YOUTUBE = "https://www.youtube.com/@metodoresuelverapido";



// ---------- 1. Menú del celular ----------
const botonMenu = document.querySelector(".boton-menu");
const menu = document.querySelector(".menu");

if (botonMenu) {
  botonMenu.addEventListener("click", function () {
    menu.classList.toggle("abierto");
  });
}


// ---------- 2. Botones de YouTube ----------
document.querySelectorAll(".enlace-youtube").forEach(function (enlace) {
  enlace.href = CANAL_YOUTUBE;
});


// ---------- 3. Pantalla completa de los laboratorios ----------
document.querySelectorAll("[data-pantalla-completa]").forEach(function (boton) {
  boton.addEventListener("click", function () {
    const laboratorio = boton.closest(".profundizar-cuerpo").querySelector(".lab-libre");
    if (laboratorio && laboratorio.requestFullscreen) {
      laboratorio.requestFullscreen();
    } else {
      boton.textContent = "Tu navegador no permite pantalla completa";
      boton.disabled = true;
    }
  });
});


// ---------- 4. Índice del libro: progreso de lectura ----------
// El progreso lo guarda js/libro/libro.js (ProgresoLibro) al leer cada lección.
// Aquí solo lo mostramos en la portada. Ningún capítulo se bloquea.
if (typeof BP_LIBRO !== "undefined" && typeof ProgresoLibro !== "undefined") {
  const progreso = ProgresoLibro.leer();
  let leidasTotal = 0, leccionesTotal = 0;

  document.querySelectorAll(".capitulo-indice").forEach(function (bloque) {
    const capitulo = BP_LIBRO.find(function (c) { return c.clave === bloque.dataset.cap; });
    if (!capitulo) return;
    const leidas = progreso.leidas[capitulo.clave] || [];
    const n = capitulo.lecciones.filter(function (l) { return leidas.includes(l.id); }).length;
    leidasTotal += n;
    leccionesTotal += capitulo.lecciones.length;
    bloque.querySelector(".cap-progreso span").textContent = n + " de " + capitulo.lecciones.length + " leídas";
    bloque.querySelector(".cap-progreso i").style.width = (100 * n / capitulo.lecciones.length) + "%";
    bloque.querySelectorAll("li[data-leccion]").forEach(function (li) {
      if (leidas.includes(li.dataset.leccion)) li.classList.add("leida");
    });
  });

  const textoAvance = document.querySelector("#avance");
  if (textoAvance && leidasTotal > 0) {
    textoAvance.textContent = "Llevas " + leidasTotal + " de " + leccionesTotal + " lecciones leídas. Puedes seguir en orden o entrar a cualquier lección.";
  }

  // "Continuar donde lo dejaste"
  const continuar = document.querySelector(".continuar");
  if (continuar && progreso.ultima) {
    continuar.querySelector(".continuar-titulo").textContent = progreso.ultima.capitulo + " · " + progreso.ultima.titulo;
    continuar.querySelector(".continuar-enlace").href = progreso.ultima.url;
    continuar.hidden = false;
  }

  const botonBorrar = document.querySelector(".reiniciar-progreso");
  if (botonBorrar) {
    botonBorrar.addEventListener("click", function () {
      if (confirm("¿Borrar el progreso de lectura guardado en este navegador?")) {
        ProgresoLibro.reiniciar();
        location.reload();
      }
    });
  }
}
