import { readFileSync } from 'node:fs';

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
