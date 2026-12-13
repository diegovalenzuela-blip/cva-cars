import test from "node:test";
import assert from "node:assert/strict";
import { borradorVenta, validarVenta, nombreFormaPago } from "./venta.ts";

test("borrador usa precio sugerido y fecha de hoy", () => {
  const b = borradorVenta("2026-12-13", 5990000);
  assert.deepEqual(b, { precio: "5990000", forma_pago: "contado", fecha: "2026-12-13" });
});

test("validarVenta acepta precio con puntos y lo deja numérico", () => {
  const r = validarVenta({ precio: "5.990.000", forma_pago: "transferencia", fecha: "2026-12-13" });
  assert.equal(r.ok, true);
  assert.equal(r.datos.precio_venta, 5990000);
});

test("validarVenta permite no indicar precio", () => {
  const r = validarVenta({ precio: "", forma_pago: "contado", fecha: "2026-12-13" });
  assert.equal(r.ok, true);
  assert.equal(r.datos.precio_venta, null);
});

test("validarVenta rechaza precio cero y fecha inválida", () => {
  assert.equal(validarVenta({ precio: "0", forma_pago: "contado", fecha: "2026-12-13" }).ok, false);
  assert.equal(validarVenta({ precio: "100", forma_pago: "contado", fecha: "" }).ok, false);
});

test("nombreFormaPago", () => {
  assert.equal(nombreFormaPago("financiamiento"), "Financiamiento");
  assert.equal(nombreFormaPago(null), "");
});
