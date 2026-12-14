export type TipoCliente = "tienda_naturista" | "supermercado" | "panaderia" | "feria";
export type ListaPrecio = "distribuidor" | "supermercado" | "publico";
export interface Apiario { id: number; nombre: string }
export interface Tanque { id: number; capacidad_kg: number }
export interface Producto { codigo: string; nombre: string; categoria: "miel" | "polen" | "propoleo" | "miel_granel" | "panal"; presentacion_g: number | null; existencia?: number }
export interface Lote { codigo: string; tanque_id: number; fecha_cosecha: string; humedad: number; kg: number }
export interface LoteApiario { lote_codigo: string; apiario_id: number; colmenas: string | null }
export interface Cliente { id: number; ruc: string | null; nombre: string; tipo: TipoCliente; lugar: string | null; contacto: string | null; vendedor: string | null; cupo: number; saldo: number; plazo_dias: number; observacion: string | null; lista_precio: ListaPrecio }
export interface Precio { producto_codigo: string; lista: ListaPrecio; precio: number }
export interface Envasado { lote_codigo: string; producto_codigo: string; cantidad: number }
export interface Pedido { id: number; cliente_id: number; fecha_entrega: string }
export interface PedidoLinea { id: number; pedido_id: number; producto_codigo: string; cantidad: number; apartado: number; entregado: number; precio_unitario: number; lote_codigo: string | null }
export interface Devolucion { cliente_id: number; producto_codigo: string; lote_codigo: string; cantidad: number; motivo: "cristalizada" }
export type Rol = "dueno" | "sala" | "vendedor" | "feria";
export interface Perfil { rol: Rol; nombre: string }
export interface PedidoNuevo { pedido: Pedido; lineas: PedidoLinea[] }
export interface VentaFeria { id: number; producto_codigo: string; cantidad: number; total: number; forma: "efectivo" }
