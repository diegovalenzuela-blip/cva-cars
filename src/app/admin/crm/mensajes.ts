// Mensajes de WhatsApp ya escritos para responder rápido. Lógica pura.

import type { Cliente, Oportunidad } from "./tipos.ts";

export const PLANTILLAS = [
  { v: "primer", t: "Primer contacto" },
  { v: "seguimiento", t: "Seguimiento" },
  { v: "visita", t: "Invitar a ver el auto" },
  { v: "precio", t: "Bajamos el precio" },
  { v: "parte_pago", t: "Auto en parte de pago" },
] as const;

export type Plantilla = (typeof PLANTILLAS)[number]["v"];

const primerNombre = (c: Pick<Cliente, "nombre">) => c.nombre.trim().split(/\s+/)[0] || "";

/** Texto del mensaje. Si no hay auto en la oportunidad, habla de "el auto que consultaste". */
export function armarMensaje(
  plantilla: Plantilla,
  c: Pick<Cliente, "nombre">,
  o?: Pick<Oportunidad, "auto_resumen" | "interes">
) {
  const auto = o?.auto_resumen?.replace(/\s*\([^)]*\)\s*$/, "").trim() || "el auto que consultaste";
  const hola = "Hola " + primerNombre(c) + ", ";
  switch (plantilla) {
    case "primer":
      return `${hola}te escribo de Chillán Vende Autos. Gracias por tu interés en ${auto}. ¿Te puedo contar más detalles o enviarte más fotos?`;
    case "seguimiento":
      return `${hola}te escribo de Chillán Vende Autos para saber si sigues interesado en ${auto}. Si quieres, te envío más fotos o coordinamos una visita.`;
    case "visita":
      return `${hola}¿Te gustaría venir a ver ${auto}? Podemos coordinar un día y hora que te acomode, sin compromiso.`;
    case "precio":
      return `${hola}te aviso que ${auto} bajó de precio. Si te interesaba, es buen momento para verlo. ¿Te lo muestro?`;
    case "parte_pago":
      return `${hola}recibimos tu auto en parte de pago por ${auto}. Si me cuentas marca, modelo, año y kilometraje, te damos una idea de valor.`;
  }
}

/** Plantilla sugerida según el estado del seguimiento. */
export function plantillaSugerida(o: Pick<Oportunidad, "etapa">): Plantilla {
  if (o.etapa === "nuevo") return "primer";
  if (o.etapa === "visita" || o.etapa === "negociacion") return "visita";
  return "seguimiento";
}

export function enlaceMensaje(c: Pick<Cliente, "telefono">, texto: string) {
  return c.telefono ? "https://wa.me/" + c.telefono.slice(1) + "?text=" + encodeURIComponent(texto) : null;
}
