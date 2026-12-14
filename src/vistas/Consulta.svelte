<script lang="ts">
  import type { Consulta } from "../datos";
  let { consultar }: { consultar: (codigo: string) => Promise<Consulta | null> } = $props();
  let codigo = $state(""), pedido = $state<Consulta | null>(null), error = $state("");
  async function ver() {
    try { pedido = await consultar(codigo); error = pedido ? "" : "Código incorrecto o enlace vencido"; }
    catch { error = "No se pudo consultar"; }
  }
</script>
<h2>Su pedido</h2>
<input placeholder="Código de 6 dígitos" bind:value={codigo} /> <button onclick={ver}>Ver</button>
<p>{error}</p>
{#if pedido}
  <p>Entrega: {pedido.fecha_entrega}</p>
  <ul>{#each pedido.lineas as l}<li>{l.producto}: {l.cantidad} (entregado {l.entregado}) · lote {l.lote ?? "por asignar"}</li>{/each}</ul>
{/if}
