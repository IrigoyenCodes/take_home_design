# Grano · pide desde el celular, recoge en barra

<p align="center">
  <img src="docs/screens/03-cuestionario-granito.png" width="23%" alt="Cuestionario: Granito sube con los gramos de proteína que eliges" />
  <img src="docs/screens/05-menu-para-ti.png" width="23%" alt="Menú con proteína, kcal y azúcar en cada fila y la sección Para ti" />
  <img src="docs/screens/07-carrito-agotado.png" width="23%" alt="Carrito: algo se acabó mientras pedías, con Cambiar o Quitar" />
  <img src="docs/screens/09-seguimiento-listo.png" width="23%" alt="Seguimiento: el momento ¡Listo! en cobalto" />
</p>
<p align="center">
  <img src="docs/screens/13-barra-1280.png" width="94%" alt="Barra: la cola en tres columnas con urgencia, Por preparar y el aviso de Deshacer" />
</p>

- **Idea:** café con proteína. El cliente ve proteína, kcal y azúcar antes de pedir y repite su favorito en 2 toques; la barra opera la cola sin modales.
- **Correr:** Node 24 LTS (mín. 22.13) · `npm ci` · `npm run dev`. Abre el navegador; la terminal se queda corriendo. Cada `npm run dev` reinicia los datos.
- **Cliente:** http://localhost:5173 (la primera vez, el cuestionario con Granito) · **Barra:** http://localhost:5173/barra (`?sucursal=coyoacan` o `polanco`).
- **Mock:** json-server en :3001 con 600 ms de latencia. Errores a propósito: agrega `?falla` o `?falla=menu` a la URL.
- **Pruebas:** `npm run test` (79, dominio puro) · `npm run typecheck` · `npm run lint` · `npm run build`.
- **Supuestos:** sin pago ni login (la cuenta vive en el celular); agregué `entregado`, 3 sucursales con menú y agotado por sucursal, y el scoop como único extra; atraso a los 5 y 10 min; deshacer = PATCH inverso, sin commit diferido.
- **Diseño:** bocetos, personas y flujos en [el lienzo de diseño](https://claude.ai/artifact/429K4taZpSu1s1PjqLtqzF); tokens en `src/styles/tokens.css`; plan por fases en `PLAN.md`.
- **Accesibilidad:** axe sin violaciones en 31 pantallas, todo operable con teclado, "reducir movimiento" respetado, sin scroll horizontal de 320 a 1440 px.
- **Con más tiempo:** SSE en vez de polling, tamaños y leches, push cuando está listo, pruebas e2e en CI, conflictos entre dos barras.
- **Tiempo:** \_\_ h · **IA:** ver [`AI.md`](AI.md).

## El recorrido del cliente (375 px)

|                                                                                                                      |                                                                                                                                                                     |                                                                                                                                                          |                                                                                                                                                                 |
| :------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="docs/screens/01-bienvenida.png" width="180" alt="Bienvenida con Granito" /><br /><sub>1 · Bienvenida</sub> | <img src="docs/screens/02-cuestionario-entrenamiento.png" width="180" alt="¿Qué entrenaste hoy? con Granito en cada escena" /><br /><sub>2 · ¿Qué entrenaste?</sub> | <img src="docs/screens/03-cuestionario-granito.png" width="180" alt="¿Cuánta proteína? Granito a toda pantalla" /><br /><sub>3 · ¿Cuánta proteína?</sub> | <img src="docs/screens/04-inicio-favoritos.png" width="180" alt="Tu cuenta: favoritos en 2 toques y pedido activo" /><br /><sub>4 · Tu cuenta y favoritos</sub> |
|  <img src="docs/screens/05-menu-para-ti.png" width="180" alt="Menú con Para ti" /><br /><sub>5 · Menú para ti</sub>  |   <img src="docs/screens/06-producto-scoop.png" width="180" alt="Hoja de producto con dibujo, scoop y tabla nutrimental" /><br /><sub>6 · Producto + scoop</sub>    |        <img src="docs/screens/07-carrito-agotado.png" width="180" alt="Carrito con un producto que se acabó" /><br /><sub>7 · Se acabó algo</sub>        |         <img src="docs/screens/08-seguimiento.png" width="180" alt="Seguimiento con pasos y pedidos antes del tuyo" /><br /><sub>8 · Seguimiento</sub>          |
| <img src="docs/screens/09-seguimiento-listo.png" width="180" alt="¡Listo! en cobalto" /><br /><sub>9 · ¡Listo!</sub> |                <img src="docs/screens/10-sucursales-mapa.png" width="180" alt="¿Dónde recoges? con mapa y lista" /><br /><sub>10 · Sucursales</sub>                 |         <img src="docs/screens/11-barra-375.png" width="180" alt="Barra en pantalla angosta, con pestañas" /><br /><sub>11 · Barra angosta</sub>         |                                                                                                                                                                 |

## En pantalla grande (1280 px)

|                                                                                                                             |                                                                                                                                                     |
| :-------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="docs/screens/12-menu-1280.png" alt="Menú con el carrito fijo a la derecha" /><br /><sub>Menú + carrito fijo</sub> | <img src="docs/screens/14-barra-disponibilidad.png" alt="Barra: disponibilidad por sucursal" /><br /><sub>Barra · disponibilidad por sucursal</sub> |
