/** Writes the hall's layout as JSON, for the 3D assembly of the approved models (outside this repository). node export.mjs <file> */
import { writeFileSync } from 'node:fs';
import * as L from './layout.mjs';
import { floorAt, real, BOX, SPOTS } from '../../../src/scripts/illusions/ames-geometry.js';
const corners = {}; for (const x of ['left', 'right']) for (const y of ['front', 'back']) for (const z of ['floor', 'ceiling']) corners[`${x}_${y}_${z}`] = real([BOX[x], BOX[y], BOX[z]]);
writeFileSync(process.argv[2], JSON.stringify({ ...L, ames: { corners, spots: SPOTS.map(([x, y]) => [x, y, floorAt(x)]) } }));
