"use client";

// Píxel de Meta (Facebook/Instagram). Registra cada página vista, la ficha de un
// auto abierta y los clics a WhatsApp, para medir y optimizar los anuncios.
// Con Next las páginas cambian sin recargar, por eso se avisa en cada cambio de ruta.
import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Fbq = (...args: unknown[]) => void;

export default function PixelMeta() {
  const ruta = usePathname();

  useEffect(() => {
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
      if (!fbq || !enlace) return;
      if (/wa\.me|api\.whatsapp\.com|whatsapp\.com\/send/.test(enlace.href)) fbq("track", "Contact");
    };
    document.addEventListener("click", alHacerClic);
    return () => document.removeEventListener("click", alHacerClic);
  }, []);

  return null;
}
