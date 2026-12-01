/* Ejecuta las pruebas en Node (sin navegador): node pruebas/ejecutar-node.js */
const vm = require("vm"), fs = require("fs"), path = require("path");
const raiz = path.join(__dirname, "..");
const archivos = ["js/fisica/nucleo.js", "js/fisica/fuentes.js", "js/fisica/simulacion-base.js", "js/fisica/sim-puntuales.js",
  "js/fisica/sim-continuas.js", "js/fisica/sim-gauss.js", "js/fisica/sim-potencial.js", "js/fisica/sim-capacitor.js",
  "js/fisica/registro.js", "js/config/ejercicios.js", "js/config/guias.js", "pruebas/pruebas.js"];
const contexto = vm.createContext({ console, Math, JSON, Object, Number, Array, Error, TypeError, RangeError, isFinite });
for (const a of archivos) vm.runInContext(fs.readFileSync(path.join(raiz, a), "utf8"), contexto, { filename: a });
const resultados = vm.runInContext("ejecutarPruebas()", contexto);
for (const r of resultados) console.log(`${r.ok ? "✓" : "✗"} ${r.nombre}${r.ok ? "" : "\n    → " + r.error}`);
const fallos = resultados.filter((r) => !r.ok).length;
console.log(`\n${resultados.length - fallos} de ${resultados.length} pruebas superadas.`);
process.exit(fallos ? 1 : 0);
