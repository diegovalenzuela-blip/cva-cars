"use client";

import { useMemo, useRef, useState } from "react";
import { CamposCliente } from "./Campos";
import { borradorConsignacion, buscarClientes, validarConsignacion, type BorradorConsignacion } from "./consignacion";
import { crearCliente, crearConsignacion, ErrorCRM } from "./datos";
import { normalizarRut } from "./importador/reconocer";
import { borradorCliente, hoyISO, validarCliente, type Cliente } from "./tipos";

export default function FormConsignacion({
  automotoraId,
  clientes,
  avisar,
  cerrar,
  guardado,
}: {
  automotoraId: string;
  clientes: Cliente[];
  avisar: (texto: string, error?: boolean) => void;
  cerrar: () => void;
  guardado: (seguir: boolean) => void | Promise<void>;
}) {
  const [b, setB] = useState<BorradorConsignacion>(borradorConsignacion);
  const [busqueda, setBusqueda] = useState("");
  const [contacto, setContacto] = useState<ReturnType<typeof borradorCliente> | null>(null);
  const [creado, setCreado] = useState<Cliente | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [registradas, setRegistradas] = useState(0);
  const otra = useRef(false);

  const dueno = clientes.find((c) => c.id === b.cliente_id) ?? (creado && b.cliente_id === creado.id ? creado : null);
  const coincidencias = useMemo(() => buscarClientes(clientes, busqueda), [clientes, busqueda]);
  const cambiar = (k: keyof BorradorConsignacion) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setB({ ...b, [k]: e.target.value });
  const numero = (k: keyof BorradorConsignacion, max = 12) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setB({ ...b, [k]: e.target.value.replace(/\D/g, "").slice(0, max) });

  function nuevoContacto() {
    const texto = busqueda.trim();
    const esNumero = /^[\d\s+()-]{6,}$/.test(texto);
    setContacto({ ...borradorCliente(), nombre: esNumero ? "" : texto, telefono: esNumero ? texto : "" });
    setB({ ...b, cliente_id: "" });
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    let clienteId = b.cliente_id;
    let datosContacto = null;
    if (contacto) {
      const v = validarCliente(contacto);
      if ("error" in v) {
        avisar(v.error, true);
        return;
      }
      datosContacto = v.datos;
    }
    const r = validarConsignacion({ ...b, cliente_id: clienteId || "nuevo" });
    if ("error" in r) {
      avisar(r.error, true);
      return;
    }
    setGuardando(true);
    try {
      if (datosContacto) {
        const tel = datosContacto.telefono;
        const rut = datosContacto.rut ? normalizarRut(datosContacto.rut) : null;
        const correo = datosContacto.email?.toLowerCase() ?? null;
        const repetido = clientes.find(
          (c) => (rut && c.rut === rut) || (tel && c.telefono === tel) || (correo && c.email?.toLowerCase() === correo)
        );
        // Si falla la consignación, el contacto ya creado se reutiliza al reintentar.
        const destino = repetido ?? creado ?? (await crearCliente(automotoraId, datosContacto));
        setCreado(destino);
        clienteId = destino.id;
      }
      await crearConsignacion(automotoraId, { ...r.datos, cliente_id: clienteId }, hoyISO());
      const seguir = otra.current;
      otra.current = false;
      avisar("Consignación agregada.");
      if (seguir) {
        setB(borradorConsignacion());
        setBusqueda("");
        setContacto(null);
        setCreado(null);
        setRegistradas((n) => n + 1);
        setGuardando(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      await guardado(seguir);
    } catch (err) {
      otra.current = false;
      avisar(err instanceof ErrorCRM ? err.message : "No se pudo guardar la consignación.", true);
      setGuardando(false);
    }
  }

  return (
    <form className="crm-form" onSubmit={guardar}>
      <fieldset className="ap-bloque">
        <legend>Nueva consignación{registradas > 0 ? " · " + registradas + " registrada" + (registradas > 1 ? "s" : "") + " en esta sesión" : ""}</legend>

        <div className="crm-campos">
          <div className="crm-ancho">
            <b>Dueño del vehículo *</b>
            {dueno ? (
              <p className="crm-vehiculo">
                {dueno.nombre}{dueno.telefono ? " · " + dueno.telefono : ""}{" "}
                <button type="button" className="ap-b" onClick={() => setB({ ...b, cliente_id: "" })}>Cambiar</button>
              </p>
            ) : contacto ? (
              <p className="ap-auto-datos">
                Contacto nuevo: completa los datos abajo.{" "}
                <button type="button" className="ap-b" onClick={() => setContacto(null)}>Buscar uno existente</button>
              </p>
            ) : (
              <>
                <label className="ap-buscar">
                  <span className="ap-oculto">Buscar dueño</span>
                  <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por nombre, teléfono, RUT o correo…"
                    autoComplete="off"
                  />
                </label>
                {coincidencias.length > 0 && (
                  <div className="crm-lista">
                    {coincidencias.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className="ap-b"
                        onClick={() => { setB({ ...b, cliente_id: c.id }); setBusqueda(""); }}
                      >
                        {c.nombre}{c.telefono ? " · " + c.telefono : ""}{c.comuna ? " · " + c.comuna : ""}
                      </button>
                    ))}
                  </div>
                )}
                {busqueda.trim() && coincidencias.length === 0 && (
                  <p className="ap-conteo">No hay ningún contacto con «{busqueda.trim()}».</p>
                )}
                <button type="button" className="ap-b principal" onClick={nuevoContacto}>
                  {busqueda.trim() ? "+ Agregar «" + busqueda.trim() + "» como contacto nuevo" : "+ Contacto nuevo"}
                </button>
              </>
            )}
          </div>
        </div>

        {contacto && <CamposCliente valor={contacto} cambiar={setContacto} />}

        <h4>Vehículo</h4>
        <div className="crm-campos">
          <label>
            Patente *
            <input value={b.patente} onChange={cambiar("patente")} maxLength={10} placeholder="ABCD12" autoCapitalize="characters" required />
          </label>
          <label>
            Marca
            <input value={b.marca} onChange={cambiar("marca")} maxLength={60} />
          </label>
          <label>
            Modelo
            <input value={b.modelo} onChange={cambiar("modelo")} maxLength={80} />
          </label>
          <label>
            Año
            <input inputMode="numeric" value={b.anio} onChange={numero("anio", 4)} />
          </label>
          <label>
            Kilometraje
            <input inputMode="numeric" value={b.km} onChange={numero("km", 7)} />
          </label>
        </div>

        <h4>Precio</h4>
        <div className="crm-campos">
          <label>
            Precio pedido
            <input inputMode="numeric" value={b.precio_solicitado} onChange={numero("precio_solicitado")} placeholder="Ej. 6500000" />
          </label>
          </div>
        <details className="imp-detalle">
          <summary>Más datos (opcional)</summary>
          <div className="crm-campos">
          <label>
            Versión
            <input value={b.version} onChange={cambiar("version")} maxLength={120} placeholder="Ej. 2.0 TDI 4x4" />
          </label>
          <label>
            Precio mínimo
            <input inputMode="numeric" value={b.precio_minimo} onChange={numero("precio_minimo")} />
          </label>
          <label>
            Comisión
            <select value={b.comision_tipo} onChange={cambiar("comision_tipo")}>
              <option value="">Sin definir</option>
              <option value="porcentaje">Porcentaje (%)</option>
              <option value="monto">Monto ($)</option>
            </select>
          </label>
          <label>
            Valor de la comisión
            <input inputMode="decimal" value={b.comision_valor} onChange={cambiar("comision_valor")} disabled={!b.comision_tipo} />
          </label>
          <label>
            Estado
            <select value={b.estado} onChange={cambiar("estado")}>
              <option value="activa">Activa</option>
              <option value="por_confirmar">Por confirmar</option>
            </select>
          </label>
          <label className="crm-ancho">
            Condiciones acordadas
            <textarea value={b.condiciones} onChange={cambiar("condiciones")} maxLength={2000} rows={2} placeholder="Ej. plazo, si acepta permuta, quién paga el traspaso…" />
          </label>
          <label className="crm-ancho">
            Observaciones
            <textarea value={b.observaciones} onChange={cambiar("observaciones")} maxLength={2000} rows={3} />
          </label>
          </div>
        </details>

        <div className="ap-botones">
          <button type="submit" className="ap-b principal" disabled={guardando}>Guardar consignación</button>
          <button type="submit" className="ap-b" disabled={guardando} onClick={() => { otra.current = true; }}>Guardar y agregar otra</button>
          <button type="button" className="ap-b" onClick={cerrar} disabled={guardando}>Cancelar</button>
        </div>
      </fieldset>
    </form>
  );
}
