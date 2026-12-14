-- Cada entrega a crédito aumenta el saldo, así el cupo disponible queda al día.
create function sumar_saldo() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update clientes set saldo = saldo + (new.entregado - old.entregado) * new.precio_unitario
   where id = (select cliente_id from pedidos where id = new.pedido_id) and tipo in ('tienda_naturista','supermercado');
  return new;
end $$;
create trigger al_entregar after update of entregado on pedido_lineas for each row execute function sumar_saldo();

-- En la feria solo se cobra en efectivo.
create table ventas_feria (id bigint primary key, producto_codigo text not null references productos,
  cantidad int not null check (cantidad > 0), total numeric not null, forma text not null check (forma = 'efectivo'),
  fecha timestamptz not null default now());
alter table ventas_feria enable row level security;
grant select, insert on ventas_feria to authenticated;
create policy feria_leer on ventas_feria for select to authenticated using (mi_rol() in ('dueno','sala','feria'));
create policy feria_vender on ventas_feria for insert to authenticated with check (mi_rol() in ('dueno','sala','feria'));

-- Precios de prueba distintos por lista (inventados)
update precios set precio = round(precio * 0.85, 2) where lista = 'distribuidor';
update precios set precio = round(precio * 0.92, 2) where lista = 'supermercado';
