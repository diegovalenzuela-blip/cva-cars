"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { SITIO } from "@/lib/seo";

export type OfertaAuto = { codigo: string; nombre: string; precio: number; antes: number };

const plata = (n: number) => "$" + n.toLocaleString("es-CL");

type Suscriptor = {
  id: string;
  email: string;
  telefono: string;
  origen: string | null;
  creado_en: string;
};

export default function Suscriptores({
  avisar,
  onTotal,
  ofertas,
}: {
  avisar: (texto: string, error?: boolean) => void;
  onTotal: (n: number) => void;
  ofertas: OfertaAuto[];
}) {
  const [suscriptores, setSuscriptores] = useState<Suscriptor[]>([]);
  const [busquedaSus, setBusquedaSus] = useState("");
  const [errorSus, setErrorSus] = useState("");

  const cargarSuscriptores = useCallback(async () => {
    const { data, error } = await supabase
      .from("suscriptores")
      .select("id,email,telefono,origen,creado_en")
      .order("creado_en", { ascending: false });
    if (error) {
      setErrorSus("No se pudo cargar la lista de suscriptores: " + error.message);
      return;
    }
    setErrorSus("");
    const lista = (data as Suscriptor[]) ?? [];
    setSuscriptores(lista);
    onTotal(lista.length);
  }, [onTotal]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga al abrir la pestaña
    cargarSuscriptores();
  }, [cargarSuscriptores]);

  async function borrarSuscriptor(s: Suscriptor) {
    if (!confirm("¿Quitar a " + s.email + " de la lista? No se puede deshacer.")) return;
    const { error } = await supabase.from("suscriptores").delete().eq("id", s.id);
    if (error) avisar("Error: " + error.message, true);
    else {
      avisar("Suscriptor quitado de la lista.");
      cargarSuscriptores();
    }
  }

  function exportarSuscriptores() {
    const filas = [["Fecha", "Correo", "Teléfono", "Página"]].concat(
      suscriptores.map((s) => [
        new Date(s.creado_en).toLocaleString("es-CL"),
        s.email,
        s.telefono,
        s.origen ?? "",
      ])
    );
    // Separado por ";" y con BOM para que Excel en español lo abra bien.
    const csv = "﻿" + filas.map((f) => f.map((c) => '"' + c.replace(/"/g, '""') + '"').join(";")).join("\r\n");
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    enlace.download = "suscriptores-chillan-vende-autos.csv";
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  async function copiarCorreos() {
    try {
      await navigator.clipboard.writeText(suscriptores.map((s) => s.email).join(", "));
      avisar(suscriptores.length + " correos copiados. Pégalos en tu correo (en CCO).");
    } catch {
      avisar("No se pudieron copiar los correos.", true);
    }
  }

  // Mensaje con todos los autos que hoy están en oferta. Se puede editar antes de enviarlo.
  const mensajeOfertas = useMemo(() => {
    if (!ofertas.length) return "";
    const lineas = ofertas.map(
      (o) =>
        "• " + o.nombre + ": antes " + plata(o.antes) + ", ahora " + plata(o.precio) +
        " (−" + Math.floor(((o.antes - o.precio) / o.antes) * 100) + "%)\n  " + SITIO + "/autos/" + encodeURIComponent(o.codigo)
    );
    return (
      "Hola, te escribe Chillán Vende Autos. Estos autos bajaron de precio:\n\n" +
      lineas.join("\n\n") +
      "\n\nMira todas las ofertas aquí: " + SITIO + "/ofertas"
    );
  }, [ofertas]);
  const [editado, setEditado] = useState<string | null>(null);
  const mensaje = editado ?? mensajeOfertas;

  async function copiarMensaje() {
    try {
      await navigator.clipboard.writeText(mensaje);
      avisar("Mensaje copiado. Pégalo en WhatsApp o en tu correo.");
    } catch {
      avisar("No se pudo copiar el mensaje.", true);
    }
  }

  // Correo con todos los suscritos en copia oculta. Si son muchos, el enlace es demasiado largo para abrirlo:
  // en ese caso se copian los correos y se pegan en el correo.
  const enlaceCorreo =
    "mailto:?bcc=" + encodeURIComponent(suscriptores.map((s) => s.email).join(",")) +
    "&subject=" + encodeURIComponent("Autos en oferta en Chillán Vende Autos") +
    "&body=" + encodeURIComponent(mensaje);
  const correoMuyLargo = enlaceCorreo.length > 1800;

  const suscriptoresFiltrados = useMemo(() => {
    const t = busquedaSus.trim().toLowerCase();
    return suscriptores.filter((s) => !t || s.email.toLowerCase().includes(t) || s.telefono.includes(t));
  }, [suscriptores, busquedaSus]);

  return (
        <section aria-label="Suscriptores">
          <div className="ap-form-titulo">
            <h2>Suscriptores</h2>
            <span className="ap-ref">Personas que pidieron recibir noticias y ofertas</span>
          </div>
          {errorSus && <p className="adm-msg">{errorSus}</p>}
          <div className="ap-barra">
            <label className="ap-buscar">
              <span className="ap-oculto">Buscar suscriptor</span>
              <input type="search" value={busquedaSus} onChange={(e) => setBusquedaSus(e.target.value)} placeholder="Buscar por correo o teléfono…" />
            </label>
            <button type="button" className="btn" onClick={copiarCorreos} disabled={!suscriptores.length}>Copiar correos</button>
            <button type="button" className="btn fill" onClick={exportarSuscriptores} disabled={!suscriptores.length}>Descargar Excel (CSV)</button>
          </div>
          <div className="ap-ofertas-envio">
            <h3>Enviar los autos en oferta</h3>
            {ofertas.length === 0 ? (
              <p className="ap-ayuda">
                Ahora no hay autos en oferta. En Catálogo, usa <b>Bajar precio</b> en un auto y aquí aparecerá el mensaje listo para enviar.
              </p>
            ) : (
              <>
                <p className="ap-ayuda">
                  {ofertas.length} auto(s) en oferta. El mensaje se arma solo con precio antes y ahora y el enlace de cada auto. Puedes editarlo.
                </p>
                <textarea
                  className="ap-ofertas-texto"
                  rows={Math.min(14, 4 + ofertas.length * 3)}
                  value={mensaje}
                  onChange={(e) => setEditado(e.target.value)}
                  aria-label="Mensaje de ofertas"
                />
                <div className="ap-barra">
                  <button type="button" className="btn fill" onClick={copiarMensaje}>Copiar mensaje</button>
                  <button type="button" className="btn" onClick={copiarCorreos} disabled={!suscriptores.length}>Copiar correos</button>
                  {!correoMuyLargo && suscriptores.length > 0 && (
                    <a className="btn" href={enlaceCorreo}>Abrir en mi correo</a>
                  )}
                  {editado !== null && (
                    <button type="button" className="btn" onClick={() => setEditado(null)}>Volver al texto automático</button>
                  )}
                </div>
                {correoMuyLargo && (
                  <p className="ap-ayuda">Son muchos suscritos para abrir el correo directo: copia el mensaje y los correos y pégalos (los correos en CCO).</p>
                )}
                <p className="ap-ayuda">Por WhatsApp: en la tabla, el botón <b>Enviar ofertas</b> abre el chat de cada persona con este mismo mensaje.</p>
              </>
            )}
          </div>

          <p className="ap-conteo">{suscriptoresFiltrados.length} de {suscriptores.length} suscriptores</p>

          {suscriptores.length === 0 ? (
            <div className="ap-vacio">
              <p>Todavía no hay suscriptores. Aparecerán aquí cuando alguien se anote desde la ventana de la página.</p>
            </div>
          ) : (
            <div className="ap-tabla-envoltura">
              <table className="ap-tabla">
                <thead>
                  <tr><th>Fecha</th><th>Correo</th><th>Teléfono</th>{ofertas.length > 0 && <th>Ofertas</th>}<th>Página</th><th><span className="ap-oculto">Acciones</span></th></tr>
                </thead>
                <tbody>
                  {suscriptoresFiltrados.map((s) => (
                    <tr key={s.id}>
                      <td>{new Date(s.creado_en).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" })}</td>
                      <td><a href={"mailto:" + s.email}>{s.email}</a></td>
                      <td><a href={"https://wa.me/" + s.telefono.replace(/\D/g, "")} target="_blank" rel="noreferrer">{s.telefono}</a></td>
                      {ofertas.length > 0 && (
                        <td>
                          <a
                            className="ap-b principal"
                            href={"https://wa.me/" + s.telefono.replace(/\D/g, "") + "?text=" + encodeURIComponent(mensaje)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Enviar ofertas
                          </a>
                        </td>
                      )}
                      <td>{s.origen ?? "—"}</td>
                      <td><button type="button" className="ap-b peligro" onClick={() => borrarSuscriptor(s)}>Quitar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
  );
}
