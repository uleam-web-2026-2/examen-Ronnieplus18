// Cada prueba dice qué regla comprueba y falla si alguien la rompe.
// Se corren con: npm test
import { describe, expect, it } from "vitest";
import { descuento } from "./ejemplo";

describe("descuento", () => {
  it("no hay descuento por debajo de 100 dólares", () => {
    expect(descuento(99.99)).toBe(0);
  });

  it("desde 100 dólares es el 10 %", () => {
    expect(descuento(100)).toBe(10);
    expect(descuento(250)).toBe(25);
  });

  it("un total negativo es un error", () => {
    expect(() => descuento(-1)).toThrow("negativo");
  });
});
