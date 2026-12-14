-- Ids creados en el celular (pedidos sin señal)
alter table pedidos alter column id type bigint;
alter table pedido_lineas alter column id type bigint, alter column pedido_id type bigint;
alter table pedido_lineas add constraint apartado_valido check (cantidad > 0 and entregado <= cantidad and apartado between 0 and cantidad - entregado);
alter table productos add column existencia int not null default 0;

-- Roles (RBAC)
create table perfiles (id uuid primary key references auth.users, rol text not null check (rol in ('dueno','sala','vendedor','feria')), nombre text not null);
create function mi_rol() returns text language sql stable security definer set search_path = public as
  $$ select rol from perfiles where id = auth.uid() $$;
create function mi_nombre() returns text language sql stable security definer set search_path = public as
  $$ select nombre from perfiles where id = auth.uid() $$;

-- RLS
do $$ declare t text; begin
  foreach t in array array['apiarios','tanques','productos','lotes','lote_apiarios','clientes','precios','envasados','pedidos','pedido_lineas','devoluciones','perfiles'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  foreach t in array array['apiarios','tanques','lotes','lote_apiarios','envasados'] loop
    execute format('create policy leer on %I for select to authenticated using (true)', t);
  end loop;
end $$;
grant select, insert, update on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;
grant select on productos, precios to anon;
create policy catalogo on productos for select using (true);
create policy precio_publico on precios for select using (lista = 'publico' or mi_rol() is not null);
create policy mi_perfil on perfiles for select to authenticated using (id = auth.uid());
-- Feria no ve clientes (ni cupos ni deudas); el vendedor solo los suyos.
create policy ver_clientes on clientes for select to authenticated
  using (mi_rol() in ('dueno','sala') or (mi_rol() = 'vendedor' and vendedor = mi_nombre()));
create policy pedidos_de_mis_clientes on pedidos for all to authenticated
  using (cliente_id in (select id from clientes)) with check (cliente_id in (select id from clientes));
create policy lineas_de_mis_pedidos on pedido_lineas for all to authenticated
  using (pedido_id in (select id from pedidos)) with check (pedido_id in (select id from pedidos));
create policy envasar on envasados for insert to authenticated with check (mi_rol() in ('dueno','sala'));

-- Crear o modificar un pedido en una sola operación (se puede reenviar sin duplicar)
create function guardar_pedido(p jsonb, l jsonb) returns void language plpgsql as $$
begin
  insert into pedidos (id, cliente_id, fecha_entrega)
    values ((p->>'id')::bigint, (p->>'cliente_id')::int, (p->>'fecha_entrega')::date)
    on conflict (id) do update set fecha_entrega = excluded.fecha_entrega;
  insert into pedido_lineas (id, pedido_id, producto_codigo, cantidad, apartado, precio_unitario)
    select (x->>'id')::bigint, (p->>'id')::bigint, x->>'producto_codigo', (x->>'cantidad')::int, (x->>'apartado')::int, (x->>'precio_unitario')::numeric
    from jsonb_array_elements(l) x
    on conflict (id) do update set cantidad = excluded.cantidad, apartado = excluded.apartado;
end $$;

-- Enlace privado: token + código + caducidad
create table enlaces (token uuid primary key default gen_random_uuid(), pedido_id bigint not null references pedidos,
  codigo text not null default lpad(floor(random()*1000000)::text, 6, '0'),
  expira timestamptz not null default now() + interval '7 days', intentos int not null default 0);
alter table enlaces enable row level security;
grant select, insert on enlaces to authenticated;
create policy enlaces_mios on enlaces for all to authenticated
  using (pedido_id in (select id from pedidos)) with check (pedido_id in (select id from pedidos));
create function ver_pedido(t uuid, c text) returns jsonb language plpgsql security definer set search_path = public as $$
declare e enlaces;
begin
  select * into e from enlaces where token = t and expira > now() and intentos < 5;
  if e.token is null then return null; end if;
  if e.codigo <> c then update enlaces set intentos = intentos + 1 where token = t; return null; end if;
  return (select jsonb_build_object('fecha_entrega', p.fecha_entrega, 'lineas',
      (select jsonb_agg(jsonb_build_object('producto', pr.nombre, 'cantidad', li.cantidad, 'entregado', li.entregado, 'lote', li.lote_codigo))
       from pedido_lineas li join productos pr on pr.codigo = li.producto_codigo where li.pedido_id = p.id))
    from pedidos p where p.id = e.pedido_id);
end $$;
grant execute on function ver_pedido to anon, authenticated;

-- Carga nocturna desde el programa de facturación (se importa el CSV en esta tabla)
create table carga_facturacion (producto_codigo text primary key, nombre text not null, categoria text not null, existencia int not null, precio_publico numeric not null);
alter table carga_facturacion enable row level security;
create function aplicar_carga() returns void language plpgsql as $$
begin
  insert into productos (codigo, nombre, categoria, existencia) select producto_codigo, nombre, categoria, existencia from carga_facturacion
    on conflict (codigo) do update set nombre = excluded.nombre, existencia = excluded.existencia;
  insert into precios select producto_codigo, 'publico', precio_publico from carga_facturacion
    on conflict (producto_codigo, lista) do update set precio = excluded.precio;
  delete from carga_facturacion where true;
end $$;
revoke execute on function aplicar_carga from public, anon, authenticated;
create extension if not exists pg_cron;
select cron.schedule('carga-nocturna', '0 7 * * *', 'select public.aplicar_carga()'); -- 02:00 en Ecuador

alter publication supabase_realtime add table pedidos, pedido_lineas;
