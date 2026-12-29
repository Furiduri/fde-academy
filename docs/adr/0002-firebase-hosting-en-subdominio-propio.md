# ADR-0002: Firebase Hosting en un subdominio de gcatcode.com

- **Estado:** Aceptada
- **Fecha:** 2026-12-28

## Contexto

El sitio es HTML estático sin backend
([ADR-0001](0001-sitio-estatico-con-islas-vue.md)) y necesita un lugar público y
una dirección canónica para aparecer en buscadores. El mantenedor ya publica
otros sitios estáticos en Firebase Hosting y es dueño de `gcatcode.com`.

## Decisión

Publicamos `dist/` en Firebase Hosting, proyecto `fde-academy-gctacode`, con
`https://fde-academy.gcatcode.com` como dirección canónica. Cada push a `main`
publica en producción y cada PR del repositorio que cambia el sitio recibe una
vista previa.

El dominio se define en un solo lugar: `SITE_URL` en
`.github/workflows/firebase-hosting-merge.yml`. Sin esa variable, el build pide a
los buscadores que no indexen el sitio; así las vistas previas quedan fuera.

## Alternativas consideradas

**GitHub Pages.** El repositorio es público y no exigiría credenciales. Se
descarta porque no ofrece vistas previas por PR ni permite definir encabezados.

**Carpeta dentro de `gcatcode.com`.** Compartiría la reputación del dominio
principal. Se descarta porque ese sitio vive en otro repositorio y otro proyecto
de Firebase, y ambos quedarían atados al publicar.

**Solo `fde-academy-gctacode.web.app`.** No requiere DNS. Se descarta como
dirección canónica porque no lleva la marca y cambiarla después obligaría a
redirigir lo ya indexado.

## Consecuencias

**A favor:**

- Mismo proceso de publicación que los demás sitios del mantenedor.
- Las vistas previas se revisan antes de publicar y no se indexan.

**En contra:**

- Requiere una cuenta de servicio guardada como secreto en GitHub.
- La dirección `web.app` sigue pública y muestra el mismo contenido; solo la
  etiqueta canónica indica cuál es la principal.
- El identificador del proyecto no se puede cambiar y se lee distinto a la marca
  (`gctacode`).
- Los PR de Dependabot no reciben vista previa.

## Verificación pendiente

El registro DNS y el certificado del subdominio, que se comprueban al conectarlo.
