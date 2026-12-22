// Difusión de autos: textos listos para publicar, autos sin movimiento y de dónde llegan los interesados.
// Lógica pura: no depende de React ni de Supabase.

import { CANALES, estaAbierta, fechaLocal, type Canal, type Oportunidad } from "./tipos.ts";

export const SITIO_PUBLICO = "https://www.chillanvendeautos.cl";
export const TELEFONO_WHATSAPP = "56922328543";
export const DIAS_SIN_MOVIMIENTO = 45;

export type AutoDifusion = {
  id: string;
  codigo: string;
  marca: string;
  modelo: string;
  version: string | null;
  anio: number;
  km: number | null;
  precio: number;
  precio_antes: number | null;
  estado: string;
  ubicacion: string | null;
  creado_en: string | null;
  acepta_parte_pago: boolean;
  precio_negociable: boolean;
  fotos: number;
};

const plata = (n: number) => "$" + n.toLocaleString("es-CL");

export const nombreAuto = (a: Pick<AutoDifusion, "marca" | "modelo" | "version" | "anio">) =>
  [a.marca, a.modelo, a.version?.trim() || null, a.anio].filter(Boolean).join(" ");

export const enlaceFicha = (codigo: string) => SITIO_PUBLICO + "/autos/" + encodeURIComponent(codigo);

export const enlaceConsulta = (a: AutoDifusion) =>
  "https://wa.me/" + TELEFONO_WHATSAPP + "?text=" + encodeURIComponent("Hola, me interesa el " + nombreAuto(a) + " (Ref " + a.codigo + ")");

const lugar = (a: AutoDifusion) => a.ubicacion?.trim() || "Chillán";

function lineasDatos(a: AutoDifusion) {
  const l = [`💰 Precio: ${plata(a.precio)}${a.precio_negociable ? " (conversable)" : ""}`];
  if (a.precio_antes && a.precio_antes > a.precio) l.push(`🔻 Antes: ${plata(a.precio_antes)}`);
  if (a.km) l.push(`🛣️ ${a.km.toLocaleString("es-CL")} km`);
  l.push(`📍 ${lugar(a)}`);
  if (a.acepta_parte_pago) l.push("🔁 Recibimos tu auto en parte de pago");
  return l;
}

/** Texto para Marketplace, Chileautos o Yapo. */
export function textoMarketplace(a: AutoDifusion) {
  return [
    `${nombreAuto(a)} en venta`,
    "",
    ...lineasDatos(a),
    "",
    "Más fotos y detalles: " + enlaceFicha(a.codigo),
    "Escríbenos por WhatsApp: " + enlaceConsulta(a),
    "",
    "Chillán Vende Autos · fotos reales y precio claro.",
  ].join("\n");
}

const sinTildes = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
const etiqueta = (t: string) => "#" + sinTildes(t).replace(/[^a-zA-Z0-9]/g, "");

/** Texto para una publicación de Instagram o Facebook. */
export function textoInstagram(a: AutoDifusion) {
  const etiquetas = [
    ...new Set([etiqueta(a.marca), etiqueta(a.modelo), "#AutosUsados", "#Chillan", "#Nuble", "#ChillanVendeAutos", "#VentaDeAutos"]),
  ].filter((e) => e.length > 1);
  return [
    `🚗 ${nombreAuto(a)}`,
    "",
    ...lineasDatos(a),
    "",
    "📲 Escríbenos por WhatsApp o mira la ficha completa (enlace en la bio).",
    enlaceFicha(a.codigo),
    "",
    etiquetas.join(" "),
  ].join("\n");
}

/** Mensaje corto para estados de WhatsApp o grupos. */
export function textoWhatsApp(a: AutoDifusion) {
  return [`🚗 ${nombreAuto(a)} · ${plata(a.precio)}`, lugar(a) + (a.km ? " · " + a.km.toLocaleString("es-CL") + " km" : ""), enlaceFicha(a.codigo)].join("\n");
}

function aFecha(iso: string) {
  const [a, m, d] = fechaLocal(iso).split("-").map(Number);
  return Date.UTC(a, m - 1, d);
}

export function diasEntre(desde: string, hoy: string) {
  return Math.max(0, Math.round((aFecha(hoy) - aFecha(desde)) / 86400000));
}

/** Autos en venta que no han tenido movimiento: ni interesados nuevos ni cambios recientes. */
export function autosSinMovimiento(
  autos: AutoDifusion[],
  oportunidades: Pick<Oportunidad, "auto_id" | "creado_en">[],
  hoy: string,
  umbral = DIAS_SIN_MOVIMIENTO
) {
  const ultimo = new Map<string, string>();
  for (const o of oportunidades) {
    if (!o.auto_id) continue;
    const f = fechaLocal(o.creado_en);
    if (f > (ultimo.get(o.auto_id) ?? "")) ultimo.set(o.auto_id, f);
  }
  return autos
    .filter((a) => a.estado === "disponible" && a.creado_en)
    .map((a) => {
      const base = fechaLocal(a.creado_en as string);
      const reciente = ultimo.get(a.id);
      return { auto: a, dias: diasEntre(reciente && reciente > base ? reciente : base, hoy), interesados: oportunidades.filter((o) => o.auto_id === a.id).length };
    })
    .filter((x) => x.dias >= umbral)
    .sort((x, y) => y.dias - x.dias);
}

export type FilaOrigen = { canal: Canal; interesados: number; abiertas: number; vendidos: number };

/** Cuenta interesados por canal desde una fecha (AAAA-MM-DD). Solo canales con movimiento, de mayor a menor. */
export function resumenOrigen(oportunidades: Pick<Oportunidad, "canal" | "etapa" | "creado_en">[], desde: string): FilaOrigen[] {
  const filas = new Map<Canal, FilaOrigen>(CANALES.map((c) => [c.v, { canal: c.v, interesados: 0, abiertas: 0, vendidos: 0 }]));
  for (const o of oportunidades) {
    if (fechaLocal(o.creado_en) < desde) continue;
    const f = filas.get(o.canal);
    if (!f) continue;
    f.interesados += 1;
    if (estaAbierta(o)) f.abiertas += 1;
    if (o.etapa === "vendido") f.vendidos += 1;
  }
  return [...filas.values()].filter((f) => f.interesados > 0).sort((a, b) => b.interesados - a.interesados);
}
