import type { Metadata } from "next";
import ConsignacionPagina from "@/components/ConsignacionPagina";
import { getFotosFondo } from "@/lib/autos";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/consignacion" },
  title: "Vende tu auto en Chillán: consignación | Chillán Vende Autos",
  openGraph: {
    title: "Nosotros vendemos tu auto por ti",
    description: "Déjalo en consignación en Chillán: fotos, publicaciones, interesados y visitas a nuestro cargo.",
    url: "/consignacion",
    type: "website",
    locale: "es_CL",
    images: [{ url: "/logo.jpg", width: 1024, height: 1024, alt: "Chillán Vende Autos" }],
  },
  description: "Vende tu auto en Chillán sin complicarte: lo publicamos con fotos profesionales, lo mostramos y atendemos a los interesados por ti. Consígnalo por WhatsApp.",
};

export default async function Page() {
  const fotos = await getFotosFondo(6);
  return <ConsignacionPagina fotos={fotos} />;
}
