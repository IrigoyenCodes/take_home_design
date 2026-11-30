# CLAUDE.md — Grano

Contexto para agentes que trabajan en este repo. Léelo completo antes de cada tarea. El plan detallado está en `PLAN.md`; trabaja **una fase a la vez** y no adelantes trabajo de fases futuras sin que te lo pidan.

## Qué es

Take-home de Design Engineer. Grano es una cafetería ficticia: el **cliente** pide desde el celular (prisa, una mano ocupada) y la **barra** opera la cola en tablet/laptop. Se evalúa diseño e implementación por igual: cada detalle visual e interactivo importa tanto como que funcione.

- Cliente: `/` (tu cuenta y favoritos), `/hoy` (cuestionario con Granito), `/sucursal` (mapa + lista), `/menu` (menú + carrito), `/favoritos/:id` (editar favorito) y `/pedido/:id` (seguimiento).
- Barra: `/barra?sucursal=roma` (cola + disponibilidad).
- Cada pantalla es su propio chunk (`lazy` en `src/app/App.tsx`); MapLibre solo carga en el mapa.

## Comandos

- `npm install` (o `npm ci`, que no toca el lockfile generado con npm 11) · `npm run dev` (seed + json-server en :3001 + Vite en :5173) · `npm run dev:host` (lo mismo, abierto a la red para probar en el celular).
- `npm run test` · `npm run typecheck` · `npm run lint`
- Node 24 LTS (`.nvmrc`); mínimo 22.13 (`engines`, lo pide ESLint 10). TypeScript 6.0 (no 7: typescript-eslint aún no lo soporta). React Router 7 (no 8: el 8 exige Node 22.22+ y no usamos nada nuevo de él).

Antes de dar por terminada una tarea: `npm run typecheck && npm run lint && npm run test` deben pasar.

## Stack (no agregar dependencias sin preguntar)

Vite + React + TypeScript estricto · TanStack Query (estado del servidor) · Zustand + persist (carrito y perfil local: nombre, sucursal, lo de hoy y favoritos; sin login) · Radix Primitives (Dialog, Toast, Switch, Tabs) · Motion · React Router · CSS Modules + `src/styles/tokens.css` · `@fontsource` · Vitest · `maplibre-gl` (solo en el mapa de sucursales, cargado con `import()`).

Prohibido: MUI, shadcn sin personalizar, Tailwind, cualquier kit con diseño propio, CSS-in-JS.

## Datos

- Mock: json-server **0.17.4** con `--delay 600`. El frontend llama a `/api/*` (proxy de Vite → :3001).
- `mock/db.seed.json` es la fuente versionada; `mock/db.json` lo genera `scripts/seed.mjs` y está en `.gitignore`. **Nunca edites `mock/db.json` a mano.**
- Endpoints: `GET /menu`, `PATCH /menu/:id`, `GET /orders`, `GET /orders/:id`, `POST /orders`, `PATCH /orders/:id`, `GET /locations`, `GET /extras`.
- Concepto: café con proteína. Cada producto trae `nutrition` por porción (valores de ejemplo) y el scoop de proteína es el único extra. Hay 3 sucursales; el menú y el agotado (`soldOutAt`) son por sucursal.
- **Nada de datos hardcodeados en componentes.** Todo viene por HTTP o se deriva en `src/domain/`.

## Arquitectura

- `src/domain/`: lógica pura y testeable (tipos, flujo de estados, urgencia, reconciliación del carrito). Sin React.
- `src/queries/`: hooks de TanStack Query, query keys, mutaciones y la pila de deshacer. Las transformaciones optimistas puras viven en `queries/cache.ts`.
- `src/stores/`: estado local con Zustand + persist (carrito y perfil con favoritos). Sin lógica de negocio: delegan en `domain/`.
- `src/ui/`: componentes del sistema de diseño, sin lógica de negocio. `announce()` habla por el `LiveRegion` global; `toast()` confirma acciones (uno a la vez, con "Deshacer"); `Sheet` es hoja inferior < 900 px y panel lateral arriba.
- `src/features/cliente/` y `src/features/barra/`: pantallas y componentes de cada vista.

Reglas de dominio:

- El flujo de estados (`recibido → preparando → listo → entregado`) vive **solo** en `domain/status.ts`.
- Los umbrales de urgencia viven **solo** en `domain/urgency.ts`.
- Las sumas de nutrición (líneas, scoop y total del pedido) viven **solo** en `domain/nutrition.ts`; la disponibilidad por sucursal, en `domain/locations.ts`.
- Los valores del dominio se usan tal como vienen en `db.json` (`'recibido'`, `'café'`, etc.).

Patrones de datos:

- Mutaciones de estado y de agotado: **optimistas**, con rollback **solo del ítem afectado** (nunca restaurar la lista completa) y `onSettled` que invalida solo si `qc.isMutating({ mutationKey }) === 1`.
- Polling: barra 3 s, seguimiento 2.5 s (se detiene en `entregado`), menú 10 s + al enfocar. Pausar el intervalo mientras haya mutaciones en vuelo.
- Crear pedido: no optimista; refetch del menú (`staleTime: 0`) y reconciliar el carrito antes del POST.
- Deshacer: commit inmediato + PATCH inverso desde la pila de `queries/undo.ts`. **Nunca** un modal de confirmación.
- Timers: usar `useNow()` (un solo intervalo compartido). Nunca `setInterval` por componente.

## Estilo y diseño

- **Solo tokens.** Ningún color, tamaño de fuente, espacio, radio, duración o easing literal fuera de `tokens.css`. Si falta un token, propónlo en vez de inventar un valor.
- Paleta crema y cobalto: un solo acento (`--accent`, cobalto) en la acción principal, la píldora del pedido, el carrito y los gramos de proteína. Proporción 80 / 15 / 5.
- Tema de barra con `[data-theme="barra"]` (azul noche, alto contraste). En barra el rojo se reserva para "atrasado".
- Nutrición: siempre con unidad y palabra completa ("25 g proteína", nunca "P25"); la proteína primero. Sin semáforos ni octágonos (en México el octágono negro es advertencia).
- Mapa de sucursales: complemento visual; la lista de sucursales es el control accesible y funciona sin internet.
- Números (#pedido, timers, precios) con la fuente mono y `font-variant-numeric: tabular-nums`.
- Dinero con `formatMoney()` de `lib/format.ts` (es-MX, MXN, sin decimales).
- Mobile first: estilos base para 375 px, luego `min-width`. Verificar siempre a 375 y 1280 px.
- Targets táctiles ≥ 44 px (botones primarios de barra: 56 px). Inputs con font-size ≥ 16 px.
- Respetar `env(safe-area-inset-bottom)` en elementos fijos abajo y usar `dvh` en vez de `vh`.

## Estados (obligatorio en cada pantalla o componente con datos)

Cada vista que consume datos resuelve **carga** (skeleton con la forma real del contenido), **vacío** (con personalidad, ver textos en `PLAN.md` §12) y **error** (mensaje claro + "Reintentar"; si ya había datos, mantenerlos visibles con un aviso). Feedback de cualquier acción en < 400 ms.

## Animación

- Duraciones y easings solo desde tokens (`--dur-fast`, `--dur-base`, `--dur-slow`, `--ease-out`).
- Animar solo cuando comunica algo (cambio de columna, aparición, confirmación). Acciones de alta frecuencia en barra: ≤ 200 ms.
- Siempre respetar `prefers-reduced-motion` (fallback a fundido de opacidad).

## Accesibilidad (no negociable)

- HTML semántico: botones son `<button>`, encabezados en orden, landmarks.
- Focus visible con el token de focus ring.
- Usar el `LiveRegion` global (`role="status"`) para anunciar cambios; errores con `role="alert"`. No crear live regions nuevas por componente.
- Los timers no se anuncian (`<time datetime>`).
- Nada se comunica solo con color: urgencia y agotado siempre llevan texto y/o ícono.
- Todo lo de barra debe ser operable con teclado.

## Textos

- Toda la UI en **español de México**, con voz cálida y breve. Usar los textos de `PLAN.md` §12; si falta uno, proponlo siguiendo ese tono.
- Código, identificadores y comentarios en inglés.

## Datos raros que deben verse bien

Nombres largos (`José Guadalupe Hernández Villaseñor`: en barra se parte en 2 líneas, nunca se trunca), notas contradictorias o con preguntas, productos con nombres largos, cantidades > 1, productos agotados desde el inicio, productos con 0 g de proteína (espresso), un bowl agotado solo en una sucursal, una sucursal sin cocina (solo bebidas), "+ scoop" en varias líneas del mismo pedido.

## Forma de trabajar

- Cambios pequeños y enfocados; un commit por feature con mensaje convencional (`feat(barra): …`, `fix(cliente): …`).
- No modificar archivos fuera del alcance de la tarea.
- No reescribir `README.md` ni `AI.md` salvo que se pida explícitamente.
- Al cerrar cada tarea, resume en 3 líneas qué cambiaste y qué decisiones tomaste (para el log de AI.md del usuario).
- Si algo del brief o del plan no está claro, haz un supuesto razonable, dilo en el resumen y sigue.
