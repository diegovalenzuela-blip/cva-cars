import type { Metadata } from "next";
import ConsignacionPagina from "@/components/ConsignacionPagina";
import { getFotosFondo } from "@/lib/autos";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/consignacion" },
  title: "Consignación de autos en Chillán | Chillán Vende Autos",
  description: "Vende tu auto en Chillán sin complicarte: lo publicamos con fotos profesionales, lo mostramos y atendemos a los interesados por ti. Consígnalo por WhatsApp.",
};

export default async function Page() {
  const fotos = await getFotosFondo(6);
  return <ConsignacionPagina fotos={fotos} />;
}
