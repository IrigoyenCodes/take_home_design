# Cómo usé IA en Grano

## 1. Herramientas

- **Claude Code** (sesiones en la nube) como agente principal: investigación, diseño, código, pruebas y commits.
- **Lienzo de diseño en claude.ai** para inspiración, paletas, personas, flujos (Mermaid) y bocetos interactivos, antes de escribir código: [lienzo](https://claude.ai/artifact/429K4taZpSu1s1PjqLtqzF), exportado a [`docs/design`](docs/design/README.md) y en [PDF](docs/design/lienzo/grano-lienzo.pdf).
- **Playwright + Chromium** para ver de verdad cada pantalla: capturas a 375 y 1280 px y recorridos completos (pedir, agotar en vivo, deshacer, teclado).
- **axe-core** para la revisión automática de accesibilidad; **Vitest** para el dominio.

## 2. Cómo dirigí al agente

- **`CLAUDE.md` con reglas no negociables:** solo tokens, mobile first, un solo `LiveRegion`, nada comunicado solo con color, dominio puro y testeado, optimismo con rollback por ítem, UI en español de México.
- **`PLAN.md` por fases con checkpoints** (F0 setup → F6 entrega); una fase a la vez y un commit por feature.
- **Primero diseño, luego código:** la dirección se iteró en el lienzo con capturas de apps reales antes de escribir una línea de código.
- **Verificar antes de dar algo por hecho:** en cada bloque, typecheck + lint + tests, y luego el agente abría la app, tomaba capturas, las revisaba y corregía lo que veía. Al cerrar cada fase, un resumen de 3 líneas para este archivo.

## 3. Prompts clave (reales)

1. Cambio de concepto, que definió el dominio (nutrición, orden y filtro):
   > "hagamos que el enfoque del cafe sea de proteina, osea se ven los de proteina, calorias, azucar, etc, entonces un entorno asi"
2. La pantalla de inicio, que pasó de ser el menú a ser tu cuenta:
   > "lo importante es antes de pedir algo que aparezca tu cuenta y los pedidos favoritos de ahi puedes pedir o modificar algo o directamente"
3. Corrección visual sobre lo implementado, comparando contra el boceto:
   > "porque no se ve como la segunda, que la mascota use toda la pantalla, mantengamos el scroll, pero quitemos ese fondo blanco"

## 4. Qué corregí o redirigí

**Dirección (yo, revisando lo que proponía el agente):**

- La primera paleta no me gustó: pasamos a **crema y cobalto**, con un solo acento.
- "Poco hielo" o "sin vainilla" no son problemas reales; lo único que se acaba es la comida, así que el pan dulce pasó a **bowls** para el público de gym.
- El menú depende de la **sucursal**, con mapa: elegí MapLibre + OpenFreeMap (sin API key).
- **Granito**, la mascota que se vuelve más intensa con los gramos, salió de un quiz de referencia.
- Pedí **dibujos de cada producto**, porque el menú era pura información sin imágenes.
- Los íconos de "¿Qué entrenaste hoy?" decían poco: los cambiamos por **escenas de Granito** haciendo cada entrenamiento.
- En el paso 2, Granito a **toda pantalla**, como en el boceto.
- El menú **sobreestimulaba**: le pedí una investigación de apps de referencia (Sweetgreen, Starbucks, Joe & The Juice, Blue Bottle, Chipotle, Dunkin). Todas usan una imagen por producto y un solo dato por fila. Ahora cada fila lleva el dibujo, el precio y la proteína (en cobalto solo desde 20 g). Kcal y azúcar quedaron en la hoja del producto, y el orden y el filtro en un solo botón "Ordenar".

**Probándola en mi celular (dogfooding):**

- En iPhone no podía arrastrar los gramos: Safari solo mueve un `range` nativo desde su bolita exacta. Ahora Granito y la barra usan un solo manejador de pointer, y el `range` queda para teclado y lector de pantalla.
- "Pedir" sin nombre parecía no hacer nada: el error quedaba fuera de la vista. Ahora un aviso arriba del botón lleva al campo y lo enfoca.
- Mi pedido "no aparecía" porque lo hice en otra sucursal: el seguimiento ahora dice dónde recoges y la barra muestra cuántos pedidos hay en cada sucursal.
- Quise un **sonidito** cuando la barra marca "Listo": un chime sintetizado con Web Audio (sin archivos). El toque de "Pedir" desbloquea el audio del navegador, y hay un switch "Avisarme con sonido" que se recuerda en el celular.

**Lo que el agente encontró al verificar y corrigió:**

- **Accesibilidad:**
  - El Toast de Radix creaba su propia live region: lo reemplacé por uno propio que anuncia por el `LiveRegion` global.
  - El "Deshacer" del toast quedaba oculto para lectores de pantalla bajo una hoja modal: se arregló con `aria-live="off"` en el contenedor.
  - Al cerrar una hoja, el foco no regresaba a lo que la abrió: Radix solo lo hace con su Trigger.
  - En barra, el foco se perdía al mover un ticket de columna.
  - En celular, "Recuperar último" se quedaba sin nombre accesible por `display: none`.
- **Visual:**
  - Había scroll horizontal a 375 px.
  - Tres toasts apilados tapaban los botones.
  - El tachado de "agotado" alcanzaba a la etiqueta "Se acabó".
  - Se veía "Producto 1" mientras cargaba el menú.
- **Técnico:**
  - El worker de MapLibre 6 no cargaba con el pre-bundling de Vite: se empaqueta con `?worker&url` y `setWorkerUrl`.
  - Un reset de CSS limitaba el SVG de Granito a 211 px.
  - React Router 8 exigía Node 22.22 en Windows: me quedé en el 7.
  - Regeneré el lockfile con npm 11.

## 5. Resumen por fase (log)

- **F2 · Datos:** dominio puro (estados, urgencia, nutrición, carrito, cola, recomendaciones, favoritos) con 59 pruebas; mutaciones optimistas con rollback por ítem; pila de deshacer de 5.
- **F3 · Barra:** columnas o pestañas, tickets con urgencia (ícono + texto), alergias resaltadas, deshacer sin modales (toast, ⌘Z, "Recuperar último"), disponibilidad por sucursal, estados de carga, vacío, error y sin conexión.
- **F4 · Cliente:**
  - Menú con proteína, orden y filtro.
  - Carrito con total de proteína y agotado en vivo ("Cambiar por…").
  - Seguimiento con momento ¡Listo! en cobalto.
  - Favoritos en 2 toques.
  - Sucursales con MapLibre.
  - Cuestionario con Granito y "Para ti".
- **F5 · Pulido:** cada pantalla en su propio chunk (base de 159 KB gzip), axe sin violaciones, recorrido completo con teclado, movimiento reducido y una matriz de 320 a 1440 px.
