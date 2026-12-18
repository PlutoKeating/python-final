const KEYWORDS = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '),
);
const BUILTINS = new Set(
  'print input len range int float str bool list tuple set dict type sorted sum min max abs open super self'.split(' '),
);
const STRING_PREFIXES = new Set(['r', 'u', 'b', 'f', 'rb', 'br', 'fr', 'rf']);
const QUOTES = ["'''", '"""', "'", '"'];
const NUMBER = /^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/;
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*/;

function stringAt(rest) {
  let prefix = '';
  let quote = '';
  for (const len of [2, 1]) {
    const head = rest.slice(0, len);
    if (head.length === len && STRING_PREFIXES.has(head.toLowerCase()) && QUOTES.some((q) => rest.startsWith(q, len))) {
      prefix = head;
      quote = QUOTES.find((q) => rest.startsWith(q, len));
      break;
    }
  }
  if (!prefix) {
    quote = QUOTES.find((q) => rest.startsWith(q)) || '';
  }
  if (!quote) return null;
  const start = prefix.length + quote.length;
  const triple = quote.length === 3;
  let i = start;
  while (i < rest.length) {
    if (rest[i] === '\\') {
      i += 2;
      continue;
    }
    if (rest.startsWith(quote, i)) return { text: rest.slice(0, i + quote.length), closed: true };
    if (!triple && rest[i] === '\n') break;
    i += 1;
  }
  return { text: rest.slice(0, Math.min(i, rest.length)), closed: false };
}

// 把 Python 代码切成带类型的小段；拼回所有 text 必须与输入完全一致。
export function tokenizePython(code) {
  const tokens = [];
  const push = (type, text) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === type && type === 'plain') prev.text += text;
    else tokens.push({ type, text });
  };
  let i = 0;
  let pendingDef = false;
  while (i < code.length) {
    const rest = code.slice(i);
    const ch = rest[0];

    if (ch === '#') {
      let j = i;
      while (j < code.length && code[j] !== '\n') j += 1;
      push('com', code.slice(i, j));
      pendingDef = false;
      i = j;
      continue;
    }

    const str = stringAt(rest);
    if (str) {
      push('str', str.text);
      pendingDef = false;
      i += str.text.length || 1;
      continue;
    }

    const num = NUMBER.exec(rest);
    if (num && !/[A-Za-z_]/.test(rest[1] || '')) {
      push('num', num[0]);
      pendingDef = false;
      i += num[0].length;
      continue;
    }

    const ident = IDENT.exec(rest);
    if (ident) {
      const word = ident[0];
      let type = 'plain';
      if (pendingDef) {
        type = 'fn';
        pendingDef = false;
      } else if (KEYWORDS.has(word)) {
        type = 'kw';
        if (word === 'def' || word === 'class') pendingDef = true;
      } else if (BUILTINS.has(word)) {
        type = 'builtin';
      }
      push(type, word);
      i += word.length;
      continue;
    }

    if (!/\s/.test(ch)) pendingDef = false;
    push('plain', ch);
    i += 1;
  }
  return tokens;
}
