import type { Metadata } from "next";
import CatalogoCliente from "../catalogo/CatalogoCliente";
import { getAutosPublicos } from "@/lib/autos";
import VehiculosPartnerChile from "@/components/VehiculosPartnerChile";
import { JsonLd, catalogoJson } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Camionetas y vehículos de trabajo usados en Chillán | Chillán Vende Autos",
  description:
    "Camionetas de trabajo, furgones y vehículos comerciales usados en Chillán y Ñuble. Fotos reales, precio claro y mantenciones informadas. Recibimos tu auto en parte de pago.",
  keywords: ["camionetas de trabajo Chillán","vehículos de trabajo Chillán","camionetas usadas Chillán","furgones usados Chillán","vehículos comerciales Ñuble"],
  alternates: { canonical: "/vehiculos-de-trabajo" },
};

export default async function VehiculosTrabajoPage() {
  const autos = await getAutosPublicos("trabajo");

  return (
    <>
      <JsonLd datos={catalogoJson(autos, "Vehículos de trabajo en venta en Chillán")} />
      <CatalogoCliente
        autosInicial={autos}
        titulo="Camionetas y vehículos de trabajo en Chillán"
        bajada="Camionetas, furgones y vehículos comerciales usados, con fotos reales y precio claro."
        filtrosAvanzados
        textoVacio="Estamos preparando nuevos vehículos de trabajo. Escríbenos y te contamos qué tenemos disponible."
      />
      <VehiculosPartnerChile />
    </>
  );
}
