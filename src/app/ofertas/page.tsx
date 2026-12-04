import type { Metadata } from "next";
import CatalogoCliente from "../catalogo/CatalogoCliente";
import { getAutosPublicos } from "@/lib/autos";
import { enOferta } from "@/lib/oferta";
import { JsonLd, catalogoJson } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Autos en oferta en Chillán | Chillán Vende Autos",
  description:
    "Autos y camionetas usados con precio rebajado en Chillán y Ñuble. Mira cuánto bajaron y consulta por WhatsApp.",
  alternates: { canonical: "/ofertas" },
};

export default async function OfertasPage() {
  const autos = (await getAutosPublicos()).filter(enOferta);

  return (
    <>
      <JsonLd datos={catalogoJson(autos, "Autos en oferta en Chillán")} />
      <CatalogoCliente
        autosInicial={autos}
        titulo="Autos en oferta"
        bajada="Autos con el precio rebajado. Las ofertas duran mientras el auto siga disponible."
        esOfertas
        textoVacio="Por ahora no hay autos en oferta. Escríbenos por WhatsApp y te avisamos cuando haya."
      />
    </>
  );
}
