import { wa } from "@/lib/datos";
import { SITIO } from "@/lib/seo";

// WhatsApp para consultar por un auto: el mensaje lleva el enlace a su
// publicación, así llega con foto y se sabe de cuál se trata.
export const waAuto = (texto: string, codigo: string) =>
  wa(texto + "\n" + SITIO + "/autos/" + encodeURIComponent(codigo));
