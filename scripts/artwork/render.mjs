// Contact sheet of every drawing in src/assets/artwork → .tmp/artwork/<name>.png (for review only).
import { readdirSync, mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
mkdirSync('.tmp/artwork', { recursive: true });
for (const f of readdirSync('src/assets/artwork').filter((f) => f.endsWith('.svg') && (!process.argv[2] || f.includes(process.argv[2])))) {
  const svg = readFileSync(`src/assets/artwork/${f}`, 'utf8');
  const bg = (svg.match(/data-surface="(#[0-9a-f]{6})"/i) || [])[1] || '#ffffff';
  await sharp(Buffer.from(svg), { density: 144 }).flatten({ background: bg }).png().toFile(`.tmp/artwork/${f.replace('.svg', '.png')}`);
  console.log(f);
}
