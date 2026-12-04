import "./oferta.css";
import type { CSSProperties } from "react";
import { enOferta, porcentajeOferta, type ConOferta } from "@/lib/oferta";

const plata = (n: number) => "$" + n.toLocaleString("es-CL");

// Precio del auto. En oferta muestra el precio anterior tachado junto al actual.
export default function PrecioOferta({
  auto,
  className = "precio",
  style,
}: {
  auto: ConOferta;
  className?: string;
  style?: CSSProperties;
}) {
  if (!enOferta(auto)) return <div className={className} style={style}>{plata(auto.precio)}</div>;
  return (
    <div className={className} style={style}>
      <s className="of-antes"><span className="of-oculto">Antes </span>{plata(auto.precio_antes!)}</s>
      <span className="of-ahora"><span className="of-oculto">Ahora </span>{plata(auto.precio)}</span>
    </div>
  );
}

// Cinta "En oferta" sobre la foto de la tarjeta (la tarjeta es position: relative).
export function CintaOferta({ auto }: { auto: ConOferta }) {
  if (!enOferta(auto)) return null;
  const p = porcentajeOferta(auto);
  return <span className="of-cinta">En oferta{p >= 1 ? " −" + p + "%" : ""}</span>;
}
