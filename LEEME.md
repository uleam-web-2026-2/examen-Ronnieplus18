# Examen práctico · Cliente

Este repositorio es su examen. Empieza casi vacío: una aplicación Svelte que arranca y muestra un título. Todo lo
demás lo decide usted a partir de lo que le cuente el cliente en cada reunión.

## Cómo arrancarlo

1. Cree un proyecto en Supabase (o use el suyo de prueba).
2. Copie `.env.example` como `.env.local` y ponga la dirección y la clave publicable del proyecto.
3. `npm install` (una sola vez) y `npm run dev`.

Pruebas: `npm test` (Vitest). Comprobación: `npm run check` y `npm run build`, sin errores.

## Qué hay

| Archivo | Para qué |
| --- | --- |
| `src/App.svelte` | El punto de partida de la aplicación. |
| `src/supabase.ts` | La dirección, la clave y las cabeceras de cada petición. |
| `src/ejemplo.ts` y `src/ejemplo.test.ts` | Una regla de ejemplo (de otro negocio) en una función aparte, con sus pruebas. Copie el patrón para las reglas de su caso y bórrelo. |
| `supabase/` | Sus archivos SQL, numerados en orden. |
| `docs/decisiones.md` | Lo que decidió en cada reunión y por qué. Se califica. |

Los componentes, los tipos y las peticiones los crea usted, con los nombres de su caso.

## Cómo se entrega cada reunión

1. Escuche la reunión y entregue el formulario en el simulador.
2. Programe lo de esa reunión. Haga commits pequeños, con mensajes que digan qué hizo.
3. Haga `git push` a la rama principal.
4. En el simulador pulse **«Terminé de programar la reunión N»**. Le mostrará su último push: si es el suyo, confírmelo.

Cuenta lo que haya subido **antes** de pulsar el botón. Lo que suba después cuenta para la reunión siguiente.
