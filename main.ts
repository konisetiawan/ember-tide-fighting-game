import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

function walkTree(root) {
  const files = [];
  const directories = [];
  function visit(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = join(directory, entry.name);
      const path = relative(root, full).replaceAll(String.fromCharCode(92), '/');
      if (entry.isDirectory()) { directories.push(path); visit(full); }
      else if (entry.isFile()) files.push({ path, bytes: statSync(full).size });
    }
  }
  visit(root);
  return { files, directories, count: files.length + directories.length, totalBytes: files.reduce((sum, file) => sum + file.bytes, 0) };
}

function reportRefusals(error) {
  console.error(`Dossier build refused: ${error instanceof Error ? error.message : String(error)}`);
  const gamePath = join(destination, 'game');
  if (statSync(gamePath).isDirectory()) {
    const tree = walkTree(gamePath);
    console.error(`Measured game tree: ${tree.count} entries; ${tree.totalBytes} bytes.`);
    if (tree.count > caps.game_max_files) console.error(`REFUSAL game_max_files: game/ has ${tree.count} entries; limit ${caps.game_max_files}.`);
    if (tree.totalBytes > caps.game_max_bytes) console.error(`REFUSAL game_max_bytes: game/ has ${tree.totalBytes} bytes; limit ${caps.game_max_bytes}.`);
    for (const file of tree.files) {
      const pathBytes = Buffer.byteLength(file.path);
      if (pathBytes > caps.game_path_max_bytes) console.error(`REFUSAL game_path_max_bytes: game/${file.path} path is ${pathBytes} bytes; limit ${caps.game_path_max_bytes}.`);
    }
    const sourceBytes = tree.files.filter(file => /\.(html|js|mjs|css|glsl|vert|frag|wgsl|json)$/i.test(file.path)).reduce((sum, file) => sum + file.bytes, 0);
    if (sourceBytes > caps.text_max_bytes) console.error(`Potential text_max_bytes refusal: game sources total ${sourceBytes} bytes; cap ${caps.text_max_bytes}.`);
  }
  const shots = join(destination, 'screenshots');
  if (statSync(shots).isDirectory()) {
    const images = readdirSync(shots, { withFileTypes: true }).filter(entry => entry.isFile() && !entry.name.startsWith('.')).map(entry => ({ name: entry.name, bytes: statSync(join(shots, entry.name)).size }));
    console.error(`Measured screenshots/: ${images.length} visible image files.`);
    if (images.length < 3 || images.length > caps.screenshots.max) console.error(`REFUSAL screenshots count: found ${images.length}; entry requires 3 or 4, configured maximum ${caps.screenshots.max}.`);
    for (const image of images) {
      if (image.bytes > caps.screenshots.max_bytes) console.error(`REFUSAL screenshots.max_bytes: screenshots/${image.name} is ${image.bytes} bytes; limit ${caps.screenshots.max_bytes}.`);
      const data = readFileSync(join(shots, image.name));
      const jpeg = data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
      const png = data.length >= 8 && data[0] === 0x89 && data.toString('ascii', 1, 4) === 'PNG';
      if (!jpeg && !png) console.error(`REFUSAL screenshot format: screenshots/${image.name} is ${image.bytes} bytes and is not a JPEG or PNG.`);
    }
  } else console.error('REFUSAL screenshots/: output screenshots path is missing or not a directory.');
}

mkdirSync(destination, { recursive: true });
cpSync(join(here, 'game'), join(destination, 'game'), { recursive: true, force: true });
cpSync(join(here, 'screenshots'), join(destination, 'screenshots'), { recursive: true, force: true });
try {
  const dossier = buildDossier(destination, caps);
  const dossierPath = join(destination, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(`Wrote ${dossierPath} (${dossier.byteLength} bytes).`);
} catch (error) {
  if (error instanceof DossierError) reportRefusals(error);
  else console.error(error);
  process.exitCode = 1;
}
