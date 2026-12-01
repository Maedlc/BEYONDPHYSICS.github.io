/* =========================================================
   BEYOND PHYSICS — Registro de clases de simulación
   La configuración de cada ejercicio indica el nombre de su clase
   ("clase": "SimulacionAnillo") y aquí se obtiene la clase real.
   Así la interfaz crea cualquier simulador sin usar if/else.
   ========================================================= */
"use strict";

const CLASES_SIMULACION = Object.freeze({
  SimulacionCoulomb,
  SimulacionCargaPuntual,
  SimulacionCargaDePrueba,
  SimulacionBarraFinita,
  SimulacionBarrasColineales,
  SimulacionBarrasParalelas,
  SimulacionBarrasPerpendiculares,
  SimulacionAnillo,
  GaussCargaPuntual,
  GaussEsfera,
  GaussLinea,
  GaussLamina,
  SimulacionFlujoPlano,
  SimulacionPotencial,
  SimulacionMovimiento,
  SimulacionPotencialPuntual,
  SimulacionCapacitor,
});
