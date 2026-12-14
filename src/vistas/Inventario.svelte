<script lang="ts">
  import type { Datos } from "../datos";
  import type { Envasado } from "../tipos";
  import { apartados, disponibles, kgEnTanque, origenDelLote, puedeEnvasarse, validarEnvasado } from "../reglas";
  let { datos, envasar }: { datos: Datos; envasar: (e: Envasado) => void } = $props();
  let lote_codigo = $state(""), producto_codigo = $state(""), cantidad = $state(1), error = $state("");
  const apiarios = (c: string) => origenDelLote(c, datos.origenes).map((o) => datos.apiarios.find((a) => a.id === o.apiario_id)?.nombre).join(" + ");
  function enviar() {
    const lote = datos.lotes.find((l) => l.codigo === lote_codigo);
    const producto = datos.productos.find((p) => p.codigo === producto_codigo);
    if (!lote || !producto) return (error = "Elija lote y producto");
    try {
      validarEnvasado(lote, producto, cantidad, kgEnTanque(lote, datos.envasados, datos.productos));
      error = "";
      envasar({ lote_codigo, producto_codigo, cantidad });
    } catch (e) { error = (e as Error).message; }
  }
</script>
<h2>Miel en tanques</h2>
<ul>{#each datos.lotes as l}<li>Tanque {l.tanque_id} · {l.codigo} · {kgEnTanque(l, datos.envasados, datos.productos)} kg · {l.humedad}% {puedeEnvasarse(l.humedad) ? "" : "(solo granel)"} · {apiarios(l.codigo)}</li>{/each}</ul>
<h2>Frascos</h2>
<table><thead><tr><th>Producto</th><th>Libres</th><th>Apartados</th></tr></thead><tbody>
  {#each datos.productos.filter((p) => p.categoria === "miel" || p.categoria === "polen") as p}
    <tr><td>{p.nombre}</td><td>{disponibles(p.codigo, datos.envasados, datos.lineas)}</td><td>{apartados(p.codigo, datos.lineas)}</td></tr>
  {/each}
</tbody></table>
<h2>Envasar</h2>
<select bind:value={lote_codigo}><option value="">Lote</option>{#each datos.lotes as l}<option>{l.codigo}</option>{/each}</select>
<select bind:value={producto_codigo}><option value="">Producto</option>{#each datos.productos as p}<option value={p.codigo}>{p.nombre}</option>{/each}</select>
<input type="number" min="1" bind:value={cantidad} />
<button onclick={enviar}>Guardar</button>
<p>{error}</p>
