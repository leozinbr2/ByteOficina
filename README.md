# ByteOficina 2.1

Aplicativo de gestão de assistência técnica para computadores e notebooks.

## Recursos
- Painel, clientes e ordens de serviço com armazenamento local.
- Backup e restauração JSON.
- Visualizador 3D interativo com seleção de componentes para desktop e notebook (Three.js).
- Geração de relatório técnico e orçamento para impressão.
- Pipeline GitHub Actions para compilar APK Android.

## Compilar APK
O workflow `.github/workflows/android-apk.yml` compila o APK e publica o artefato `ByteOficina-2.1-Android`. O arquivo gerado chama-se `ByteOficina-2.1.apk`.

## Atualização de conteúdo
Pacotes ZIP de atualização usam `byteoficina-update.json` na raiz e os caminhos `www/...` exatamente como declarados no manifesto. Eles atualizam somente recursos web; alterações Android nativas exigem novo APK.

Os dados de clientes e ordens permanecem no armazenamento local do aplicativo. Exporte um backup antes de atualizações importantes.

O mesmo workflow também publica o artefato `ByteOficina-2.1.1-Update-ZIP`, um ZIP com manifesto na raiz para importar dentro do app depois que a versão 2.1.0 estiver instalada.
