// La dirección y la clave publicable del proyecto. Vienen de .env.local.
export const URL_BASE: string = import.meta.env.VITE_SUPABASE_URL;
export const CLAVE_PUBLICA: string = import.meta.env.VITE_SUPABASE_CLAVE;

if (!URL_BASE || !CLAVE_PUBLICA) {
  throw new Error("Falta VITE_SUPABASE_URL o VITE_SUPABASE_CLAVE en .env.local");
}

// Las cabeceras de toda petición: siempre la clave; con sesión, además, el token.
export function cabeceras(token?: string): Record<string, string> {
  const lista: Record<string, string> = {
    apikey: CLAVE_PUBLICA,
    "Content-Type": "application/json",
  };
  if (token) {
    lista["Authorization"] = "Bearer " + token;
  }
  return lista;
}
