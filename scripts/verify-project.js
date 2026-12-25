import fs from 'node:fs';
import path from 'node:path';

const required = [
  'www/index.html', 'www/app.js', 'www/3d-viewer.js', 'www/styles.css',
  'www/sw.js', 'www/manifest.webmanifest', 'resources/icon.png',
  'resources/icon-only.png', 'resources/splash.png',
  '.github/workflows/android-apk.yml', 'capacitor.config.json'
];
const missing = required.filter(file => !fs.existsSync(file));
if (missing.length) throw new Error(`Arquivos ausentes: ${missing.join(', ')}`);
const html = fs.readFileSync('www/index.html', 'utf8');
const app = fs.readFileSync('www/app.js', 'utf8');
const viewer = fs.readFileSync('www/3d-viewer.js', 'utf8');
const workflow = fs.readFileSync('.github/workflows/android-apk.yml', 'utf8');
const cap = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
if (!html.includes('id="toast" class="toast"')) throw new Error('Elemento toast sem classe CSS.');
if (!html.includes('type="module" src="app.js"')) throw new Error('app.js não está carregado como módulo.');
if (!app.includes("showProfileChooser();") || !app.includes("function boot()")) throw new Error('Fluxo de inicialização/perfis ausente.');
if (!app.includes('PBKDF2') || !app.includes('function verifyPassword')) throw new Error('Verificação de senha PBKDF2 ausente.');
if (!app.includes('function canManage()')) throw new Error('Controle de permissões ausente.');
if (!app.includes('function restoreBackup(file)')) throw new Error('Restauração de backup ausente.');
if (!viewer.includes('export function stopViewer()') || !viewer.includes('forceContextLoss')) throw new Error('Limpeza do visualizador 3D incompleta.');
if (workflow.includes('cache: npm')) throw new Error('Cache npm ativado sem package-lock.json.');
if (!workflow.includes('cp resources/icon.png assets/icon.png') || !workflow.includes('npx @capacitor/assets generate --android')) throw new Error('Preparação dos recursos Android ausente.');
if (cap.appId !== 'app.byteoficina.gestao' || cap.webDir !== 'www') throw new Error('Configuração Capacitor inesperada.');
console.log(`Verificação estrutural aprovada: ${required.length} arquivos essenciais e fluxos principais encontrados.`);
