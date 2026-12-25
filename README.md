# ByteOficina — Gestão de Assistência Técnica

Aplicativo web responsivo empacotado para Android com Capacitor 7. A marca ByteOficina foi pensada para diferentes assistências técnicas. Interface em português e inglês, tema claro/escuro, perfis locais, clientes, ordens de serviço, checklist, componentes técnicos esquemáticos e backup JSON.

## Gerar APK pelo GitHub (sem Android Studio no computador)

1. Crie uma conta em https://github.com/ (se ainda não tiver).
2. No GitHub, clique em **New repository**.
3. Nome sugerido: `byteoficina-gestao`. Escolha **Private** se quiser manter o código privado ou **Public** se quiser compartilhar. Clique em **Create repository**.
4. No repositório vazio, escolha **Add file → Upload files**.
5. Extraia o ZIP deste projeto no computador. Abra a pasta extraída e envie o conteúdo dela (incluindo `.github`, `www`, `package.json` e `capacitor.config.json`) para a página de upload do GitHub. Não envie a pasta externa que contém tudo; envie os arquivos de dentro dela.
6. No campo de mensagem, escreva `Primeira versão ByteOficina` e clique em **Commit changes**.
7. Abra a aba **Actions** do repositório. Se o GitHub pedir, confirme **I understand my workflows, go ahead and enable them**.
8. O workflow **Build ByteOficina Android APK** será executado após o commit. Aguarde ficar verde (sucesso). Abra a execução mais recente.
9. Na parte inferior, em **Artifacts**, clique em **ByteOficina-Android-APK** para baixar o ZIP do artefato. Extraia esse ZIP e encontrará `ByteOficina.apk`.
10. Transfira `ByteOficina.apk` para o Samsung por cabo USB, Quick Share ou Drive. No celular, abra o arquivo e autorize a instalação dessa fonte somente se você confiar no APK que acabou de gerar.

### Gerar novamente

Faça alterações no código e envie um novo commit para `main` (ou `master`). O GitHub Actions compilará outra versão. Também é possível abrir **Actions → Build ByteOficina Android APK → Run workflow** para iniciar manualmente.

### Criar uma Release com APK anexado

No GitHub, abra **Releases → Create a new release**, crie uma tag começando com `v`, por exemplo `v1.0.1`, e publique. O workflow compila e anexa `ByteOficina.apk` à Release automaticamente.

## Rodar e verificar localmente (opcional)

Requer Node.js 22 ou compatível:

```bash
npm ci
npm run check
```

Para compilar localmente, instale Android Studio/SDK e execute:

```bash
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

No Windows, use `gradlew.bat assembleDebug` dentro da pasta `android`.

## Verificações e compatibilidade\n\nO workflow instala separadamente `platform-tools`, `platforms;android-35` e `build-tools;35.0.0`. Não solicita o pacote legado `tools`, que não está disponível no SDK atual. O projeto usa Node.js 22 e Java 21 na compilação do Android.\n\nO arquivo APK gerado pelo fluxo padrão é de depuração (debug), não é uma versão assinada para publicação na Play Store. A compilação completa depende do GitHub Actions e do download dos componentes Android durante a execução.\n\n## Limitações conhecidas da versão inicial

- Os desenhos de componentes são esquemas SVG interativos, não modelos 3D CAD rotativos.
- Os dados são armazenados localmente no dispositivo/navegador. Não há autenticação segura nem sincronização real entre celulares/empresas.
- Os perfis são seletores locais, não contas com senha.
- O APK produzido pelo workflow é **debug**, adequado para testes e instalação manual. Para distribuição pública/Play Store, é necessário configurar assinatura de release e proteger a chave de assinatura.
- Faça backup em **Configurações → Exportar backup** antes de desinstalar ou trocar de aparelho. A importação valida a estrutura básica do JSON antes de substituir os dados locais. A desinstalação pode apagar dados locais.

## Estrutura

- `www/index.html`: estrutura HTML.
- `www/styles.css`: visual responsivo e temas.
- `www/app.js`: lógica, cadastros, idiomas e armazenamento local.
- `www/manifest.webmanifest` e `www/sw.js`: suporte PWA.
- `.github/workflows/android-apk.yml`: compilação automática no GitHub Actions.
- `capacitor.config.json`: configuração do aplicativo Android.


## Uso por várias empresas

O nome e a identidade do aplicativo são genéricos para uso por diferentes assistências técnicas. Nesta versão, é possível criar perfis e informar o nome da empresa no próprio aparelho. Os dados ainda são armazenados localmente no dispositivo; isolamento de contas por empresa e sincronização segura entre aparelhos exigem uma etapa futura de backend multiempresa (autenticação, banco de dados e regras de acesso).


## Identidade visual

O ícone minimalista do ByteOficina está em `resources/icon-only.png` e é aplicado à compilação Android pelo `@capacitor/assets`. A versão web usa `www/icon-1024.png`; a arte completa de marca está em `www/byteoficina-brand.png`.
