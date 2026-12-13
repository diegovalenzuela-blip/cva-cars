// Alta de consignaciones desde el CRM: validación pura, sin acceso a datos.

export type BorradorConsignacion = {
  cliente_id: string;
  patente: string;
  marca: string;
  modelo: string;
  anio: string;
  km: string;
  version: string;
  estado: "activa" | "por_confirmar";
  condiciones: string;
  precio_solicitado: string;
  precio_minimo: string;
  comision_tipo: "" | "porcentaje" | "monto";
  comision_valor: string;
  observaciones: string;
};

export type DatosConsignacion = {
  cliente_id: string;
  patente: string;
  marca: string | null;
  modelo: string | null;
  anio: number | null;
  km: number | null;
  version: string | null;
  estado: "activa" | "por_confirmar";
  condiciones: string | null;
  precio_solicitado: number | null;
  precio_minimo: number | null;
  comision_tipo: "porcentaje" | "monto" | null;
  comision_valor: number | null;
  observaciones: string | null;
};

export const borradorConsignacion = (): BorradorConsignacion => ({
  cliente_id: "", patente: "", marca: "", modelo: "", anio: "", km: "", version: "", estado: "activa", condiciones: "",
  precio_solicitado: "", precio_minimo: "", comision_tipo: "", comision_valor: "", observaciones: "",
});

export const normalizarPatente = (t: string) => t.toUpperCase().replace(/[^0-9A-Z]/g, "");

const PATENTE = /^([A-Z]{4}[0-9]{2}|[A-Z]{2}[0-9]{4}|[A-Z]{3}[0-9]{2}|[A-Z]{2}[0-9]{3}|[A-Z]{3}[0-9]{3})$/;
export const patenteValida = (t: string) => PATENTE.test(normalizarPatente(t));

const entero = (t: string) => {
  const limpio = t.replace(/\D/g, "");
  return limpio ? Number(limpio) : null;
};

export function validarConsignacion(
  b: BorradorConsignacion,
  anioMaximo = new Date().getFullYear() + 1
): { datos: DatosConsignacion } | { error: string } {
  if (!b.cliente_id) return { error: "Elige el dueño del vehículo." };
  const patente = normalizarPatente(b.patente);
  if (!patenteValida(patente)) return { error: "La patente no es válida. Ejemplo: ABCD12." };

  const anio = entero(b.anio);
  if (anio !== null && (anio < 1900 || anio > anioMaximo)) return { error: "El año no es válido." };
  const km = entero(b.km);
  if (km !== null && km > 3000000) return { error: "El kilometraje no es válido." };

  const solicitado = entero(b.precio_solicitado);
  const minimo = entero(b.precio_minimo);
  if (solicitado === 0 || minimo === 0) return { error: "Los precios deben ser mayores a cero." };
  if (solicitado !== null && minimo !== null && minimo > solicitado) {
    return { error: "El precio mínimo no puede superar al precio pedido." };
  }

  const valorTexto = b.comision_valor.replace(",", ".").trim();
  const valor = valorTexto ? Number(valorTexto) : null;
  if ((b.comision_tipo === "") !== (valor === null)) {
    return { error: "Para la comisión indica el tipo y el valor, o deja ambos vacíos." };
  }
  if (valor !== null) {
    if (!Number.isFinite(valor) || valor <= 0) return { error: "La comisión debe ser mayor a cero." };
    if (b.comision_tipo === "porcentaje" && valor > 100) return { error: "El porcentaje no puede pasar de 100." };
  }

  const observaciones = b.observaciones.trim();
  if (observaciones.length > 2000) return { error: "Las observaciones son demasiado largas." };

  return {
    datos: {
      cliente_id: b.cliente_id,
      patente,
      marca: b.marca.trim().slice(0, 60) || null,
      modelo: b.modelo.trim().slice(0, 80) || null,
      anio,
      km,
      version: b.version.trim().slice(0, 120) || null,
      estado: b.estado,
      condiciones: b.condiciones.trim().slice(0, 2000) || null,
      precio_solicitado: solicitado,
      precio_minimo: minimo,
      comision_tipo: b.comision_tipo || null,
      comision_valor: valor,
      observaciones: observaciones || null,
    },
  };
}

type ClienteBusqueda = { nombre: string; telefono: string | null; rut: string | null; email: string | null };

/** Coincidencias por nombre, teléfono, RUT o correo; sin importar mayúsculas, tildes ni puntuación. */
export function buscarClientes<T extends ClienteBusqueda>(clientes: T[], consulta: string, max = 6): T[] {
  const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = sinTildes(consulta).trim();
  const digitos = q.replace(/[^0-9k]/g, "");
  if (!q) return [];
  return clientes
    .filter((c) =>
      sinTildes(c.nombre).includes(q) ||
      (c.email ? sinTildes(c.email).includes(q) : false) ||
      (digitos.length >= 3 &&
        [c.telefono, c.rut].some((v) => v && v.replace(/[^0-9kK]/g, "").toLowerCase().includes(digitos)))
    )
    .slice(0, max);
}
