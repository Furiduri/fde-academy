# ADR-0001: Sitio estático con islas Vue y avance guardado en el navegador

- **Estado:** Propuesta
- **Fecha:** 2026-12-28

## Contexto

FDE Academy es un sitio educativo: la mayor parte es texto que no cambia por
visitante. Algunas piezas sí necesitan estado: laboratorios, quiz, simulador,
tarjetas de repaso y tarjeta MEDDPICC.

El estudiante espera conservar su avance entre visitas. La tarjeta MEDDPICC
puede contener datos de una venta real. El stack habitual del mantenedor es
Astro, Tailwind y Vue cuando hace falta interactividad.

## Decisión

Generamos el sitio como HTML estático con Astro y usamos islas Vue solo en las
piezas interactivas. El avance vive en `localStorage`, bajo una sola clave con
versión (`src/lib/store.ts`), y no sale del navegador. No hay backend, cuentas
ni analítica.

La lógica (fórmulas, puntajes, grafo del simulador, repetición espaciada) vive
en `src/lib/` sin depender de Vue ni del DOM. El contenido vive en archivos
`.json` dentro de `src/content/`; `src/data/` le da tipos y las pruebas validan su
forma. Cada isla recibe su contenido como propiedad desde la página.
ESLint hace cumplir ambas fronteras.

## Alternativas consideradas

**Aplicación Vue de una sola página.** Simplifica compartir estado entre
pantallas. Se descarta porque el texto dependería de JavaScript para leerse y
cada visita descargaría código que las páginas de lectura no usan.

**Astro con servidor y base de datos.** Permitiría avance entre dispositivos.
Se descarta porque obliga a tener cuentas, proteger datos personales y pagar
operación, sin evidencia de que alguien lo necesite.

**Solo Astro y scripts sin framework.** Evita la dependencia de Vue. Se descarta
porque el simulador y la tarjeta tienen estado derivado que habría que
sincronizar a mano con el DOM.

## Consecuencias

**A favor:**

- El contenido se lee sin JavaScript y se publica en cualquier hosting estático.
- Los datos de una venta real no llegan a ningún servidor.
- La lógica se prueba sin navegador.

**En contra:**

- El avance no se comparte entre dispositivos y se pierde al borrar los datos
  del navegador.
- Las islas de una página comparten estado mediante un módulo en memoria; un
  cambio incompatible en su forma exige subir la versión y descarta lo guardado.
- El contenido se edita en código: publicar una corrección requiere un build.

## Decisión diferida

Sincronizar el avance entre dispositivos se reconsidera si al menos un usuario
real distinto del mantenedor lo pide.
