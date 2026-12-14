<script lang="ts">
  import type { Precio, Producto } from "../tipos";
  import { filtrarCatalogo } from "../reglas";
  let { productos, precios }: { productos: Producto[]; precios: Precio[] } = $props();
  let texto = $state("");
</script>
<h2>Catálogo</h2>
<input placeholder="Buscar" bind:value={texto} />
<ul>{#each filtrarCatalogo(productos, texto) as p}
  <li>{p.nombre} · ${precios.find((x) => x.producto_codigo === p.codigo && x.lista === "publico")?.precio ?? "consultar"} · {p.existencia ? "disponible" : "agotado"}</li>
{/each}</ul>
