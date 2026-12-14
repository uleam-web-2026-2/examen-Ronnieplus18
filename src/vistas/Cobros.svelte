<script lang="ts">
  import type { Cliente } from "../tipos";
  import { cupoDisponible, deudores } from "../reglas";
  let { clientes }: { clientes: Cliente[] } = $props();
</script>
<h2>Quién debe</h2>
<ul>{#each deudores(clientes) as c}<li>{c.nombre}: ${c.saldo} · plazo {c.plazo_dias} días · cupo libre ${cupoDisponible(c)}</li>{:else}<li>Nadie debe</li>{/each}</ul>
