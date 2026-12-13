-- Agenda de sesiones de fotos del CRM: día, hora, cliente y (opcional) su vehículo.
-- Solo agrega una tabla nueva. No modifica "autos" ni las tablas del CRM existentes.
-- Se puede ejecutar más de una vez.

create table if not exists public.crm_sesiones_fotos (
  id uuid primary key default gen_random_uuid(),
  automotora_id uuid not null references public.automotoras(id) on delete cascade,
  cliente_id uuid not null,
  vehiculo_id uuid references public.crm_vehiculos(id) on delete set null,
  fecha date not null,
  hora time not null,
  estado text not null default 'agendada' check (estado in ('agendada', 'hecha', 'cancelada')),
  notas text check (notas is null or char_length(notas) <= 1000),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint crm_sesiones_cliente foreign key (cliente_id, automotora_id)
    references public.crm_clientes (id, automotora_id) on delete cascade
);

-- Una sola sesión agendada por horario: las fotos las hace una sola persona.
create unique index if not exists crm_sesiones_horario_unico
  on public.crm_sesiones_fotos (automotora_id, fecha, hora) where estado = 'agendada';
create index if not exists crm_sesiones_fecha_idx
  on public.crm_sesiones_fotos (automotora_id, fecha);
create index if not exists crm_sesiones_cliente_idx
  on public.crm_sesiones_fotos (cliente_id);

drop trigger if exists crm_sesiones_tocar on public.crm_sesiones_fotos;
create trigger crm_sesiones_tocar before update on public.crm_sesiones_fotos
  for each row execute function public.crm_tocar();

-- Seguridad: nada es público; solo la automotora del usuario.
alter table public.crm_sesiones_fotos enable row level security;

revoke all on public.crm_sesiones_fotos from public, anon;
grant select, insert, update, delete on public.crm_sesiones_fotos to authenticated;

drop policy if exists "automotora gestiona sesiones de fotos" on public.crm_sesiones_fotos;
create policy "automotora gestiona sesiones de fotos" on public.crm_sesiones_fotos
  for all to authenticated
  using (automotora_id = mi_automotora())
  with check (
    automotora_id = mi_automotora()
    and (vehiculo_id is null or exists (
      select 1 from public.crm_vehiculos v
      where v.id = vehiculo_id and v.automotora_id = mi_automotora()
    ))
  );
