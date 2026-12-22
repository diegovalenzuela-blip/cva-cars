import type { Metadata } from "next";
import { enOferta, porcentajeOferta } from "@/lib/oferta";
import Portada from "@/components/Portada";
import VideosDestacados from "@/components/VideosDestacados";
import Vitrina from "@/components/Vitrina";
import EnlacesMarcas from "@/components/EnlacesMarcas";
import VendeTuAuto from "@/components/VendeTuAuto";
import PreguntasFrecuentes from "@/components/PreguntasFrecuentes";
import DondeEstamos from "@/components/DondeEstamos";
import { getAutosExhibicion, getAutosPublicos } from "@/lib/autos";
import type { FotoFondo } from "@/lib/autos";
import { VIDEOS } from "@/lib/datos";

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [autos, publicos] = await Promise.all([getAutosExhibicion(), getAutosPublicos()]);

  // Cada video muestra el auto que aparece en él, si sigue en venta.
  const videos = VIDEOS.map(({ codigo, ...v }) => {
    const a = codigo ? publicos.find((x) => x.codigo === codigo) : undefined;
    return {
      ...v,
      auto: a
        ? { codigo: a.codigo, nombre: a.marca + " " + a.modelo + " " + a.anio, precio: a.precio, reservado: a.estado === "reservado" }
        : null,
    };
  });

  // Los fondos son solo de autos y camionetas: una moto detrás del título confunde.
  const sinMotos = autos.filter((a) => !/moto/i.test(a.tipo ?? ""));

  // Máximo 5 fotos de fondo: más que eso solo gasta datos y memoria en el teléfono.
  const fotosFondo = sinMotos
    .flatMap((auto) => (auto.fotos && auto.fotos.length > 0 ? [auto.fotos[0]] : []))
    .slice(0, 5);

  // Fotos de la portada: primero los destacados.
  const conFoto = [...sinMotos]
    .sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado))
    .filter((a) => a.fotos && a.fotos.length > 0);
  const nombre = (a: (typeof autos)[number]) => a.marca + " " + a.modelo + " " + a.anio;
  const fotosPortada: FotoFondo[] = conFoto
    .slice(0, 4)
    .map((a) => ({ url: a.fotos[0], titulo: nombre(a), codigo: a.codigo }));
  if (fotosPortada.length < 3 && conFoto[0]) {
    conFoto[0].fotos.slice(1, 4).forEach((u) => {
      fotosPortada.push({ url: u, titulo: nombre(conFoto[0]), codigo: conFoto[0].codigo });
    });
  }

  // Tarjeta de la portada: el auto elegido en el panel o, si no hay, el auto o camioneta
  // publicado más reciente que no sea el destacado de la vitrina.
  const estrella = [...autos].sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado))[0];
  // Si en el panel se eligió un auto para la portada, manda esa elección.
  const elegido = publicos.find((a) => a.en_portada && a.catalogo === "general" && a.fotos.length > 0);
  const reciente =
    elegido ??
    sinMotos.find((a) => a !== estrella && a.fotos.length > 0) ??
    (estrella?.fotos.length ? estrella : undefined);
  const destacado = reciente
    ? {
        codigo: reciente.codigo,
        nombre: reciente.marca + " " + reciente.modelo,
        detalle: [String(reciente.anio), reciente.km ? reciente.km.toLocaleString("es-CL") + " km" : "", reciente.ubicacion ?? ""]
          .filter(Boolean)
          .join(" · "),
        precio: reciente.precio,
        precioAntes: enOferta(reciente) ? reciente.precio_antes : null,
        foto: reciente.fotos[0],
        reservado: reciente.estado === "reservado",
        etiqueta: enOferta(reciente)
          ? "En oferta −" + porcentajeOferta(reciente) + "%"
          : elegido || reciente === estrella ? "Recomendado" : "Recién publicado",
      }
    : null;

  // Tipos para el buscador rápido: los del catálogo general, que es adonde lleva.
  const generales = publicos.filter((a) => a.catalogo === "general");
  const datos = { tipos: Array.from(new Set(generales.map((a) => a.tipo ?? "").filter(Boolean))).sort() };

  return (
    <>
      <main>
      <Portada fotos={fotosPortada} destacado={destacado} datos={datos} />
      {/* Los autos primero: es lo que viene a ver el comprador. */}
      {/* La vitrina muestra siempre todos los autos en exhibición elegidos en el panel. */}
      <Vitrina autos={autos} cargando={false} />
      <VideosDestacados videos={videos} />
      <VendeTuAuto fotosFondo={fotosFondo} />
      <PreguntasFrecuentes />
      <DondeEstamos banner={fotosFondo[2] ?? fotosFondo[0] ?? ""} />
      <EnlacesMarcas autos={generales} />
      </main>

    </>
  );
}
