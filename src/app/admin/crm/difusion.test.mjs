import test from "node:test";
import assert from "node:assert/strict";
import {
  autosSinMovimiento,
  diasEntre,
  nombreAuto,
  resumenOrigen,
  textoInstagram,
  textoMarketplace,
  textoWhatsApp,
} from "./difusion.ts";
import { armarMensaje, enlaceMensaje, plantillaSugerida } from "./mensajes.ts";

const auto = {
  id: "a1", codigo: "CV-0007", marca: "Toyota", modelo: "Yaris", version: "Sport", anio: 2018, km: 82000,
  precio: 7490000, precio_antes: 7990000, estado: "disponible", ubicacion: null, creado_en: "2026-10-01T12:00:00Z",
  acepta_parte_pago: true, precio_negociable: true, fotos: 8,
};

test("nombreAuto une marca, modelo, versión y año", () => {
  assert.equal(nombreAuto(auto), "Toyota Yaris Sport 2018");
  assert.equal(nombreAuto({ ...auto, version: null }), "Toyota Yaris 2018");
});

test("textoMarketplace incluye precio, km, ficha y WhatsApp", () => {
  const t = textoMarketplace(auto);
  assert.match(t, /Toyota Yaris Sport 2018 en venta/);
  assert.match(t, /\$7\.490\.000 \(conversable\)/);
  assert.match(t, /Antes: \$7\.990\.000/);
  assert.match(t, /82\.000 km/);
  assert.match(t, /parte de pago/);
  assert.match(t, /chillanvendeautos\.cl\/autos\/CV-0007/);
  assert.match(t, /wa\.me\/56922328543\?text=/);
});

test("textoMarketplace omite lo que no hay", () => {
  const t = textoMarketplace({ ...auto, km: null, precio_antes: null, acepta_parte_pago: false, precio_negociable: false });
  assert.doesNotMatch(t, /km|Antes|parte de pago|conversable/);
});

test("textoInstagram arma hashtags sin tildes ni repetidos", () => {
  const t = textoInstagram({ ...auto, marca: "Citroën", modelo: "C4 Cactus" });
  assert.match(t, /#Citroen/);
  assert.match(t, /#C4Cactus/);
  assert.equal((t.match(/#Chillan\b/g) ?? []).length, 1);
});

test("textoWhatsApp es corto", () => {
  assert.equal(textoWhatsApp(auto).split("\n").length, 3);
});

test("diasEntre cuenta días de calendario", () => {
  assert.equal(diasEntre("2026-12-01", "2026-12-22"), 21);
  assert.equal(diasEntre("2026-12-22", "2026-12-01"), 0);
});

test("autosSinMovimiento usa el último interesado y deja fuera lo vendido", () => {
  const otro = { ...auto, id: "a2", codigo: "CV-0008", creado_en: "2026-12-10T12:00:00Z" };
  const vendido = { ...auto, id: "a3", estado: "vendido" };
  const conInteresado = { ...auto, id: "a4", codigo: "CV-0009" };
  const ops = [{ auto_id: "a4", creado_en: "2026-12-15T10:00:00Z" }, { auto_id: "a1", creado_en: "2026-10-05T10:00:00Z" }];
  const r = autosSinMovimiento([auto, otro, vendido, conInteresado], ops, "2026-12-22");
  assert.deepEqual(r.map((x) => x.auto.id), ["a1"]);
  assert.equal(r[0].interesados, 1);
  assert.equal(r[0].dias, 78);
});

test("resumenOrigen cuenta por canal desde una fecha", () => {
  const ops = [
    { canal: "instagram", etapa: "nuevo", creado_en: "2026-12-10T10:00:00Z" },
    { canal: "instagram", etapa: "vendido", creado_en: "2026-12-11T10:00:00Z" },
    { canal: "web", etapa: "perdido", creado_en: "2026-12-12T10:00:00Z" },
    { canal: "web", etapa: "nuevo", creado_en: "2026-01-01T10:00:00Z" },
  ];
  const r = resumenOrigen(ops, "2026-11-22");
  assert.deepEqual(r, [
    { canal: "instagram", interesados: 2, abiertas: 1, vendidos: 1 },
    { canal: "web", interesados: 1, abiertas: 0, vendidos: 0 },
  ]);
});

test("armarMensaje usa el primer nombre y el auto sin el código", () => {
  const m = armarMensaje("primer", { nombre: "María José Pérez" }, { auto_resumen: "Toyota Yaris 2018 (CV-0007)", interes: null });
  assert.match(m, /^Hola María,/);
  assert.match(m, /Toyota Yaris 2018\./);
  assert.doesNotMatch(m, /CV-0007/);
});

test("armarMensaje sin auto habla del auto que consultó", () => {
  assert.match(armarMensaje("seguimiento", { nombre: "Ana" }), /el auto que consultaste/);
});

test("plantillaSugerida y enlaceMensaje", () => {
  assert.equal(plantillaSugerida({ etapa: "nuevo" }), "primer");
  assert.equal(plantillaSugerida({ etapa: "contactado" }), "seguimiento");
  assert.equal(plantillaSugerida({ etapa: "visita" }), "visita");
  assert.equal(enlaceMensaje({ telefono: null }, "hola"), null);
  assert.equal(enlaceMensaje({ telefono: "+56912345678" }, "hola a"), "https://wa.me/56912345678?text=hola%20a");
});
