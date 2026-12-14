// Ejemplo de una regla del negocio en una función aparte, fuera de los componentes,
// para poder probarla sin abrir la aplicación. Es de otro negocio (una farmacia):
// bórrelo cuando escriba las reglas de su caso.

// Desde 100 dólares de compra, 10 % de descuento.
export function descuento(total: number): number {
  if (total < 0) {
    throw new Error("El total no puede ser negativo");
  }
  return total >= 100 ? total * 0.1 : 0;
}
