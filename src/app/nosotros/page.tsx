import type { Metadata } from "next";
import NosotrosCliente from "./NosotrosCliente";
import { getAutosExhibicion } from "@/lib/autos";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/nosotros" },
  title: "Quiénes somos | Chillán Vende Autos",
  description: "Automotora de Chillán, región de Ñuble: venta de autos y camionetas usados, consignación, parte de pago y revisión técnica. Conoce cómo trabajamos.",
};

export default async function Page() {
  const autos = await getAutosExhibicion();
  const fotos = autos.flatMap((a) => (a.fotos[0] ? [a.fotos[0]] : [])).slice(0, 5);
  return <NosotrosCliente fotosFondo={fotos} />;
}
