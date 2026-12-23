// Builds the film into the WordPress theme and packs wordpress/solenne-theme.zip.
import { build } from 'vite';
import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const theme = 'wordpress/solenne', film = `${theme}/assets/film`;
await build({ configFile: 'vite.wp.config.js', logLevel: 'warn' });
const manifest = JSON.parse(readFileSync(`${film}/manifest.json`, 'utf8'));
const entry = manifest['src/main.js'];
const font = Object.values(manifest).map((m) => m.file).concat(entry.assets || []).find((f) => /jost-latin-wght/.test(f));
writeFileSync(`${film}/manifest.php`, `<?php\nreturn array( 'js' => '${entry.file}', 'css' => '${entry.css[0]}', 'font' => '${font}' );\n`);
rmSync(`${film}/manifest.json`);
cpSync(`${film}/${font}`, `${theme}/assets/jost.woff2`);
cpSync('public/stills', `${theme}/assets/stills`, { recursive: true });
cpSync('public/og.jpg', `${theme}/assets/og.jpg`); cpSync('public/icon.svg', `${theme}/assets/icon.svg`);
rmSync('wordpress/solenne-theme.zip', { force: true });
execFileSync('zip', ['-qr', '-X', 'solenne-theme.zip', 'solenne'], { cwd: 'wordpress' });
console.log('wordpress/solenne-theme.zip is ready');
