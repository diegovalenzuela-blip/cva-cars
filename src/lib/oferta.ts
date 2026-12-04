// Un auto está en oferta cuando tiene un "precio anterior" mayor que su precio actual.
export type ConOferta = { precio: number; precio_antes?: number | null };

export const enOferta = (a: ConOferta): boolean =>
  typeof a.precio_antes === "number" && a.precio > 0 && a.precio_antes > a.precio;

// Porcentaje de rebaja redondeado hacia abajo (nunca promete más de lo real).
export const porcentajeOferta = (a: ConOferta): number =>
  enOferta(a) ? Math.floor(((a.precio_antes! - a.precio) / a.precio_antes!) * 100) : 0;
