<script lang="ts">
  import type { Datos } from "../datos";
  import type { PedidoNuevo } from "../tipos";
  import { validarPedido } from "../reglas";
  let { datos, guardar }: { datos: Datos; guardar: (n: PedidoNuevo) => void } = $props();
  let editar = $state(0), cliente_id = $state(0), producto = $state(""), fecha = $state(""), cantidad = $state(1), apartado = $state(0), error = $state("");
  function elegir() {
    const l = datos.lineas.find((x) => x.id === editar);
    if (l) { cantidad = l.cantidad; apartado = l.apartado; }
  }
  function enviar() {
    try {
      const actual = datos.lineas.find((x) => x.id === editar);
      let n: PedidoNuevo;
      if (actual) {
        const pedido = datos.pedidos.find((p) => p.id === actual.pedido_id)!;
        n = { pedido, lineas: [{ ...actual, cantidad, apartado }] };
      } else {
        const c = datos.clientes.find((x) => x.id === cliente_id);
        const precio = datos.precios.find((x) => x.producto_codigo === producto && x.lista === c?.lista_precio);
        if (!c || !precio || !fecha) throw new Error("Falta cliente, producto, fecha o precio");
        const id = Date.now();
        n = { pedido: { id, cliente_id, fecha_entrega: fecha },
          lineas: [{ id: id * 100, pedido_id: id, producto_codigo: producto, cantidad, apartado, entregado: 0, precio_unitario: precio.precio, lote_codigo: null }] };
      }
      validarPedido(n);
      error = "";
      guardar(n);
    } catch (e) { error = (e as Error).message; }
  }
</script>
<h2>Registrar o modificar</h2>
<select bind:value={editar} onchange={elegir}><option value={0}>Pedido nuevo</option>
  {#each datos.lineas as l}<option value={l.id}>{datos.clientes.find((c) => c.id === datos.pedidos.find((p) => p.id === l.pedido_id)?.cliente_id)?.nombre} · {l.producto_codigo}</option>{/each}
</select>
{#if editar === 0}
  <select bind:value={cliente_id}><option value={0}>Cliente</option>{#each datos.clientes as c}<option value={c.id}>{c.nombre}</option>{/each}</select>
  <select bind:value={producto}><option value="">Producto</option>{#each datos.productos as p}<option value={p.codigo}>{p.nombre}</option>{/each}</select>
  <input type="date" bind:value={fecha} />
{/if}
<label>Cantidad <input type="number" min="1" bind:value={cantidad} /></label>
<label>Apartado <input type="number" min="0" bind:value={apartado} /></label>
<button onclick={enviar}>Guardar pedido</button>
<p>{error}</p>
