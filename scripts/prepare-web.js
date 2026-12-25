import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Resolve the public package entry, then locate the browser ESM build beside it.
// Do not resolve the unexported subpath 'three/build/three.module.js'.
const threeEntry = require.resolve('three');
const threeBuildDir = path.dirname(threeEntry);
const candidates = [
  path.join(threeBuildDir, 'three.module.js'),
  path.resolve(threeBuildDir, '..', 'build', 'three.module.js'),
];
const source = candidates.find((candidate) => fs.existsSync(candidate));

if (!source) {
  throw new Error(
    `Não foi possível localizar three.module.js. Entrada resolvida: ${threeEntry}. ` +
    `Caminhos verificados: ${candidates.join(', ')}`
  );
}

const targetDir = path.join(projectDir, 'www', 'vendor');
fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, path.join(targetDir, 'three.module.js'));
console.log(`Three.js preparado: ${source} -> ${path.join(targetDir, 'three.module.js')}`);
