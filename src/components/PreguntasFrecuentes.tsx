import { JsonLd } from "@/lib/seo";

// Respuestas cortas a lo que más preguntan los compradores. Se muestran en la
// página y también se entregan a Google como preguntas frecuentes.
const PREGUNTAS = [
  {
    p: "¿Tienen financiamiento disponible?",
    r: "Sí, tenemos financiamiento disponible para autos y camionetas usados del año 2014 en adelante. Escríbenos por WhatsApp con el auto que te interesa y te explicamos las opciones.",
  },
  {
    p: "¿Reciben mi auto en parte de pago?",
    r: "Sí. Muchos de nuestros autos aceptan vehículo en parte de pago; lo vemos contigo según el auto que elijas.",
  },
  {
    p: "¿Puedo dejar mi auto en consignación en Chillán?",
    r: "Sí. Lo publicamos con fotos profesionales, lo mostramos y atendemos a los interesados por ti, para que lo vendas más rápido y sin complicarte.",
  },
  {
    p: "¿Los autos tienen mantenciones y papeles al día?",
    r: "Cada ficha informa el respaldo del vehículo y sus mantenciones. Las fotos son reales y el precio es claro.",
  },
  {
    p: "¿Cómo coordino una visita?",
    r: "Escríbenos por WhatsApp al +56 9 2232 8543 y coordinamos la atención en Chillán, de lunes a sábado.",
  },
];

export default function PreguntasFrecuentes() {
  const datos = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PREGUNTAS.map((q) => ({
      "@type": "Question",
      name: q.p,
      acceptedAnswer: { "@type": "Answer", text: q.r },
    })),
  };
  return (
    <section aria-labelledby="faq-titulo" style={{ maxWidth: 820, margin: "0 auto", padding: "48px 20px" }}>
      <JsonLd datos={datos} />
      <h2 id="faq-titulo" style={{ marginBottom: 16 }}>Preguntas frecuentes</h2>
      {PREGUNTAS.map((q) => (
        <details key={q.p} style={{ borderTop: "1px solid rgba(128,128,128,.3)", padding: "12px 0" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>{q.p}</summary>
          <p style={{ marginTop: 8 }}>{q.r}</p>
        </details>
      ))}
    </section>
  );
}
