import { constants, copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const instruments = JSON.parse(read('market-symbols.json'));
const seen = new Set();

if (!Array.isArray(instruments) || instruments.length === 0) {
  throw new Error('market-symbols.json must list at least one instrument');
}

for (const item of instruments) {
  if (!item || typeof item.symbol !== 'string' || !/^[A-Z0-9]+$/.test(item.symbol)
      || typeof item.title !== 'string' || !item.title.trim()
      || typeof item.proName !== 'string'
      || !/^[A-Z0-9_]+$/.test(item.proName.split(':')[0])
      || item.proName.split(':')[1] !== item.symbol || item.proName.split(':').length !== 2
      || seen.has(item.symbol)) {
    throw new Error('Invalid or duplicate market instrument');
  }
  seen.add(item.symbol);
}

read('market-display.js');
if (!read('index.html').includes('data-market-display')) {
  throw new Error('Market display markup is missing');
}

console.log(`Validated ${seen.size} embedded market instruments`);

const publicFiles = [
  '404.html',
  'index.html',
  'login.html',
  'logo.png',
  'success.html',
  'TradeYounes_EA.ex5',
  'market-display.js',
  'market-symbols.json',
];
const output = new URL('./dist/', import.meta.url);
mkdirSync(output, { recursive: true });
if (!lstatSync(new URL('./dist', import.meta.url)).isDirectory()) {
  throw new Error('The static output must be a real directory');
}
for (const entry of readdirSync(output, { withFileTypes: true })) {
  if (!entry.isFile() || !publicFiles.includes(entry.name)) {
    throw new Error('Unexpected entry in static output. Build in a clean directory.');
  }
  unlinkSync(new URL(entry.name, output));
}
for (const file of publicFiles) {
  const source = new URL(file, import.meta.url);
  if (!lstatSync(source).isFile()) throw new Error(`Expected a regular public asset: ${file}`);
  copyFileSync(source, new URL(file, output), constants.COPYFILE_EXCL);
}
console.log(`Prepared ${publicFiles.length} public assets in dist`);
