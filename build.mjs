import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chokidar from 'chokidar';
import esbuild from 'esbuild';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.dirname(__filename);
const SRC_DIR = path.join(ROOT_DIR, 'src');
const MANIFESTS_DIR = path.join(SRC_DIR, 'manifests');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PACKAGE_JSON_PATH = path.join(ROOT_DIR, 'package.json');
const CONTENT_ENTRY = path.join(SRC_DIR, 'content', 'index.js');
const MEME_ENTRY = path.join(SRC_DIR, 'content', 'meme.js');
const POPUP_ENTRY = path.join(SRC_DIR, 'popup', 'popup.js');
const POPUP_HTML_SRC = path.join(SRC_DIR, 'popup', 'popup.html');

const args = new Set(process.argv.slice(2));
const isWatchMode = args.has('--watch');
const shouldSkipZip = args.has('--skip-zip');
const shouldCleanOnly = args.has('--clean');

const TARGETS = [
  {
    name: 'chrome',
    manifest: 'chrome.json',
    zipName: 'gitlab-festa-chrome.zip',
  },
  {
    name: 'firefox',
    manifest: 'firefox.json',
    zipName: 'gitlab-festa-firefox.zip',
  },
];

async function readPackageJson() {
  return JSON.parse(await readFile(PACKAGE_JSON_PATH, 'utf8'));
}

async function resetDist() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });
}

async function ensureTargetDir(targetName) {
  const targetDir = path.join(DIST_DIR, targetName);
  await mkdir(targetDir, { recursive: true });
  return targetDir;
}

async function writeManifest(target, version) {
  const targetDir = await ensureTargetDir(target.name);
  const manifestSource = await readFile(path.join(MANIFESTS_DIR, target.manifest), 'utf8');
  const manifest = JSON.parse(manifestSource);

  manifest.version = version;

  await writeFile(path.join(targetDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
}

async function copyIcons(targetName) {
  const targetDir = await ensureTargetDir(targetName);
  await rm(path.join(targetDir, 'icons'), { recursive: true, force: true });
  await cp(path.join(SRC_DIR, 'icons'), path.join(targetDir, 'icons'), { recursive: true });
}

async function copyPopupHtml(targetName) {
  const targetDir = await ensureTargetDir(targetName);
  await cp(POPUP_HTML_SRC, path.join(targetDir, 'popup.html'));
}

async function bundlePopup(targetName) {
  const targetDir = await ensureTargetDir(targetName);

  await esbuild.build({
    entryPoints: [POPUP_ENTRY],
    outfile: path.join(targetDir, 'popup.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['chrome109', 'firefox109'],
    sourcemap: isWatchMode ? 'inline' : false,
    logLevel: 'silent',
  });
}

async function bundleMeme(targetName) {
  const targetDir = await ensureTargetDir(targetName);

  await esbuild.build({
    entryPoints: [MEME_ENTRY],
    outfile: path.join(targetDir, 'meme.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['chrome109', 'firefox109'],
    sourcemap: isWatchMode ? 'inline' : false,
    logLevel: 'silent',
  });
}

async function bundleContent(targetName) {
  const targetDir = await ensureTargetDir(targetName);

  await esbuild.build({
    entryPoints: [CONTENT_ENTRY],
    outfile: path.join(targetDir, 'content.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['chrome109', 'firefox109'],
    sourcemap: isWatchMode ? 'inline' : false,
    logLevel: 'silent',
  });
}

async function addDirectoryToZip(zip, sourceDir, zipPrefix = '') {
  const entries = await readdir(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    const diskPath = path.join(sourceDir, entry.name);
    const zipPath = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      await addDirectoryToZip(zip, diskPath, zipPath);
      continue;
    }

    zip.file(zipPath, await readFile(diskPath));
  }
}

async function createZipFromDir(sourceDir, destinationZip) {
  const zip = new JSZip();
  await addDirectoryToZip(zip, sourceDir);

  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  await writeFile(destinationZip, buffer);
}

async function packageTarget(target) {
  if (shouldSkipZip) {
    return;
  }

  const targetDir = path.join(DIST_DIR, target.name);
  await createZipFromDir(targetDir, path.join(DIST_DIR, target.zipName));
}

async function buildTarget(target, version) {
  await Promise.all([
    writeManifest(target, version),
    copyIcons(target.name),
    bundleContent(target.name),
    bundleMeme(target.name),
    copyPopupHtml(target.name),
    bundlePopup(target.name),
  ]);

  await packageTarget(target);
}

function printBuildSummary() {
  console.log('Build concluido:');
  console.log("  - dist/chrome/            (pasta para 'Carregar sem compactacao')");
  console.log("  - dist/firefox/           (pasta para 'Carregar extensao temporaria')");

  if (!shouldSkipZip) {
    console.log('  - dist/gitlab-festa-chrome.zip');
    console.log('  - dist/gitlab-festa-firefox.zip');
  }
}

async function buildAll() {
  const packageJson = await readPackageJson();
  await resetDist();

  for (const target of TARGETS) {
    await buildTarget(target, packageJson.version);
  }

  printBuildSummary();
}

async function clean() {
  await resetDist();
  console.log('dist/ foi limpa.');
}

function startWatchMode() {
  let isBuilding = false;
  let hasPendingChange = false;

  async function rebuild() {
    if (isBuilding) {
      hasPendingChange = true;
      return;
    }

    isBuilding = true;

    try {
      await buildAll();
      console.log('Assistindo alteracoes em src/ e package.json...');
    } catch (error) {
      console.error('Falha no build:', error);
    } finally {
      isBuilding = false;
    }

    if (hasPendingChange) {
      hasPendingChange = false;
      await rebuild();
    }
  }

  chokidar
    .watch([path.join(SRC_DIR, '**', '*'), PACKAGE_JSON_PATH], {
      ignoreInitial: true,
    })
    .on('all', async (eventName, changedPath) => {
      console.log(`[watch] ${eventName}: ${path.relative(ROOT_DIR, changedPath)}`);
      await rebuild();
    });

  return buildAll().then(() => {
    console.log('Assistindo alteracoes em src/ e package.json...');
  });
}

if (shouldCleanOnly) {
  await clean();
} else if (isWatchMode) {
  await startWatchMode();
} else {
  await buildAll();
}
