import test from "node:test";
import assert from "node:assert/strict";
import { tiposEnVenta } from "./tipos-vehiculo.ts";

test("solo hay página de los tipos con autos en venta", () => {
  const r = tiposEnVenta([{ tipo: "SUV" }, { tipo: "SUV" }, { tipo: "Auto" }, { tipo: null }]);
  assert.deepEqual(r.map((t) => [t.slug, t.cantidad]), [["suv", 2]]);
});
