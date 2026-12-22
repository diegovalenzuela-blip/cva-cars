"use client";

import { useState } from "react";
import { borradorVenta, FORMAS_PAGO, nombreFormaPago, validarVenta, type BorradorVenta, type DatosVenta, type FormaPago } from "./venta";
import {
  CANALES,
  ETAPAS,
  fechaCorta,
  hoyISO,
  MOTIVOS_PERDIDA,
  plata,
  type AutoCRM,
  type BorradorCliente,
  type BorradorOportunidad,
  type Canal,
  type Etapa,
  type Oportunidad,
} from "./tipos";

/** "principal": solo nombre y teléfono. "extra": el resto. "todo": todos los campos. */
export type ParteCampos = "todo" | "principal" | "extra";

export function CamposCliente({
  valor,
  cambiar,
  parte = "todo",
}: {
  valor: BorradorCliente;
  cambiar: (v: BorradorCliente) => void;
  parte?: ParteCampos;
}) {
  const principal = parte !== "extra";
  const extra = parte !== "principal";
  const campo = (k: keyof BorradorCliente) => ({
    value: valor[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      cambiar({ ...valor, [k]: e.target.value }),
  });
  return (
    <div className="crm-campos">
      {principal && <label>Nombre *<input {...campo("nombre")} required maxLength={120} autoComplete="off" /></label>}
      {extra && <label>RUT<input {...campo("rut")} placeholder="12.345.678-5" maxLength={14} autoComplete="off" /></label>}
      {principal && <label>Teléfono<input {...campo("telefono")} type="tel" inputMode="tel" placeholder="9 1234 5678" maxLength={24} autoComplete="off" /></label>}
      {extra && <label>Correo<input {...campo("email")} type="email" maxLength={254} autoComplete="off" /></label>}
      {extra && <label>Usuario de red social<input {...campo("red_social")} placeholder="@usuario" maxLength={120} autoComplete="off" /></label>}
      {extra && <label>Comuna<input {...campo("comuna")} maxLength={80} autoComplete="off" /></label>}
      {extra && <label className="crm-ancho">Notas del cliente<textarea {...campo("notas")} rows={2} maxLength={2000} /></label>}
    </div>
  );
}

export function CamposOportunidad({
  valor,
  cambiar,
  autos,
  autoActual,
  parte = "todo",
}: {
  valor: BorradorOportunidad;
  cambiar: (v: BorradorOportunidad) => void;
  autos: AutoCRM[];
  autoActual?: string | null;
  parte?: ParteCampos;
}) {
  const opciones = autos.filter((a) => a.estado !== "vendido" || a.id === autoActual);
  return (
    <div className="crm-campos">
      {parte !== "extra" && (
        <label>
          Vehículo del catálogo
          <select value={valor.auto_id} onChange={(e) => cambiar({ ...valor, auto_id: e.target.value })}>
            <option value="">Sin vehículo específico</option>
            {opciones.map((a) => (
              <option key={a.id} value={a.id}>
                {a.marca} {a.modelo} {a.anio} · {a.codigo} · {plata(a.precio)}
              </option>
            ))}
          </select>
        </label>
      )}
      {parte !== "principal" && (
        <label>
          Qué busca
          <input
            value={valor.interes}
            onChange={(e) => cambiar({ ...valor, interes: e.target.value })}
            placeholder="Ej: camioneta 4x4 diésel"
            maxLength={300}
          />
        </label>
      )}
      {parte !== "extra" && (
        <label>
          Cómo llegó
          <select value={valor.canal} onChange={(e) => cambiar({ ...valor, canal: e.target.value as Canal })}>
            {CANALES.map((c) => <option key={c.v} value={c.v}>{c.t}</option>)}
          </select>
        </label>
      )}
      {parte !== "principal" && (
        <label>
          Presupuesto
          <input
            value={valor.presupuesto ? plata(Number(valor.presupuesto)) : ""}
            onChange={(e) => cambiar({ ...valor, presupuesto: e.target.value.replace(/\D/g, "").slice(0, 12) })}
            inputMode="numeric"
            placeholder="$"
          />
        </label>
      )}
      {parte !== "principal" && (
        <label>
          Próxima acción
          <input
            value={valor.proxima_accion}
            onChange={(e) => cambiar({ ...valor, proxima_accion: e.target.value })}
            placeholder="Ej: enviar fotos, llamar"
            maxLength={200}
          />
        </label>
      )}
      {parte !== "principal" && (
        <label>
          Fecha
          <input
            type="date"
            value={valor.proxima_fecha}
            onChange={(e) => cambiar({ ...valor, proxima_fecha: e.target.value })}
          />
        </label>
      )}
    </div>
  );
}

export function ResumenVenta({ o }: { o: Oportunidad }) {
  const partes = [
    o.precio_venta ? "Vendido en " + plata(o.precio_venta) : "Vendido",
    nombreFormaPago(o.forma_pago),
    o.fecha_venta ? fechaCorta(o.fecha_venta) : "",
  ].filter(Boolean);
  return <p className="ap-auto-datos">{partes.join(" · ")}</p>;
}

export function SelectorEtapa({
  oportunidad,
  cambiar,
  ocupado,
}: {
  oportunidad: Oportunidad;
  cambiar: (etapa: Etapa, motivo: string | null, venta?: DatosVenta | null) => void;
  ocupado: boolean;
}) {
  const [pideVenta, setPideVenta] = useState(false);
  const [venta, setVenta] = useState<BorradorVenta>(() => borradorVenta(hoyISO(), oportunidad.presupuesto));
  const [errorVenta, setErrorVenta] = useState("");
  const [pideMotivo, setPideMotivo] = useState(false);
  const [motivo, setMotivo] = useState(MOTIVOS_PERDIDA[0]);
  return (
    <div className="crm-etapa">
      <label>
        <span className="ap-oculto">Etapa</span>
        <select
          value={pideMotivo ? "perdido" : pideVenta ? "vendido" : oportunidad.etapa}
          disabled={ocupado}
          onChange={(e) => {
            const etapa = e.target.value as Etapa;
            if (etapa === "perdido") {
              setPideVenta(false);
              setPideMotivo(true);
              return;
            }
            if (etapa === "vendido" && etapa !== oportunidad.etapa) {
              setPideMotivo(false);
              setPideVenta(true);
              return;
            }
            setPideMotivo(false);
            setPideVenta(false);
            if (etapa !== oportunidad.etapa) cambiar(etapa, null);
          }}
        >
          {ETAPAS.map((x) => <option key={x.v} value={x.v}>{x.t}</option>)}
        </select>
      </label>
      {pideVenta && (
        <div className="crm-motivo crm-venta">
          <label>
            Precio de venta
            <input
              inputMode="numeric"
              value={venta.precio}
              placeholder="Ej. 5990000"
              onChange={(e) => setVenta({ ...venta, precio: e.target.value.replace(/\D/g, "").slice(0, 12) })}
            />
          </label>
          <label>
            Forma de pago
            <select value={venta.forma_pago} onChange={(e) => setVenta({ ...venta, forma_pago: e.target.value as FormaPago })}>
              {FORMAS_PAGO.map((f) => <option key={f.v} value={f.v}>{f.t}</option>)}
            </select>
          </label>
          <label>
            Fecha de venta
            <input type="date" value={venta.fecha} onChange={(e) => setVenta({ ...venta, fecha: e.target.value })} />
          </label>
          {errorVenta && <p className="ap-vacio" role="alert">{errorVenta}</p>}
          <button
            type="button"
            className="ap-b principal"
            disabled={ocupado}
            onClick={() => {
              const r = validarVenta(venta);
              if (!r.ok) {
                setErrorVenta(r.error);
                return;
              }
              setErrorVenta("");
              setPideVenta(false);
              cambiar("vendido", null, r.datos);
            }}
          >
            Registrar venta
          </button>
          <button type="button" className="ap-b" onClick={() => { setPideVenta(false); setErrorVenta(""); }}>Cancelar</button>
        </div>
      )}
      {pideMotivo && (
        <div className="crm-motivo">
          <label>
            Motivo
            <select value={motivo} onChange={(e) => setMotivo(e.target.value)}>
              {MOTIVOS_PERDIDA.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <button
            type="button"
            className="ap-b principal"
            disabled={ocupado}
            onClick={() => {
              setPideMotivo(false);
              cambiar("perdido", motivo);
            }}
          >
            Confirmar
          </button>
          <button type="button" className="ap-b" onClick={() => setPideMotivo(false)}>Cancelar</button>
        </div>
      )}
    </div>
  );
}
