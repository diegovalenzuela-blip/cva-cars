"use client";

import { useMemo, useState } from "react";
import {
  autosSinMovimiento,
  DIAS_SIN_MOVIMIENTO,
  diasEntre,
  enlaceFicha,
  nombreAuto,
  textoInstagram,
  textoMarketplace,
  textoWhatsApp,
  type AutoDifusion,
} from "./difusion";
import { plata, type Oportunidad } from "./tipos";

const FOTOS_MINIMAS = 6;

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

export default function AutosDifusion({
  autos,
  oportunidades,
  hoy,
  avisar,
  soloEstancados,
}: {
  autos: AutoDifusion[] | null;
  oportunidades: Oportunidad[];
  hoy: string;
  avisar: (texto: string, error?: boolean) => void;
  soloEstancados: boolean;
}) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<"todos" | "estancados">(soloEstancados ? "estancados" : "todos");

  const enVenta = useMemo(() => (autos ?? []).filter((a) => a.estado === "disponible"), [autos]);
  const estancados = useMemo(() => autosSinMovimiento(enVenta, oportunidades, hoy), [enVenta, oportunidades, hoy]);
  const idsEstancados = useMemo(() => new Map(estancados.map((x) => [x.auto.id, x.dias])), [estancados]);
  const lista = filtro === "estancados" ? estancados.map((x) => x.auto) : enVenta;

  async function copiarTexto(texto: string, que: string) {
    avisar((await copiar(texto)) ? "Texto copiado: " + que + "." : "No se pudo copiar. Selecciona el texto y cópialo.", false);
  }

  if (!autos) return <div className="ap-vacio"><p>No se pudieron cargar los autos. Recarga la página para reintentar.</p></div>;

  const bloque = (titulo: string, texto: string) => (
    <div className="crm-publicar-bloque">
      <h4>{titulo}</h4>
      <textarea readOnly rows={Math.min(12, texto.split("\n").length + 1)} value={texto} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="ap-b principal" onClick={() => copiarTexto(texto, titulo)}>Copiar texto</button>
    </div>
  );

  return (
    <>
      <div className="ap-resumen crm-resumen">
        <div><b>{enVenta.length}</b><span>Autos en venta</span></div>
        <div className={estancados.length ? "alerta" : ""}><b>{estancados.length}</b><span>Sin movimiento ({DIAS_SIN_MOVIMIENTO}+ días)</span></div>
      </div>
      <label className="crm-filtro">
        <span className="ap-oculto">Qué autos mostrar</span>
        <select value={filtro} onChange={(e) => setFiltro(e.target.value as "todos" | "estancados")}>
          <option value="todos">Todos los autos en venta</option>
          <option value="estancados">Solo los que no se mueven</option>
        </select>
      </label>
      {estancados.length > 0 && filtro === "todos" && (
        <p className="ap-ref">Un auto sin interesados por mucho tiempo suele necesitar mejor precio, más fotos o publicarlo de nuevo.</p>
      )}
      {lista.length === 0 ? (
        <div className="ap-vacio"><p>{filtro === "estancados" ? "Ningún auto está sin movimiento. Buen trabajo." : "No hay autos disponibles en la página."}</p></div>
      ) : (
        <div className="crm-lista">
          {lista.map((a) => {
            const dias = idsEstancados.get(a.id);
            const interesados = oportunidades.filter((o) => o.auto_id === a.id).length;
            return (
              <article key={a.id} className={"crm-tarjeta crm-auto" + (dias !== undefined ? " atrasada" : "")}>
                <div>
                  <h4>{nombreAuto(a)}</h4>
                  <p className="ap-auto-datos">
                    {plata(a.precio)} · {a.codigo}
                    {a.creado_en ? " · " + diasEntre(a.creado_en, hoy) + " días en la página" : ""}
                  </p>
                  <p className="ap-auto-datos">
                    {interesados === 1 ? "1 interesado" : interesados + " interesados"}
                    {a.fotos < FOTOS_MINIMAS ? " · Pocas fotos (" + a.fotos + ")" : ""}
                  </p>
                  {dias !== undefined && <p className="crm-proxima">Sin movimiento hace {dias} días. Revisa precio, fotos o publícalo de nuevo.</p>}
                </div>
                <div className="crm-tarjeta-acc">
                  <div className="ap-botones">
                    <button type="button" className="ap-b principal" aria-expanded={abierto === a.id} onClick={() => setAbierto(abierto === a.id ? null : a.id)}>
                      {abierto === a.id ? "Cerrar" : "Publicar"}
                    </button>
                    <a className="ap-b" href={enlaceFicha(a.codigo)} target="_blank" rel="noreferrer">Ver en la página</a>
                  </div>
                </div>
                {abierto === a.id && (
                  <div className="crm-publicar">
                    <p className="ap-ref">Copia el texto y pégalo en la publicación. Sube las fotos del auto junto con él.</p>
                    {bloque("Marketplace, Chileautos o Yapo", textoMarketplace(a))}
                    {bloque("Instagram o Facebook", textoInstagram(a))}
                    {bloque("Estado o grupos de WhatsApp", textoWhatsApp(a))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
