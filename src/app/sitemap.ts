import { CIUDADES, slugMarca } from "@/lib/ciudades";
import type { MetadataRoute } from "next";
import { getAutosPublicos } from "@/lib/autos";
import { tiposEnVenta } from "@/lib/tipos-vehiculo";

// Se regenera cada hora: así Google se entera de los autos nuevos y de los vendidos.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.chillanvendeautos.cl";
  const paginas = [
    "",
    "/catalogo",
    "/ofertas",
    "/vehiculos-de-trabajo",
    "/revision-tecnica",
    "/financiamiento",
    "/guias/que-revisar-antes-de-comprar-un-auto-usado",
    "/guias/como-vender-tu-auto-usado",
    "/nosotros",
    "/contacto",
    "/consignacion",
    "/servicios",
  ];

  const fijas: MetadataRoute.Sitemap = paginas.map((pagina) => ({
    url: baseUrl + pagina,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: pagina === "" ? 1 : pagina === "/catalogo" ? 0.9 : 0.6,
  }));

  // Cada auto en venta con su foto principal, para que aparezca también en Google Imágenes.
  const autos = await getAutosPublicos();
  const fichas: MetadataRoute.Sitemap = autos.map((a) => ({
    url: baseUrl + "/autos/" + encodeURIComponent(a.codigo),
    lastModified: a.actualizado ? new Date(a.actualizado) : new Date(),
    changeFrequency: "daily",
    priority: 0.8,
    images: a.fotos.slice(0, 1),
  }));

  // Páginas por ciudad y por marca (solo marcas con autos a la venta).
  const ciudades: MetadataRoute.Sitemap = CIUDADES.map((c) => ({
    url: baseUrl + "/autos-usados/" + c.slug,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));
  const marcas = Array.from(new Set(autos.filter((a) => a.catalogo === "general").map((a) => slugMarca(a.marca))));
  const porMarca: MetadataRoute.Sitemap = marcas.filter(Boolean).map((m) => ({
    url: baseUrl + "/catalogo/" + m,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const porTipo: MetadataRoute.Sitemap = tiposEnVenta(autos.filter((a) => a.catalogo === "general")).map((t) => ({
    url: baseUrl + "/catalogo/" + t.slug,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...fijas, ...porTipo, ...porMarca, ...ciudades, ...fichas];
}
