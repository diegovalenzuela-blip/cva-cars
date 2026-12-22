import test from "node:test";
import assert from "node:assert/strict";
import { PRESUPUESTOS } from "./presupuestos.ts";

test("los atajos de precio cubren todo sin dejar huecos", () => {
  assert.equal(PRESUPUESTOS[0].min, "");
  assert.equal(PRESUPUESTOS.at(-1).max, "");
  for (let i = 1; i < PRESUPUESTOS.length; i++) assert.equal(PRESUPUESTOS[i].min, PRESUPUESTOS[i - 1].max);
});
