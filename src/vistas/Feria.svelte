<script lang="ts">
  import type { Precio, Producto, VentaFeria } from "../tipos";
  import { venderEnFeria } from "../reglas";
  let { productos, precios, vender }: { productos: Producto[]; precios: Precio[]; vender: (v: VentaFeria) => void } = $props();
  let producto = $state(""), cantidad = $state(1), mensaje = $state("");
  function enviar() {
    const p = precios.find((x) => x.producto_codigo === producto && x.lista === "publico");
    if (!p) return (mensaje = "Elija un producto con precio");
    try {
      const v = venderEnFeria(Date.now(), producto, cantidad, p.precio, "efectivo");
      mensaje = `Cobrar $${v.total} en efectivo`;
      vender(v);
    } catch (e) { mensaje = (e as Error).message; }
  }
</script>
<h2>Venta en feria (solo efectivo)</h2>
<select bind:value={producto}><option value="">Producto</option>{#each productos as p}<option value={p.codigo}>{p.nombre}</option>{/each}</select>
<input type="number" min="1" bind:value={cantidad} />
<button onclick={enviar}>Vender</button>
<p>{mensaje}</p>
