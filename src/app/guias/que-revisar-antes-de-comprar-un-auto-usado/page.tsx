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
  {
    t: "1. Revisa los papeles",
    d: "Pide el padrón y el permiso de circulación al día, y confirma que el nombre del dueño coincide con quien te vende. Verifica que el auto no tenga prendas, multas ni deudas pendientes. Un auto con papeles claros te evita problemas después de la compra.",
  },
  {
    t: "2. Mira el kilometraje y la historia",
    d: "Compara el kilometraje con el año del auto: lo normal son entre 10.000 y 20.000 km por año. Pregunta cuántos dueños ha tenido y por qué se vende. Mientras más claro sea su historial, mejor.",
  },
  {
    t: "3. Pide las mantenciones",
    d: "Un auto con mantenciones al día, idealmente con boletas o registros, suele estar mejor cuidado. Consulta cuándo fue el último cambio de aceite, de frenos y de correa de distribución.",
  },
  {
    t: "4. Revisa la revisión técnica",
    d: "Confirma que la revisión técnica y el seguro obligatorio estén vigentes. Si el auto está por vencer, pregunta quién se hará cargo de renovarla.",
  },
  {
    t: "5. Inspecciona el auto con calma",
    d: "Hazlo de día. Mira la carrocería buscando diferencias de pintura o golpes, revisa que los neumáticos se desgasten parejo, y fíjate si hay fugas bajo el motor. Por dentro, prueba luces, aire acondicionado, vidrios y todos los controles.",
  },
  {
    t: "6. Haz una prueba de manejo",
    d: "Maneja el auto en calle y, si puedes, en carretera. Atiende ruidos extraños, vibraciones, que el auto se desvíe al frenar y que los cambios entren suave. Si tienes un mecánico de confianza, pídele que lo revise.",
  },
  {
    t: "7. Compara el precio",
    d: "Busca autos parecidos (mismo modelo, año y kilometraje) y compara. Un precio muy bajo respecto al resto merece desconfianza. Si el precio es negociable, pregunta qué incluye.",
  },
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
    <main className="guia">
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
      <h1>{TITULO}</h1>
      <p className="guia-intro">
        Comprar un auto usado es una decisión importante. Esta guía te ayuda a revisar lo esencial para comprar con
        tranquilidad, sea donde sea que compres.
      </p>

      {PASOS.map((p) => (
        <section key={p.t}>
          <h2>{p.t}</h2>
          <p>{p.d}</p>
        </section>
      ))}

      <h2>Preguntas que conviene hacer siempre</h2>
      <ul>
        {PREGUNTAS.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>

      <div className="guia-cta">
        <p>
          En Chillán Vende Autos publicamos fotos reales, precio claro y mantenciones informadas en cada auto. Si tienes
          dudas, escríbenos y te ayudamos.
        </p>
        <a className="btn fill" href={wa("Hola, quiero ayuda para elegir un auto usado.")}>Consultar por WhatsApp</a>
        <div className="guia-enlaces">
          <Link href="/catalogo">Ver catálogo</Link>
          <Link href="/financiamiento">Financiamiento</Link>
          <Link href="/revision-tecnica">Revisión técnica</Link>
        </div>
      </div>
    </main>
  );
}
