import "../revision-tecnica/revision.css";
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
      <section className="rv-intro" style={{ paddingTop: 110 }}>
        <div className="wrap" style={{ gridTemplateColumns: "1fr" }}>
          <div>
            <span className="rv-kicker">Financiamiento</span>
            <h1 style={{ margin: "8px 0 14px" }}>Financiamiento para tu auto usado en Chillán</h1>
            <p>
              Tenemos financiamiento disponible para autos y camionetas usados. También puedes entregar tu auto en parte
              de pago. Cotiza sin compromiso por WhatsApp.
            </p>
            <p className="rv-nota">La aprobación y las condiciones dependen de cada caso y de la evaluación correspondiente.</p>
            <a className="btn fill" href={COTIZAR}>Cotizar por WhatsApp</a>{" "}
            <Link className="btn" href="/catalogo">Ver catálogo</Link>
          </div>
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

      <section className="rv-cta">
        <div className="wrap">
          <h2>Cuéntanos qué auto buscas</h2>
          <a className="btn" href={COTIZAR}>Cotizar por WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
