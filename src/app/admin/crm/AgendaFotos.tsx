"use client";

import { useEffect, useMemo, useState } from "react";
import {
  actualizarSesion,
  borrarSesion,
  cambiarEstadoSesion,
  crearSesion,
  ErrorCRM,
  listarSesiones,
  listarVehiculosAgenda,
} from "./datos";
import {
  agruparPorDia,
  borradorSesion,
  etiquetaDia,
  horaCorta,
  lunesDe,
  nombreEstadoSesion,
  validarSesion,
  type BorradorSesion,
  type EstadoSesion,
  type SesionFoto,
} from "./agenda";
import { fechaCorta, hoyISO, sumarDias, type Cliente } from "./tipos";

type Vehiculo = Awaited<ReturnType<typeof listarVehiculosAgenda>>[number];
type Carga = { clave: string; sesiones: SesionFoto[]; vehiculos: Vehiculo[]; error: string | null };
type Modo = { tipo: "nueva" } | { tipo: "editar"; sesion: SesionFoto } | null;

const SIN_SESIONES: SesionFoto[] = [];
const SIN_VEHICULOS: Vehiculo[] = [];

const nombreVehiculo = (v: Vehiculo) => [v.marca, v.modelo, v.anio].filter(Boolean).join(" ") || "Vehículo";

export default function AgendaFotos({
  automotoraId,
  clientes,
  avisar,
  abrirFicha,
}: {
  automotoraId: string;
  clientes: Cliente[];
  avisar: (texto: string, error?: boolean) => void;
  abrirFicha: (id: string) => void;
}) {
  const [desde, setDesde] = useState(() => lunesDe(hoyISO()));
  const [version, setVersion] = useState(0);
  const [carga, setCarga] = useState<Carga | null>(null);
  const [modo, setModo] = useState<Modo>(null);
  const [ocupada, setOcupada] = useState<string | null>(null);

  const hasta = sumarDias(desde, 6);
  const clave = `${desde}|${version}`;

  useEffect(() => {
    let vigente = true;
    Promise.all([listarSesiones(automotoraId, desde, sumarDias(desde, 6)), listarVehiculosAgenda(automotoraId)])
      .then(([sesiones, vehiculos]) => {
        if (vigente) setCarga({ clave, sesiones, vehiculos, error: null });
      })
      .catch((e) => {
        if (!vigente) return;
        const texto =
          e instanceof ErrorCRM && e.sinActivar
            ? "La agenda de fotos todavía no está activada en la base de datos."
            : e instanceof ErrorCRM
              ? e.message
              : "No se pudo cargar la agenda.";
        setCarga({ clave, sesiones: [], vehiculos: [], error: texto });
      });
    return () => {
      vigente = false;
    };
  }, [automotoraId, desde, clave]);

  const recargar = () => setVersion((v) => v + 1);
  const cargando = !carga || carga.clave !== clave;
  const sesiones = carga?.sesiones ?? SIN_SESIONES;
  const vehiculos = carga?.vehiculos ?? SIN_VEHICULOS;
  const porCliente = useMemo(() => new Map(clientes.map((c) => [c.id, c])), [clientes]);
  const porVehiculo = useMemo(() => new Map(vehiculos.map((v) => [v.id, v])), [vehiculos]);
  const dias = useMemo(() => agruparPorDia(sesiones), [sesiones]);
  const hoy = hoyISO();

  async function accion(id: string, trabajo: () => Promise<void>, ok: string) {
    setOcupada(id);
    try {
      await trabajo();
      avisar(ok);
      recargar();
    } catch (e) {
      avisar(e instanceof ErrorCRM ? e.message : "No se pudo completar la acción.", true);
    } finally {
      setOcupada(null);
    }
  }

  const cambiarEstado = (s: SesionFoto, estado: EstadoSesion) =>
    accion(s.id, () => cambiarEstadoSesion(s.id, estado), `Sesión ${nombreEstadoSesion(estado).toLowerCase()}.`);

  function borrar(s: SesionFoto) {
    if (!window.confirm("¿Borrar esta sesión de fotos? No se puede deshacer.")) return;
    accion(s.id, () => borrarSesion(s.id), "Sesión borrada.");
  }

  function recordatorio(s: SesionFoto) {
    const c = porCliente.get(s.cliente_id);
    if (!c?.telefono) return null;
    const texto = `Hola ${c.nombre.trim().split(/\s+/)[0]}, te recordamos tu sesión de fotos en Chillán Vende Autos el ${etiquetaDia(s.fecha)} a las ${horaCorta(s.hora)}.`;
    return "https://wa.me/" + c.telefono.slice(1) + "?text=" + encodeURIComponent(texto);
  }

  return (
    <div className="crm-agenda">
      <div className="crm-cab">
        <div>
          <h3>Sesiones de fotos</h3>
          <p className="ap-conteo">
            {fechaCorta(desde)} – {fechaCorta(hasta)}
          </p>
        </div>
        <button type="button" className="btn fill" onClick={() => setModo({ tipo: "nueva" })}>+ Agendar sesión</button>
      </div>

      <div className="crm-vistas" role="group" aria-label="Semana">
        <button type="button" className="ap-b" onClick={() => setDesde(sumarDias(desde, -7))}>← Semana anterior</button>
        <button type="button" className="ap-b" onClick={() => setDesde(lunesDe(hoy))} disabled={desde === lunesDe(hoy)}>Esta semana</button>
        <button type="button" className="ap-b" onClick={() => setDesde(sumarDias(desde, 7))}>Semana siguiente →</button>
      </div>

      {modo && (
        <FormSesion
          key={modo.tipo === "editar" ? modo.sesion.id : "nueva"}
          automotoraId={automotoraId}
          clientes={clientes}
          vehiculos={vehiculos}
          inicial={modo.tipo === "editar" ? modo.sesion : undefined}
          fechaInicial={hoy >= desde && hoy <= hasta ? hoy : desde}
          avisar={avisar}
          cerrar={() => setModo(null)}
          guardado={() => {
            setModo(null);
            recargar();
          }}
        />
      )}

      {cargando ? (
        <p className="ap-conteo">Cargando…</p>
      ) : carga?.error ? (
        <div className="ap-vacio"><p>{carga.error}</p></div>
      ) : dias.length === 0 ? (
        <div className="ap-vacio"><p>No hay sesiones esta semana. Pulsa «Agendar sesión» para crear la primera.</p></div>
      ) : (
        dias.map(([dia, lista]) => (
          <section key={dia} className="crm-grupo">
            <h3>
              <span className="crm-dia">{etiquetaDia(dia)}</span>
              {dia === hoy && <em>Hoy</em>}
            </h3>
            <div className="crm-lista">
              {lista.map((s) => {
                const cliente = porCliente.get(s.cliente_id);
                const vehiculo = s.vehiculo_id ? porVehiculo.get(s.vehiculo_id) : undefined;
                const aviso = s.estado === "agendada" ? recordatorio(s) : null;
                return (
                  <article key={s.id} className={"crm-tarjeta crm-sesion " + s.estado}>
                    <div>
                      <p className="crm-hora">{horaCorta(s.hora)}</p>
                      <h4>
                        <button type="button" className="crm-nombre" onClick={() => abrirFicha(s.cliente_id)}>
                          {cliente?.nombre ?? "Cliente eliminado"}
                        </button>
                      </h4>
                      {vehiculo && <p className="crm-vehiculo">{nombreVehiculo(vehiculo)} · {vehiculo.patente}</p>}
                      {s.notas && <p className="crm-notas">{s.notas}</p>}
                      <p className={"crm-estado-sesion " + s.estado}>{nombreEstadoSesion(s.estado)}</p>
                    </div>
                    <div className="crm-tarjeta-acc">
                      {s.estado === "agendada" ? (
                        <>
                          <button type="button" className="ap-b" disabled={ocupada === s.id} onClick={() => cambiarEstado(s, "hecha")}>Marcar como hecha</button>
                          {aviso && <a className="ap-b" href={aviso} target="_blank" rel="noopener noreferrer">Recordar por WhatsApp</a>}
                          <button type="button" className="ap-b" disabled={ocupada === s.id} onClick={() => setModo({ tipo: "editar", sesion: s })}>Cambiar día u hora</button>
                          <button type="button" className="ap-b" disabled={ocupada === s.id} onClick={() => cambiarEstado(s, "cancelada")}>Cancelar sesión</button>
                        </>
                      ) : (
                        <button type="button" className="ap-b" disabled={ocupada === s.id} onClick={() => cambiarEstado(s, "agendada")}>Volver a agendar</button>
                      )}
                      <button type="button" className="ap-b" disabled={ocupada === s.id} onClick={() => borrar(s)}>Borrar</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function FormSesion({
  automotoraId,
  clientes,
  vehiculos,
  inicial,
  fechaInicial,
  avisar,
  cerrar,
  guardado,
}: {
  automotoraId: string;
  clientes: Cliente[];
  vehiculos: Vehiculo[];
  inicial?: SesionFoto;
  fechaInicial: string;
  avisar: (texto: string, error?: boolean) => void;
  cerrar: () => void;
  guardado: () => void;
}) {
  const [b, setB] = useState<BorradorSesion>(() => borradorSesion(fechaInicial, inicial));
  const [guardando, setGuardando] = useState(false);
  const ordenados = useMemo(() => [...clientes].sort((x, y) => x.nombre.localeCompare(y.nombre, "es")), [clientes]);
  const delCliente = vehiculos.filter((v) => v.cliente_id === b.cliente_id);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const r = validarSesion(b);
    if ("error" in r) {
      avisar(r.error, true);
      return;
    }
    setGuardando(true);
    try {
      if (inicial) await actualizarSesion(inicial.id, r.datos);
      else await crearSesion(automotoraId, r.datos);
      avisar(inicial ? "Sesión actualizada." : "Sesión agendada.");
      guardado();
    } catch (err) {
      avisar(err instanceof ErrorCRM ? err.message : "No se pudo guardar la sesión.", true);
      setGuardando(false);
    }
  }

  return (
    <form className="crm-form" onSubmit={guardar}>
      <fieldset className="ap-bloque">
        <legend>{inicial ? "Cambiar sesión" : "Nueva sesión de fotos"}</legend>
        <div className="crm-campos">
          <label className="crm-ancho">
            Cliente *
            <select value={b.cliente_id} onChange={(e) => setB({ ...b, cliente_id: e.target.value, vehiculo_id: "" })} required>
              <option value="">Elige un cliente…</option>
              {ordenados.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </label>
          <label className="crm-ancho">
            Vehículo
            <select value={b.vehiculo_id} onChange={(e) => setB({ ...b, vehiculo_id: e.target.value })} disabled={!b.cliente_id}>
              <option value="">{b.cliente_id && delCliente.length === 0 ? "Este cliente no tiene vehículos" : "Sin definir"}</option>
              {delCliente.map((v) => (
                <option key={v.id} value={v.id}>{nombreVehiculo(v)} · {v.patente}</option>
              ))}
            </select>
          </label>
          <label>
            Día *
            <input type="date" value={b.fecha} onChange={(e) => setB({ ...b, fecha: e.target.value })} required />
          </label>
          <label>
            Hora *
            <input type="time" value={b.hora} onChange={(e) => setB({ ...b, hora: e.target.value })} step={900} required />
          </label>
          <label className="crm-ancho">
            Nota
            <textarea value={b.notas} onChange={(e) => setB({ ...b, notas: e.target.value })} rows={2} maxLength={1000} placeholder="Ej.: llevar llaves, lavar el auto antes" />
          </label>
        </div>
      </fieldset>
      <div className="crm-form-acc">
        <button type="submit" className="btn fill" disabled={guardando}>{guardando ? "Guardando…" : "Guardar sesión"}</button>
        <button type="button" className="btn" onClick={cerrar}>Cancelar</button>
      </div>
    </form>
  );
}
