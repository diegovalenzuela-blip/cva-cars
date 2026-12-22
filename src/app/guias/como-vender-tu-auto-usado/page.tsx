import type { Metadata } from "next";
import { wa } from "@/lib/datos";
import GuiaPagina from "../GuiaPagina";

const RUTA = "/guias/como-vender-tu-auto-usado";
const TITULO = "Cómo vender tu auto usado en Chillán";

export const metadata: Metadata = {
  title: `${TITULO} | Chillán Vende Autos`,
  description:
    "Guía simple para vender tu auto en Chillán y Ñuble: papeles, precio, fotos, visitas, pago seguro y transferencia. Hazlo por tu cuenta o déjalo en consignación.",
  alternates: { canonical: RUTA },
};

const PASOS = [
  { i: "📄", t: "Junta los papeles", q: "Ten el padrón, el permiso de circulación, la revisión técnica y el seguro obligatorio.", d: "Revisa también si tiene multas o prendas. Es mejor resolverlo antes de publicar." },
  { i: "💲", t: "Define el precio", q: "Mira cuánto piden por autos iguales al tuyo.", d: "Compara modelo, año, kilometraje y estado. Decide desde antes cuál es tu precio mínimo." },
  { i: "🧽", t: "Prepara el auto", q: "Lávalo por dentro y por fuera.", d: "Arregla los detalles simples, como una ampolleta quemada, y junta las boletas de las mantenciones." },
  { i: "📸", t: "Saca buenas fotos", q: "Hazlas de día y con el auto limpio.", d: "Muestra el frente, los costados, la parte de atrás, el interior, el tablero y también los detalles." },
  { i: "✍️", t: "Publica con la verdad", q: "Pon año, versión, kilometraje, dueños y mantenciones.", d: "Si tiene un detalle, cuéntalo. Evitas visitas perdidas y das más confianza." },
  { i: "🤝", t: "Recibe a los interesados", q: "Júntate de día, en un lugar conocido y acompañado.", d: "Pide ver la licencia antes de la prueba de manejo y no dejes que se lleven el auto solos." },
  { i: "🔒", t: "Cobra y transfiere", q: "Confirma el dinero en tu cuenta antes de firmar y entregar el auto.", d: "No te fíes de una foto del comprobante. Haz la transferencia a nombre del comprador, para que el auto no siga a tu nombre." },
];

const CONSIGNACION = [
  "Evaluamos tu auto y lo publicamos con fotos profesionales",
  "Atendemos las consultas y coordinamos las visitas",
  "Negociamos con los interesados y te mantenemos informado",
  "Coordinamos el cierre y la transferencia",
  "El auto sigue siendo tuyo hasta que se vende",
];

export default function Guia() {
  return (
    <GuiaPagina
      ruta={RUTA}
      titulo={TITULO}
      etiqueta="Guía de venta"
      encabezado={<>Cómo vender tu <em>auto usado</em> en Chillán</>}
      intro="Sigue estos 7 pasos para venderlo bien y sin riesgos. Y si no tienes tiempo, lo vendemos por ti."
      pasos={PASOS}
      lista={{ titulo: "¿Prefieres que lo vendamos nosotros?", puntos: CONSIGNACION }}
      cierre={{
        titulo: "Deja tu auto en consignación",
        texto: "Cuéntanos qué auto tienes y te explicamos las condiciones antes de que decidas.",
        boton: "Quiero vender mi auto",
        href: wa("Hola, quiero vender mi auto. ¿Cómo funciona la consignación?"),
      }}
      enlaces={[
        { href: "/consignacion", t: "Cómo funciona la consignación" },
        { href: "/guias/que-revisar-antes-de-comprar-un-auto-usado", t: "Guía para comprar" },
      ]}
    />
  );
}
