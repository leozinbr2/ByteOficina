# ByteOficina 2.0

Aplicativo de gestão de assistência técnica para computadores e notebooks.

## Recursos
- Ordens de serviço, clientes e perfis locais.
- Seleção técnica interativa de componentes de computador e notebook.
- Exportação e restauração de backup JSON.
- Relatório imprimível por ordem de serviço, com desenho técnico de referência, peças, serviços e valores.
- Atualização de recursos do aplicativo por pacote ZIP importado no próprio app.
- APK gerado com o nome `ByteOficina-2.0.apk` e artefato `ByteOficina-2.0-Android`.

## Atualizações pelo aplicativo
O ZIP deve conter `byteoficina-update.json` na raiz e os arquivos listados em `files`, dentro de `www/`.
A versão deve ser maior que a versão instalada. Somente `app.js`, `styles.css`, `index.html` e `manifest.webmanifest` são aceitos.
As atualizações por ZIP são para recursos web. Mudanças nativas Android ainda exigem instalação de APK pelo Android, com confirmação do usuário.

## Desenvolvimento
```bash
npm install
npm run prepare:web
npm run check
npx cap add android
npx cap sync android
```
