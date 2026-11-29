# User flows (Mermaid)

Versión en texto de los flujos del lienzo, ya con sucursales y proteína. GitHub dibuja estos diagramas en la vista del archivo.

## Cliente: de tu cuenta al pedido

```mermaid
flowchart TD
    A([Abre Grano]) --> B{¿Hay perfil en<br/>este celular?}
    B -- no --> Q[Cuestionario con Granito<br/>qué entrenaste · cuánta proteína · sucursal]
    Q --> NAME[¿Cómo te llamas?] --> HOME
    B -- sí --> HOME[Inicio: tu cuenta<br/>Hola, Mariana · Hoy: pierna · 30 g]
    HOME --> P{¿Pedido activo?}
    P -- sí --> PILL[Pill “#104 · Preparando →”] --> S
    HOME --> FAV{Tus favoritos}
    FAV -- Pedir --> CONF[Hoja del favorito<br/>suma de proteína · sucursal · nombre<br/><b>toque 1</b>]
    FAV -- Editar --> EDIT[Editar favorito<br/>steppers · scoop · + Agregar del menú]
    EDIT -- Guardar --> HOME
    EDIT -- Pedir --> PED
    CONF --> PED[Pedir · $157<br/><b>toque 2</b>]
    HOME -- Pedir algo nuevo --> D[Menú para ti<br/>proteína · kcal · azúcar por fila]
    D --> O[Ordenar: Más proteína · Menos azúcar · Precio]
    O --> F[“+” rápido u hoja de producto]
    F --> SC{¿Agregar scoop?<br/>+20 g · +$20}
    SC --> CART[Barra de carrito<br/>“51 g proteína · Ver pedido”]
    CART --> H[Hoja del pedido<br/>total de proteína · nombre recordado]
    H --> PED
    PED --> V{Revisa el menú otra vez:<br/>¿algo se acabó?}
    V -- sí --> M[Línea marcada<br/>Quitar o Cambiar por…] --> PED
    V -- no --> POST[POST /orders]
    POST -- falla --> ERR[“Tu pedido no se envió.<br/>Tu carrito sigue aquí” · Reintentar] --> PED
    POST -- ok --> S[Seguimiento /pedido/104]
    S --> SAVE{¿Lo guardamos<br/>como favorito?}
    SAVE -- Guardar --> FAVS[(Favoritos en el celular)]
    S --> S1[Recibimos tu pedido] --> S2[Lo estamos preparando<br/>Hay 2 pedidos antes del tuyo] --> S3[¡Listo, Mariana!<br/>Pasa a barra y di #104] --> S4[Que lo disfrutes · Pedir otra vez]

    BARRA86[[Barra marca agotado<br/>en esta sucursal]] -. cada 10 s .-> D
    BARRA86 -. cada 10 s .-> FAV
    D -. cambia de sucursal con carrito .-> SW{¿Algo no existe ahí?}
    SW -- sí --> SWQ[“¿Cambiar a Polanco Express?”<br/>muestra lo que saldría] --> D
    SW -- no --> D
```

## Barra: un toque por paso, deshacer siempre a mano

```mermaid
flowchart LR
    A([Abre /barra?sucursal=roma]) --> V[Vistazo: el de hasta arriba va primero<br/>timer · Va tarde · Atrasado]
    N[[Entra un pedido<br/>badge Nuevo 10 s]] -. cada 3 s .-> V
    V --> E[Empezar →] --> P[Preparando<br/>“+ scoop” resaltado]
    P --> L[Marcar listo] --> LI[Listo<br/>“Lleva 4 min esperando”] --> ENT[Entregar]
    L -. por error .-> U[Deshacer<br/>toast · ⌘Z · Recuperar último] --> P

    subgraph Disponibilidad [Disponibilidad · 86]
        AG[Se acaba el açaí bowl<br/>se preparó en la mañana] --> SWT[Switch “Agotado”<br/>solo esta sucursal]
        SWT --> T[Toast “Açaí bowl agotado · Deshacer”]
        T --> TK[Tickets con açaí bowl: “Tiene agotado”]
    end
    TK -. cada 10 s .-> CL[[Cliente ve “Se acabó por hoy”<br/>Pedir bloqueado con motivo]]
```
