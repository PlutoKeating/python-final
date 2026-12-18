const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const LONGEST_FIRST = (a, b) => b.length - a.length;

function protect(src) {
  const keep = [];
  const stash = (m) => {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  };
  // 代码围栏、行内代码、已有术语块和 HTML 标签不参与术语与高亮替换。
  const s = src.replace(/```[\s\S]*?```|`[^`\n]+`|<abbr\b[^>]*>[\s\S]*?<\/abbr>|<[^>\n]+>|\[\[[^\]]+\]\]/g, stash);
  return { s, keep, stash };
}

function linkTerms(s, patterns, stash) {
  for (const p of [...(patterns || [])].sort(LONGEST_FIRST)) {
    const re = new RegExp(`(?<![A-Za-z0-9_\\-\\u0000])(${esc(p)})(?![A-Za-z0-9_\\-])`, 'gi');
    s = s.replace(re, (m) => stash(`[[${p}|${m}]]`));
  }
  return s;
}

function restore(s, keep) {
  while (/\u0000\d+\u0000/.test(s)) s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
  return s;
}

// 把正文中出现的英文术语包成 [[key|显示文本]]，跳过代码、HTML 标签和已有标注。
export function autolink(src, patterns = []) {
  const { s, keep, stash } = protect(src);
  return restore(linkTerms(s, patterns, stash), keep);
}

// 预处理卡片 Markdown：术语标注、==强调== 与 [[key|文本]] 展开；代码与 HTML 原样保留。
export function preprocess(src, patterns = []) {
  const keep = [];
  const stash = (m) => {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  };
  let s = src.replace(/```[\s\S]*?```|`[^`\n]+`|<abbr\b[^>]*>[\s\S]*?<\/abbr>|<[^>\n]+>/g, stash);
  s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, k, t) => stash(`<abbr data-term="${k}">${t}</abbr>`));
  s = s.replace(/\[\[([^\]]+)\]\]/g, (_, k) => stash(`<abbr data-term="${k}">${k}</abbr>`));
  for (const p of [...patterns].sort(LONGEST_FIRST)) {
    const re = new RegExp(`(?<![A-Za-z0-9_\\-\\u0000])(${esc(p)})(?![A-Za-z0-9_\\-])`, 'gi');
    s = s.replace(re, (m) => stash(`<abbr data-term="${p}">${m}</abbr>`));
  }
  s = s.replace(/==([^=\s][^=\n]*?)==/g, '<strong class="kw">$1</strong>');
  return restore(s, keep);
}
