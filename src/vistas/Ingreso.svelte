<script lang="ts">
  let { entrar }: { entrar: (correo: string, clave: string) => void } = $props();
  let correo = $state(""), clave = $state("");
</script>
<h2>Ingresar</h2>
<input type="email" placeholder="Correo" bind:value={correo} />
<input type="password" placeholder="Contraseña" bind:value={clave} />
<button onclick={() => entrar(correo, clave)}>Entrar</button>
