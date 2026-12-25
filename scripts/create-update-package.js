const fs = require('node:fs');
const JSZip = require('jszip');

(async () => {
  const version = '2.1.1';
  const files = [
    'www/app.js',
    'www/styles.css',
    'www/index.html',
    'www/manifest.webmanifest',
    'www/3d-viewer.js',
    'www/vendor/three.module.js'
  ];
  const zip = new JSZip();
  zip.file('byteoficina-update.json', JSON.stringify({app:'ByteOficina',version,files}, null, 2));
  for (const path of files) {
    if (!fs.existsSync(path)) throw new Error(`Arquivo necessário não encontrado: ${path}`);
    zip.file(path, fs.readFileSync(path));
  }
  const output = `ByteOficina-${version}-Update.zip`;
  fs.writeFileSync(output, await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:8}}));
  console.log(`Pacote criado: ${output}`);
})().catch(error => { console.error(error); process.exit(1); });
