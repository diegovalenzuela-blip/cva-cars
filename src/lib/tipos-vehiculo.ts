// Páginas por tipo de vehículo (/catalogo/camionetas, /catalogo/suv): responden a
// búsquedas como "camionetas usadas en Chillán".
export const TIPOS_PAGINA = [
  { slug: "camionetas", tipo: "Camioneta", plural: "camionetas", titulo: "Camionetas usadas en Chillán", enlace: "Camionetas usadas" },
  { slug: "suv", tipo: "SUV", plural: "SUV", titulo: "SUV usados en Chillán", enlace: "SUV usados" },
];

export function tiposEnVenta(autos: { tipo?: string | null }[]) {
  return TIPOS_PAGINA.map((t) => ({ ...t, cantidad: autos.filter((a) => a.tipo === t.tipo).length })).filter((t) => t.cantidad > 0);
}
