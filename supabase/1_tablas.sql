create table apiarios (id int primary key, nombre text not null);
create table tanques (id int primary key, capacidad_kg numeric not null default 300);
create table productos (codigo text primary key, nombre text not null,
  categoria text not null check (categoria in ('miel','polen','propoleo','miel_granel','panal')), presentacion_g int);
create table lotes (codigo text primary key, tanque_id int not null references tanques, fecha_cosecha date not null,
  humedad numeric not null, kg numeric not null check (kg > 0 and kg <= 300));
create table lote_apiarios (lote_codigo text references lotes, apiario_id int references apiarios, colmenas text,
  primary key (lote_codigo, apiario_id));
create table clientes (id int primary key, ruc text, nombre text not null,
  tipo text not null check (tipo in ('tienda_naturista','supermercado','panaderia','feria')),
  lugar text, contacto text, vendedor text, cupo numeric not null default 0, saldo numeric not null default 0,
  plazo_dias int not null default 0, observacion text,
  lista_precio text not null check (lista_precio in ('distribuidor','supermercado','publico')));
create table precios (producto_codigo text references productos, lista text, precio numeric not null, primary key (producto_codigo, lista));
create table envasados (id int generated always as identity primary key, lote_codigo text not null references lotes,
  producto_codigo text not null references productos, cantidad int not null check (cantidad > 0), fecha date not null default current_date);
create table pedidos (id int primary key, cliente_id int not null references clientes, fecha_entrega date not null);
create table pedido_lineas (id int primary key, pedido_id int not null references pedidos,
  producto_codigo text not null references productos, cantidad int not null, apartado int not null default 0,
  entregado int not null default 0, precio_unitario numeric not null, lote_codigo text references lotes);
create table devoluciones (id int generated always as identity primary key, cliente_id int not null references clientes,
  producto_codigo text not null references productos, lote_codigo text not null references lotes,
  cantidad int not null check (cantidad > 0), motivo text not null check (motivo = 'cristalizada'), fecha date not null default current_date);
-- Sin inicio de sesión todavía: la clave publicable puede leer y escribir.
do $$ declare t text; begin
  foreach t in array array['apiarios','tanques','productos','lotes','lote_apiarios','clientes','precios','envasados','pedidos','pedido_lineas','devoluciones'] loop
    execute format('alter table %I disable row level security', t);
    execute format('grant select, insert, update on %I to anon', t);
  end loop;
end $$;
