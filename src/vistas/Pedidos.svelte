<script lang="ts">
  import type { Datos } from "../datos";
  import type { PedidoLinea } from "../tipos";
  import { cupoDisponible, pagaDeContado, superaCupo, aFacturar, apartar, disponibles, entregar, faltante, puedeComprarLote } from "../reglas";
  let { datos, guardar }: { datos: Datos; guardar: (l: PedidoLinea) => void } = $props();
  let cantidad = $state(1), lote = $state(""), error = $state("");
  const cliente = (pedido: number) => datos.clientes.find((c) => c.id === datos.pedidos.find((p) => p.id === pedido)?.cliente_id)!;
  const libres = (l: PedidoLinea) => disponibles(l.producto_codigo, datos.envasados, datos.lineas);
  function hacer(f: () => PedidoLinea) {
    try { const l = f(); error = ""; guardar(l); } catch (e) { error = (e as Error).message; }
  }
</script>
<h2>Pedidos</h2>
<input type="number" min="1" bind:value={cantidad} />
<select bind:value={lote}><option value="">Lote a entregar</option>
  {#each datos.lotes.filter((x) => datos.envasados.some((e) => e.lote_codigo === x.codigo)) as x}<option>{x.codigo}</option>{/each}
</select>
<p>{error}</p>
{#each datos.lineas as l (l.id)}
  <p>{cliente(l.pedido_id).nombre} · {l.producto_codigo} · pide {l.cantidad} · apartado {l.apartado} · se le debe {faltante(l)} · a facturar ${aFacturar([l])}
    {#if !pagaDeContado(cliente(l.pedido_id).tipo)}<strong>· cupo disponible ${cupoDisponible(cliente(l.pedido_id)).toFixed(2)}{superaCupo(cliente(l.pedido_id), cantidad * l.precio_unitario) ? " · ¡esta entrega supera el cupo!" : ""}</strong>{:else}· contado{/if}
    <button onclick={() => hacer(() => apartar(l, cantidad, libres(l)))}>Apartar</button>
    <button onclick={() => hacer(() => {
      const x = datos.lotes.find((i) => i.codigo === lote);
      if (x && !puedeComprarLote(x, cliente(l.pedido_id).tipo)) throw new Error("Ese lote solo se vende a panaderías");
      return entregar(l, cantidad, lote, libres(l));
    })}>Entregar</button></p>
{/each}
