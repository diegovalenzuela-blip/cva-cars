import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogoCliente from "@/app/catalogo/CatalogoCliente";
import { getAutosPublicos } from "@/lib/autos";
import { CIUDADES, ciudadPorSlug } from "@/lib/ciudades";
import { JsonLd, catalogoJson } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ ciudad: string }> };

export function generateStaticParams() {
  return CIUDADES.map((c) => ({ ciudad: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = ciudadPorSlug((await params).ciudad);
  if (!c) return {};
  return {
    title: `Autos usados cerca de ${c.nombre} | Chillán Vende Autos`,
    description: `¿Buscas un auto o camioneta usado en ${c.nombre}? Estamos en Chillán, a ${c.tiempo} aprox. Fotos reales, precio claro y financiamiento en autos 2014 en adelante. Coordina tu visita por WhatsApp.`,
    alternates: { canonical: `/autos-usados/${c.slug}` },
  };
}

export default async function Page({ params }: Props) {
  const c = ciudadPorSlug((await params).ciudad);
  if (!c) notFound();
  const autos = await getAutosPublicos("general");
  return (
    <>
      <JsonLd datos={catalogoJson(autos, "Autos y camionetas usados en venta en Chillán")} />
      <CatalogoCliente
        autosInicial={autos}
        titulo="Catálogo de autos en Chillán"
        bajada={`¿Vienes desde ${c.nombre}? Estamos en Chillán, a ${c.tiempo} aprox. Escríbenos por WhatsApp y coordinamos tu visita.`}
      />
    </>
  );
}
