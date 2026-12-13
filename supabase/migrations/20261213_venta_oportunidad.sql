-- Registro de venta: precio final, forma de pago y fecha en la oportunidad vendida.
-- Solo agrega columnas opcionales a crm_oportunidades; no toca la tabla pública autos.
alter table public.crm_oportunidades
  add column if not exists precio_venta bigint check (precio_venta is null or precio_venta > 0),
  add column if not exists forma_pago text check (forma_pago is null or forma_pago in
    ('contado', 'transferencia', 'financiamiento', 'permuta', 'otro')),
  add column if not exists fecha_venta date;
