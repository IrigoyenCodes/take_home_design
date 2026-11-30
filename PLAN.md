# PLAN.md — Grano

Plan de implementación del take-home de Design Engineer. Se trabaja por fases (sección 13), una a la vez, marcando las casillas al terminar.

---

## 0. Decisiones base

- **Pantallas clave:** cliente = **Menú + pedido** (ahí viven "lo de siempre" y "se agotó"); barra = **Cola** (ahí viven "qué va primero", deshacer y 86). Seguimiento del pedido: versión simple pero pulida.
- **Stack:** Vite + React + TS · TanStack Query · Zustand · Radix Primitives · Motion · CSS Modules + tokens en CSS variables.
- **Datos:** json-server 0.17.4 con `--delay 600`, polling y UI optimista para que nada espere los 600 ms.
- **Concepto (29 nov):** café con proteína. Cada producto muestra proteína, kcal y azúcar por porción; el **scoop de proteína (+20 g · +$20)** es el único extra.
- **Identidad:** **crema y cobalto** (paleta H del lienzo) + lenguaje de comanda y de etiqueta nutrimental. Sustituye a "grana cochinilla".
- **Sucursales:** 3 sucursales con menú un poco distinto. El cliente elige dónde recoge (mapa + lista) y cada barra opera la suya.
- **Menú para gym:** Café y matcha · Licuados · Bowls · Antojos. Solo se agota lo que se prepara por lote en la mañana (bowls y antojos); las bebidas siempre hay.
- **Lienzo de diseño:** inspiración, personas, user flows y bocetos en `docs/design/README.md`.
- **Tiempo objetivo:** ~12 h efectivas dentro de las 24. Se recorta alcance, nunca estados ni pulido.

---

## 1. Alcance por prioridad

**P0 — requisitos y las 4 preguntas del brief (no se negocia)**

- Rutas `/` (cliente), `/pedido/:id` (seguimiento), `/barra` (operación).
- Menú por HTTP, agregar al pedido, `POST /orders`, seguimiento básico.
- Cola en columnas con prioridad visible, avanzar estado, deshacer sin modal.
- Marcar agotado en barra → se refleja en cliente, incluido lo que ya está en el carrito.
- Proteína, kcal y azúcar en cada fila; ordenar por "Más proteína" · "Menos azúcar" · "Precio"; filtro "Solo 20 g o más".
- Hoja de producto con tabla nutrimental y scoop; total de proteína del pedido antes de "Pedir"; "+ scoop" visible en el ticket de barra.
- Carga y error en ambas pantallas; nada roto entre 375 y 1280 px.
- README ≤ 15 líneas y AI.md.

**P1 — diferenciadores**

- **Inicio con tu cuenta y favoritos** (boceto 4): pedir un favorito en 2 toques, editarlo antes de pedir o "Pedir algo nuevo"; guardar como favorito desde el seguimiento. Pill de pedido activo.
- ⌘Z / "Recuperar último" (pila de deshacer).
- Tira "All day", badge "Nuevo", ticket con aviso "Tiene agotado".
- Posición en cola y momento "Listo" en seguimiento.
- Wake Lock en barra, modo `?falla`, banner offline con datos viejos visibles, contador en `document.title`.
- Sucursales: "¿Dónde recoges?" con mapa y lista, menú y agotado por sucursal, `/barra?sucursal=roma`, aviso al cambiar de sucursal con carrito.
- Cuestionario post-gym (boceto 3 v2): qué entrenaste → cuánta proteína (Granito) → sucursal con mapa → "Para ti". Opcional y saltable.
- Figma y video.

**P2 — si sobra**

- `SEED=rush` (hora pico), sonido de pedido nuevo, navegación con flechas entre tickets, densidad con container queries.

**Fuera (va al README):** pago, login, tamaños/leches (el scoop es el único extra), metas diarias o conteo de macros por usuario, historial, SSE/websockets, cancelación de pedidos.

---

## 2. Stack y por qué

- **Node 24 LTS** en `.nvmrc`; `engines: "^22.13.0 || >=24"` (el mínimo lo pone ESLint 10; Vite 8 pide 22.12+). Probado en un clon limpio con Node 22.19 (Windows, Git Bash) y 22.23.
- **Versiones verificadas en npm (29 nov 2026):** Vite 8.4 · React 19.3 · TypeScript **6.0.3** (TS 7 ya salió, pero typescript-eslint 8.74 solo soporta < 6.1) · TanStack Query 5.108 · Zustand 5.1 · Motion 14 · React Router **7.18** (el 8.5 exige Node 22.22+; con Node 22.19 salían avisos `EBADENGINE` y no usamos nada exclusivo del 8) · `radix-ui` 1.8 · Vitest 5.1 · ESLint 10 · Prettier 3.10 · concurrently 10 · json-server **0.17.4 fijo** (lo pide el brief; la 1.0 sigue en beta).
- **Vite 8** (estable desde marzo 2026).
- **TanStack Query** para estado del servidor: polling, optimismo, rollback.
- **Zustand + persist** para carrito y perfil: separa con claridad estado del servidor vs local.
- **Radix:** Dialog (hojas), Toast, Switch, Tabs — estilizados por completo con nuestros tokens.
- **Motion** para layout animations (ticket que cambia de columna).
- **React Router** para las 3 rutas.
- **CSS Modules + `tokens.css`:** legible en la llamada, tokens evidentes, cero kit con diseño propio.
- **Fuentes con `@fontsource`:** corren offline tras `npm install`.
- **Vitest** solo para lógica pura · TS estricto · ESLint + Prettier.

---

## 3. Estructura del repo

```
mock/db.seed.json      ← versionado
mock/db.json           ← generado por el seed, en .gitignore
scripts/seed.mjs
src/
  styles/   tokens.css · reset.css · global.css
  lib/      api.ts · format.ts · useNow.ts
  domain/   types.ts · status.ts · urgency.ts · queue.ts · cart.ts · nutrition.ts · locations.ts · recommend.ts · favorites.ts (+ *.test.ts)
  queries/  keys.ts · client.ts · cache.ts · catalog.ts · menu.ts · orders.ts · undo.ts
  stores/   cart.ts · profile.ts (Zustand + persist)
  ui/       Button · Stepper · Chip · Badge · Sheet · Toast · Switch · Skeleton
            Money · Timer · LiveRegion · EmptyState · ErrorState · Wordmark
  features/cliente/  MenuScreen · MenuRow · ProductSheet · CartBar · CartPanel
                     HomeScreen · FavoriteCard · FavoriteSheet · EditFavorite · SaveFavoriteSheet
                     ActiveOrderPill · TrackingScreen · StatusSteps · Granito · TrainingQuiz
                     SortTabs · NutritionTable · ScoopSwitch · LocationPicker · LocationMap
  features/barra/    QueueScreen · QueueColumn · OrderTicket · AllDayStrip
                     AvailabilityPanel · LiveIndicator
CLAUDE.md · README.md · AI.md · PLAN.md
```

---

## 4. Mock y scripts

**Trampa 1:** json-server escribe en `db.json` con cada PATCH/POST → ensucia el repo y deja datos viejos al evaluador.
**Trampa 2:** los `createdAt` son del 24 de noviembre → los timers dirían "hace 5 días".
**Solución:** seed que copia `db.seed.json` → `db.json` y reescribe las fechas relativas a "ahora". Cada `npm run dev` arranca limpio.

```js
// scripts/seed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const db = JSON.parse(readFileSync('mock/db.seed.json', 'utf8'));
const latest = Math.max(...db.orders.map((o) => Date.parse(o.createdAt)));
const anchor = Date.now() - 60_000; // el pedido más reciente entró hace 1 min
db.orders = db.orders.map((o) => ({
  ...o,
  createdAt: new Date(anchor - (latest - Date.parse(o.createdAt))).toISOString(),
}));
writeFileSync('mock/db.json', JSON.stringify(db, null, 2));
```

```json
"scripts": {
  "dev": "node scripts/seed.mjs && concurrently -k -n mock,web \"npm:mock\" \"npm:web\"",
  "mock": "json-server mock/db.json --host 127.0.0.1 --port 3001 --delay 600",
  "web": "vite",
  "test": "vitest run",
  "typecheck": "tsc -b", // los tsconfig ya llevan noEmit
  "lint": "eslint ."
}
```

```ts
// vite.config.ts (fragmento)
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true,
      rewrite: (p) => p.replace(/^\/api/, ''),
    },
  },
},
```

- `json-server` **exacto `0.17.4`** como devDependency (no `npx`), para que `npm install` lo deje listo.
- El proxy evita configurar base URLs y permite `npm run web -- --host` en el teléfono real (que no puede llegar a `localhost:3001`).
- `.gitignore`: `node_modules`, `dist`, `mock/db.json`.

**Datos del seed** — conservar los 3 pedidos originales y agregar:

- ~6 productos: Café de olla, Latte de cajeta, Americano, Pan de elote, Agua mineral, Galleta de avena.
- Menú para gym (ver lienzo, "Menú para gym"), todo con `nutrition` (valores de ejemplo, no información nutrimental real):
  - **Café y matcha** (siempre hay; todo admite scoop): Cold brew proteico de vainilla, Matcha latte proteico + los del brief.
  - **Licuados** (nuevo, siempre hay): Licuado de plátano y crema de cacahuate, Shake de cacao y avena, Licuado verde de espinaca y piña.
  - **Bowls** (nuevo, se acaban): Bowl de claras, frijol y aguacate, Overnight oats de proteína, Yogurt griego con granola y frutos rojos, Açaí bowl con proteína.
  - **Antojos** (los del brief, se acaban): Croissant de mantequilla y Concha de vainilla. Se quedan porque el pedido #102 del brief lleva 3 croissants.
- 3 sucursales (`locations`): Roma Norte (menú completo), Coyoacán (+ café de olla), Polanco Express (solo bebidas: sin bowls ni antojos). Arrancan agotados el Açaí bowl en Roma y la Concha; el Chai del brief queda disponible (supuesto para el README).
- ~6 pedidos: uno de 14 min (para "atrasado"), uno con 4 líneas, nota de alergia ("SIN lactosa, alérgica"), nombre de 2 letras ("Bo"), nombre con ñ y acentos, uno "listo" que lleva 5 min esperando.

---

## 5. Modelo de datos

```ts
type Category = 'café' | 'té' | 'licuados' | 'bowls' | 'panadería'; // 'panadería' se muestra como "Antojos"
interface Nutrition {
  kcal: number;
  protein: number;
  sugar: number;
  carbs: number;
  fat: number;
} // por porción, en g
type LocationId = 'roma' | 'coyoacan' | 'polanco';
interface Location {
  id: LocationId;
  name: string;
  address: string;
  closes: string;
  lat: number;
  lng: number;
}
interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: Category;
  nutrition: Nutrition;
  locations: LocationId[];
  soldOutAt: LocationId[]; // reemplaza al booleano soldOut del brief
}
interface Extra {
  id: 'scoop';
  name: string;
  price: number;
  nutrition: Nutrition;
}
// Local, en el dispositivo (Zustand persist). Sin login: el brief lo deja fuera.
interface Favorite {
  id: string;
  name: string;
  items: OrderItem[];
  timesOrdered: number;
}
interface Profile {
  name: string;
  locationId: LocationId;
  today?: {
    training: 'pierna' | 'torso' | 'brazos' | 'cardio' | 'pre' | 'descanso';
    proteinMin: number;
  };
  favorites: Favorite[];
}

type OrderStatus = 'recibido' | 'preparando' | 'listo' | 'entregado'; // "entregado" = supuesto nuestro
interface OrderItem {
  menuId: number;
  qty: number;
  notes: string;
  extras?: Extra['id'][];
}
interface Order {
  id: number;
  locationId: LocationId;
  customer: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
  statusChangedAt?: string;
}
```

- `domain/status.ts`: `FLOW`, `next()`, `prev()` y etiquetas de acción (`recibido → "Empezar"`, `preparando → "Marcar listo"`, `listo → "Entregar"`). **Todo el flujo de estados vive aquí** (en la llamada te pueden pedir "agrega un estado").
- `domain/urgency.ts`: `URGENCY = { tardeMin: 5, atrasadoMin: 10 }` + `urgencyOf(ageMin)`. Un solo lugar para cambiar umbrales.
- **Modelos derivados (nunca se guardan):**
  - `OrderView`: líneas con nombre/precio cruzados del menú, total, antigüedad, urgencia, `hasSoldOut`.
  - `CartLine`: línea del carrito con `unavailable`.
- El cruce `items[].menuId → menú` se hace en el cliente con un `Map` del menú.
- json-server asigna el siguiente id numérico al crear (104, 105…).

```ts
// domain/urgency.ts
export const URGENCY = { tardeMin: 5, atrasadoMin: 10 } as const;
export type Urgency = 'normal' | 'tarde' | 'atrasado';
export const urgencyOf = (ageMin: number): Urgency =>
  ageMin >= URGENCY.atrasadoMin ? 'atrasado' : ageMin >= URGENCY.tardeMin ? 'tarde' : 'normal';
```

```ts
// domain/cart.ts (idea)
const lines = cart.items.map((i) => {
  const item = menuById.get(i.menuId);
  return { ...i, item, unavailable: !item || item.soldOut };
});
const canSubmit = lines.length > 0 && lines.every((l) => !l.unavailable);
```

---

## 6. Capa de datos

**Polling**

- Barra `['orders']`: cada 3 s.
- Seguimiento `['orders', id]`: cada 2.5 s; se detiene en `entregado`.
- Menú: cada 10 s + al volver el foco a la pestaña.
- `refetchInterval` como función que devuelve `false` mientras haya mutaciones en vuelo.

**Mutaciones optimistas**

- Rollback **solo del pedido afectado**, no de toda la lista (restaurar la lista entera deshace también cambios de otros pedidos).
- Truco de TkDodo: saltarse la invalidación en `onSettled` si quedan otras mutaciones en vuelo.

```ts
useMutation({
  mutationKey: ['orders', 'status'],
  mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
    api.patch(`/orders/${id}`, { status, statusChangedAt: new Date().toISOString() }),
  onMutate: async ({ id, status }) => {
    await qc.cancelQueries({ queryKey: ['orders'] });
    const from = qc.getQueryData<Order[]>(['orders'])?.find((o) => o.id === id)?.status;
    setOrderStatus(qc, id, status);
    return { id, from };
  },
  onError: (_e, _v, ctx) => ctx?.from && setOrderStatus(qc, ctx.id, ctx.from),
  onSettled: () => {
    if (qc.isMutating({ mutationKey: ['orders', 'status'] }) === 1)
      qc.invalidateQueries({ queryKey: ['orders'] });
  },
});
```

**Deshacer (`queries/undo.ts`)**

- Pila de hasta 5 acciones `{ kind: 'status' | 'soldOut', id, from, to }`.
- Deshacer = otro PATCH con `from`. Commit inmediato (no diferido) — documentar el trade-off en README.
- La misma pila alimenta: toast con "Deshacer", ⌘Z / Ctrl+Z y el botón "Recuperar último" (repetible, en orden inverso).

**Crear pedido**

- Sin optimismo (necesita el id del servidor). Botón "Pidiendo…", bloqueado contra doble toque.
- Antes del POST: `qc.fetchQuery({ ...menuQuery, staleTime: 0 })` y reconciliar el carrito. Si algo se agotó, abortar y marcar la línea.
- Error: mensaje inline + "Reintentar"; el carrito no se pierde.

**Infraestructura**

- `lib/api.ts`: `ApiError` con status. Con `?falla` en la URL (solo dev) lanza 503 para mostrar errores en el video y en la revisión.
- `lib/useNow.ts`: **un solo** intervalo de 1 s compartido vía `useSyncExternalStore` para todos los timers (no uno por ticket).

```ts
// lib/useNow.ts (idea)
const listeners = new Set<() => void>();
let now = Date.now();
let timer: number | undefined;
function subscribe(cb: () => void) {
  listeners.add(cb);
  timer ??= window.setInterval(() => {
    now = Date.now();
    listeners.forEach((l) => l());
  }, 1000);
  return () => {
    listeners.delete(cb);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}
export const useNow = () => useSyncExternalStore(subscribe, () => now);
```

---

## 7. Sistema de diseño (tokens)

**Color — cliente (claro): crema y cobalto** (contrastes WCAG 2 medidos)

- Crema `#F6F0E4` (fondo) · superficie `#FFFCF6` · superficie 2 `#ECE3D2` · líneas `#E4DACB`.
- Tinta azul noche `#1A1F33` (14.4:1 sobre crema) · secundario `#5A5E70` (5.7:1).
- **Cobalto** `#2D4BB0` como único acento (6.7:1 sobre crema; blanco encima 7.7:1) · cobalto suave `#E2E6F3` (cobalto encima 6.1:1).
- **Proporción 80 / 15 / 5:** crema, tinta y acento. El cobalto solo va en la acción principal, la píldora del pedido, el carrito y los gramos de proteína.
- Sin semáforos ni octágonos negros para la nutrición (en México el octágono es advertencia, NOM-051).

**Color — barra (`[data-theme="barra"]`)**

- Oscuro azul noche: fondo `#0F1220` · superficie `#1A1F33` · texto `#F6F0E4` (14.4:1) · secundario `#C9CDDB` (10.3:1).
- Botón primario cobalto claro `#8EA2FF` con texto `#0F1220` (7.8:1). El azul ya no choca con la urgencia: rojo `#FF6B5E` = "atrasado" (5.8:1), ámbar `#F5B83D` = "va tarde" (9.2:1), verde `#5BD08F` = "listo" (8.4:1), siempre con ícono + texto.
- Foco: anillo crema; "+ scoop" como etiqueta invertida (crema sobre oscuro).

**Tipografía**

- Hanken Grotesk (UI y títulos, 800 con interletra apretada para el wordmark) — la usada en los bocetos.
- JetBrains Mono con `font-variant-numeric: tabular-nums` (#, timers, precios, gramos).
- Fraunces queda como opción para títulos si se quiere un toque editorial (decisión abierta).
- Escala: 12 / 14 / 16 / 20 / 24 / 32 / 40 / 56. Inputs ≥ 16 px (evita zoom en iOS).

**Espacio y forma**

- Espaciado base 4: 4, 8, 12, 16, 24, 32, 48, 64.
- Radios 8 / 12 / 20. Ticket con borde perforado (`mask` + `radial-gradient`).
- Targets: mínimo 44 px; botones de barra 56 px.

**Movimiento**

- `--dur-fast: 120ms` (press) · `--dur-base: 200ms` (cambio de estado) · `--dur-slow: 320ms` (hojas, celebración).
- `--ease-out: cubic-bezier(.22, 1, .36, 1)`.

**Formato de dinero:** `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })` → "$62".

---

## 8. Barra — especificación

**≥ 900 px (laptop / tablet horizontal)**

- **Header:** `grano · barra` · "● En vivo · hace 2 s" · "Disponibilidad · 2 agotados" · "↶ Recuperar último (⌘Z)" · ícono de pantalla activa (Wake Lock).
- **Tira All day:** `3× Croissant · 2× Flat white · 1× Cold brew` (suma recibido + preparando).
- **3 columnas** (Recibido · Preparando · Listo) con contador, ordenadas por antigüedad; "Listo" ordenada por `statusChangedAt`.

**Anatomía del ticket (de arriba abajo)**

1. `#102` en mono 40 px · timer `06:12` a la derecha · chip de urgencia (ícono + "Va tarde" / "Atrasado").
2. Nombre en 24 px — **se parte en 2 líneas, nunca se trunca** (es como llaman al cliente).
3. Líneas con cantidad grande (`3×`, en acento si es > 1).
4. Notas en bloque tipo post-it con ícono, 16 px bold.
5. Badges: "Nuevo" (10 s) · "Tiene agotado" (si un producto se agotó después).
6. Botón ancho 56 px: "Empezar →" · menú `⋯` con "Regresar a Recibido".

- Urgencia = borde izquierdo (más grueso si atrasado) + ícono + texto. Nunca solo color.
- En "Listo": "Lleva 4 min esperando" (detecta al cliente que no viene).

**Disponibilidad (86)**

- Panel lateral con productos por categoría y un Switch por fila; toast "Açaí bowl agotado · Deshacer". Solo bowls y antojos tienen switch: las bebidas no se agotan.
- **Las filas no se reordenan al cambiar** (un objetivo que se mueve provoca toques equivocados).

**< 900 px (tablet vertical / 375)**

- Tabs fijas: "Recibido 2 · Preparando 1 · Listo 1", una columna.
- Disponibilidad pasa a hoja inferior. Ticket con la misma anatomía.

**Estados**

- Carga: skeleton de 3 columnas.
- Vacío por columna con personalidad ("Nada en cola. Buen momento para purgar la vaporera").
- Error inicial: pantalla con "Reintentar".
- Falla de polling con datos en pantalla: banner "Sin conexión · reintentando · datos de hace 30 s"; la cola sigue usable.

**Detalles**

- `document.title` = `(2) Barra · Grano` (pedidos recibidos).
- Ticket nuevo entra con slide + un solo pulso.
- Wake Lock con indicador visible y forma de apagarlo.

---

## 9. Cliente — especificación

**375 px**

- **Inicio = tu cuenta (boceto 4 del lienzo).** Es lo primero que se ve, antes del menú:
  - Arriba: inicial + "Hola, Mariana" · "Recoges en Roma Norte ▾" · botón "Tu cuenta". Pill "Tu pedido #104 · Preparando →" si hay uno activo.
  - Tarjeta "Hoy: pierna · 30 g o más · Cambiar" con Granito chiquito.
  - **Tus favoritos**: tarjetas con nombre ("Post-pierna"), líneas, proteína y kcal, y dos acciones: **Editar** y **Pedir · $157**. El que más pides (`timesOrdered`) va primero, con borde cobalto y la etiqueta "El que más pides".
  - Si algo de un favorito se acabó o no existe en tu sucursal, la tarjeta lo dice antes de tocarla.
  - Botón fijo abajo: **"Pedir algo nuevo →"** (al menú "para ti").
- **Pedir un favorito:** toque 1 en "Pedir" → hoja con líneas, suma de proteína, sucursal y nombre → toque 2 "Pedir · $157". Antes del POST se revisa el menú.
- **Editar:** nombre del favorito, steppers, switch de scoop por bebida, "+ Agregar del menú" y la suma en vivo ("50 g → 82 g"). "Pedir" usa los cambios solo esta vez; "Guardar" los deja en el favorito.
- **Guardar como favorito:** hoja en el seguimiento ("¿Lo guardamos como favorito?") con nombre sugerido por lo que entrenaste hoy.
- **Primera vez:** cuestionario con Granito + "¿Cómo te llamas?" → inicio con vacío "Aquí van a vivir tus favoritos. Pide algo y guárdalo con un nombre, como “Post-pierna”."
- **Cuenta sin contraseña:** vive en el dispositivo (supuesto para el README: si cambias de celular, empiezas de cero).
- **Chips de categoría** fijos, con scroll a sección.
- **Filas del menú:** nombre (máx. 2 líneas) · precio en mono · botón "+" de 44 px que **agrega sin abrir nada** (1 toque, con bump en el carrito).
  - Tocar la fila abre la hoja de producto: stepper de cantidad, nota (máx. 120 con contador), "Agregar · $124".
- **Agotado:** fila atenuada con "Se acabó", "+" deshabilitado, sigue visible. Si se agota mientras miras, **no se reordena en vivo**.
- **Barra de carrito** fija abajo (con `env(safe-area-inset-bottom)`): "2 · $110 · Ver pedido" → hoja con líneas, steppers, quitar, nombre (`autocomplete="given-name"`, recordado) y "Pedir".

**1280 px**

- Grid del menú por secciones a la izquierda + panel de carrito fijo de 360 px a la derecha (siempre visible).
- Hoja de producto → diálogo centrado.

**Se agota algo que ya está en el carrito**

- Detectar el cambio comparando el menú anterior vs el nuevo.
- Anunciar en `role="status"`: "Se acabó la Concha de vainilla".
- La línea queda marcada con "Quitar" y "Cambiar por…" (disponible, misma categoría, precio más cercano).
- "Pedir" bloqueado con el motivo visible.

**Seguimiento `/pedido/:id`**

- `#104` gigante + nombre + 3 pasos (Recibido → Preparando → Listo).
- "Hay 2 pedidos antes del tuyo" (calculado con `GET /orders`; solo estados reales).
- **Listo:** fondo completo cobalto, "¡Listo, Mariana! Pasa a barra y di #104", cambia `document.title`, `navigator.vibrate` donde exista.
- **Entregado:** "Que lo disfrutes" + "Pedir otra vez".
- Falla de refresco: mantener último estado conocido + "reintentando". Id inexistente: "No encontramos ese pedido".

**Proteína (boceto 2 del lienzo)**

- Cada fila: nombre · "**25 g proteína** · 170 kcal · 4 g azúcar" en mono (proteína en cobalto, lo demás en tinta) · precio · "+".
- Orden con tabs: "Más proteína" · "Menos azúcar" · "Precio"; interruptor "Solo 20 g o más". Ambos se recuerdan en el dispositivo.
- Hoja de producto: tabla nutrimental (rayas gruesas, sin colores) y switch "Agregar scoop de proteína · +20 g · +$20". Al prenderlo los números cambian en `--dur-base` y se anuncia "Ahora 26 g de proteína".
- Barra de carrito: "51 g proteína · Ver pedido · $205". Hoja del pedido: "Tu pedido suma 51 g de proteína · 530 kcal · 18 g azúcar" antes del nombre y de "Pedir".
- Las sumas viven en `domain/nutrition.ts` (con tests). Leyenda fija: "Valores aproximados por porción".

**Cuestionario post-gym (boceto 3 v2 del lienzo, con Granito)**

- Primera visita: 3 pantallas con título gigante en mayúsculas (Hanken 900), progreso "1 de 3", "Saltar" siempre visible y barra inferior "‹" + "Continuar · 1/3".
  1. "¿Qué entrenaste hoy?": 6 tarjetas ilustradas a dos tonos en cuadrícula de 2 — Pierna · Pecho y espalda · Brazos · Cardio · Voy a entrenar · Descanso — con subtítulo ("sentadilla, peso muerto"). La elegida lleva borde y palomita.
  2. "¿Cuánta proteína?": **Granito**, la mascota (un grano de café cobalto), sube desde abajo según los gramos (10–40 g, paso 5) y cambia de cara cada 10 g: Tranqui → Despierto → Con todo → Modo bestia (sudor, vapor, brazos más grandes y tiembla). Etiqueta "CON TODO" junto a él y pastillas 10/20/30/40 g en la guía.
     - Control real: `input type="range"` vertical (`writing-mode: vertical-lr`), operable con flechas, `aria-valuetext="30 gramos, con todo"`. Granito es `aria-hidden`.
     - Movimiento: sube con resorte (`--dur-slow`); al cambiar de nivel, apretón de `--dur-fast` y `navigator.vibrate(10)` donde exista; el temblor de modo bestia se apaga con `prefers-reduced-motion`.
  3. "¿Dónde recoges?": mapa MapLibre con pines en forma de grano + lista de radios → "Ver menú para ti".
- La cafeína salió del cuestionario: queda como filtro del menú ("Con cafeína · Sin cafeína"). Menos pasos.
- Resultado: tarjeta con Granito chiquito ("Pierna · 30 g o más · ¡Con todo! · Cambiar"), "Para ti" en tarjetas horizontales con el número grande (la que no llega lo dice: "a 2 g de tu meta"), "Lo de siempre" a 2 toques y abajo todo el menú.
- Respuestas solo en el dispositivo (Zustand persist). `domain/recommend.ts` filtra por gramos y ordena por proteína y luego por menos azúcar; los niveles de Granito viven en el mismo archivo. No damos consejos de nutrición: el número lo elige el cliente.

**Sucursales (boceto 1 del lienzo)**

- Primera visita: "¿Dónde recoges?" con mapa + lista de radios (distancia, horario, qué cambia en su menú). Después se recuerda.
- Header del menú: botón "Roma Norte ▾". Cada sección muestra cuántos productos hay y su rango de precio ("Café · 5 · $45–$85").
- Cambiar de sucursal con carrito: si algo no existe ahí, hoja "¿Cambiar a Polanco Express?" con lo que saldría del pedido. Nada sale en silencio.
- **Mapa:** MapLibre GL JS + estilo vectorial de OpenFreeMap (datos de OpenStreetMap, sin API key), recoloreado con los tokens y cargado con `import()` solo en esa pantalla. Atribución visible. La lista es el control accesible; si no hay internet, el mapa se oculta y la lista sigue funcionando. Dependencia nueva aprobada: `maplibre-gl` 6.x. Pines en forma de grano de café (marcadores HTML, cada uno un `<button>` con nombre de la sucursal).

---

## 10. Animación

- **Barra:** ticket se desliza a la siguiente columna con `layoutId` (~200 ms); press a 0.97 en 120 ms; entrada sutil de pedidos nuevos. Nada largo: se usa cientos de veces al día.
- **Cliente:** hojas con `--ease-out` (~320 ms); bump del contador del carrito; el momento "Listo" sí celebra.
- `prefers-reduced-motion`: todo pasa a fundido de opacidad.

---

## 11. Accesibilidad

- `lang="es-MX"`, landmarks y jerarquía de encabezados.
- Botones reales con focus ring (token).
- **Una sola** live region `role="status"` montada desde el inicio (carrito, agotados, cambios de estado); errores en `role="alert"`.
- Timers **no** se anuncian (`<time datetime>`, sin live region).
- Hojas con Radix Dialog: foco atrapado, Esc cierra, foco regresa al disparador.
- Urgencia nunca solo por color.
- Targets ≥ 44 px · contraste AA verificado · zoom 200 % sin romper.
- Barra operable 100 % con teclado; toast alcanzable y además "Recuperar último" por si el toast ya se fue.

---

## 12. Textos clave

- **Estados (cliente):** "Recibimos tu pedido" · "Lo estamos preparando" · "¡Listo! Pasa a barra" · "Que lo disfrutes".
- **Acciones (barra):** "Empezar" · "Marcar listo" · "Entregar" · "Regresar a {estado}".
- **Agotado:** "Se acabó por hoy" · "Se nos acabó la concha. ¿La cambiamos por un pan de elote?"
- **Proteína:** "Agregar scoop de proteína · +20 g · +$20" · "Ahora 26 g de proteína" · "Tu pedido suma 51 g de proteína" · "Valores aproximados por porción".
- **Sucursales:** "¿Dónde recoges?" · "Usar mi ubicación" · "¿Cambiar a Polanco Express? Ahí solo hay bebidas."
- **Deshacer:** "#102 pasó a Preparando · Deshacer" · "Açaí bowl agotado · Deshacer".
- **Errores:** "No pudimos cargar el menú. Revisa tu conexión" · "Reintentar" · "Tu pedido no se envió. Tu carrito sigue aquí".
- **Vacíos:** "Nada en cola. Buen momento para purgar la vaporera" · "Cuando pidas, aquí queda tu de siempre".

---

## 13. Fases y cronograma (ejemplo arrancando a las 9:00)

### F0 · Setup (9:00–9:45)

- [x] Proyecto Vite 8 + React 19 + TS 6 armado a mano (sin la plantilla de `create vite`), dependencias, `.nvmrc`, `engines`
- [x] `mock/db.seed.json` con menú para gym, sucursales, extras y pedidos raros; `scripts/seed.mjs` (+ prueba), scripts de `package.json`, proxy
- [x] ESLint 10 + Prettier + TS estricto (`noUncheckedIndexedAccess`)
- [x] `tokens.css` (crema y cobalto + tema barra), reset, rutas provisionales (`/`, `/pedido/:id`, `/barra`)
- [x] CLAUDE.md en el repo
- [x] **Probar de inmediato en un clon limpio**
- ✔ Checkpoint: `npm i && npm run dev` levanta todo; `/api/menu` responde en ~600 ms.

### F1 · Diseño (9:45–11:45)

- [x] Moodboard en el lienzo de diseño (apps de café en México y fuera, Awwwards, KDS)
- [x] Paleta H "crema y cobalto" con contraste verificado + Hanken Grotesk / JetBrains Mono
- [x] Bocetos en el lienzo (en lugar de Figma): sucursal, proteína, cuestionario con Granito, cuenta y favoritos; personas y flujos
- ✔ Checkpoint: valores finales en `tokens.css`; link del lienzo.

### F2 · Datos (11:45–13:00)

- [x] `types.ts`, `api.ts` (+ `?falla` y `?falla=menu`), `useNow`
- [x] Queries y mutaciones (estado, agotado por sucursal, crear pedido) con rollback por ítem; el polling se pausa con mutaciones en vuelo y el seguimiento deja de consultar un 404
- [x] Pila de deshacer, store del carrito y perfil con favoritos (persist)
- [x] `status.ts`, `urgency.ts`, `queue.ts`, `cart.ts`, `nutrition.ts`, `locations.ts`, `recommend.ts`, `favorites.ts` + 59 pruebas en Vitest
- ✔ Checkpoint: tests verdes; el polling se ve en devtools.

### F3 · Barra (14:00–16:45)

- [x] Layout + columnas + ticket (60 min)
- [x] Timer, urgencia, badge "Nuevo" (20 min)
- [x] Avanzar / regresar + toast de deshacer + ⌘Z + "Recuperar último" (35 min)
- [x] Panel de disponibilidad (25 min)
- [x] Estados: carga, vacío, error, offline (20 min)
- [x] Tabs para < 900 px (25 min)
- [x] Extras: tira "Por preparar", Wake Lock, notas de alergia resaltadas, aviso de atrasados en la pestaña oculta, guardia contra doble toque (300 ms)
- ✔ Checkpoint: avanzar y deshacer sin modal; marcar el açaí bowl agotado. Verificado en Playwright a 375 y 1280 (avanzar, ⌘Z, regresar desde ⋯, deshacer desde el toast con la hoja abierta, sucursal sin cocina, `?falla`, polling caído).

### F4 · Cliente (16:45–19:45)

- [x] F4a · Menú por sucursal: proteína · kcal · azúcar por fila, orden (categoría, más proteína, menos azúcar, precio), "Solo 20 g o más", "+" rápido y hoja de producto con tabla nutrimental y scoop
- [x] F4b · Carrito: barra + hoja (375) y panel fijo (1280), total de proteína, nombre recordado, envío; agotado en vivo con "Cambiar por…" / "Quitar" y "Pedir" bloqueado con el motivo
- [x] F4c · Seguimiento: #pedido gigante, 3 pasos, "Hay N pedidos antes del tuyo", momento ¡Listo! en cobalto con vibración y título, "Pedir otra vez", guardar como favorito, 404 y sin conexión
- [x] F4d · Inicio con tu cuenta: favoritos en 2 toques, "El que más pides", editor con suma en vivo (50 g → 82 g), píldora del pedido activo, bienvenida con Granito
- [x] F4e · Sucursales: mapa MapLibre (OpenFreeMap recoloreado con tokens, pines de grano, carga con `import()`), lista accesible, "Usar mi ubicación", aviso al cambiar con carrito
- [x] F4f · Cuestionario: qué entrenaste → cuánta proteína (Granito sube y cambia de cara; slider vertical real) → dónde recoges → "Para ti" + "Lo de siempre"
- ✔ Checkpoint: flujo completo verificado en Playwright a 375 y 1280 (primera visita → cuestionario → menú → carrito → agotado en vivo → pedido → barra → ¡Listo!).

### F5 · Pulido (20:30–22:00)

- [x] Limpieza: 404 con Granito, fuera los placeholders del arranque, rutas al día en CLAUDE.md
- [x] Cada pantalla en su propio chunk: base 159 KB gzip + 4–25 KB por pantalla (antes, 219 KB de una vez); MapLibre solo en el mapa
- [x] Pase de animación: con "reducir movimiento" no hay temblor, brinco, deslizamiento ni pulso (verificado con `reducedMotion: 'reduce'`)
- [x] Pase de accesibilidad: axe 0 violaciones en 31 pantallas y estados (375 y 1280); recorrido solo con teclado de pedir y de barra
- [x] Matriz responsive: sin scroll horizontal a 320 · 390 · 768 · 1024 · 1440 (320 = zoom 200 % a 640); barra con 15 pedidos
- [ ] **Dogfooding en el teléfono real** (`npm run web -- --host`): 5 tareas reales con una mano (pendiente del dueño del proyecto)
- ✔ Checkpoint — fixes aplicados:
  - Al cerrar una hoja, el foco regresa a lo que la abrió (Radix solo lo hace con su Trigger).
  - En barra, tras "Empezar" el foco sigue al ticket a su nueva columna (no al botón: Enter dos veces no avanza dos veces).
  - "Recuperar último" y "Pantalla encendida" se quedaban sin nombre accesible en celular (`display: none`); ahora se ocultan solo visualmente y el nombre coincide con el texto visible (WCAG 2.5.3).
  - Cada pantalla pone su título en la pestaña; el botón fijo de inicio vive dentro de `<main>`.
  - Mientras carga el menú, los nombres de producto son un skeleton (antes se veía "Producto 1").

### F6 · Entrega (día siguiente, 8:00–9:15)

- [x] README (≤ 15 líneas) y AI.md
- [x] Capturas en `docs/screens/` (13, a 2x) + link del lienzo de diseño (en lugar de Figma)
- [ ] Video de 2 min (opcional; guion en §15)
- [x] Clon limpio desde GitHub → `npm install` → `npm run dev` siguiendo el README al pie de la letra
- [x] Push a `main`
- [ ] Tag `v1.0`: lo crea el dueño (la sesión del agente no tiene permiso para empujar tags; GitHub responde 403)

**Commits:** pequeños y por feature (`feat(barra): deshacer con ⌘Z`). El historial también cuenta el proceso.

**Si vas tarde:**

- A las 16:45 sin barra terminada → cortar menú "Regresar", All day y Wake Lock.
- A las 19:45 sin cliente terminado → cortar posición en cola, celebración y `?falla` (para demostrar errores, apagar el mock).
- **Nunca cortar:** estados, deshacer, agotado en vivo, 375/1280 sin romper, README, AI.md.

---

## 14. QA

**Anchos:** 320 · 375 · 390 · 768 · 1024 · 1280 · 1440.
**Navegadores:** Chrome, Firefox, Safari en iPhone real.

**Escenarios:**

1. Primera visita (sin nada guardado).
2. Pedir 2 productos con nota larga.
3. Barra agota algo que está en el carrito → aviso, "Pedir" bloqueado, "Cambiar por…".
4. Repetir lo de siempre en 2 toques.
5. Avanzar un pedido por error y deshacer (toast y ⌘Z).
6. Mock apagado / `?falla` → errores y reintento.
7. Red lenta (DevTools Slow 4G) + 600 ms del mock.
8. Nombre de 35 caracteres y nota rara.
9. 15 pedidos en cola (densidad).
10. Solo teclado · lector de pantalla · movimiento reducido · zoom 200 %.

---

## 15. Entregables

### README (borrador, ≤ 15 líneas)

```
# Grano: pide desde el celular, recoge en barra
Node 24 LTS (mín. 22.13) · npm install · npm run dev
Cliente: localhost:5173 · Barra: localhost:5173/barra · mock en :3001 (600 ms)
Errores a propósito: agrega ?falla a la URL. Cada `npm run dev` reinicia los datos.
Idea: Grano. Pantallas: Menú+pedido y Cola, porque ahí viven las 4 preguntas.
Supuestos: sin pago ni login; nombre guardado en el dispositivo; agregué "entregado";
  atraso a los 5/10 min; deshacer reenvía el estado anterior (sin commit diferido).
Tiempo: __ h. Con más tiempo: SSE, tamaños/leches, push, e2e, conflictos multi-barra.
```

### AI.md (estructura)

1. **Herramientas** (Claude Code, etc.).
2. **Cómo dirigí a los agentes:** CLAUDE.md con reglas, este plan por fases, revisión de cada diff antes de commit.
3. **2–3 prompts clave** (reales). Candidatos:
   - La mutación de estado con rollback por pedido y skip de invalidación concurrente.
   - El pase de accesibilidad de `OrderTicket` sin tocar estilos.
   - El seed de hora pico con datos raros y realistas.
4. **Qué corregí o reescribí a mano.** Llevar un log mientras se trabaja (`notes/ai-log.md`, fuera del repo o en .gitignore) para no reconstruirlo de memoria.

### Video (2 min, opcional)

- 0:00 Idea e identidad.
- 0:20 Cliente: lo de siempre y agotado en vivo (barra y cliente lado a lado).
- 1:00 Barra: el vistazo, avanzar y deshacer.
- 1:30 Cambio de layout 375 ↔ 1280.
- 1:45 Qué se sacrificó y por qué.

---

## 16. Preparación para la llamada

**Practicar 3 cambios en vivo:**

- Cambiar umbrales de urgencia (`domain/urgency.ts`).
- Agregar un estado "cancelado" (`domain/status.ts` + estilos del ticket).
- Cambiar el color de acento (un token).

**Tener respuesta para:**

- ¿Por qué polling y no websockets? json-server no los tiene; SSE sería el siguiente paso.
- ¿Qué pasa si dos baristas mueven el mismo pedido? Gana la última escritura; con más tiempo, versiones/ETag.
- ¿Por qué commit inmediato y no diferido al deshacer?
- ¿Cómo probaste la accesibilidad?
- ¿Por qué estas dos pantallas y qué dejaste fuera?

---

## 17. Riesgos y mitigación

- **json-server reescribe los datos** → seed + `.gitignore`.
- **Versión de Node** → `.nvmrc` + `engines` + README.
- **Fuentes sin red** → `@fontsource`.
- **Polling vs optimismo** → `cancelQueries` + guarda de `isMutating` + rollback por ítem.
- **iOS** → `100dvh`, safe areas, inputs ≥ 16 px, teclado sobre la hoja → probar en teléfono real.
- **Puertos ocupados** (5173 / 3001) → documentar cómo cambiarlos.
- **Perfeccionismo en Figma o animación** → respetar los bloques de tiempo.
