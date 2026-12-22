// Ciudades desde donde llegan compradores. El tiempo es aproximado, por carretera.
export type Ciudad = { slug: string; nombre: string; region: string; tiempo: string };

export const CIUDADES: Ciudad[] = [
  { slug: "concepcion", nombre: "Concepción", region: "región del Biobío", tiempo: "1 h 20 min" },
  { slug: "los-angeles", nombre: "Los Ángeles", region: "región del Biobío", tiempo: "1 h 20 min" },
  { slug: "temuco", nombre: "Temuco", region: "región de La Araucanía", tiempo: "3 h" },
  { slug: "talca", nombre: "Talca", region: "región del Maule", tiempo: "1 h 40 min" },
  { slug: "san-carlos", nombre: "San Carlos", region: "región de Ñuble", tiempo: "30 min" },
  { slug: "bulnes", nombre: "Bulnes", region: "región de Ñuble", tiempo: "30 min" },
  { slug: "quillon", nombre: "Quillón", region: "región de Ñuble", tiempo: "40 min" },
  { slug: "yungay", nombre: "Yungay", region: "región de Ñuble", tiempo: "1 h 15 min" },
];

export function ciudadPorSlug(slug: string) {
  return CIUDADES.find((c) => c.slug === slug);
}

// "Toyota" -> "toyota", "Mercedes Benz" -> "mercedes-benz"
export function slugMarca(marca: string) {
  return marca
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Marcas que hay a la venta, de la que más autos tiene a la que menos.
export function marcasEnVenta(autos: { marca: string }[]) {
  const marcas = new Map<string, { slug: string; nombre: string; cantidad: number }>();
  for (const { marca } of autos) {
    const slug = slugMarca(marca);
    if (!slug) continue;
    const m = marcas.get(slug);
    if (m) m.cantidad++;
    else marcas.set(slug, { slug, nombre: marca.trim(), cantidad: 1 });
  }
  return [...marcas.values()].sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre));
}
