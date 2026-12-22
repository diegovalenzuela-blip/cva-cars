"use client";

import { useState } from "react";
import { SITIO } from "@/lib/seo";

type Props = { ruta: string; texto: string; titulo: string; detalle: string };

/** Invitación a compartir una página del sitio por WhatsApp o copiando el enlace. */
export default function CompartirPagina({ ruta, texto, titulo, detalle }: Props) {
  const url = SITIO + ruta;
  const [aviso, setAviso] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Enlace copiado");
    } catch {
      setAviso(url);
    }
  }

  return (
    <div className="cp">
      <h2>{titulo}</h2>
      <p>{detalle}</p>
      <div className="cp-botones">
        <a className="btn fill" href={"https://wa.me/?text=" + encodeURIComponent(texto + " " + url)} target="_blank" rel="noopener noreferrer">
          Compartir por WhatsApp
        </a>
        <button type="button" className="btn" onClick={copiar}>Copiar enlace</button>
      </div>
      <span className="cp-aviso" role="status">{aviso}</span>
    </div>
  );
}
