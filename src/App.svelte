<script lang="ts">
  import { cargar, guardarEnvasado, guardarLinea, type Datos } from "./datos";
  import Inventario from "./vistas/Inventario.svelte";
  import Pedidos from "./vistas/Pedidos.svelte";
  import Cobros from "./vistas/Cobros.svelte";
  let datos = $state<Datos>();
  let vista = $state("inventario"), error = $state("");
  async function actualizar(accion?: () => Promise<unknown>) {
    try { await accion?.(); datos = await cargar(); error = ""; }
    catch (e) { error = (e as Error).message; }
  }
  actualizar();
</script>
<main>
  <h1>Apícola Colmena Dorada</h1>
  <nav>{#each ["inventario", "pedidos", "cobros"] as v}<button onclick={() => (vista = v)}>{v}</button>{/each}</nav>
  <p>{error}</p>
  {#if !datos}<p>Cargando…</p>
  {:else if vista === "inventario"}<Inventario {datos} envasar={(e) => actualizar(() => guardarEnvasado(e))} />
  {:else if vista === "pedidos"}<Pedidos {datos} guardar={(l) => actualizar(() => guardarLinea(l))} />
  {:else}<Cobros clientes={datos.clientes} />{/if}
</main>
