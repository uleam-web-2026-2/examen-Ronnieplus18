<script lang="ts">
  import * as api from "./datos";
  import { veCobros } from "./reglas";
  import Inventario from "./vistas/Inventario.svelte";
  import Pedidos from "./vistas/Pedidos.svelte";
  import FormPedido from "./vistas/FormPedido.svelte";
  import Cobros from "./vistas/Cobros.svelte";
  import Catalogo from "./vistas/Catalogo.svelte";
  import Consulta from "./vistas/Consulta.svelte";
  import Feria from "./vistas/Feria.svelte";
  import Ingreso from "./vistas/Ingreso.svelte";

  let ruta = $state(location.hash.slice(2) || "catalogo");
  let datos = $state<api.Datos>();
  let publico = $state<Awaited<ReturnType<typeof api.catalogo>>>();
  let conSesion = $state(false), error = $state(""), aviso = $state(""), porEnviar = $state(0);

  async function actualizar(accion?: () => Promise<unknown>) {
    error = "";
    try { await accion?.(); } catch (e) { error = (e as Error).message; }
    try {
      conSesion = !!(await api.sesion());
      if (conSesion) datos = await api.cargar(); else publico = await api.catalogo();
    } catch (e) { error = (e as Error).message; }
    porEnviar = api.pendientes().length + api.ventasPendientes().length;
  }
  async function enlace(id: number) {
    const e = await api.crearEnlace(id);
    aviso = `Enlace: ${location.origin}/#/ver/${e.token} · Código (dárselo por llamada): ${e.codigo}`;
  }
  actualizar();
  $effect(() => (conSesion ? api.escucharPedidos(() => actualizar()) : undefined));
</script>
<svelte:window onhashchange={() => (ruta = location.hash.slice(2) || "catalogo")} ononline={() => actualizar()} />
<main>
  <h1>Apícola Colmena Dorada</h1>
  {#if ruta.startsWith("ver/")}
    <Consulta consultar={(c) => api.verPedido(ruta.slice(4), c)} />
  {:else}
    <nav>
      <a href="#/catalogo">Catálogo</a>
      {#if datos && conSesion}
        <a href="#/inventario">Inventario</a> <a href="#/feria">Feria</a>
        {#if veCobros(datos.perfil.rol)}<a href="#/pedidos">Pedidos</a> <a href="#/cobros">Cobros</a>{/if}
        {datos.perfil.nombre} <button onclick={() => actualizar(async () => { await api.salir(); datos = undefined; })}>Salir</button>
      {:else}<a href="#/ingresar">Ingresar</a>{/if}
    </nav>
    {#if porEnviar}<p>{porEnviar} registro(s) guardado(s) sin enviar</p>{/if}
    <p>{error}</p>
    {#if ruta === "catalogo"}
      {@const c = conSesion ? datos : publico}
      {#if c}<Catalogo productos={c.productos} precios={c.precios} />{/if}
    {:else if !conSesion || !datos}
      <Ingreso entrar={(u, p) => actualizar(async () => { await api.entrar(u, p); location.hash = "#/inventario"; })} />
    {:else if ruta === "feria"}
      <Feria productos={datos.productos} precios={datos.precios} vender={(v) => actualizar(() => api.guardarVenta(v))} />
    {:else if ruta === "pedidos" && veCobros(datos.perfil.rol)}
      <FormPedido {datos} guardar={(n) => actualizar(() => api.guardarPedido(n))} />
      <Pedidos {datos} guardar={(l) => actualizar(() => api.guardarLinea(l))} />
      <h3>Enviar al cliente</h3>
      {#each datos.pedidos as p}<button onclick={() => actualizar(() => enlace(p.id))}>{datos.clientes.find((c) => c.id === p.cliente_id)?.nombre} {p.fecha_entrega}</button>{/each}
      <p>{aviso}</p>
    {:else if ruta === "cobros" && veCobros(datos.perfil.rol)}
      <Cobros clientes={datos.clientes} />
    {:else}
      <Inventario {datos} envasar={(e) => actualizar(() => api.guardarEnvasado(e))} />
    {/if}
  {/if}
</main>
