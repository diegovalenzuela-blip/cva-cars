// Pruebas de las funciones puras de la agenda de fotos.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agruparPorDia, borradorSesion, horaCorta, lunesDe, ordenarSesiones, validarSesion } from "./agenda.ts";

const base = { cliente_id: "c1", vehiculo_id: "", fecha: "2026-12-14", hora: "10:00", notas: "" };

test("una sesión válida se guarda sin vehículo ni nota", () => {
  const r = validarSesion(base);
  assert.deepEqual(r, { datos: { cliente_id: "c1", vehiculo_id: null, fecha: "2026-12-14", hora: "10:00", notas: null } });
});

test("rechaza sesiones sin cliente, sin día o con hora inválida", () => {
  assert.match(validarSesion({ ...base, cliente_id: "" }).error, /cliente/);
  assert.match(validarSesion({ ...base, fecha: "" }).error, /día/);
  assert.match(validarSesion({ ...base, hora: "" }).error, /hora/);
  assert.match(validarSesion({ ...base, hora: "25:00" }).error, /hora/);
  assert.match(validarSesion({ ...base, hora: "9:5" }).error, /hora/);
});

test("rechaza una nota de más de 1000 letras y recorta espacios", () => {
  assert.match(validarSesion({ ...base, notas: "a".repeat(1001) }).error, /nota/);
  assert.equal(validarSesion({ ...base, notas: "  lleva llaves  " }).datos.notas, "lleva llaves");
});

test("la hora se muestra sin segundos", () => {
  assert.equal(horaCorta("09:30:00"), "09:30");
  assert.equal(borradorSesion("2026-12-14", { cliente_id: "c", vehiculo_id: null, fecha: "2026-12-15", hora: "16:45:00", notas: null }).hora, "16:45");
});

test("ordena por día y hora y agrupa por día", () => {
  const s = [
    { id: 1, fecha: "2026-12-15", hora: "09:00:00" },
    { id: 2, fecha: "2026-12-14", hora: "16:00:00" },
    { id: 3, fecha: "2026-12-14", hora: "09:30:00" },
  ];
  assert.deepEqual(ordenarSesiones(s).map((x) => x.id), [3, 2, 1]);
  const g = agruparPorDia(s);
  assert.deepEqual(g.map(([d]) => d), ["2026-12-14", "2026-12-15"]);
  assert.deepEqual(g[0][1].map((x) => x.id), [3, 2]);
});

test("el lunes de la semana es correcto, incluso un domingo y cambio de mes", () => {
  assert.equal(lunesDe("2026-12-14"), "2026-12-14"); // lunes
  assert.equal(lunesDe("2026-12-20"), "2026-12-14"); // domingo
  assert.equal(lunesDe("2026-12-02"), "2026-11-30"); // cruza de mes
});
