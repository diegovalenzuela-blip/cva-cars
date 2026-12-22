-- Amplía los canales de origen del CRM con Marketplace, Chileautos y Yapo,
-- para saber desde dónde llegan los interesados. Solo agrega valores permitidos:
-- no modifica ni borra datos existentes. Se puede ejecutar más de una vez.

do $$
declare r record;
begin
  for r in
    select c.conrelid::regclass as tabla, c.conname
    from pg_constraint c
    where c.contype = 'c'
      and c.conrelid in ('public.crm_oportunidades'::regclass, 'public.crm_actividades'::regclass)
      and pg_get_constraintdef(c.oid) like '%canal%'
  loop
    execute format('alter table %s drop constraint %I', r.tabla, r.conname);
  end loop;
end $$;

alter table public.crm_oportunidades
  add constraint crm_oportunidades_canal_check check (canal in
    ('whatsapp', 'instagram', 'facebook', 'marketplace', 'chileautos', 'yapo', 'tiktok', 'correo', 'web',
     'llamada', 'presencial', 'recomendacion', 'otro'));

alter table public.crm_actividades
  add constraint crm_actividades_canal_check check (canal is null or canal in
    ('whatsapp', 'instagram', 'facebook', 'marketplace', 'chileautos', 'yapo', 'tiktok', 'correo', 'web',
     'llamada', 'presencial', 'recomendacion', 'otro'));
