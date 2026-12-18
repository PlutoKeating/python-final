// 卡片在页面上的展示名：首题为主练，后续为加练 1、加练 2。
export function labelExamples(md) {
  return md.replace(/^### 例 (\d+) · /gm, (_, n) =>
    Number(n) === 1 ? '### 主练 · ' : `### 加练 ${Number(n) - 1} · `,
  );
}

// 题干引用块里以 a)、(b)、(ii)、(1) 开头的小问各占一行：在上一行末尾补 Markdown 硬换行。
export function breakSubparts(md) {
  return md.replace(/\n> (?=\(?(?:[a-z]|[ivx]{1,4}|\d{1,2})\)\s)/g, '  \n> ');
}

// 自测卡按 ### 01 … ### 10 分题，前面是说明。
export function splitSelfTest(md) {
  const [intro, ...questions] = md.split(/(?=^### \d+)/m);
  return { intro, questions };
}

// 只保留 0…count-1 题号且取值在 0…4 的自评，忽略存储里的陌生键。
export function validGrades(value, count) {
  const clean = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return clean;
  for (let i = 0; i < count; i += 1) {
    const grade = value[i];
    if (Number.isInteger(grade) && grade >= 0 && grade <= 4) clean[i] = grade;
  }
  return clean;
}
