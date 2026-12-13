// Agenda de sesiones de fotos. Funciones puras: no dependen de React ni de Supabase.

export const ESTADOS_SESION = [
  { v: "agendada", t: "Agendada" },
  { v: "hecha", t: "Hecha" },
  { v: "cancelada", t: "Cancelada" },
] as const;

export type EstadoSesion = (typeof ESTADOS_SESION)[number]["v"];

export type SesionFoto = {
  id: string;
  automotora_id: string;
  cliente_id: string;
  vehiculo_id: string | null;
  fecha: string; // AAAA-MM-DD
  hora: string; // HH:MM:SS
  estado: EstadoSesion;
  notas: string | null;
  creado_en: string;
};

export type DatosSesion = {
  cliente_id: string;
  vehiculo_id: string | null;
  fecha: string;
  hora: string;
  notas: string | null;
};

export type BorradorSesion = {
  cliente_id: string;
  vehiculo_id: string;
  fecha: string;
  hora: string;
  notas: string;
};

export const borradorSesion = (fecha = "", s?: SesionFoto): BorradorSesion => ({
  cliente_id: s?.cliente_id ?? "",
  vehiculo_id: s?.vehiculo_id ?? "",
  fecha: s?.fecha ?? fecha,
  hora: s ? horaCorta(s.hora) : "10:00",
  notas: s?.notas ?? "",
});

/** "10:00:00" -> "10:00". */
export const horaCorta = (hora: string) => hora.slice(0, 5);

export const nombreEstadoSesion = (e: EstadoSesion) => ESTADOS_SESION.find((x) => x.v === e)?.t ?? e;

export function validarSesion(b: BorradorSesion): { datos: DatosSesion } | { error: string } {
  if (!b.cliente_id) return { error: "Elige el cliente de la sesión." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.fecha)) return { error: "Elige el día de la sesión." };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.hora)) return { error: "Elige una hora válida." };
  const notas = b.notas.trim();
  if (notas.length > 1000) return { error: "La nota es demasiado larga (máximo 1000 letras)." };
  return {
    datos: {
      cliente_id: b.cliente_id,
      vehiculo_id: b.vehiculo_id || null,
      fecha: b.fecha,
      hora: b.hora,
      notas: notas || null,
    },
  };
}

/** Ordena por día y hora. */
export function ordenarSesiones<T extends Pick<SesionFoto, "fecha" | "hora">>(sesiones: T[]) {
  return [...sesiones].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
}

/** Agrupa por día (ya ordenadas por hora dentro de cada día). */
export function agruparPorDia<T extends Pick<SesionFoto, "fecha" | "hora">>(sesiones: T[]): [string, T[]][] {
  const grupos = new Map<string, T[]>();
  for (const s of ordenarSesiones(sesiones)) {
    const lista = grupos.get(s.fecha);
    if (lista) lista.push(s);
    else grupos.set(s.fecha, [s]);
  }
  return [...grupos.entries()];
}

const dos = (n: number) => String(n).padStart(2, "0");

/** Lunes de la semana de una fecha AAAA-MM-DD. */
export function lunesDe(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(a, m - 1, d);
  const atras = (f.getDay() + 6) % 7;
  f.setDate(f.getDate() - atras);
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
}

/** "lunes 14 de diciembre". */
export function etiquetaDia(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
}
