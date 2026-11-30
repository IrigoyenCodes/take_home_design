# Grano · pide desde el celular, recoge en barra

<p align="center"><img src="docs/screens/03-cuestionario-granito.png" width="19%" alt="Cuestionario: Granito sube con los gramos de proteína" /> <img src="docs/screens/05-menu-para-ti.png" width="19%" alt="Menú tranquilo: un dibujo y un dato por producto, y la sección Para ti" /> <img src="docs/screens/07-carrito-agotado.png" width="19%" alt="Carrito: algo se acabó mientras pedías, con Cambiar o Quitar" /> <img src="docs/screens/09-seguimiento-listo.png" width="19%" alt="Seguimiento: el momento ¡Listo! en cobalto" /> <img src="docs/screens/11-barra-375.png" width="19%" alt="Barra: la cola con urgencia y alergias resaltadas" /></p>

- **Idea:** café con proteína para gente que sale del gym. Le da al cliente una razón real para comparar (proteína, kcal y azúcar) y a la barra comida que sí se agota (bowls y antojos).
- **Cliente (celular, prisa, una mano):** elegí menú + pedido porque ahí está la prisa. Lo de siempre se pide en **2 toques** desde "Tus favoritos" (Pedir → Pedir). Si algo se agota mientras armas el pedido, la línea lo dice en su lugar con "Cambiar por…" o "Quitar", y "Pedir" revisa el menú otra vez antes de enviar.
- **Barra (tablet o laptop):** elegí la cola porque ahí se decide qué va primero. Lo más viejo va arriba, con #pedido y timer grandes y la urgencia en texto + ícono ("Va tarde" a los 5 min, "Atrasado" a los 10). Avanzar es un toque y se deshace con el aviso "Deshacer", `Ctrl/⌘ + Z` o "Recuperar último", nunca con un modal. "Disponibilidad" marca agotados por sucursal.
- **Correr:** Node 24 LTS (mín. 22.13) · `npm install` · `npm run dev`. Levanta el mock (json-server 0.17.4 en :3001, 600 ms) y la app, abre el navegador y reinicia los pedidos en cada arranque. En el celular: `npm run dev:host` y abre la dirección "Network".
- **Probar:** cliente http://localhost:5173 · barra http://localhost:5173/barra (en otra ventana, al lado). Tu nombre y favoritos se guardan en el navegador: para empezar como cliente nuevo usa una ventana de incógnito. Otras sucursales: `/barra?sucursal=coyoacan` o `polanco`. Errores a propósito: `?falla`.
- **Supuestos:** sin pago ni login (la cuenta vive en el celular); agregué `entregado`, 3 sucursales con menú y agotado por sucursal, y el scoop como único extra; deshacer = PATCH inverso.
- **Diseño y calidad:** exploración en [`docs/design`](docs/design/README.md) ([PDF](docs/design/lienzo/grano-lienzo.pdf)) · [capturas](docs/capturas.md) · uso de IA en [`AI.md`](AI.md) · 82 pruebas del dominio, typecheck y lint; axe sin violaciones y teclado verificado de 320 a 1440 px.
- **Con más tiempo:** SSE en vez de polling, notificación push cuando está listo, tamaños y leches, pruebas e2e en CI, conflictos entre dos barras.
- **Tiempo:** ~8 h en cuatro bloques (hora de París): 29/11 de 22:00 a 2:40 (diseño y base) · 30/11 de 11:00 a 12:20 (pruebas en mi celular, ajustes y menú más tranquilo), de 13:20 a 14:30 (revisión contra el brief y video) y de 19:00 a 19:45 (README y cierre).



https://github.com/user-attachments/assets/bb99a8db-b662-4327-abec-131b6119af7f

