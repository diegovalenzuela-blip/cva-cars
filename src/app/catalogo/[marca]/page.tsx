import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogoCliente from "../CatalogoCliente";
import { getAutosPublicos } from "@/lib/autos";
import { slugMarca } from "@/lib/ciudades";
import { TIPOS_PAGINA, tiposEnVenta } from "@/lib/tipos-vehiculo";
import { JsonLd, catalogoJson } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ marca: string }> };

// Sirve las páginas por marca y por tipo. Solo existen las que tienen autos a la venta.
async function seccion(slug: string) {
  const todos = await getAutosPublicos("general");
  const tipo = TIPOS_PAGINA.find((t) => t.slug === slug);
  const autos = todos.filter((a) => (tipo ? a.tipo === tipo.tipo : slugMarca(a.marca) === slug));
  const marca = autos[0]?.marca ?? "";
  return {
    autos,
    nombre: tipo ? tipo.plural : marca,
    titulo: tipo ? tipo.titulo : `${marca} usados en Chillán`,
    // En las de tipo se nombran marcas; en las de marca, modelos.
    ejemplos: Array.from(new Set(autos.map((a) => (tipo ? a.marca : a.modelo)))).slice(0, 3).join(", "),
  };
}

export async function generateStaticParams() {
  const autos = await getAutosPublicos("general");
  const marcas = Array.from(new Set(autos.map((a) => slugMarca(a.marca)))).filter(Boolean);
  return [...tiposEnVenta(autos).map((t) => t.slug), ...marcas].map((marca) => ({ marca }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).marca;
  const { autos, nombre, titulo, ejemplos } = await seccion(slug);
  if (!autos.length) return {};
  const desde = Math.min(...autos.map((a) => a.precio).filter((p) => p > 0));
  const precio = Number.isFinite(desde) ? ` Desde $${desde.toLocaleString("es-CL")}.` : "";
  return {
    title: `${titulo} (${autos.length}) | Chillán Vende Autos`,
    description: `${autos.length} ${nombre} en venta en Chillán: ${ejemplos}.${precio} Fotos reales, precio claro y financiamiento en autos 2014 en adelante. Consulta por WhatsApp.`,
    alternates: { canonical: `/catalogo/${slug}` },
  };
}

export default async function Page({ params }: Props) {
  const slug = (await params).marca;
  const { autos, nombre, titulo } = await seccion(slug);
  if (!autos.length) notFound();
  return (
    <>
      <JsonLd datos={catalogoJson(autos, titulo.replace(" en Chillán", " en venta en Chillán"))} />
      <CatalogoCliente
        autosInicial={autos}
        titulo={titulo}
        bajada={`${autos.length} ${nombre} en venta. Fotos reales y precio claro.`}
      />
    </>
  );
}
