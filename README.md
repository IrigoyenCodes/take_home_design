# Grano · pide desde el celular, recoge en barra

<p align="center"><img src="docs/screens/03-cuestionario-granito.png" width="19%" alt="Cuestionario: Granito sube con los gramos de proteína" /> <img src="docs/screens/05-menu-para-ti.png" width="19%" alt="Menú tranquilo: un dibujo y un dato por producto, y la sección Para ti" /> <img src="docs/screens/07-carrito-agotado.png" width="19%" alt="Carrito: algo se acabó mientras pedías, con Cambiar o Quitar" /> <img src="docs/screens/09-seguimiento-listo.png" width="19%" alt="Seguimiento: el momento ¡Listo! en cobalto" /> <img src="docs/screens/11-barra-375.png" width="19%" alt="Barra: la cola con urgencia y alergias resaltadas" /></p>

- **Idea:** Grano para gente que sale del gym: café con proteína. Le da al cliente una razón real para comparar (proteína, kcal y azúcar en cada producto) y a la barra comida que sí se agota (bowls y antojos).
- **Pantallas clave:** cliente = menú + pedido, con "Tus favoritos" para pedir lo de siempre en 2 toques · barra = la cola: qué va primero a un metro, avanzar y deshacer sin modal, marcar agotado. Cuestionario, mapa y seguimiento apoyan a esas dos.
- **Correr:** Node 24 LTS (mín. 22.13) · `npm install` · `npm run dev` (levanta el mock y abre el navegador; cada arranque reinicia los datos). En el celular: `npm run dev:host` y abre la dirección "Network".
- **Rutas:** cliente http://localhost:5173 · barra http://localhost:5173/barra (`?sucursal=coyoacan` o `polanco`) · json-server 0.17.4 en :3001 con 600 ms. Errores a propósito: `?falla` o `?falla=menu`.
- **Supuestos:** sin pago ni login (la cuenta vive en el celular); agregué `entregado`, 3 sucursales con menú y agotado por sucursal, y el scoop como único extra; atraso a los 5 y 10 min; deshacer = PATCH inverso.
- **Calidad:** 80 pruebas del dominio (`npm run test`), typecheck y lint; axe sin violaciones, teclado y "reducir movimiento" verificados de 320 a 1440 px.
- **Diseño:** inspiración, personas, flujos y bocetos en [`docs/design`](docs/design/README.md) ([PDF](docs/design/lienzo/grano-lienzo.pdf), [lienzo vivo](https://claude.ai/artifact/429K4taZpSu1s1PjqLtqzF)) · recorrido completo en [capturas](docs/capturas.md) · decisiones en `PLAN.md` · uso de IA en [`AI.md`](AI.md).
- **Con más tiempo:** SSE en vez de polling, tamaños y leches, push cuando está listo, pruebas e2e en CI, conflictos entre dos barras.
- **Tiempo:** ~4 h 40 min (del 29/11 a las 22:00 al 30/11 a las 2:40, hora de París).
