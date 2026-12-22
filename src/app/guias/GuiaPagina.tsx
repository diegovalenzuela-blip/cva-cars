import "./guias.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd, SITIO } from "@/lib/seo";
import CompartirPagina from "@/components/CompartirPagina";

export type PasoGuia = { i: string; t: string; q: string; d: string };

type Props = {
  ruta: string;
  titulo: string;
  etiqueta: string;
  encabezado: ReactNode;
  intro: string;
  pasos: PasoGuia[];
  lista: { titulo: string; puntos: string[] };
  cierre: { titulo: string; texto: string; boton: string; href: string };
  enlaces: { href: string; t: string }[];
};

/** Diseño común de todas las guías: encabezado, pasos numerados, lista y cierre. */
export default function GuiaPagina({ ruta, titulo, etiqueta, encabezado, intro, pasos, lista, cierre, enlaces }: Props) {
  const autor = { "@type": "Organization", name: "Chillán Vende Autos", url: SITIO };
  return (
    <main>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: titulo,
          mainEntityOfPage: SITIO + ruta,
          author: autor,
          publisher: autor,
        }}
      />
      <section className="guia-hero">
        <div className="wrap">
          <span className="guia-chip">{etiqueta}</span>
          <h1>{encabezado}</h1>
          <p>{intro}</p>
          <div className="guia-meta">
            <span>{pasos.length} pasos</span>
            <span>·</span>
            <span>3 minutos de lectura</span>
          </div>
        </div>
      </section>

      <div className="guia-cuerpo">
        <ol className="guia-pasos">
          {pasos.map((p, i) => (
            <li key={p.t} className="guia-paso">
              <span className="guia-num" aria-hidden="true">{i + 1}</span>
              <div>
                <h2><span aria-hidden="true">{p.i}</span> {p.t}</h2>
                <p className="guia-q">{p.q}</p>
                <p className="guia-d">{p.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="guia-lista">
          <h2>{lista.titulo}</h2>
          <ul>
            {lista.puntos.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>

        <div className="guia-cta">
          <h2>{cierre.titulo}</h2>
          <p>{cierre.texto}</p>
          <a className="btn fill" href={cierre.href}>{cierre.boton}</a>
          <div className="guia-enlaces">
            {enlaces.map((e) => (
              <Link key={e.href} href={e.href}>{e.t}</Link>
            ))}
          </div>
        </div>

        <CompartirPagina
          ruta={ruta}
          titulo="¿Le sirve a alguien que conoces?"
          detalle="Compártele esta guía."
          texto={titulo + ":"}
        />
      </div>
    </main>
  );
}
