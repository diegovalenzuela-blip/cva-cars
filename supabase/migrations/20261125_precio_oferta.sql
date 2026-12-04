-- Autos en oferta. "precio" sigue siendo el precio de venta actual; "precio_antes" es el
-- precio anterior, que se muestra tachado. Un auto está en oferta cuando precio_antes
-- tiene valor (y es mayor que precio). Vacío = sin oferta.
-- Es un dato público (se ve en la página), igual que el precio. Se puede ejecutar más de una vez.

alter table public.autos add column if not exists precio_antes bigint;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'autos_precio_antes_mayor' and conrelid = 'public.autos'::regclass
  ) then
    alter table public.autos
      add constraint autos_precio_antes_mayor check (precio_antes is null or precio_antes > precio);
  end if;
end $$;
