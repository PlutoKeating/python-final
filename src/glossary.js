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
  // d3 讲集合与字典：pop/remove 先按容器语境解释，再补列表用法。
  d3: makeGlossary([terms], [
    ['pop', '删除键值', "dict.pop(key) 删除键 key 并返回对应的值；list.pop(i) 删除并返回下标 i 的元素。"],
    ['remove', '删除集合元素', 'set.remove(x) 删除集合中的元素 x，不存在会报错；list.remove(x) 删除第一个等于 x 的元素。'],
  ]),
};

export function glossaryFor(id) {
  return overrides[id] || glossary;
}
