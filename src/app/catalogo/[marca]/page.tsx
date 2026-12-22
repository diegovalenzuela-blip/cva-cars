import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogoCliente from "../CatalogoCliente";
import { getAutosPublicos } from "@/lib/autos";
import { slugMarca } from "@/lib/ciudades";
import { JsonLd, catalogoJson } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ marca: string }> };

// Solo existen páginas de marcas que tenemos a la venta: así no hay páginas vacías.
async function autosDeMarca(slug: string) {
  const autos = (await getAutosPublicos("general")).filter((a) => slugMarca(a.marca) === slug);
  return { autos, marca: autos[0]?.marca ?? "" };
}

export async function generateStaticParams() {
  const autos = await getAutosPublicos("general");
  return Array.from(new Set(autos.map((a) => slugMarca(a.marca)))).filter(Boolean).map((marca) => ({ marca }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).marca;
  const { autos, marca } = await autosDeMarca(slug);
  if (!autos.length) return {};
  return {
    title: `${marca} usados en Chillán | Chillán Vende Autos`,
    description: `${autos.length} ${marca} usados en venta en Chillán y Ñuble. Fotos reales, precio claro y financiamiento en autos 2014 en adelante. Consulta por WhatsApp.`,
    alternates: { canonical: `/catalogo/${slug}` },
  };
}

export default async function Page({ params }: Props) {
  const slug = (await params).marca;
  const { autos, marca } = await autosDeMarca(slug);
  if (!autos.length) notFound();
  return (
    <>
      <JsonLd datos={catalogoJson(autos, `${marca} usados en venta en Chillán`)} />
      <CatalogoCliente
        autosInicial={autos}
        titulo={`${marca} usados en Chillán`}
        bajada={`${autos.length} ${marca} en venta. Fotos reales y precio claro.`}
      />
    </>
  );
}
