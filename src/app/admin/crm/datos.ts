// Acceso a datos del CRM. Las pantallas no hablan directo con Supabase, así una
// integración futura puede reutilizar estas funciones sin tocar la interfaz.

import { supabase } from "@/lib/supabase";
import type {
  Actividad,
  AutoCRM,
  Canal,
  Cliente,
  DatosCliente,
  DatosOportunidad,
  Etapa,
  Oportunidad,
  TipoActividad,
} from "./tipos";
import type { DatosVenta } from "./venta";
import type { AutoDifusion } from "./difusion";
import type { DatosConsignacion } from "./consignacion";

import type { BaseCRM, ClienteBase, ConsignacionBase, DocumentoBase, VehiculoBase } from "./importador/coincidencias";
import type { DatosSesion, EstadoSesion, SesionFoto } from "./agenda";

export type ImportacionGuardada = {
  id: string;
  estado: "pendiente" | "confirmada" | "descartada";
  creado_en: string;
  confirmado_en: string | null;
  resultado: { creados?: Record<string, number>; actualizados?: Record<string, number> };
  mensajes: MensajeGuardado[];
};
export type MensajeGuardado = {
  id: string;
  importacion_id: string;
  orden: number;
  autor: string | null;
  enviado_texto: string | null;
  texto: string;
};
export type SolicitudEvaluacion = {
  id: string;
  cliente_id: string | null;
  oportunidad_id: string | null;
  estado: "nueva" | "en_revision" | "convertida" | "descartada";
  coincidencia: "cliente_nuevo" | "cliente_existente" | "revisar";
  candidatos: string[];
  nombre: string;
  telefono: string;
  email: string | null;
  comuna: string;
  marca: string;
  modelo: string;
  version: string | null;
  anio: number;
  km: number;
  patente: string | null;
  precio_esperado: number | null;
  observaciones: string | null;
  fotos: string[];
  creado_en: string;
};
export type CambioCRM = {
  id: number;
  operacion: string;
  campo: string | null;
  valor_anterior: string | null;
  valor_nuevo: string | null;
  creado_en: string;
};

const POR_PAGINA = 1000;

export class ErrorCRM extends Error {
  constructor(
    mensaje: string,
    readonly sinActivar = false
  ) {
    super(mensaje);
  }
}

function fallar(e: { code?: string; message: string }): never {
  if (e.code === "42P01" || e.code === "PGRST205") {
    throw new ErrorCRM("El CRM todavía no está activado en la base de datos.", true);
  }
  if (e.message.startsWith("CRM: ")) throw new ErrorCRM(e.message.slice(5));
  if (e.message.includes("crm_consignaciones_vigente_unica")) throw new ErrorCRM("Este vehículo ya tiene una consignación vigente.");
  if (e.message.includes("crm_vehiculos_patente_unica")) throw new ErrorCRM("Esa patente ya está registrada.");
  if (e.message.includes("crm_sesiones_horario_unico")) throw new ErrorCRM("Ya hay una sesión agendada a esa hora.");
  if (e.code === "23505") throw new ErrorCRM("Ya existe un cliente con ese RUT, teléfono o correo.");
  if (e.code === "23503") throw new ErrorCRM("No se puede eliminar porque tiene vehículos o consignaciones asociados.");
  if (e.code === "23514") throw new ErrorCRM("Hay un dato con formato no válido. Revísalo e intenta de nuevo.");
  if (e.code === "42501") throw new ErrorCRM("Tu usuario no tiene permiso para hacer esto.");
  throw new ErrorCRM("No se pudo completar la acción: " + e.message);
}

async function todas<T>(tabla: string, automotoraId: string) {
  const filas: T[] = [];
  for (let desde = 0; ; desde += POR_PAGINA) {
    const { data, error } = await supabase
      .from(tabla)
      .select("*")
      .eq("automotora_id", automotoraId)
      .order("creado_en", { ascending: false })
      .order("id")
      .range(desde, desde + POR_PAGINA - 1);
    if (error) fallar(error);
    filas.push(...((data ?? []) as T[]));
    if (!data || data.length < POR_PAGINA) return filas;
  }
}

export async function obtenerAutomotora() {
  const { data, error } = await supabase.from("perfiles").select("automotora_id").maybeSingle();
  if (error) fallar(error);
  return (data?.automotora_id as string | undefined) ?? null;
}

export async function cargarAutosCRM(automotoraId: string) {
  const autos: AutoCRM[] = [];
  for (let desde = 0; ; desde += POR_PAGINA) {
    const { data, error } = await supabase
      .from("autos")
      .select("id,codigo,marca,modelo,anio,precio,estado")
      .eq("automotora_id", automotoraId)
      .order("creado_en", { ascending: false })
      .order("id")
      .range(desde, desde + POR_PAGINA - 1);
    if (error) fallar(error);
    autos.push(...((data ?? []) as AutoCRM[]));
    if (!data || data.length < POR_PAGINA) return autos;
  }
}

/** Autos con los datos que se usan para publicar y para detectar los que no se mueven. */
export async function cargarAutosDifusion(automotoraId: string): Promise<AutoDifusion[]> {
  const autos: AutoDifusion[] = [];
  const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);
  const numero = (v: unknown) => (v !== null && v !== undefined && Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);
  for (let desde = 0; ; desde += POR_PAGINA) {
    const { data, error } = await supabase
      .from("autos")
      .select("*")
      .eq("automotora_id", automotoraId)
      .order("creado_en", { ascending: false })
      .order("id")
      .range(desde, desde + POR_PAGINA - 1);
    if (error) fallar(error);
    for (const a of (data ?? []) as Record<string, unknown>[]) {
      autos.push({
        id: String(a.id),
        codigo: String(a.codigo),
        marca: String(a.marca),
        modelo: String(a.modelo),
        version: texto(a.version),
        anio: Number(a.anio),
        km: numero(a.km),
        precio: Number(a.precio),
        precio_antes: numero(a.precio_antes),
        estado: String(a.estado),
        ubicacion: texto(a.ubicacion),
        creado_en: texto(a.creado_en),
        acepta_parte_pago: a.acepta_parte_pago === true,
        precio_negociable: a.precio_negociable === true,
        fotos: Array.isArray(a.fotos) ? a.fotos.length : 0,
      });
    }
    if (!data || data.length < POR_PAGINA) return autos;
  }
}

export async function marcarAutoVendido(id: string, automotoraId: string) {
  const { error } = await supabase
    .from("autos")
    .update({ estado: "vendido", en_exhibicion: false })
    .eq("id", id)
    .eq("automotora_id", automotoraId);
  if (error) fallar(error);
}

export async function cargarCRM(automotoraId: string) {
  const [clientes, oportunidades] = await Promise.all([
    todas<Cliente>("crm_clientes", automotoraId),
    todas<Oportunidad>("crm_oportunidades", automotoraId),
  ]);
  return { clientes, oportunidades };
}

export async function cargarBaseImportacion(automotoraId: string): Promise<BaseCRM> {
  const [clientes, vehiculos, consignaciones] = await Promise.all([
    todas<ClienteBase>("crm_clientes", automotoraId),
    todas<VehiculoBase>("crm_vehiculos", automotoraId),
    todas<ConsignacionBase>("crm_consignaciones", automotoraId),
  ]);
  const documentos = await todas<DocumentoBase>("crm_vehiculo_documentos", automotoraId);
  return { clientes, vehiculos, consignaciones, documentos };
}

export async function cargarSolicitudes(automotoraId: string) {
  return todas<SolicitudEvaluacion>("crm_solicitudes_evaluacion", automotoraId);
}

export async function urlsFotosSolicitud(rutas: string[]) {
  if (!rutas.length) return {} as Record<string, string>;
  const { data, error } = await supabase.storage.from("evaluaciones").createSignedUrls(rutas, 3600);
  if (error) fallar(error);
  return Object.fromEntries((data ?? []).flatMap((f) => (f.path && f.signedUrl ? [[f.path, f.signedUrl]] : []))) as Record<string, string>;
}

export async function actualizarSolicitud(id: string, estado: SolicitudEvaluacion["estado"]) {
  const { error } = await supabase.from("crm_solicitudes_evaluacion").update({ estado }).eq("id", id);
  if (error) fallar(error);
}

export async function resolverSolicitud(id: string, cliente: string | null) {
  const { error } = await supabase.rpc("crm_resolver_solicitud", { p_id: id, p_cliente: cliente });
  if (error) fallar(error);
}

export async function convertirSolicitud(datos: {
  id: string;
  patente: string;
  precio_solicitado: string;
  precio_minimo: string;
  estado: string;
}) {
  const { error } = await supabase.rpc("crm_convertir_solicitud", { p: datos });
  if (error) fallar(error);
}

export async function borrarSolicitud(s: SolicitudEvaluacion) {
  if (s.fotos.length) {
    const { error } = await supabase.storage.from("evaluaciones").remove(s.fotos);
    if (error) fallar(error);
  }
  const { error } = await supabase.from("crm_solicitudes_evaluacion").delete().eq("id", s.id);
  if (error) fallar(error);
}

export async function confirmarImportacion(solicitud: object) {
  const { data, error } = await supabase.rpc("crm_confirmar_importacion", { p: solicitud });
  if (error) fallar(error);
  return data as { estado: string; creados: Record<string, number>; actualizados: Record<string, number> };
}

export async function listarImportaciones(automotoraId: string) {
  const { data, error } = await supabase
    .from("crm_importaciones")
    .select("id,estado,creado_en,confirmado_en,resultado")
    .eq("automotora_id", automotoraId)
    .order("creado_en", { ascending: false })
    .limit(20);
  if (error) fallar(error);
  const lista = (data ?? []) as Omit<ImportacionGuardada, "mensajes">[];
  if (!lista.length) return [] as ImportacionGuardada[];
  const { data: mensajes, error: errorMensajes } = await supabase
    .from("crm_importacion_mensajes")
    .select("id,importacion_id,orden,autor,enviado_texto,texto")
    .in("importacion_id", lista.map((i) => i.id))
    .order("orden");
  if (errorMensajes) fallar(errorMensajes);
  return lista.map((i) => ({
    ...i,
    mensajes: ((mensajes ?? []) as MensajeGuardado[]).filter((m) => m.importacion_id === i.id),
  }));
}

export async function borrarImportacion(id: string) {
  const { error } = await supabase.from("crm_importaciones").delete().eq("id", id);
  if (error) fallar(error);
}

export async function actualizarEstadoConsignacion(id: string, estado: string) {
  const { error } = await supabase.from("crm_consignaciones").update({ estado }).eq("id", id);
  if (error) fallar(error);
}

export async function listarCambiosRegistro(vehiculoId: string) {
  const { data, error } = await supabase
    .from("crm_cambios")
    .select("id,operacion,campo,valor_anterior,valor_nuevo,creado_en")
    .eq("vehiculo_id", vehiculoId)
    .order("creado_en", { ascending: false })
    .limit(100);
  if (error) fallar(error);
  return (data ?? []) as CambioCRM[];
}

export async function mensajesDeRegistro(registroId: string) {
  const { data, error } = await supabase
    .from("crm_importacion_campos")
    .select("mensaje_id")
    .eq("registro_id", registroId);
  if (error) fallar(error);
  const ids = [...new Set((data ?? []).map((c) => c.mensaje_id as string | null).filter((x): x is string => !!x))];
  if (!ids.length) return [] as MensajeGuardado[];
  const { data: mensajes, error: errorMensajes } = await supabase
    .from("crm_importacion_mensajes")
    .select("id,importacion_id,orden,autor,enviado_texto,texto")
    .in("id", ids);
  if (errorMensajes) fallar(errorMensajes);
  return (mensajes ?? []) as MensajeGuardado[];
}

export async function crearCliente(automotoraId: string, datos: DatosCliente) {
  const { data, error } = await supabase
    .from("crm_clientes")
    .insert({ ...datos, automotora_id: automotoraId })
    .select("*")
    .single();
  if (error) fallar(error);
  return data as Cliente;
}

export async function actualizarCliente(id: string, datos: DatosCliente) {
  const { error } = await supabase.from("crm_clientes").update(datos).eq("id", id);
  if (error) fallar(error);
}

export async function borrarCliente(id: string) {
  const { error } = await supabase.from("crm_clientes").delete().eq("id", id);
  if (error) fallar(error);
}

export async function crearOportunidad(automotoraId: string, clienteId: string, datos: DatosOportunidad) {
  const { data, error } = await supabase
    .from("crm_oportunidades")
    .insert({ ...datos, automotora_id: automotoraId, cliente_id: clienteId })
    .select("*")
    .single();
  if (error) fallar(error);
  return data as Oportunidad;
}

export async function actualizarOportunidad(
  id: string,
  datos: Partial<DatosOportunidad> & Partial<DatosVenta> & { etapa?: Etapa; motivo_perdida?: string | null }
) {
  const { error } = await supabase.from("crm_oportunidades").update(datos).eq("id", id);
  if (error) fallar(error);
}

export async function borrarOportunidad(id: string) {
  const { error } = await supabase.from("crm_oportunidades").delete().eq("id", id);
  if (error) fallar(error);
}

export async function listarActividades(clienteId: string) {
  const { data, error } = await supabase
    .from("crm_actividades")
    .select("id,cliente_id,oportunidad_id,tipo,canal,contenido,creado_en")
    .eq("cliente_id", clienteId)
    .order("creado_en", { ascending: false })
    .limit(200);
  if (error) fallar(error);
  return (data ?? []) as Actividad[];
}

export async function crearActividad(
  automotoraId: string,
  datos: {
    cliente_id: string;
    oportunidad_id: string | null;
    tipo: TipoActividad;
    canal: Canal | null;
    contenido: string;
  }
) {
  const { error } = await supabase.from("crm_actividades").insert({ ...datos, automotora_id: automotoraId });
  if (error) fallar(error);
}

// ===== Agenda de sesiones de fotos =====

export async function listarSesiones(automotoraId: string, desde: string, hasta: string) {
  const { data, error } = await supabase
    .from("crm_sesiones_fotos")
    .select("*")
    .eq("automotora_id", automotoraId)
    .gte("fecha", desde)
    .lte("fecha", hasta)
    .order("fecha")
    .order("hora");
  if (error) fallar(error);
  return (data ?? []) as SesionFoto[];
}

/** Vehículos de los clientes, para elegir cuál se fotografía. */
export async function listarVehiculosAgenda(automotoraId: string) {
  const { data, error } = await supabase
    .from("crm_vehiculos")
    .select("id,cliente_id,patente,marca,modelo,anio")
    .eq("automotora_id", automotoraId)
    .order("creado_en", { ascending: false });
  if (error) fallar(error);
  return (data ?? []) as Pick<VehiculoBase, "id" | "cliente_id" | "patente" | "marca" | "modelo" | "anio">[];
}

export async function crearSesion(automotoraId: string, datos: DatosSesion) {
  const { error } = await supabase.from("crm_sesiones_fotos").insert({ ...datos, automotora_id: automotoraId });
  if (error) fallar(error);
}

export async function actualizarSesion(id: string, datos: DatosSesion) {
  const { error } = await supabase.from("crm_sesiones_fotos").update(datos).eq("id", id);
  if (error) fallar(error);
}

export async function cambiarEstadoSesion(id: string, estado: EstadoSesion) {
  const { error } = await supabase.from("crm_sesiones_fotos").update({ estado }).eq("id", id);
  if (error) fallar(error);
}

export async function borrarSesion(id: string) {
  const { error } = await supabase.from("crm_sesiones_fotos").delete().eq("id", id);
  if (error) fallar(error);
}

/** Alta de una consignación: reutiliza el vehículo si la patente ya existe con el mismo dueño. */
export async function crearConsignacion(automotoraId: string, d: DatosConsignacion, hoy: string) {
  const { data: existente, error: e1 } = await supabase
    .from("crm_vehiculos")
    .select("id,cliente_id")
    .eq("automotora_id", automotoraId)
    .eq("patente", d.patente)
    .maybeSingle();
  if (e1) fallar(e1);

  let vehiculoId: string;
  if (existente) {
    if (existente.cliente_id !== d.cliente_id) throw new ErrorCRM("Esa patente ya está registrada con otro dueño.");
    vehiculoId = existente.id as string;
  } else {
    const { data, error } = await supabase
      .from("crm_vehiculos")
      .insert({
        automotora_id: automotoraId,
        cliente_id: d.cliente_id,
        patente: d.patente,
        marca: d.marca,
        modelo: d.modelo,
        version: d.version,
        anio: d.anio,
        km: d.km,
        propietario_origen: "usuario",
      })
      .select("id")
      .single();
    if (error) fallar(error);
    vehiculoId = (data as { id: string }).id;
  }

  const { error } = await supabase.from("crm_consignaciones").insert({
    automotora_id: automotoraId,
    vehiculo_id: vehiculoId,
    propietario_id: d.cliente_id,
    estado: d.estado,
    precio_solicitado: d.precio_solicitado,
    precio_minimo: d.precio_minimo,
    comision_tipo: d.comision_tipo,
    comision_valor: d.comision_valor,
    observaciones: d.observaciones,
    condiciones: d.condiciones,
    inicio_en: hoy,
  });
  if (error) fallar(error);
}
