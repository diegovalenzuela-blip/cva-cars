import "../guias.css";
import type { Metadata } from "next";
import Link from "next/link";
import { wa } from "@/lib/datos";
import { JsonLd, SITIO } from "@/lib/seo";

const RUTA = "/guias/que-revisar-antes-de-comprar-un-auto-usado";
const TITULO = "Qué revisar antes de comprar un auto usado en Chillán";

export const metadata: Metadata = {
  title: `${TITULO} | Chillán Vende Autos`,
  description:
    "Guía simple para comprar un auto usado sin sorpresas: papeles, kilometraje, mantenciones, revisión técnica, prueba de manejo y precio. Con consejos para Chillán y Ñuble.",
  alternates: { canonical: RUTA },
};

const PASOS = [
  { i: "📄", t: "Papeles al día", q: "Pide el padrón y el permiso de circulación.", d: "El nombre del dueño debe ser el de quien vende. Confirma que no tenga prendas, multas ni deudas." },
  { i: "🛣️", t: "Kilometraje y dueños", q: "Compara los km con el año del auto.", d: "Lo normal son 10.000 a 20.000 km por año. Pregunta cuántos dueños tuvo y por qué se vende." },
  { i: "🔧", t: "Mantenciones", q: "Pide boletas o registros de mantención.", d: "Un auto bien cuidado tiene el aceite, los frenos y la correa de distribución al día." },
  { i: "✅", t: "Revisión técnica", q: "Revisa que la revisión técnica y el seguro estén vigentes.", d: "Si están por vencer, pregunta quién se encarga de renovarlos." },
  { i: "🔍", t: "Inspección del auto", q: "Míralo de día y con calma.", d: "Busca golpes o diferencias de pintura, desgaste parejo en los neumáticos y fugas bajo el motor. Prueba luces, aire y vidrios." },
  { i: "🚗", t: "Prueba de manejo", q: "Maneja en calle y, si puedes, en carretera.", d: "Atiende ruidos raros, vibraciones y que los cambios entren suave. Si puedes, llévalo a un mecánico de confianza." },
  { i: "💲", t: "Precio justo", q: "Compara con autos del mismo modelo, año y km.", d: "Un precio muy por debajo del resto merece desconfianza." },
];

const PREGUNTAS = [
  "¿Cuántos dueños ha tenido el auto?",
  "¿Tiene mantenciones al día? ¿Hay boletas o registros?",
  "¿Está al día el permiso de circulación y la revisión técnica?",
  "¿Tiene prendas, multas o deudas?",
  "¿Aceptan parte de pago o financiamiento?",
];

export default function Guia() {
  const url = SITIO + RUTA;
  return (
    <main>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITULO,
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: "Chillán Vende Autos", url: SITIO },
          publisher: { "@type": "Organization", name: "Chillán Vende Autos", url: SITIO },
        }}
      />
      <section className="guia-hero">
        <div className="wrap">
          <span className="guia-chip">Guía de compra</span>
          <h1>
            Qué revisar antes de comprar un <em>auto usado</em>
          </h1>
          <p>Revisa estos 7 puntos antes de pagar. Son simples y te evitan sorpresas.</p>
          <div className="guia-meta">
            <span>7 pasos</span>
            <span>·</span>
            <span>3 minutos de lectura</span>
          </div>
        </div>
      </section>

      <div className="guia-cuerpo">
        <ol className="guia-pasos">
          {PASOS.map((p, i) => (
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
          <h2>Preguntas que conviene hacer siempre</h2>
          <ul>
            {PREGUNTAS.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>

        <div className="guia-cta">
          <h2>¿Tienes dudas? Te ayudamos</h2>
          <p>
            En Chillán Vende Autos publicamos fotos reales, precio claro y mantenciones informadas en cada auto.
            Escríbenos y te orientamos.
          </p>
          <a className="btn fill" href={wa("Hola, quiero ayuda para elegir un auto usado.")}>Consultar por WhatsApp</a>
          <div className="guia-enlaces">
            <Link href="/catalogo">Ver catálogo</Link>
            <Link href="/financiamiento">Financiamiento</Link>
            <Link href="/revision-tecnica">Revisión técnica</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
