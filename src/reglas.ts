import type { VentaFeria, PedidoNuevo, Producto as P, Rol, Cliente, Devolucion, Envasado, Lote, LoteApiario, PedidoLinea, Producto, TipoCliente } from "./tipos";

export const HUMEDAD_MAXIMA = 18;
export const CAPACIDAD_TANQUE_KG = 300;
const PRESENTACIONES: Record<string, number[]> = { miel: [250, 500, 1000], polen: [200] };

export const puedeEnvasarse = (humedad: number) => humedad <= HUMEDAD_MAXIMA;
export const cabeEnTanque = (kg: number) => kg <= CAPACIDAD_TANQUE_KG;
export const pagaDeContado = (tipo: TipoCliente) => tipo === "panaderia" || tipo === "feria";
export const puedeComprarLote = (lote: Lote, tipo: TipoCliente) => puedeEnvasarse(lote.humedad) || tipo === "panaderia";
export const origenDelLote = (codigo: string, origenes: LoteApiario[]) => origenes.filter((o) => o.lote_codigo === codigo);

export function kgEnTanque(lote: Lote, envasados: Envasado[], productos: Producto[]): number {
  const gramos = envasados
    .filter((e) => e.lote_codigo === lote.codigo)
    .reduce((s, e) => s + e.cantidad * (productos.find((p) => p.codigo === e.producto_codigo)?.presentacion_g ?? 0), 0);
  // El polen no sale del tanque de miel.
  return lote.kg - gramos / 1000;
}

export function validarEnvasado(lote: Lote, producto: Producto, cantidad: number, kgDisponibles: number): void {
  if (!Number.isInteger(cantidad) || cantidad <= 0) throw new Error("Cantidad inválida");
  if (!PRESENTACIONES[producto.categoria]?.includes(producto.presentacion_g ?? 0)) throw new Error("Presentación no permitida");
  if (producto.categoria !== "miel") return;
  if (!puedeEnvasarse(lote.humedad)) throw new Error("Con más de 18 % de humedad no se envasa");
  if ((cantidad * producto.presentacion_g!) / 1000 > kgDisponibles) throw new Error("No alcanza la miel del tanque");
}

export const apartados = (codigo: string, lineas: PedidoLinea[]) =>
  lineas.filter((l) => l.producto_codigo === codigo).reduce((s, l) => s + l.apartado, 0);

export function disponibles(codigo: string, envasados: Envasado[], lineas: PedidoLinea[]): number {
  const suma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  return suma(envasados.filter((e) => e.producto_codigo === codigo).map((e) => e.cantidad))
    - suma(lineas.filter((l) => l.producto_codigo === codigo).map((l) => l.entregado))
    - apartados(codigo, lineas);
}

export const faltante = (l: PedidoLinea) => l.cantidad - l.entregado;
export const aFacturar = (lineas: PedidoLinea[]) => lineas.reduce((s, l) => s + l.entregado * l.precio_unitario, 0);

export function apartar(l: PedidoLinea, cantidad: number, libres: number): PedidoLinea {
  if (cantidad <= 0 || cantidad > libres) throw new Error("No hay frascos libres suficientes");
  if (cantidad + l.apartado > faltante(l)) throw new Error("Es más de lo que pide el pedido");
  return { ...l, apartado: l.apartado + cantidad };
}

// libres no incluye lo apartado; lo apartado en esta línea sí se le puede entregar.
export function entregar(l: PedidoLinea, cantidad: number, loteCodigo: string, libres: number): PedidoLinea {
  if (!loteCodigo) throw new Error("La entrega necesita el lote");
  if (cantidad <= 0 || cantidad > faltante(l)) throw new Error("Cantidad inválida");
  if (cantidad > libres + l.apartado) throw new Error("No hay frascos suficientes");
  return { ...l, entregado: l.entregado + cantidad, apartado: Math.max(0, l.apartado - cantidad), lote_codigo: loteCodigo };
}

export const deudores = (clientes: Cliente[]) => clientes.filter((c) => c.saldo > 0);
export const cupoDisponible = (c: Cliente) => (pagaDeContado(c.tipo) ? 0 : c.cupo - c.saldo);

export function validarDevolucion(d: Devolucion, tipo: TipoCliente): void {
  if (tipo !== "tienda_naturista" || d.motivo !== "cristalizada") throw new Error("Lo vendido no se devuelve");
}

export const veCobros = (rol: Rol) => rol !== "feria";

export function validarPedido({ lineas }: PedidoNuevo): void {
  for (const l of lineas) {
    if (!Number.isInteger(l.cantidad) || l.cantidad <= 0) throw new Error("Cantidad inválida");
    if (l.cantidad < l.entregado) throw new Error("No puede pedir menos de lo ya entregado");
    if (l.apartado < 0 || l.apartado > l.cantidad - l.entregado) throw new Error("Apartado inválido");
  }
}

// Sin señal: un pedido modificado reemplaza al que estaba en la cola.
export const encolar = (cola: PedidoNuevo[], n: PedidoNuevo) => [...cola.filter((x) => x.pedido.id !== n.pedido.id), n];

export const filtrarCatalogo = (productos: P[], texto: string) =>
  productos.filter((p) => p.nombre.toLowerCase().includes(texto.trim().toLowerCase()));

export const superaCupo = (c: Cliente, monto: number) => !pagaDeContado(c.tipo) && monto > cupoDisponible(c);

export function venderEnFeria(id: number, producto_codigo: string, cantidad: number, precio: number, forma: string): VentaFeria {
  if (forma !== "efectivo") throw new Error("En la feria solo se cobra en efectivo");
  if (!Number.isInteger(cantidad) || cantidad <= 0) throw new Error("Cantidad inválida");
  return { id, producto_codigo, cantidad, total: Math.round(cantidad * precio * 100) / 100, forma };
}
