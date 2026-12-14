import { describe, expect, it } from "vitest";
import * as r from "./reglas";
import type { Cliente, Lote, PedidoLinea, Producto } from "./tipos";

const lote: Lote = { codigo: "L1", tanque_id: 1, fecha_cosecha: "2026-11-01", humedad: 18, kg: 100 };
const miel: Producto = { codigo: "M500", nombre: "Miel", categoria: "miel", presentacion_g: 500 };
const linea: PedidoLinea = { id: 1, pedido_id: 1, producto_codigo: "M500", cantidad: 100, apartado: 0, entregado: 0, precio_unitario: 5, lote_codigo: null };

describe("reglas de la apícola", () => {
  it("sobre 18 % no se envasa y solo va a panadería", () => {
    expect(r.puedeEnvasarse(18)).toBe(true);
    expect(() => r.validarEnvasado({ ...lote, humedad: 18.1 }, miel, 1, 100)).toThrow("18");
    expect(r.puedeComprarLote({ ...lote, humedad: 19 }, "supermercado")).toBe(false);
    expect(r.puedeComprarLote({ ...lote, humedad: 19 }, "panaderia")).toBe(true);
  });
  it("el tanque es de 300 kg", () => expect([r.cabeEnTanque(300), r.cabeEnTanque(301)]).toEqual([true, false]));
  it("envasar descuenta kilos del tanque", () => {
    expect(r.kgEnTanque(lote, [{ lote_codigo: "L1", producto_codigo: "M500", cantidad: 10 }], [miel])).toBe(95);
    expect(() => r.validarEnvasado(lote, miel, 201, 100)).toThrow();
  });
  it("solo las presentaciones de la casa", () => {
    expect(() => r.validarEnvasado(lote, { ...miel, presentacion_g: 300 }, 1, 100)).toThrow("Presentación");
  });
  it("contado en feria y panadería, crédito en tienda y supermercado", () => {
    expect((["feria", "panaderia", "tienda_naturista", "supermercado"] as const).map(r.pagaDeContado)).toEqual([true, true, false, false]);
    expect(r.cupoDisponible({ tipo: "supermercado", cupo: 500, saldo: 200 } as Cliente)).toBe(300);
    expect(r.deudores([{ saldo: 0 }, { saldo: 5 }] as Cliente[])).toHaveLength(1);
  });
  it("lo apartado deja de estar disponible", () => {
    const l = r.apartar(linea, 30, 50);
    expect(r.disponibles("M500", [{ lote_codigo: "L1", producto_codigo: "M500", cantidad: 50 }], [l])).toBe(20);
    expect(() => r.apartar(linea, 51, 50)).toThrow();
  });
  it("la entrega lleva lote, deja faltante y se factura solo lo entregado", () => {
    expect(() => r.entregar(linea, 10, "", 100)).toThrow("lote");
    const l = r.entregar(linea, 10, "L1", 100);
    expect(r.faltante(l)).toBe(90);
    expect(r.aFacturar([l])).toBe(50);
  });
  it("un lote puede venir de dos apiarios", () => {
    const o = [1, 2].map((apiario_id) => ({ lote_codigo: "L1", apiario_id, colmenas: null }));
    expect(r.origenDelLote("L1", o)).toHaveLength(2);
  });
  it("solo se acepta la devolución de cristalizada de una tienda", () => {
    const d = { cliente_id: 1, producto_codigo: "M500", lote_codigo: "L1", cantidad: 1, motivo: "cristalizada" as const };
    expect(() => r.validarDevolucion(d, "tienda_naturista")).not.toThrow();
    expect(() => r.validarDevolucion(d, "feria")).toThrow();
  });
});

describe("reglas de la reunión 2", () => {
  const n = (cantidad: number, apartado = 0) => ({ pedido: { id: 1, cliente_id: 1, fecha_entrega: "2026-12-20" }, lineas: [{ ...linea, cantidad, apartado }] });
  it("en la feria no se ven cupos ni deudas", () => expect([r.veCobros("feria"), r.veCobros("vendedor")]).toEqual([false, true]));
  it("no se aparta más de lo pedido", () => {
    expect(() => r.validarPedido(n(10, 11))).toThrow("Apartado");
    expect(() => r.validarPedido(n(0))).toThrow();
    expect(() => r.validarPedido(n(20, 5))).not.toThrow();
  });
  it("modificar sin señal no duplica el pedido", () => expect(r.encolar([n(10)], n(20))).toEqual([n(20)]));
  it("el catálogo se filtra por nombre", () => expect(r.filtrarCatalogo([miel], " mie ")).toHaveLength(1));
});

describe("cambios de la reunión 3", () => {
  const c = { tipo: "supermercado", cupo: 500, saldo: 450 } as Cliente;
  it("avisa cuando la entrega supera el cupo disponible", () => {
    expect([r.superaCupo(c, 50), r.superaCupo(c, 51), r.superaCupo({ ...c, tipo: "panaderia" }, 999)]).toEqual([false, true, false]);
  });
  it("en la feria solo efectivo", () => {
    expect(r.venderEnFeria(1, "M500", 3, 5, "efectivo").total).toBe(15);
    expect(() => r.venderEnFeria(1, "M500", 1, 5, "credito")).toThrow("efectivo");
  });
});
