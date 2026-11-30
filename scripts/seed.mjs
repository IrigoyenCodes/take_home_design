// Copies mock/db.seed.json → mock/db.json with order times relative to now.
// Runs before every `npm run dev`, so each session starts from clean, versioned data.
import { readFileSync, writeFileSync } from 'node:fs';
import { shiftOrdersToNow } from './seed-lib.mjs';

const seedUrl = new URL('../mock/db.seed.json', import.meta.url);
const dbUrl = new URL('../mock/db.json', import.meta.url);

const seed = JSON.parse(readFileSync(seedUrl, 'utf8'));
const db = shiftOrdersToNow(seed);
writeFileSync(dbUrl, `${JSON.stringify(db, null, 2)}\n`);

console.log(
  `Seed listo: ${db.menu.length} productos, ${db.orders.length} pedidos, ${db.locations.length} sucursales.`,
);
console.log(
  [
    '',
    'Grano se queda corriendo en esta terminal (Ctrl + C para detenerlo). Abre:',
    '  Cliente → http://localhost:5173',
    '  Barra   → http://localhost:5173/barra (en otra ventana, al lado del cliente)',
    '  Celular → con `npm run dev:host`, abre en el celular la dirección "Network" de abajo',
    '            (misma red Wi‑Fi que esta compu).',
    '',
    'Cada arranque reinicia los pedidos. Tu nombre y favoritos viven en el navegador:',
    'para empezar como cliente nuevo, usa una ventana de incógnito.',
    '',
  ].join('\n'),
);
