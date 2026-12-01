/* =========================================================
   BEYOND PHYSICS — Almacenamiento local seguro
   localStorage puede no existir (modo privado, archivo local en
   algunos navegadores): si falla, la página sigue funcionando y
   simplemente no recuerda el progreso.
   ========================================================= */
"use strict";

const AlmacenLocal = {
  leer(clave, defecto) { try { const v = localStorage.getItem(clave); return v === null ? defecto : JSON.parse(v); } catch { return defecto; } },
  guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* modo privado o almacenamiento lleno */ } },
};
