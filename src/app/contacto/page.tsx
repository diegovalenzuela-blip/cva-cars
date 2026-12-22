import type { Metadata } from "next";
import ContactoPagina from "@/components/ContactoPagina";
import { getFotosFondo } from "@/lib/autos";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/contacto" },
  title: "Contacto en Chillán | Chillán Vende Autos",
  description: "Escríbenos por WhatsApp al +56 9 2232 8543 o llámanos: coordinamos tu visita para ver autos y camionetas usados en Chillán.",
};

export default async function Page() {
  const fotos = await getFotosFondo(6);
  return <ContactoPagina fotos={fotos} />;
}
