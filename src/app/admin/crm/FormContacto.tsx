"use client";

import { useRef, useState } from "react";
import { CamposCliente, CamposOportunidad } from "./Campos";
import { normalizarRut } from "./importador/reconocer";
import { crearActividad, crearCliente, crearOportunidad, ErrorCRM } from "./datos";
import {
  aDatosOportunidad,
  borradorCliente,
  borradorOportunidad,
  normalizarTelefono,
  sumarDias,
  validarCliente,
  type AutoCRM,
  type Cliente,
} from "./tipos";

export default function FormContacto({
  automotoraId,
  clientes,
  autos,
  hoy,
  avisar,
  abrirFicha,
  cerrar,
  listo,
}: {
  automotoraId: string;
  clientes: Cliente[];
  autos: AutoCRM[];
  hoy: string;
  avisar: (texto: string, error?: boolean) => void;
  abrirFicha: (id: string) => void;
  cerrar: () => void;
  listo: (clienteId: string, seguir: boolean) => Promise<void>;
}) {
  const [cliente, setCliente] = useState(borradorCliente());
  const [oportunidad, setOportunidad] = useState(borradorOportunidad(undefined, sumarDias(hoy, 1)));
  const [nota, setNota] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [creado, setCreado] = useState<Cliente | null>(null);
  const otra = useRef(false);
  const [guardados, setGuardados] = useState(0);
  const primero = useRef<HTMLDivElement>(null);

  const telefono = cliente.telefono.trim() ? normalizarTelefono(cliente.telefono) : null;
  const correo = cliente.email.trim().toLowerCase();
  const rut = normalizarRut(cliente.rut);
  const existente = clientes.find(
    (c) => (rut && c.rut === rut) || (telefono && c.telefono === telefono) || (correo && c.email?.toLowerCase() === correo)
  );

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const seguir = otra.current;
    otra.current = false;
    const validado = validarCliente(cliente);
    if ("error" in validado) {
      avisar(validado.error, true);
      return;
    }
    setGuardando(true);
    try {
      // Si la oportunidad falla, el cliente ya creado se reutiliza al reintentar.
      const destino = existente ?? creado ?? (await crearCliente(automotoraId, validado.datos));
      setCreado(destino);
      const creada = await crearOportunidad(automotoraId, destino.id, aDatosOportunidad(oportunidad, autos));
      if (nota.trim()) {
        await crearActividad(automotoraId, {
          cliente_id: destino.id,
          oportunidad_id: creada.id,
          tipo: "nota",
          canal: null,
          contenido: nota.trim(),
        });
      }
      avisar(existente ? "Oportunidad agregada a " + destino.nombre + "." : "Contacto guardado.");
      if (seguir) {
        setCliente(borradorCliente());
        setOportunidad(borradorOportunidad(undefined, sumarDias(hoy, 1)));
        setNota("");
        setCreado(null);
        setGuardados((n) => n + 1);
        setGuardando(false);
        primero.current?.querySelector("input")?.focus();
      }
      await listo(destino.id, seguir);
    } catch (err) {
      avisar(err instanceof ErrorCRM ? err.message : "No se pudo guardar el contacto.", true);
      setGuardando(false);
    }
  }

  return (
    <form className="crm-form" onSubmit={guardar}>
      <div className="ap-form-titulo">
        <h2>Nuevo contacto</h2>
        {guardados > 0 && <p className="ap-ref">{guardados} {guardados === 1 ? "guardado" : "guardados"} en esta sesión.</p>}
      </div>
      <fieldset className="ap-bloque">
        <div ref={primero}><CamposCliente valor={cliente} cambiar={setCliente} parte="principal" /></div>
        {existente && (
          <p className="crm-existe">
            Este contacto ya existe como <b>{existente.nombre}</b>. Al guardar, la oportunidad se agregará a su ficha.{" "}
            <button type="button" className="ap-b" onClick={() => abrirFicha(existente.id)}>Ver ficha</button>
          </p>
        )}
        <CamposOportunidad valor={oportunidad} cambiar={setOportunidad} autos={autos} parte="principal" />
        <p className="ap-ref">Quedará para contactar mañana. Puedes cambiarlo en «Más datos».</p>
      </fieldset>
      <details className="imp-detalle">
        <summary>Más datos (opcional)</summary>
        <CamposCliente valor={cliente} cambiar={setCliente} parte="extra" />
        <CamposOportunidad valor={oportunidad} cambiar={setOportunidad} autos={autos} parte="extra" />
        <label className="crm-nota">
          Nota inicial
          <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={2} maxLength={2000} />
        </label>
      </details>
      <div className="crm-form-acc">
        <button type="submit" className="btn fill" disabled={guardando}>{guardando ? "Guardando…" : "Guardar contacto"}</button>
        <button type="submit" className="btn" disabled={guardando} onClick={() => { otra.current = true; }}>Guardar y agregar otro</button>
        <button type="button" className="btn" onClick={cerrar}>{guardados > 0 ? "Terminar" : "Cancelar"}</button>
      </div>
    </form>
  );
}
