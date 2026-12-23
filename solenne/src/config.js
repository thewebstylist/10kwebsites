// Everything a site owner can change. The WordPress theme prints this as JSON; the plain site uses the defaults.
import { PARTS } from './story.js';
import { FINISHES } from './headphone.js';

const node = document.querySelector('#solenne-config');
export const CFG = { stills: './stills/', price: 690, product: 'Totality', mode: 'demo', said: 'This is a design concept, so nothing is for sale and no order was placed.', ...(node ? JSON.parse(node.textContent) : {}) };

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
(CFG.parts || []).forEach(([name, text], i) => { if (PARTS[i]) { PARTS[i][1] = name; PARTS[i][2] = text; } });

/* Background tone, small text, giant word behind the product, giant word in the last scene.
   The giant word always contrasts with the headphones in front of it, not only the background. */
export const TONES = {
  umbra: ['#869397', '#14110f', '#f3ede2', '#f3ede2'],
  moonrock: ['#26343a', '#f3ede2', '#f4a012', '#f4a012'],
  ember: ['#dba487', '#14110f', '#3d0f08', '#f3ede2'],
  dusk: ['#6a8ea2', '#14110f', '#f3ede2', '#f3ede2'],
};
for (const [id, f] of Object.entries(CFG.finishes || {})) {
  if (!FINISHES[id]) continue;
  const { tones, ...rest } = f;
  Object.assign(FINISHES[id], rest);
  if (tones) TONES[id] = tones;
}
export const still = (id) => CFG.finishStills?.[id] || `${CFG.stills}finish-${id}.jpg`;
