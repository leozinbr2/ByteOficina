# ByteOficina 4.0

Aplicativo novo de gestão de assistência técnica para computadores e notebooks.

## O que há nesta versão
- Primeira abertura obrigatória com cadastro da loja e perfil administrador.
- Tela de seleção de perfil nas próximas aberturas.
- Perfis de funcionários com senha individual. Gerente e administrador podem gerenciar a equipe, a loja e os backups; os demais perfis usam as funções operacionais.
- Painel, clientes, ordens de serviço, diagnóstico, serviços, peças, status e previsão de entrega.
- Modelos 3D ilustrativos de desktop e notebook com rotação e seleção de componentes.
- Relatórios básicos, tutorial integrado e backup/restauração JSON.
- Dados locais no aparelho; não há sincronização em nuvem.

## Gerar APK pelo GitHub
1. Extraia o ZIP e envie o conteúdo da pasta para um repositório GitHub vazio.
2. Confirme que a pasta `.github/workflows` foi enviada.
3. Abra **Actions** e execute **ByteOficina 4.0 - APK Android**.
4. Ao concluir, abra a execução e baixe o artefato `ByteOficina-4.0-Android`.

## Instalação
Este projeto mantém o identificador Android `app.byteoficina.gestao`. Para instalar como instalação limpa, desinstale a versão anterior antes de instalar o APK 4.0. Isso apaga os dados locais da instalação antiga; exporte backup antes se houver dados importantes.

## Limites e segurança
Os dados ficam no armazenamento local do aparelho. Senhas são armazenadas localmente com PBKDF2-HMAC-SHA-256 e salt aleatório. Isso melhora a proteção local, mas não substitui criptografia integral do aparelho, controle de acesso do sistema operacional ou uma autenticação em servidor. O 3D é ilustrativo e depende de suporte a WebGL. O APK precisa ser compilado no GitHub Actions; este ZIP é o código-fonte para compilação, não um APK já compilado.
