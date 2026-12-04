// Prueba de la columna precio_antes (autos en oferta) sobre Postgres temporal.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";

const modulo = process.env.PGLITE_MODULE;
const opciones = { skip: modulo ? false : "falta PGLITE_MODULE" };
let db;

const sql = readFileSync(new URL("../migrations/20261125_precio_oferta.sql", import.meta.url), "utf8");

before(async () => {
  if (!modulo) return;
  const { PGlite } = await import(modulo);
  db = new PGlite();
  await db.exec(`
    create table public.autos (id serial primary key, codigo text, precio bigint);
    insert into public.autos (codigo, precio) values ('CV-1', 9000000), ('CV-2', 5000000);
  `);
  await db.exec(sql);
  await db.exec(sql); // se puede ejecutar más de una vez
});

test("los autos existentes quedan sin oferta", opciones, async () => {
  const { rows } = await db.query("select count(*)::int n from autos where precio_antes is not null");
  assert.equal(rows[0].n, 0);
});

test("acepta un precio anterior mayor y rechaza uno igual o menor", opciones, async () => {
  await db.exec("update autos set precio_antes = 10000000 where codigo = 'CV-1'");
  await assert.rejects(db.exec("update autos set precio_antes = 9000000 where codigo = 'CV-1'"));
  await assert.rejects(db.exec("update autos set precio_antes = 1 where codigo = 'CV-2'"));
  await db.exec("update autos set precio_antes = null where codigo = 'CV-1'");
});

test("no deja subir el precio por encima del anterior sin quitar la oferta", opciones, async () => {
  await db.exec("update autos set precio_antes = 6000000 where codigo = 'CV-2'");
  await assert.rejects(db.exec("update autos set precio = 6500000 where codigo = 'CV-2'"));
});
