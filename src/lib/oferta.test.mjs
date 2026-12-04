import assert from "node:assert/strict";
import { test } from "node:test";
import { enOferta, porcentajeOferta } from "./oferta.ts";

test("hay oferta solo si el precio anterior es mayor que el actual", () => {
  assert.equal(enOferta({ precio: 9000000, precio_antes: 10000000 }), true);
  assert.equal(enOferta({ precio: 9000000, precio_antes: 9000000 }), false);
  assert.equal(enOferta({ precio: 9000000, precio_antes: 8000000 }), false);
  assert.equal(enOferta({ precio: 9000000, precio_antes: null }), false);
  assert.equal(enOferta({ precio: 9000000 }), false);
  assert.equal(enOferta({ precio: 0, precio_antes: 100 }), false);
});

test("el porcentaje se redondea hacia abajo y es 0 sin oferta", () => {
  assert.equal(porcentajeOferta({ precio: 9000000, precio_antes: 10000000 }), 10);
  assert.equal(porcentajeOferta({ precio: 9990000, precio_antes: 10000000 }), 0);
  assert.equal(porcentajeOferta({ precio: 100, precio_antes: null }), 0);
});
