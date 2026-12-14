-- Datos de prueba (inventados)
insert into apiarios values (1,'Apiario Norte'),(2,'Apiario Sur');
insert into tanques (id) values (1),(2),(3),(4);
insert into productos values ('M250','Miel 250 g','miel',250),('M500','Miel 500 g','miel',500),('M1000','Miel 1 kg','miel',1000),
 ('P200','Polen 200 g','polen',200),('GRANEL','Miel a granel','miel_granel',null);
insert into lotes values ('L-001',1,'2026-11-10',17.2,280),('L-002',2,'2026-11-20',17.8,250),('L-003',3,'2026-12-01',19.1,120);
insert into lote_apiarios values ('L-001',1,'1-20'),('L-002',1,'21-30'),('L-002',2,'1-15'),('L-003',2,'16-30');
insert into clientes (id,ruc,nombre,tipo,lugar,cupo,saldo,plazo_dias,lista_precio) values
 (1,'1390000000001','Súper de prueba','supermercado','Membrillal',2000,450,30,'supermercado'),
 (2,'1390000000002','Tienda de prueba','tienda_naturista','Membrillal',300,0,15,'distribuidor'),
 (3,null,'Panadería de prueba','panaderia','Membrillal',0,0,0,'publico');
insert into precios select codigo, l, coalesce(presentacion_g,1000)/100.0 from productos, unnest(array['distribuidor','supermercado','publico']) l;
insert into envasados (lote_codigo,producto_codigo,cantidad) values ('L-001','M500',200),('L-001','M250',100);
insert into pedidos values (1,1,'2026-12-20');
insert into pedido_lineas (id,pedido_id,producto_codigo,cantidad,precio_unitario) values (1,1,'M500',290,5);
