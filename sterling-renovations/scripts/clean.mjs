// Remove previous esbuild output so stale hashed chunks don't pile up.
import { readdirSync, unlinkSync, mkdirSync } from 'node:fs';
const dir = new URL('../assets/js/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (f.endsWith('.js')) unlinkSync(new URL(f, dir));
