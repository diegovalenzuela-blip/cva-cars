import test from "node:test";
import assert from "node:assert/strict";
import { borradorConsignacion, normalizarPatente, patenteValida, validarConsignacion } from "./consignacion.ts";

const base = () => ({ ...borradorConsignacion(), cliente_id: "c1", patente: "bc-df-12" });

test("normaliza y valida patentes chilenas", () => {
  assert.equal(normalizarPatente("bc-df 12"), "BCDF12");
  assert.equal(patenteValida("BCDF12"), true);
  assert.equal(patenteValida("AB1234"), true);
  assert.equal(patenteValida("123"), false);
});

test("exige dueño y patente válida", () => {
  assert.ok("error" in validarConsignacion({ ...base(), cliente_id: "" }));
  assert.ok("error" in validarConsignacion({ ...base(), patente: "XX" }));
});

test("acepta solo lo obligatorio y deja el resto en null", () => {
  const r = validarConsignacion(base());
  assert.ok("datos" in r);
  assert.equal(r.datos.patente, "BCDF12");
  assert.equal(r.datos.precio_solicitado, null);
  assert.equal(r.datos.comision_tipo, null);
});

test("precios con puntos y mínimo mayor al pedido", () => {
  const ok = validarConsignacion({ ...base(), precio_solicitado: "6.500.000", precio_minimo: "6.000.000" });
  assert.equal(ok.datos.precio_solicitado, 6500000);
  assert.ok("error" in validarConsignacion({ ...base(), precio_solicitado: "5000000", precio_minimo: "6000000" }));
});

test("comisión: ambos o ninguno, porcentaje hasta 100", () => {
  assert.ok("error" in validarConsignacion({ ...base(), comision_tipo: "porcentaje" }));
  assert.ok("error" in validarConsignacion({ ...base(), comision_valor: "5" }));
  assert.ok("error" in validarConsignacion({ ...base(), comision_tipo: "porcentaje", comision_valor: "150" }));
  const ok = validarConsignacion({ ...base(), comision_tipo: "porcentaje", comision_valor: "7,5" });
  assert.equal(ok.datos.comision_valor, 7.5);
});

test("año fuera de rango", () => {
  assert.ok("error" in validarConsignacion({ ...base(), anio: "1800" }, 2027));
  assert.ok("datos" in validarConsignacion({ ...base(), anio: "2018" }, 2027));
});

import { buscarClientes } from "./consignacion.ts";

test("buscarClientes por nombre sin tildes, teléfono y RUT", () => {
  const lista = [
    { nombre: "José Pérez", telefono: "+56912345678", rut: "12345678-5", email: null },
    { nombre: "Ana Soto", telefono: null, rut: null, email: "ana@correo.cl" },
  ];
  assert.equal(buscarClientes(lista, "jose")[0].nombre, "José Pérez");
  assert.equal(buscarClientes(lista, "9 1234 5678")[0].nombre, "José Pérez");
  assert.equal(buscarClientes(lista, "12.345.678-5")[0].nombre, "José Pérez");
  assert.equal(buscarClientes(lista, "ana@")[0].nombre, "Ana Soto");
  assert.deepEqual(buscarClientes(lista, "zzz"), []);
  assert.deepEqual(buscarClientes(lista, ""), []);
});

test("estado y campos nuevos", () => {
  const r = validarConsignacion({ ...base(), version: " 2.0 TDI ", estado: "por_confirmar", condiciones: " sin canje " });
  assert.equal(r.datos.version, "2.0 TDI");
  assert.equal(r.datos.estado, "por_confirmar");
  assert.equal(r.datos.condiciones, "sin canje");
});
