import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Static source and real browser renders are the entire entry output.
const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (output === root || output.startsWith(root + '/')) {
  throw new Error('MAKEFUN_OUTPUT_DIR must be outside the source repository.');
}
await mkdir(output, { recursive: true });
await cp(resolve(root, 'app'), resolve(output, 'app'), { recursive: true });
await cp(resolve(root, 'screenshots'), resolve(output, 'screenshots'), { recursive: true });
const dossier = await buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
await writeFile(resolve(output, 'dossier.json'), dossier);
console.log(`NestEgg app, screenshots, and dossier written to ${output}`);
