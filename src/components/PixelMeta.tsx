"use client";

// Píxel de Meta (Facebook/Instagram). Registra cada página vista, la ficha de un
// auto abierta y los contactos (WhatsApp o correo), para medir y optimizar los anuncios.
// El contacto también se avisa a Google Analytics. Compartir un auto no cuenta.
// Con Next las páginas cambian sin recargar, por eso se avisa en cada cambio de ruta.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CORREO } from "@/lib/datos";

type Fbq = (...args: unknown[]) => void;

export default function PixelMeta() {
  const ruta = usePathname();

  useEffect(() => {
    // El panel de administración no se cuenta en Google Analytics: ensucia las cifras de visitas.
    (window as unknown as Record<string, boolean>)["ga-disable-G-HJNYPKHK2D"] = ruta.startsWith("/admin");
    if (ruta.startsWith("/admin")) return;
    // El píxel se carga después de que la página es interactiva: se espera a que exista.
    let intentos = 0;
    const enviar = () => {
      const fbq = (window as unknown as { fbq?: Fbq }).fbq;
      if (!fbq) return ++intentos < 50 ? setTimeout(enviar, 200) : undefined;
      fbq("track", "PageView");
      if (ruta.startsWith("/autos/")) fbq("track", "ViewContent", { content_type: "vehicle", content_ids: [ruta.split("/")[2]] });
    };
    const t = setTimeout(enviar, 0);
    return () => clearTimeout(t);
  }, [ruta]);

  useEffect(() => {
    const alHacerClic = (e: MouseEvent) => {
      const fbq = (window as unknown as { fbq?: Fbq }).fbq;
      const enlace = (e.target as HTMLElement | null)?.closest?.("a");
      if (!enlace) return;
      // wa.me/?text= (sin número) es compartir con un amigo, no escribirnos.
      const medio = /wa\.me\/\d/.test(enlace.href) ? "whatsapp" : enlace.href.startsWith("mailto:" + CORREO) ? "correo" : null;
      if (!medio) return;
      fbq?.("track", "Contact");
      (window as unknown as { gtag?: Fbq }).gtag?.("event", "contacto", { medio });
    };
    document.addEventListener("click", alHacerClic);
    return () => document.removeEventListener("click", alHacerClic);
  }, []);

  return null;
}
