-- Antes: Authentication > Users > Add user (con Auto Confirm) para estos 4 correos.
insert into perfiles (id, rol, nombre)
select u.id, v.rol, v.nombre from auth.users u join (values
  ('tobias@apicola.test','dueno','Tobías'), ('patricia@apicola.test','sala','Patricia'),
  ('alfredo@apicola.test','vendedor','Alfredo'), ('feria@apicola.test','feria','Feria')) v(correo, rol, nombre) on u.email = v.correo
on conflict (id) do nothing;
update clientes set vendedor = 'Alfredo' where id in (1,2);
update productos set existencia = 100 where codigo <> 'GRANEL';
