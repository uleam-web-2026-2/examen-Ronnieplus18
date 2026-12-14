# Decisiones

## Reunión 1

### Reglas del negocio
1. Feria y panaderías pagan al contado. Fuente: Don Tobías, cobros.
2. Tiendas naturistas y supermercados compran a crédito. Fuente: Don Tobías, cobros.
3. Cada cliente a crédito tiene cupo, saldo y plazo. Fuente: Alfredo, Excel de clientes.
4. La etiqueta lleva el lote para rastrear de qué colmena salió. Fuente: Don Tobías, etiqueta y reclamos.
5. Con más de 18 % de humedad no se envasa; queda a granel y se vende a la panadería. Fuente: Patricia, cosecha y humedad.
6. Hay 4 tanques de 300 kg. Fuente: Patricia, tanques.
7. Las cosechas pequeñas se juntan; un tanque puede tener dos apiarios. Fuente: Patricia, tanques.
8. La miel se envasa en 250 g, 500 g y 1 kg; el polen en 200 g. Fuente: Patricia, envasado.
9. Lo apartado para un pedido ya no está disponible. Fuente: Patricia, pedidos apartados (repisa 3).
10. Se reciben pedidos desde noviembre para diciembre aunque la miel no esté envasada. Fuente: Alfredo, pedidos.
11. Lo que no se entregó de un pedido queda como deuda (faltaron 90 frascos). Fuente: Alfredo, entregas.
12. El pedido del mes tiene precio fijo. Fuente: Alfredo, pedidos del mes.
13. Hay precios distintos para distribuidor, supermercado y público. Fuente: Alfredo, precios.
14. En la entrega revisan etiqueta, fecha y lote. Fuente: Alfredo, entregas.
15. A tiendas y supermercados se factura según la nota firmada de lo entregado. Fuente: Damián, facturación.
16. Cada presentación es un código de producto distinto. Fuente: Damián, programa actual.

### Contradicciones
1. Devoluciones. Don Tobías: lo vendido no se devuelve. Alfredo: las tiendas devuelven la miel cristalizada y él la anota en su Excel.
   Se toma: registrar solo la devolución de cristalizada de tiendas, porque ocurre y si no se anota no cuadran las cuentas. Confirmar con Don Tobías.
2. Lote. Don Tobías: el lote debe decir de qué colmena salió. Patricia: el tanque 2 mezcla dos apiarios y la etiqueta lleva un solo lote porque el programa no deja poner dos.
   Se toma: un lote en la etiqueta que guarda todos sus apiarios; así se cumple el rastreo.
3. Factura. Damián: a tiendas y supermercados se factura con la nota firmada. Damián: a veces la contadora factura la orden entera y no cuadra.
   Se toma: facturar solo lo entregado.

## Reunión 2

| Requisito (fuente) | Tecnología | Por qué | Descartado |
| --- | --- | --- | --- |
| Catálogo para clientes (Don Tobías) | Ruta #/catalogo con filtro | Los clientes consultan precio y disponibilidad | Listas por WhatsApp: quedan viejas |
| Patricia ve pedidos y apartados (Patricia, Alfredo) | Supabase Realtime | No depende de que Alfredo le avise | Avisos por WhatsApp |
| Alfredo modifica un pedido (Alfredo, Patricia) | Función guardar_pedido + Realtime | Cambia el mismo pedido y Patricia lo ve | Pedido nuevo por cambio: duplica |
| Pedidos sin señal (Alfredo) | PWA: service worker y cola local | Guarda en el celular y envía al volver la señal | App solo en línea |
| Enlace del pedido (Alfredo) | Token, código aparte, 7 días y 5 intentos | Reenviar el enlace no basta para verlo | Enlace público |
| Sin otro servidor (Damián) | Supabase (plan de $25) | Base, acceso, tiempo real y tareas en uno | Servidor propio: más costo |
| Productos, existencias y precios de noche (Damián) | Tabla de carga + pg_cron | El programa no recibe datos y no hay su código | Sincronización en vivo |
| iPhone y Android (Alfredo, Damián) | PWA en Svelte | Un solo código para Android sencillos y iPhone | Flutter, React Native o apps nativas |
| Feria sin cupos ni deudas; cada vendedor sus clientes (Don Tobías, Alfredo) | Roles y RLS | La base niega las filas | Solo ocultar botones |


## Reunión 3

| Cambio | Qué tocó | Fuente |
| --- | --- | --- |
| Ver el cupo disponible en cada entrega, con aviso si lo supera | superaCupo, Pedidos.svelte, disparador sumar_saldo (5_reunion3.sql) | Alfredo, reunión 3 |
| Pedidos sin señal que suben al volver (ya estaba desde la reunión 2) | cola en datos.ts | Alfredo, reunión 3 |
| Precios distintos según el cliente | precios por lista (5_reunion3.sql) | Reunión 3 |
| En la feria solo efectivo | venderEnFeria, Feria.svelte, tabla ventas_feria | Reunión 3 |
| El cliente ve la cantidad de productos | Catalogo.svelte | Reunión 3 |
