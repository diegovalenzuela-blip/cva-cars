import test from "node:test";
import assert from "node:assert/strict";
import { marcasEnVenta } from "./ciudades.ts";

test("agrupa por marca y ordena por cantidad", () => {
  const autos = [{ marca: "Toyota" }, { marca: "Ford" }, { marca: "FORD " }, { marca: "" }];
  assert.deepEqual(marcasEnVenta(autos), [
    { slug: "ford", nombre: "Ford", cantidad: 2 },
    { slug: "toyota", nombre: "Toyota", cantidad: 1 },
  ]);
});
