"use client";

import "./paginas.css";
import "./consignacion.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { wa } from "@/lib/datos";
import type { FotoFondo } from "@/lib/autos";
import Aparece from "./Aparece";
import FondoAutos from "./FondoAutos";
import FormularioEvaluacion from "./FormularioEvaluacion";
import CompartirPagina from "./CompartirPagina";

// Tiempo entre fotos, en milisegundos (3000 = 3 segundos, 4000 = 4 segundos)
const INTERVALO = 4000;

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const PASOS = [
  {
    t: "Evaluamos tu vehículo",
    d: "Revisamos sus características, estado y antecedentes.",
    i: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  },
  {
    t: "Lo publicamos",
    d: "Creamos contenido, fotografías y publicaciones para promocionarlo.",
    i: <><rect x="3" y="6" width="18" height="14" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l2-3h4l2 3" /></>,
  },
  {
    t: "Gestionamos los interesados",
    d: "Atendemos consultas, coordinamos visitas y negociamos con potenciales compradores.",
    i: <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12Z" /></>,
  },
  {
    t: "Concretamos la venta",
    d: "Coordinamos el cierre de la operación y la transferencia correspondiente.",
    i: <><path d="M20 6 9 17l-5-5" /></>,
  },
];

const BENEFICIOS = [
  "No necesitas publicar tu vehículo por tu cuenta",
  "Nos encargamos de la promoción y difusión",
  "Gestionamos las consultas de los interesados",
  "Coordinamos las visitas",
  "Te mantenemos informado del proceso",
];

// Solo respuestas que ya afirma esta página. Lo que depende de cada caso (comisión,
// plazos) se resuelve por WhatsApp: no se publica ninguna cifra inventada.
const PREGUNTAS: { p: string; r: string }[] = [
  {
    p: "¿Cuánto cuesta dejar mi auto en consignación?",
    r: "No necesitas hacer un pago inicial por el servicio, según las condiciones de consignación vigentes. La comisión y las condiciones dependen de cada caso: escríbenos por WhatsApp y te las explicamos antes de decidir.",
  },
  {
    p: "¿Sigo siendo el dueño de mi vehículo?",
    r: "Sí. Mantienes la propiedad de tu vehículo hasta concretar la venta.",
  },
  {
    p: "¿Qué hacen ustedes por mi auto?",
    r: "Lo evaluamos, creamos las fotos y publicaciones para promocionarlo, atendemos las consultas de los interesados, coordinamos las visitas y te mantenemos informado de cada paso.",
  },
  {
    p: "¿Tengo que atender a los compradores?",
    r: "No. Nosotros gestionamos las consultas, coordinamos las visitas y negociamos con los interesados.",
  },
  {
    p: "¿Cómo empiezo?",
    r: "Completa la solicitud de evaluación más abajo con los datos de tu vehículo. Te escribimos por WhatsApp y coordinamos una visita.",
  },
];

export default function ConsignacionPagina({ fotos }: { fotos: FotoFondo[] }) {
  return (
    <main className="csg cs">
      <section className="csg-hero cs-hero">
        <FondoAutos fotos={fotos} intervalo={INTERVALO} />
        <div className="wrap">
          <span className="csg-etiqueta">Consignación · Sin pago inicial</span>
          <h1><span className="pal2">Nosotros vendemos tu auto por ti</span></h1>
          <span className="csg-linea" aria-hidden="true" />
          <p>
            Sin publicar, sin contestar cientos de mensajes y sin recibir desconocidos en tu casa.
            Lo mostramos, atendemos a los interesados y buscamos tu comprador.
          </p>
          <div className="acc">
            <a className="btn fill" href="#formulario">Quiero vender mi auto</a>
            <a className="btn" href={wa("Hola, quiero consultar por la consignación de mi auto.")}>
              Consultar por WhatsApp
            </a>
          </div>
          <ul className="cs-sellos">
            <li>Fotos profesionales</li>
            <li>Atendemos a los interesados</li>
            <li>El auto sigue siendo tuyo</li>
          </ul>
        </div>
      </section>

      <section className="cs-compara" aria-labelledby="compara-titulo">
        <div className="wrap">
          <Aparece><h2 id="compara-titulo">¿Solo o con nosotros?</h2></Aparece>
          <div className="cs-compara-in">
            <Aparece>
              <div className="cs-col">
                <h3>Por tu cuenta</h3>
                <ul>
                  <li>Sacas las fotos y armas los avisos</li>
                  <li>Contestas mensajes a toda hora</li>
                  <li>Coordinas visitas con desconocidos</li>
                  <li>Negocias el precio tú solo</li>
                  <li>Ves por tu cuenta la transferencia</li>
                </ul>
              </div>
            </Aparece>
            <Aparece retraso={120}>
              <div className="cs-col si">
                <h3>Con Chillán Vende Autos</h3>
                <ul>
                  <li>Hacemos las fotos y publicaciones</li>
                  <li>Respondemos las consultas</li>
                  <li>Coordinamos las visitas</li>
                  <li>Negociamos con los interesados</li>
                  <li>Coordinamos el cierre y la transferencia</li>
                </ul>
                <a className="btn fill" href="#formulario">Evaluar mi auto</a>
              </div>
            </Aparece>
          </div>
        </div>
      </section>

      <section className="cs-proceso">
        <div className="wrap">
          <Aparece><h2>¿Cómo funciona?</h2></Aparece>
          <ol className="cs-ruta">
            {PASOS.map((p, i) => (
              <li key={p.t}>
                <Aparece retraso={i * 90}>
                  <span className="cs-ic"><Icono>{p.i}</Icono></span>
                  <small>Paso {i + 1}</small>
                  <strong>{p.t}</strong>
                  <p>{p.d}</p>
                </Aparece>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cs-razones">
        <div className="wrap cs-razones-in">
          <Aparece className="cs-destacado">
            <span>Sin pago inicial</span>
            <h2>¿Por qué elegirnos?</h2>
            <p>No necesitas realizar un pago inicial por el servicio, según las condiciones de consignación vigentes.</p>
          </Aparece>
          <ul className="cs-lista">
            {BENEFICIOS.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      </section>

      <section className="cs-faq" aria-labelledby="faq-titulo">
        <div className="wrap">
          <Aparece><h2 id="faq-titulo">Preguntas frecuentes</h2></Aparece>
          <div className="cs-faq-lista">
            {PREGUNTAS.map((q) => (
              <details key={q.p}>
                <summary>{q.p}</summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
          <p className="cs-faq-mas">
            ¿Tienes otra duda?{" "}
            <a href={wa("Hola, tengo una consulta sobre la consignación de mi auto.")} target="_blank" rel="noopener noreferrer">
              Escríbenos por WhatsApp
            </a>
          </p>
        </div>
      </section>

      <section className="cs-cierre" id="formulario">
        <div className="wrap csg-form-sec">
          <Aparece>
            <h2>Tu próximo comprador puede estar más cerca de lo que imaginas</h2>
            <p className="sub">Cuéntanos de tu vehículo y solicita una evaluación.</p>
            <div className="csg-cond">
              <h3>Condiciones y comisión</h3>
              <p>Escríbenos por WhatsApp y te explicamos cómo funciona en tu caso.</p>
            </div>
          </Aparece>

          <Aparece retraso={140}>
            <FormularioEvaluacion />
          </Aparece>
        </div>
      </section>

      <div className="wrap">
        <CompartirPagina
          ruta="/consignacion"
          titulo="¿Conoces a alguien que quiere vender su auto?"
          detalle="Mándale esta página: le explicamos cómo lo vendemos por él."
          texto="¿Quieres vender tu auto sin complicarte? En Chillán Vende Autos lo venden por ti:"
        />
        <Aparece>
          <div className="csg-band">
            <h2>¿Prefieres ver cómo exhibimos los autos?</h2>
            <p>Mira el catálogo completo o conoce los otros servicios que ofrecemos.</p>
            <div className="acc" style={{ justifyContent: "center" }}>
              <Link className="btn fill" href="/catalogo">Ver catálogo completo</Link>
              <Link className="btn" href="/servicios">Conocer los servicios</Link>
            </div>
          </div>
        </Aparece>
      </div>
    </main>
  );
}
