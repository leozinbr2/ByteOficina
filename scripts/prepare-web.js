import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const source = require.resolve('three/build/three.module.js');
const targetDir = path.join(import.meta.dirname, '..', 'www', 'vendor');
fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, path.join(targetDir, 'three.module.js'));
console.log('Three.js preparado em www/vendor/three.module.js');
