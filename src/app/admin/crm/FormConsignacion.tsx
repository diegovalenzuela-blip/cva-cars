"use client";

import { useMemo, useState } from "react";
import { borradorConsignacion, validarConsignacion, type BorradorConsignacion } from "./consignacion";
import { crearConsignacion, ErrorCRM } from "./datos";
import { hoyISO, type Cliente } from "./tipos";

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
  guardado: () => void;
}) {
  const [b, setB] = useState<BorradorConsignacion>(borradorConsignacion);
  const [guardando, setGuardando] = useState(false);
  const ordenados = useMemo(() => [...clientes].sort((x, y) => x.nombre.localeCompare(y.nombre, "es")), [clientes]);
  const cambiar = (k: keyof BorradorConsignacion) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setB({ ...b, [k]: e.target.value });
  const numero = (k: keyof BorradorConsignacion, max = 12) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setB({ ...b, [k]: e.target.value.replace(/\D/g, "").slice(0, max) });

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const r = validarConsignacion(b);
    if ("error" in r) {
      avisar(r.error, true);
      return;
    }
    setGuardando(true);
    try {
      await crearConsignacion(automotoraId, r.datos, hoyISO());
      avisar("Consignación agregada.");
      guardado();
    } catch (err) {
      avisar(err instanceof ErrorCRM ? err.message : "No se pudo guardar la consignación.", true);
      setGuardando(false);
    }
  }

  return (
    <form className="crm-form" onSubmit={guardar}>
      <fieldset className="ap-bloque">
        <legend>Nueva consignación</legend>
        <div className="crm-campos">
          <label className="crm-ancho">
            Dueño del vehículo *
            <select value={b.cliente_id} onChange={cambiar("cliente_id")} required>
              <option value="">Elige un cliente…</option>
              {ordenados.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          {clientes.length === 0 && <p className="ap-conteo crm-ancho">Primero crea el contacto con «+ Nuevo contacto».</p>}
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
          <label>
            Precio pedido
            <input inputMode="numeric" value={b.precio_solicitado} onChange={numero("precio_solicitado")} placeholder="Ej. 6500000" />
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
          <label className="crm-ancho">
            Observaciones
            <textarea value={b.observaciones} onChange={cambiar("observaciones")} maxLength={2000} rows={3} />
          </label>
        </div>
        <div className="ap-botones">
          <button type="submit" className="ap-b principal" disabled={guardando}>Guardar consignación</button>
          <button type="button" className="ap-b" onClick={cerrar} disabled={guardando}>Cancelar</button>
        </div>
      </fieldset>
    </form>
  );
}
