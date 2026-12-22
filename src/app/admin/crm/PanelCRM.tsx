"use client";

import "./crm.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ResumenVenta, SelectorEtapa } from "./Campos";
import type { DatosVenta } from "./venta";
import { actualizarOportunidad, cargarAutosDifusion, cargarBaseImportacion, cargarCRM, ErrorCRM } from "./datos";
import AutosDifusion from "./AutosDifusion";
import { autosSinMovimiento, DIAS_SIN_MOVIMIENTO, resumenOrigen, type AutoDifusion } from "./difusion";
import { armarMensaje, enlaceMensaje, PLANTILLAS, plantillaSugerida } from "./mensajes";
import type { BaseCRM } from "./importador/coincidencias";
import AgendaFotos from "./AgendaFotos";
import SolicitudesEvaluacion from "./SolicitudesEvaluacion";
import { ESTADOS_CONSIGNACION, nombreVehiculo, SelectorConsignacion } from "./VehiculosCliente";
import FichaCliente from "./FichaCliente";
import FormContacto from "./FormContacto";
import FormConsignacion from "./FormConsignacion";
import {
  aCSV,
  enlaceWhatsApp,
  estaAbierta,
  ETAPAS,
  fechaCorta,
  fechaLocal,
  hoyISO,
  nombreCanal,
  nombreEtapa,
  plata,
  sumarDias,
  vehiculoDe,
  type AutoCRM,
  type Cliente,
  type Etapa,
  type Oportunidad,
} from "./tipos";

type Vista = "hoy" | "solicitudes" | "oportunidades" | "consignaciones" | "autos" | "fotos";
type Modo = { tipo: "lista" } | { tipo: "nuevo" } | { tipo: "ficha"; id: string };

// Pestañas principales. «Autos» agrupa los autos en venta y las consignaciones.
const VISTAS: [Vista, string][] = [["hoy", "Hoy"], ["oportunidades", "Contactos"], ["autos", "Autos"], ["fotos", "Fotos"], ["solicitudes", "Solicitudes"]];

export default function PanelCRM({
  automotoraId,
  autos,
  avisar,
  marcarAutoVendido,
}: {
  automotoraId: string | null;
  autos: AutoCRM[];
  avisar: (texto: string, error?: boolean) => void;
  marcarAutoVendido: (id: string) => Promise<void>;
}) {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [oportunidades, setOportunidades] = useState<Oportunidad[]>([]);
  const [cargando, setCargando] = useState(true);
  const [sinActivar, setSinActivar] = useState(false);
  const [error, setError] = useState("");
  const [hoy, setHoy] = useState(hoyISO);
  const [vista, setVista] = useState<Vista>("hoy");
  const [modo, setModo] = useState<Modo>({ tipo: "lista" });
  const [busqueda, setBusqueda] = useState("");
  const [etapa, setEtapa] = useState<"abiertas" | "clientes" | Etapa>("abiertas");
  const [ocupada, setOcupada] = useState<string | null>(null);
  const [base, setBase] = useState<BaseCRM | null>(null);
  const [estadoConsignacion, setEstadoConsignacion] = useState("vigentes");
  const [nuevaConsignacion, setNuevaConsignacion] = useState(false);
  const [autosDif, setAutosDif] = useState<AutoDifusion[] | null>(null);
  const [soloEstancados, setSoloEstancados] = useState(false);
  const [periodoOrigen, setPeriodoOrigen] = useState("30");

  const recargar = useCallback(async () => {
    if (!automotoraId) return;
    try {
      const datos = await cargarCRM(automotoraId);
      // Vehículos y consignaciones son opcionales hasta activar sus tablas.
      setBase(await cargarBaseImportacion(automotoraId).catch(() => null));
      setAutosDif(await cargarAutosDifusion(automotoraId).catch(() => null));
      setClientes(datos.clientes);
      setOportunidades(datos.oportunidades);
      setHoy(hoyISO());
      setError("");
      setSinActivar(false);
    } catch (e) {
      setSinActivar(e instanceof ErrorCRM && e.sinActivar);
      setError(e instanceof ErrorCRM ? e.message : "No se pudo cargar el CRM.");
    }
    setCargando(false);
  }, [automotoraId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial al abrir la pestaña
    recargar();
  }, [recargar]);

  const clientePorId = useMemo(() => new Map(clientes.map((c) => [c.id, c])), [clientes]);
  const abiertas = useMemo(() => oportunidades.filter(estaAbierta), [oportunidades]);

  const seguimiento = useMemo(() => {
    const porFecha = (a: Oportunidad, b: Oportunidad) => (a.proxima_fecha ?? "").localeCompare(b.proxima_fecha ?? "");
    return {
      atrasadas: abiertas.filter((o) => o.proxima_fecha && o.proxima_fecha < hoy).sort(porFecha),
      paraHoy: abiertas.filter((o) => o.proxima_fecha === hoy),
      sinFecha: abiertas.filter((o) => !o.proxima_fecha),
      proximas: abiertas.filter((o) => o.proxima_fecha && o.proxima_fecha > hoy).sort(porFecha).slice(0, 10),
    };
  }, [abiertas, hoy]);

  const estancados = useMemo(
    () => autosSinMovimiento((autosDif ?? []).filter((a) => a.estado === "disponible"), oportunidades, hoy),
    [autosDif, oportunidades, hoy]
  );
  const origen = useMemo(
    () => resumenOrigen(oportunidades, periodoOrigen === "todo" ? "0000-01-01" : sumarDias(hoy, -Number(periodoOrigen))),
    [oportunidades, hoy, periodoOrigen]
  );

  const vendidasMes = oportunidades.filter(
    (o) => o.etapa === "vendido" && o.cerrado_en && fechaLocal(o.cerrado_en).slice(0, 7) === hoy.slice(0, 7)
  ).length;

  const termino = busqueda.trim().toLowerCase();
  const coincide = useCallback(
    (c: Cliente | undefined) =>
      !termino ||
      (!!c &&
        [c.nombre, c.rut, c.telefono, c.email, c.red_social, c.comuna].some((v) => v?.toLowerCase().includes(termino))),
    [termino]
  );

  const opsFiltradas = oportunidades.filter((o) => {
    const okEtapa = etapa === "abiertas" || etapa === "clientes" ? estaAbierta(o) : o.etapa === etapa;
    const okTexto = coincide(clientePorId.get(o.cliente_id)) || vehiculoDe(o).toLowerCase().includes(termino);
    return okEtapa && okTexto;
  });
  const clientesFiltrados = clientes.filter(coincide);

  async function cambiarEtapa(o: Oportunidad, nueva: Etapa, motivo: string | null, venta?: DatosVenta | null) {
    setOcupada(o.id);
    try {
      await actualizarOportunidad(o.id, { etapa: nueva, motivo_perdida: motivo, ...(venta ?? {}) });
      avisar("Etapa actualizada: " + nombreEtapa(nueva) + ".");
      await recargar();
      const auto = autos.find((a) => a.id === o.auto_id);
      if (
        nueva === "vendido" &&
        auto &&
        auto.estado !== "vendido" &&
        confirm("¿Marcar también " + auto.marca + " " + auto.modelo + " como vendido? Dejará de aparecer en la página.")
      ) {
        await marcarAutoVendido(auto.id);
      }
    } catch (e) {
      avisar(e instanceof ErrorCRM ? e.message : "No se pudo cambiar la etapa.", true);
    }
    setOcupada(null);
  }

  async function posponer(o: Oportunidad) {
    setOcupada(o.id);
    try {
      await actualizarOportunidad(o.id, { proxima_fecha: sumarDias(hoy, 1) });
      avisar("Seguimiento movido a mañana.");
      await recargar();
    } catch (e) {
      avisar(e instanceof ErrorCRM ? e.message : "No se pudo mover el seguimiento.", true);
    }
    setOcupada(null);
  }

  function descargar(filas: string[][], nombre: string) {
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(new Blob([aCSV(filas)], { type: "text/csv;charset=utf-8" }));
    enlace.download = nombre;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  function exportarConsignaciones() {
    if (!base) return;
    descargar([[
      "Patente", "Marca", "Modelo", "Año", "Kilometraje", "Propietario", "RUT", "Teléfono", "Estado",
      "Precio solicitado", "Precio mínimo", "Tipo comisión", "Comisión", "Condiciones", "Observaciones", "Creada",
    ]].concat(base.consignaciones.map((c) => {
      const v = base.vehiculos.find((x) => x.id === c.vehiculo_id);
      const d = clientePorId.get(c.propietario_id);
      const texto = (x: unknown) => (x === null || x === undefined ? "" : String(x));
      return [
        texto(v?.patente), texto(v?.marca), texto(v?.modelo), texto(v?.anio), texto(v?.km), texto(d?.nombre), texto(d?.rut),
        texto(d?.telefono), c.estado, texto(c.precio_solicitado), texto(c.precio_minimo), texto(c.comision_tipo),
        texto(c.comision_valor), texto(c.condiciones), texto(c.observaciones), c.creado_en ? fechaLocal(c.creado_en) : "",
      ];
    })), "consignaciones-chillan-vende-autos.csv");
  }

  function exportar() {
    const filas = [[
      "Cliente", "RUT", "Teléfono", "Correo", "Red social", "Comuna", "Vehículo", "Qué busca", "Canal",
      "Presupuesto", "Etapa", "Motivo de pérdida", "Próxima acción", "Fecha próxima acción", "Creada",
    ]].concat(
      oportunidades.map((o) => {
        const c = clientePorId.get(o.cliente_id);
        return [
          c?.nombre ?? "", c?.rut ?? "", c?.telefono ?? "", c?.email ?? "", c?.red_social ?? "", c?.comuna ?? "",
          o.auto_resumen ?? "", o.interes ?? "", nombreCanal(o.canal), o.presupuesto ? String(o.presupuesto) : "",
          nombreEtapa(o.etapa), o.motivo_perdida ?? "", o.proxima_accion ?? "", o.proxima_fecha ?? "", fechaLocal(o.creado_en),
        ];
      })
    );
    descargar(filas, "crm-chillan-vende-autos.csv");
  }

  function tarjeta(o: Oportunidad) {
    const c = clientePorId.get(o.cliente_id);
    if (!c) return null;
    const wa = enlaceMensaje(c, armarMensaje(plantillaSugerida(o), c, o));
    const atrasada = estaAbierta(o) && !!o.proxima_fecha && o.proxima_fecha < hoy;
    return (
      <article className={"crm-tarjeta" + (atrasada ? " atrasada" : "")}>
        <div>
          <button type="button" className="crm-nombre" onClick={() => setModo({ tipo: "ficha", id: c.id })}>{c.nombre}</button>
          <p className="crm-vehiculo">{vehiculoDe(o)}</p>
          <p className="ap-auto-datos">
            {nombreEtapa(o.etapa)} · {nombreCanal(o.canal)}{o.presupuesto ? " · " + plata(o.presupuesto) : ""}
          </p>
          {o.motivo_perdida && <p className="ap-auto-datos">Motivo: {o.motivo_perdida}</p>}
          {o.etapa === "vendido" && <ResumenVenta o={o} />}
          {estaAbierta(o) && (
            <p className={"crm-proxima" + (o.proxima_fecha ? "" : " falta")}>
              {o.proxima_fecha
                ? (atrasada ? "Atrasado · " : "") + fechaCorta(o.proxima_fecha) + ": " + (o.proxima_accion || "Hacer seguimiento")
                : "Falta definir próxima acción"}
            </p>
          )}
        </div>
        <div className="crm-tarjeta-acc">
          <SelectorEtapa
            key={o.etapa}
            oportunidad={o}
            ocupado={ocupada === o.id}
            cambiar={(e, m, v) => cambiarEtapa(o, e, m, v)}
          />
          <div className="ap-botones">
            {wa && <a className="ap-b principal" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}
            {c.telefono && <a className="ap-b" href={"tel:" + c.telefono}>Llamar</a>}
            <button type="button" className="ap-b" onClick={() => setModo({ tipo: "ficha", id: c.id })}>Ficha</button>
            {c.telefono && (
              <details className="crm-mensajes">
                <summary className="ap-b">Otros mensajes</summary>
                <div>
                  {PLANTILLAS.map((p) => (
                    <a key={p.v} href={enlaceMensaje(c, armarMensaje(p.v, c, o)) ?? undefined} target="_blank" rel="noreferrer">{p.t}</a>
                  ))}
                </div>
              </details>
            )}
            {estaAbierta(o) && o.proxima_fecha && o.proxima_fecha <= hoy && (
              <button type="button" className="ap-b" disabled={ocupada === o.id} onClick={() => posponer(o)}>Mañana</button>
            )}
          </div>
        </div>
      </article>
    );
  }

  const grupo = (titulo: string, lista: Oportunidad[]) =>
    lista.length > 0 && (
      <div className="crm-grupo">
        <h3>{titulo} <em>{lista.length}</em></h3>
        <div className="crm-lista">{lista.map((o) => <div key={o.id}>{tarjeta(o)}</div>)}</div>
      </div>
    );

  if (sinActivar) {
    return (
      <section className="crm" aria-label="Clientes">
        <div className="ap-vacio">
          <h2>CRM pendiente de activar</h2>
          <p>Falta crear sus tablas en la base de datos. El resto del panel sigue funcionando normalmente.</p>
        </div>
      </section>
    );
  }

  const ficha = modo.tipo === "ficha" ? clientePorId.get(modo.id) : undefined;

  return (
    <section className="crm" aria-label="Clientes">
      {error && (
        <p className="adm-msg">
          {error} <button type="button" className="ap-b" onClick={recargar}>Reintentar</button>
        </p>
      )}

      {modo.tipo === "nuevo" && automotoraId ? (
        <FormContacto
          automotoraId={automotoraId}
          clientes={clientes}
          autos={autos}
          hoy={hoy}
          avisar={avisar}
          abrirFicha={(id) => setModo({ tipo: "ficha", id })}
          cerrar={() => setModo({ tipo: "lista" })}
          listo={async (id, seguir) => {
            await recargar();
            if (!seguir) setModo({ tipo: "ficha", id });
          }}
        />
      ) : ficha && automotoraId ? (
        <FichaCliente
          key={ficha.id}
          cliente={ficha}
          oportunidades={oportunidades.filter((o) => o.cliente_id === ficha.id)}
          automotoraId={automotoraId}
          autos={autos}
          hoy={hoy}
          avisar={avisar}
          recargar={recargar}
          base={base}
          cambiarEtapa={cambiarEtapa}
          cerrar={() => setModo({ tipo: "lista" })}
        />
      ) : (
        <>
          <div className="crm-cab">
            <h2>CRM</h2>
            <div className="ap-botones">
              <button type="button" className="ap-b principal" onClick={() => setModo({ tipo: "nuevo" })} disabled={!automotoraId}>
                + Contacto
              </button>
              <button
                type="button"
                className="ap-b principal"
                disabled={!automotoraId || !base}
                onClick={() => { setVista("consignaciones"); setNuevaConsignacion(true); }}
              >
                + Consignación
              </button>
            </div>
          </div>

          <div className="ap-resumen crm-resumen">
            <div><b>{seguimiento.paraHoy.length}</b><span>Para hoy</span></div>
            <div className={seguimiento.atrasadas.length ? "alerta" : ""}><b>{seguimiento.atrasadas.length}</b><span>Atrasados</span></div>
            <div><b>{abiertas.length}</b><span>Oportunidades abiertas</span></div>
            <div><b>{vendidasMes}</b><span>Vendidos este mes</span></div>
          </div>

          <div className="crm-vistas" role="group" aria-label="Vista del CRM">
            {VISTAS.map(([v, t]) => {
              const activa = vista === v || (v === "autos" && vista === "consignaciones");
              return (
                <button key={v} type="button" className={"ap-b" + (activa ? " activo" : "")} aria-pressed={activa} onClick={() => { setSoloEstancados(false); setVista(v); }}>
                  {t}
                </button>
              );
            })}
          </div>
          {(vista === "autos" || vista === "consignaciones") && (
            <div className="crm-vistas crm-sub-vistas" role="group" aria-label="Autos">
              {([["autos", "En venta"], ["consignaciones", "Consignaciones"]] as [Vista, string][]).map(([v, t]) => (
                <button key={v} type="button" className={"ap-b" + (vista === v ? " activo" : "")} aria-pressed={vista === v} onClick={() => setVista(v)}>{t}</button>
              ))}
            </div>
          )}

          {cargando ? (
            <p className="ap-conteo">Cargando…</p>
          ) : vista === "hoy" ? (
            <>
              {estancados.length > 0 && (
                <div className="crm-aviso">
                  <p>
                    <b>{estancados.length === 1 ? "1 auto lleva" : estancados.length + " autos llevan"} {DIAS_SIN_MOVIMIENTO}+ días sin movimiento.</b>{" "}
                    Revisa precio, fotos o publícalos de nuevo.
                  </p>
                  <button type="button" className="ap-b principal" onClick={() => { setSoloEstancados(true); setVista("autos"); }}>Ver autos</button>
                </div>
              )}
              {abiertas.length === 0 ? (
                <div className="ap-vacio"><p>Todavía no hay oportunidades abiertas. Agrega tu primer contacto para empezar.</p></div>
              ) : (
                <>
                  {grupo("Contactar ya (atrasados)", seguimiento.atrasadas)}
                  {grupo("Contactar hoy", seguimiento.paraHoy)}
                  {grupo("Sin próxima acción", seguimiento.sinFecha)}
                  {grupo("Próximos", seguimiento.proximas)}
                </>
              )}
              {oportunidades.length > 0 && (
                <details className="crm-grupo crm-origen">
                  <summary>¿De dónde llegan los interesados?</summary>
                  <div className="crm-sub">
                    <label className="crm-filtro">
                      <span className="ap-oculto">Período</span>
                      <select value={periodoOrigen} onChange={(e) => setPeriodoOrigen(e.target.value)}>
                        <option value="30">Últimos 30 días</option>
                        <option value="90">Últimos 90 días</option>
                        <option value="todo">Todo el tiempo</option>
                      </select>
                    </label>
                  </div>
                  {origen.length === 0 ? (
                    <p className="ap-ref">No hay interesados en este período.</p>
                  ) : (
                    <table className="crm-tabla">
                      <thead><tr><th>Canal</th><th>Interesados</th><th>Abiertos</th><th>Vendidos</th></tr></thead>
                      <tbody>
                        {origen.map((f) => (
                          <tr key={f.canal}><td>{nombreCanal(f.canal)}</td><td>{f.interesados}</td><td>{f.abiertas}</td><td>{f.vendidos}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <p className="ap-ref">Al anotar cada contacto elige cómo llegó (Instagram, Marketplace, página…). Así sabrás dónde conviene publicar más.</p>
                </details>
              )}
            </>
          ) : vista === "solicitudes" && automotoraId ? (
            <SolicitudesEvaluacion
              automotoraId={automotoraId}
              clientes={clientes}
              avisar={avisar}
              recargarCRM={recargar}
              abrirFicha={(id) => setModo({ tipo: "ficha", id })}
            />
          ) : vista === "autos" ? (
            <AutosDifusion autos={autosDif} oportunidades={oportunidades} hoy={hoy} avisar={avisar} soloEstancados={soloEstancados} />
          ) : vista === "fotos" && automotoraId ? (
            <AgendaFotos
              automotoraId={automotoraId}
              clientes={clientes}
              avisar={avisar}
              abrirFicha={(id) => setModo({ tipo: "ficha", id })}
            />
          ) : vista === "consignaciones" ? (
            !base ? (
              <div className="ap-vacio"><p>Las consignaciones estarán disponibles cuando se active el importador.</p></div>
            ) : (
              <>
                {nuevaConsignacion && automotoraId ? (
                  <FormConsignacion
                    automotoraId={automotoraId}
                    clientes={clientes}
                    avisar={avisar}
                    cerrar={() => setNuevaConsignacion(false)}
                    guardado={async (seguir) => {
                      if (!seguir) setNuevaConsignacion(false);
                      await recargar();
                    }}
                  />
                ) : (
                  <button type="button" className="btn fill" onClick={() => setNuevaConsignacion(true)}>+ Nueva consignación</button>
                )}
                <div className="ap-barra crm-barra">
                  <label className="ap-buscar">
                    <span className="ap-oculto">Buscar consignación</span>
                    <input
                      type="search"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder="Buscar por dueño, teléfono, patente o vehículo…"
                    />
                  </label>
                </div>
                <button type="button" className="ap-b crm-respaldo" onClick={exportarConsignaciones} disabled={!base.consignaciones.length}>
                  Descargar consignaciones (CSV)
                </button>
                <label className="crm-filtro">
                  <span className="ap-oculto">Filtrar consignaciones</span>
                  <select value={estadoConsignacion} onChange={(e) => setEstadoConsignacion(e.target.value)}>
                    <option value="vigentes">Vigentes</option>
                    <option value="todas">Todas</option>
                    {ESTADOS_CONSIGNACION.map((x) => <option key={x.v} value={x.v}>{x.t}</option>)}
                  </select>
                </label>
                {(() => {
                  const lista = base.consignaciones.filter((c) =>
                    estadoConsignacion === "todas" ? true
                    : estadoConsignacion === "vigentes" ? ["por_confirmar", "activa"].includes(c.estado)
                    : c.estado === estadoConsignacion
                  ).filter((c) => {
                    const v = base.vehiculos.find((x) => x.id === c.vehiculo_id);
                    return coincide(clientePorId.get(c.propietario_id)) || (!!v && `${nombreVehiculo(v)} ${v.patente}`.toLowerCase().includes(termino));
                  });
                  if (!lista.length) return <div className="ap-vacio"><p>No hay consignaciones para mostrar.</p></div>;
                  return (
                    <div className="crm-lista">
                      {lista.map((c) => {
                        const v = base.vehiculos.find((x) => x.id === c.vehiculo_id);
                        const dueno = clientePorId.get(c.propietario_id);
                        return (
                          <article key={c.id} className="crm-tarjeta">
                            <div>
                              <button type="button" className="crm-nombre" onClick={() => dueno && setModo({ tipo: "ficha", id: dueno.id })}>
                                {v ? nombreVehiculo(v) : "Vehículo"}
                              </button>
                              <p className="crm-vehiculo">{v?.patente} · {dueno?.nombre}{dueno?.telefono ? " · " + dueno.telefono : ""}</p>
                              <p className="ap-auto-datos">
                                {[c.precio_solicitado ? plata(c.precio_solicitado) : null, c.precio_minimo ? `Mínimo ${plata(c.precio_minimo)}` : null].filter(Boolean).join(" · ") || "Sin precio informado"}
                              </p>
                            </div>
                            <div className="crm-tarjeta-acc">
                              <SelectorConsignacion consignacion={c} avisar={avisar} recargar={recargar} />
                              <div className="ap-botones">
                                {dueno && enlaceWhatsApp(dueno) && <a className="ap-b principal" href={enlaceWhatsApp(dueno)!} target="_blank" rel="noreferrer">WhatsApp</a>}
                                {dueno?.telefono && <a className="ap-b" href={"tel:" + dueno.telefono}>Llamar</a>}
                                {dueno && <button type="button" className="ap-b" onClick={() => setModo({ tipo: "ficha", id: dueno.id })}>Ficha</button>}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  );
                })()}
              </>
            )
          ) : (
            <>
              <div className="ap-barra crm-barra">
                <label className="ap-buscar">
                  <span className="ap-oculto">Buscar</span>
                  <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por nombre, teléfono o vehículo…"
                  />
                </label>
                {(
                  <label>
                    <span className="ap-oculto">Filtrar por etapa</span>
                    <select value={etapa} onChange={(e) => setEtapa(e.target.value as "abiertas" | "clientes" | Etapa)}>
                      <option value="abiertas">Todas las abiertas</option>
                      {ETAPAS.map((x) => (
                        <option key={x.v} value={x.v}>
                          {x.t} ({oportunidades.filter((o) => o.etapa === x.v).length})
                        </option>
                      ))}
                      <option value="clientes">Todos los clientes ({clientes.length})</option>
                    </select>
                  </label>
                )}
              </div>

              {etapa !== "clientes" ? (
                opsFiltradas.length === 0 ? (
                  <div className="ap-vacio"><p>No hay oportunidades con estos filtros.</p></div>
                ) : (
                  <div className="crm-lista">{opsFiltradas.map((o) => <div key={o.id}>{tarjeta(o)}</div>)}</div>
                )
              ) : clientesFiltrados.length === 0 ? (
                <div className="ap-vacio"><p>No hay clientes para mostrar.</p></div>
              ) : (
                <div className="crm-lista">
                  {clientesFiltrados.map((c) => {
                    const propias = oportunidades.filter((o) => o.cliente_id === c.id);
                    return (
                      <button key={c.id} type="button" className="crm-cliente" onClick={() => setModo({ tipo: "ficha", id: c.id })}>
                        <b>{c.nombre}</b>
                        <span>{[c.rut, c.telefono, c.email, c.red_social, c.comuna].filter(Boolean).join(" · ")}</span>
                        <em>{propias.filter(estaAbierta).length} abiertas · {propias.length} en total</em>
                      </button>
                    );
                  })}
                </div>
              )}
              <button type="button" className="ap-b crm-respaldo" onClick={exportar} disabled={!oportunidades.length}>
                Descargar contactos (Excel/CSV)
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
