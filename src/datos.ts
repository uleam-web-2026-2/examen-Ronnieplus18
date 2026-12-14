// Única capa que habla con Supabase.
import { URL_BASE, cabeceras } from "./supabase";
import type * as T from "./tipos";

async function pedir(ruta: string, opciones: RequestInit = {}) {
  const res = await fetch(`${URL_BASE}/rest/v1/${ruta}`, { ...opciones, headers: cabeceras() });
  if (!res.ok) throw new Error(await res.text());
  return res;
}
const leer = async <X>(tabla: string): Promise<X[]> => (await pedir(`${tabla}?select=*`)).json();

export async function cargar() {
  const [lotes, origenes, apiarios, productos, envasados, clientes, pedidos, lineas] = await Promise.all([
    leer<T.Lote>("lotes"), leer<T.LoteApiario>("lote_apiarios"), leer<T.Apiario>("apiarios"), leer<T.Producto>("productos"),
    leer<T.Envasado>("envasados"), leer<T.Cliente>("clientes"), leer<T.Pedido>("pedidos"), leer<T.PedidoLinea>("pedido_lineas"),
  ]);
  return { lotes, origenes, apiarios, productos, envasados, clientes, pedidos, lineas };
}
export type Datos = Awaited<ReturnType<typeof cargar>>;

export const guardarEnvasado = (e: T.Envasado) => pedir("envasados", { method: "POST", body: JSON.stringify(e) });
export const guardarLinea = (l: T.PedidoLinea) => pedir(`pedido_lineas?id=eq.${l.id}`, { method: "PATCH", body: JSON.stringify(l) });
