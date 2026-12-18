import { terms } from './terms.js';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function makeGlossary(groups, overrides = []) {
  const index = new Map();
  for (const [names, zh, def] of groups.flat()) {
    for (const name of names.split('|')) {
      const key = name.trim().toLowerCase();
      if (!key) continue;
      index.set(key, { zh, def });
    }
  }
  for (const [name, zh, def] of overrides) index.set(name.toLowerCase(), { zh, def });
  const patterns = [...index.keys()].sort((a, b) => b.length - a.length);
  const lookup = (word) => {
    const term = index.get(String(word).toLowerCase());
    if (term) return { en: word, zh: term.zh, def: term.def };
    return undefined;
  };
  const words = new RegExp(
    `(?<![A-Za-z0-9_\\-])(${patterns.map(esc).join('|')})(?![A-Za-z0-9_\\-])`,
    'gi',
  );
  return { patterns, lookup, words };
}

export const glossary = makeGlossary([terms]);

const overrides = {
  // 现阶段各卡共用同一份词表；保留按卡覆写的入口给同名词义变化。
};

export function glossaryFor(id) {
  return overrides[id] || glossary;
}
