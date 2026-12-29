# ADR-0000: Proceso de registro de decisiones de arquitectura

- **Estado:** Aceptada
- **Fecha:** 2026-12-28

## Contexto

FDE Academy toma decisiones de arquitectura y de flujo de trabajo cuyo
motivo no queda registrado en el código. El código muestra qué se hizo; nunca
muestra qué se descartó ni por qué. Sin ese registro, cada decisión se rediscute
periódicamente con menos contexto del que había cuando se tomó.

En un sitio pequeño ese razonamiento termina disperso entre comentarios del código
y el `README.md`. Ninguno de esos lugares distingue una decisión vigente de una
reemplazada.

Este proceso se adopta del estándar de proyectos del mantenedor; el texto
proviene del ADR-0000 de Juegalajara, adaptado a este repositorio.

El riesgo concreto es que un documento de decisión se edite cuando la decisión
cambia. Al editarlo se pierde exactamente lo único que el código no puede
contar: que hubo un cambio, cuándo ocurrió y qué lo motivó.

## Decisión

Registramos cada decisión de arquitectura en un ADR bajo `docs/adr/`, con el
nombre `NNNN-titulo-en-kebab-case.md` y numeración consecutiva que nunca se
reutiliza.

El título del archivo se escribe en español, en kebab-case y solo con
caracteres ASCII: sin `ñ` ni tildes (`0001-sitio-estatico-con-islas-vue.md`, no
`0001-sitio-estático-con-islas-vue.md`). El título dentro del documento sí
lleva ortografía completa.

Los ADR se redactan en español. Los identificadores de código, rutas, comandos
y nombres de herramientas se escriben tal como existen.

### Regla de inmutabilidad

**Un ADR en estado `Aceptada` no se edita.** Cuando la decisión cambia, se
escribe un ADR nuevo que la reemplaza.

Las únicas modificaciones admitidas sobre un ADR aceptado son:

- Cambiar su línea de **Estado** para reflejar que fue superado u obsoleto.
- Agregar el enlace al ADR que lo reemplaza.
- Corregir erratas ortográficas o enlaces rotos, sin alterar el contenido.

Cualquier cambio de fondo — la decisión, sus alternativas o sus consecuencias —
exige un ADR nuevo.

### Estados

| Estado                  | Significado                                                |
| ----------------------- | ---------------------------------------------------------- |
| `Propuesta`             | Redactada, aún no acordada. Puede editarse libremente.     |
| `Aceptada`              | Vigente. A partir de aquí el contenido es inmutable.       |
| `Superada por ADR-NNNN` | Reemplazada por otra decisión. Se conserva.                |
| `Obsoleta`              | Ya no aplica y nada la reemplaza: el problema desapareció. |
| `Rechazada`             | Se evaluó y se decidió no adoptarla. Se conserva.          |

Un ADR nunca se borra. Un ADR rechazado tiene valor: evita que alguien
proponga en seis meses lo mismo que ya se descartó.

### Superación

El ADR nuevo declara en su encabezado a cuál reemplaza, y el viejo enlaza al
nuevo. El enlace es bidireccional para que se pueda recorrer la historia desde
cualquiera de los dos extremos.

En el ADR nuevo (ejemplo ilustrativo):

```markdown
- **Estado:** Aceptada
- **Reemplaza a:** [ADR-0001](0001-sitio-estatico-con-islas-vue.md)
```

En el ADR superado, cambiando únicamente esa línea:

```markdown
- **Estado:** Superada por [ADR-0007](0007-titulo-del-adr-nuevo.md)
```

### Estructura

Todo ADR contiene, como mínimo: Contexto, Decisión, Alternativas consideradas
y Consecuencias. Las secciones Verificación, Verificación pendiente, Alcance y
Decisión diferida son opcionales y se incluyen cuando aplican.

Reglas de redacción:

- **Una decisión por ADR.** Si un documento decide varias cosas, ninguna puede
  superarse sin arrastrar a las demás.
- **El contexto contiene hechos, no opiniones.**
- **La decisión se escribe en presente y en afirmativo:** "usamos X", no "se
  podría usar X".
- **Cada alternativa descartada lleva su propio motivo.** Si el motivo no se
  conoce, se declara que la opción queda fuera del alcance de la decisión; no
  se inventa una razón.
- **Las consecuencias incluyen las negativas.** Un ADR sin costos declarados
  está incompleto.
- **Lo verificado se distingue de lo supuesto.**
- **Una decisión diferida lleva un criterio de reapertura verificable.** "Más
  adelante" no es un criterio.

### ADR retroactivos

Un ADR retroactivo registra una decisión que ya está aplicada en el código.
Además de las reglas anteriores, separa de forma explícita los hechos
verificados (con su evidencia: archivo, commit o PR) de lo que se supone sobre
el motivo original. Si el motivo original no quedó registrado en ninguna
parte, el ADR lo declara así en lugar de reconstruirlo.

### Índice

`docs/adr/README.md` mantiene la tabla de todos los ADR con su estado. Se
actualiza al agregar un ADR o al cambiar un estado. Es el único archivo del
directorio que se edita de forma rutinaria.

## Alternativas consideradas

**Editar los documentos cuando la decisión cambia.** Mantiene un solo archivo
por tema y evita acumular documentos superados. Se descarta porque destruye la
historia del razonamiento, que es el único motivo por el que existe un ADR. El
historial de Git no lo sustituye: nadie audita commits viejos para entender por
qué el proyecto es como es.

**Documentar la arquitectura en un único documento vivo.** Cómodo de leer de
corrido. Se descarta porque un documento único no permite estados por decisión,
no deja rastro de qué se descartó, y tiende a describir el sistema en lugar de
explicar sus decisiones.

**No documentar decisiones.** Se descarta: el proyecto ya tiene decisiones cuyo
motivo no es evidente en el código, como guardar el avance solo en el navegador.

## Consecuencias

**A favor:**

- La historia de las decisiones queda completa y auditable.
- Una decisión revertida deja constancia de que se revirtió, no desaparece.
- Un ADR rechazado evita rediscutir lo ya descartado.
- Los estados permiten saber de un vistazo qué está vigente.

**En contra:**

- El directorio acumula documentos superados que ya no describen el sistema
  actual. Sin leer el estado, se puede aplicar una decisión muerta.
- Escribir un ADR nuevo para cambiar una decisión es más trabajo que editar el
  existente, y esa fricción puede desalentar el registro de cambios menores.
- El índice es un punto de mantenimiento manual que puede quedar desactualizado.

## Alcance

Este ADR define cómo se registran las decisiones. No define qué decisiones
merecen un ADR: como criterio práctico, lo merece toda decisión cuyo motivo no
sea evidente leyendo el código, y cuya reversión sea costosa.
