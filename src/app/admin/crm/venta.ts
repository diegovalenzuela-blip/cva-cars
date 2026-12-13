export const FORMAS_PAGO = [
  { v: "contado", t: "Contado" },
  { v: "transferencia", t: "Transferencia" },
  { v: "financiamiento", t: "Financiamiento" },
  { v: "permuta", t: "Permuta" },
  { v: "otro", t: "Otro" },
] as const;

export type FormaPago = (typeof FORMAS_PAGO)[number]["v"];

export type DatosVenta = {
  precio_venta: number | null;
  forma_pago: FormaPago;
  fecha_venta: string;
};

export type BorradorVenta = { precio: string; forma_pago: FormaPago; fecha: string };

export const borradorVenta = (hoy: string, precioSugerido?: number | null): BorradorVenta => ({
  precio: precioSugerido ? String(precioSugerido) : "",
  forma_pago: "contado",
  fecha: hoy,
});

export const nombreFormaPago = (v: string | null) => FORMAS_PAGO.find((f) => f.v === v)?.t ?? "";

export function validarVenta(b: BorradorVenta): { ok: true; datos: DatosVenta } | { ok: false; error: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.fecha)) return { ok: false, error: "Indica la fecha de la venta." };
  const limpio = b.precio.replace(/\D/g, "");
  const precio = limpio ? Number(limpio) : null;
  if (precio !== null && precio <= 0) return { ok: false, error: "El precio debe ser mayor a cero." };
  return { ok: true, datos: { precio_venta: precio, forma_pago: b.forma_pago, fecha_venta: b.fecha } };
}
