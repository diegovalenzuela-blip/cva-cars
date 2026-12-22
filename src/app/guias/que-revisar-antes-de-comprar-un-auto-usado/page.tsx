import type { Metadata } from "next";
import { wa } from "@/lib/datos";
import GuiaPagina from "../GuiaPagina";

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
  return (
    <GuiaPagina
      ruta={RUTA}
      titulo={TITULO}
      etiqueta="Guía de compra"
      encabezado={<>Qué revisar antes de comprar un <em>auto usado</em></>}
      intro="Revisa estos 7 puntos antes de pagar. Son simples y te evitan sorpresas."
      pasos={PASOS}
      lista={{ titulo: "Preguntas que conviene hacer siempre", puntos: PREGUNTAS }}
      cierre={{
        titulo: "¿Tienes dudas? Te ayudamos",
        texto:
          "En Chillán Vende Autos publicamos fotos reales, precio claro y mantenciones informadas en cada auto. Escríbenos y te orientamos.",
        boton: "Consultar por WhatsApp",
        href: wa("Hola, quiero ayuda para elegir un auto usado."),
      }}
      enlaces={[
        { href: "/catalogo", t: "Ver catálogo" },
        { href: "/financiamiento", t: "Financiamiento" },
        { href: "/guias/como-vender-tu-auto-usado", t: "Guía para vender" },
      ]}
    />
  );
}
