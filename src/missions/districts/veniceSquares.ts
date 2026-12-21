import { patrol, shell, thing } from '../levelKit';
import type { MissionDefinition } from '../../sim/types';

// The lagoon is on +X in Tide Step. The long axis of the Piazza therefore
// runs towards -Z. Keep the Piazzetta open between the library and palace.
export const monuments = {
  basilica: ['Basilica di San Marco', 449, 4, 37, 32, 18],
  doge: ['Palazzo Ducale', 490, 4, 69, 32, 15],
  tower: ['Campanile di San Marco', 481, 46, 8, 8, 46],
  clock: ['Torre dell’Orologio', 436, 36, 11, 10, 18],
  vecchie: ['Procuratie Vecchie', 437, 49, 10, 50, 10],
  napoleon: ['Ala Napoleonica', 447, 99, 36, 11, 11],
  nuove: ['Procuratie Nuove', 484, 61, 13, 49, 12],
  library: ['Biblioteca Marciana', 500, 61, 59, 14, 12],
  zecca: ['Zecca', 515, 76, 44, 32, 11],
  carmini: ['Scuola Grande dei Carmini', 282, 264, 19, 18, 10.8],
  varoteri: ['Scuola dei Varoteri', 350, 239, 7, 14, 7],
  margherita: ['Ex chiesa di Santa Margherita', 328, 204, 22, 17, 10],
} as const;
export type Monument = keyof typeof monuments;

export const vecchieOffset = (z: number) => (z - monuments.vecchie[2]) * 0.16;

export function buildSquares(m: MissionDefinition) {
  for (const [key, [name, x, z, w, d, height]] of Object.entries(monuments)) {
    const id = 'venice_' + key;
    m.buildings.push({
      id,
      name,
      x,
      z,
      w,
      d,
      style: 'calle',
      floors: 1,
      roof: 'hip',
      wallMaterial: 'brick',
      roofMaterial: 'tiles',
      wallColor: '#e2c19d',
      roofColor: '#984934',
    });
    const walls = shell(id, x, z, w, d, [], { buildingId: id, height, material: 'brick' });
    if (key === 'vecchie')
      for (const wall of walls) {
        wall.x1 += vecchieOffset(wall.z1);
        wall.x2 += vecchieOffset(wall.z2);
      }
    m.walls.push(...walls);
  }
  m.initialMarkers.push(
    {
      id: 'campo_margherita',
      label: 'Campo Santa Margherita',
      type: 'waypoint',
      floor: 0,
      pos: { x: 310, y: 0, z: 243 },
      confirmed: true,
    },
    {
      id: 'piazza_san_marco',
      label: 'Piazza San Marco',
      type: 'waypoint',
      floor: 0,
      pos: { x: 465, y: 0, z: 63 },
      confirmed: true,
    },
  );
  m.enemies.push(
    patrol('san_marco_watch', 'regular_guard', 'warsaw_pact', 'Piazzetta watch', 506, 48, 0, 0, [
      [506, 48, 4, 0],
      [548, 48, 4, Math.PI],
      [509, 53, 3, Math.PI],
      [468, 56, 4, Math.PI / 2],
      [468, 89, 4, 0],
      [470, 56, 3, 0],
    ]),
  );
  m.interactables.push(
    thing('marciana_recess', 'hiding_spot', 'Library recess', 505, 59, 0, 'In the shadow of the Marciana.', {
      capacity: 2,
    }),
  );
}
