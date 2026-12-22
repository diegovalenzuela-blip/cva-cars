import "../revision-tecnica/revision.css";
import "./financiamiento.css";
import type { Metadata } from "next";
import Link from "next/link";
import { wa } from "@/lib/datos";

export const metadata: Metadata = {
  alternates: { canonical: "/financiamiento" },
  title: "Financiamiento de autos usados en Chillán | Chillán Vende Autos",
  description:
    "Financiamiento disponible para comprar tu auto o camioneta usado en Chillán y Ñuble. Elige tu auto, cotiza por WhatsApp y te explicamos las opciones.",
};

const COTIZAR = wa("Hola, quiero cotizar el financiamiento de un auto.");

const PASOS = [
  { t: "Elige tu auto", d: "Mira el catálogo y escoge el auto o camioneta que te interesa." },
  { t: "Cotiza por WhatsApp", d: "Escríbenos con el auto elegido y te explicamos las opciones de financiamiento disponibles." },
  { t: "Coordina tu visita", d: "Vienes a ver el auto en Chillán y avanzamos con los pasos siguientes." },
];

export default function Financiamiento() {
  return (
    <main className="rv">
      <section className="fin-hero">
        <div className="wrap">
          <span className="fin-chip">Financiamiento disponible</span>
          <h1>Estrena tu auto <em>sin esperar</em></h1>
          <p>
            Autos y camionetas usados del año 2014 en adelante, con financiamiento. También recibimos tu auto en parte de pago.
            Cotiza sin compromiso por WhatsApp.
          </p>
          <div className="fin-botones">
            <a className="btn fill" href={COTIZAR}>Cotizar por WhatsApp</a>
            <Link className="btn" href="/catalogo">Ver catálogo</Link>
          </div>
          <p className="fin-nota">La aprobación y las condiciones dependen de cada caso y de la evaluación correspondiente.</p>
        </div>
      </section>

      <section className="fin-ventajas">
        <div className="wrap">
          <h2>Por qué comprar con nosotros</h2>
          <ul>
            <li><span aria-hidden="true">📸</span><b>Fotos reales</b><p>Ves el auto tal como es, sin sorpresas.</p></li>
            <li><span aria-hidden="true">🏷️</span><b>Precio claro</b><p>Valores publicados y mantenciones informadas.</p></li>
            <li><span aria-hidden="true">🔁</span><b>Parte de pago</b><p>Entrega tu auto actual y paga la diferencia.</p></li>
          </ul>
        </div>
      </section>

      <section className="rv-pasos">
        <div className="wrap">
          <h2>¿Cómo funciona?</h2>
          <ol>
            {PASOS.map((p, i) => (
              <li key={p.t}>
                <b aria-hidden="true">{i + 1}</b>
                <strong>{p.t}</strong>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="fin-cta">
        <div className="wrap">
          <h2>Cuéntanos qué auto buscas</h2>
          <a className="btn" href={COTIZAR}>Cotizar por WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
