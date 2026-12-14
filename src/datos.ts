// Única capa que habla con Supabase y con el almacenamiento del celular.
import { createClient } from "@supabase/supabase-js";
import { URL_BASE, CLAVE_PUBLICA } from "./supabase";
import { encolar } from "./reglas";
import type * as T from "./tipos";

const db = createClient(URL_BASE, CLAVE_PUBLICA);
const guardado = <X>(k: string, def: X): X => JSON.parse(localStorage.getItem(k) ?? "null") ?? def;
const guardar = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));

async function ok<X>(p: PromiseLike<{ data: X; error: { message: string } | null }>): Promise<X> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data;
}
const leer = async <X>(tabla: string) => (await ok(db.from(tabla).select("*"))) as X[];

export const sesion = async () => (await db.auth.getSession()).data.session?.user.id;
export const entrar = async (email: string, password: string) => {
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
};
export async function salir() { await db.auth.signOut(); localStorage.removeItem("datos"); }

async function leerTodo() {
  const [perfiles, lotes, origenes, apiarios, productos, precios, envasados, clientes, pedidos, lineas] = await Promise.all([
    leer<T.Perfil>("perfiles"), leer<T.Lote>("lotes"), leer<T.LoteApiario>("lote_apiarios"), leer<T.Apiario>("apiarios"),
    leer<T.Producto>("productos"), leer<T.Precio>("precios"), leer<T.Envasado>("envasados"),
    leer<T.Cliente>("clientes"), leer<T.Pedido>("pedidos"), leer<T.PedidoLinea>("pedido_lineas"),
  ]);
  if (!perfiles[0]) throw new Error("Este usuario no tiene rol asignado");
  return { perfil: perfiles[0], lotes, origenes, apiarios, productos, precios, envasados, clientes, pedidos, lineas };
}
export type Datos = Awaited<ReturnType<typeof leerTodo>>;

export async function cargar(): Promise<Datos> {
  try {
    await sincronizar();
    await subirVentas();
    const datos = await leerTodo();
    guardar("datos", datos);
    return datos;
  } catch (e) {
    const copia = guardado<Datos | null>("datos", null);
    if (!copia) throw e;
    return copia;
  }
}

export const pendientes = () => guardado<T.PedidoNuevo[]>("cola", []);
const enviar = (n: T.PedidoNuevo) => ok(db.rpc("guardar_pedido", { p: n.pedido, l: n.lineas }));

export async function sincronizar() {
  for (const n of pendientes()) {
    await enviar(n);
    guardar("cola", pendientes().filter((x) => x.pedido.id !== n.pedido.id));
  }
}
// Primero se guarda en el celular; si hay señal, sube enseguida.
export async function guardarPedido(n: T.PedidoNuevo) {
  guardar("cola", encolar(pendientes(), n));
  if (navigator.onLine) await sincronizar();
}

export const guardarEnvasado = (e: T.Envasado) => ok(db.from("envasados").insert(e));
export const guardarLinea = (l: T.PedidoLinea) => ok(db.from("pedido_lineas").update(l).eq("id", l.id));

export function escucharPedidos(alCambiar: () => void) {
  const canal = db.channel("pedidos")
    .on("postgres_changes", { event: "*", schema: "public", table: "pedidos" }, alCambiar)
    .on("postgres_changes", { event: "*", schema: "public", table: "pedido_lineas" }, alCambiar)
    .subscribe();
  return () => { db.removeChannel(canal); };
}

export async function catalogo() {
  const [productos, precios] = await Promise.all([leer<T.Producto>("productos"), leer<T.Precio>("precios")]);
  return { productos, precios: precios.filter((p) => p.lista === "publico") };
}
export const crearEnlace = async (pedido_id: number) =>
  (await ok(db.from("enlaces").insert({ pedido_id }).select().single())) as { token: string; codigo: string };
export interface Consulta { fecha_entrega: string; lineas: { producto: string; cantidad: number; entregado: number; lote: string | null }[] }
export const verPedido = async (t: string, c: string) => (await ok(db.rpc("ver_pedido", { t, c }))) as Consulta | null;

// Ventas de feria: se guardan en el celular y suben cuando hay señal.
export const ventasPendientes = () => guardado<T.VentaFeria[]>("ventas", []);
export async function subirVentas() {
  for (const v of ventasPendientes()) {
    await ok(db.from("ventas_feria").upsert(v, { ignoreDuplicates: true }));
    guardar("ventas", ventasPendientes().filter((x) => x.id !== v.id));
  }
}
export async function guardarVenta(v: T.VentaFeria) {
  guardar("ventas", [...ventasPendientes(), v]);
  if (navigator.onLine) await subirVentas();
}
