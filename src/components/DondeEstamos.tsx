"use client";

import "./secciones.css";
import type { CSSProperties, ReactNode } from "react";
import { DIRECCION, HORARIO, INSTAGRAM, FACEBOOK, TIKTOK, TEL, wa } from "@/lib/datos";
import { useReveal } from "@/lib/useReveal";
import { fondoCss } from "@/lib/img";

const retraso = (ms: number): CSSProperties => ({ transitionDelay: ms + "ms" });

// "56922328543" → "+56 9 2232 8543"
const telefono = TEL.replace(/^56(\d)(\d{4})(\d{4})$/, "+56 $1 $2 $3");

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

// Sin mapa todavía: la sección muestra la dirección e invita a escribir antes de venir.
export default function DondeEstamos({ banner = "" }: { banner?: string }) {
  const { ref, visto } = useReveal<HTMLElement>();

  return (
    <section id="contacto" className={"don" + (visto ? " in" : "")} ref={ref}>
      <div
        className="don-banner"
        style={
          banner && visto
            ? {
                backgroundImage:
                  "linear-gradient(180deg, rgba(0,0,0,.4), rgba(0,0,0,.92)), " + fondoCss(banner, 828, 45),
              }
            : undefined
        }
      >
        <div className="wrap">
          <h2 className="rvx" style={retraso(0)}>Contacto</h2>
        </div>
      </div>

      <div className="wrap don-cuerpo">
        <div className="don-panel rvx" style={retraso(160)}>
          <div className="don-wsp">
            <span className="don-icono">
              <Icono>
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </Icono>
            </span>
            <div>
              <h3>Escríbenos por WhatsApp</h3>
              <p>Escríbenos antes de venir y coordinamos tu visita.</p>
              <a className="btn fill don-btn" href={wa("Hola, vi la página de Chillán Vende Autos y quiero hacer una consulta.")}>
                {telefono}
              </a>
            </div>
          </div>

          <ul className="don-datos">
            <li>
              <Icono>
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </Icono>
              <div>
                <strong>Dirección</strong>
                <span>{DIRECCION}</span>
              </div>
            </li>
            <li>
              <Icono>
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </Icono>
              <div>
                <strong>Atención</strong>
                <span>{HORARIO}</span>
              </div>
            </li>
          </ul>

          <div className="don-redes">
            <span>Síguenos</span>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href={TIKTOK} target="_blank" rel="noopener noreferrer">TikTok</a>
          </div>
        </div>
      </div>
    </section>
  );
}
