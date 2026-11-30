# Grano · pide desde el celular, recoge en barra

- **Idea:** café con proteína. El cliente ve proteína, kcal y azúcar antes de pedir y repite su favorito en 2 toques; la barra opera la cola sin modales.
- **Correr:** Node 24 LTS (mín. 22.13) · `npm install` · `npm run dev`. Abre el navegador; la terminal se queda corriendo. Cada `npm run dev` reinicia los datos.
- **Cliente:** http://localhost:5173 (la primera vez, el cuestionario con Granito) · **Barra:** http://localhost:5173/barra (`?sucursal=coyoacan` o `polanco`).
- **Mock:** json-server en :3001 con 600 ms de latencia. Errores a propósito: agrega `?falla` o `?falla=menu` a la URL.
- **Pruebas:** `npm run test` (79, dominio puro) · `npm run typecheck` · `npm run lint` · `npm run build`.
- **Pantallas:** tu cuenta y favoritos · cuestionario · sucursales con mapa · menú + carrito · seguimiento · cola de barra + disponibilidad. Capturas en `docs/screens/`.
- **Supuestos:** sin pago ni login (la cuenta vive en el celular); agregué `entregado`, 3 sucursales con menú y agotado por sucursal, y el scoop como único extra; atraso a los 5 y 10 min; deshacer = PATCH inverso, sin commit diferido.
- **Diseño:** bocetos, personas y flujos en [el lienzo de diseño](https://claude.ai/artifact/429K4taZpSu1s1PjqLtqzF); tokens en `src/styles/tokens.css`; plan por fases en `PLAN.md`.
- **Accesibilidad:** axe sin violaciones en 31 pantallas, todo operable con teclado, "reducir movimiento" respetado, sin scroll horizontal de 320 a 1440 px.
- **Con más tiempo:** SSE en vez de polling, tamaños y leches, push cuando está listo, pruebas e2e en CI, conflictos entre dos barras.
- **Tiempo:** __ h · **IA:** ver [`AI.md`](AI.md).
