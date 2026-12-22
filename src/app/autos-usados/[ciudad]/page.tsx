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
      <JsonLd datos={catalogoJson(autos, `Autos y camionetas usados para compradores de ${c.nombre}`)} />
      <CatalogoCliente
        autosInicial={autos}
        titulo={`Autos usados para compradores de ${c.nombre}`}
        bajada={`Estamos en Chillán, a ${c.tiempo} aprox. de ${c.nombre} (${c.region}). Mira nuestros autos y camionetas, escríbenos por WhatsApp y coordinamos tu visita. Financiamiento en autos 2014 en adelante y recibimos tu auto en parte de pago según el caso.`}
      />
    </>
  );
}
