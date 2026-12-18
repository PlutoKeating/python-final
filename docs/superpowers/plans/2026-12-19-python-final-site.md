# Python 期末冲刺站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 `python/site/` 建成并上线一个面向 2 小时冲刺的 Python 期末复习站点：22 张考点卡（100 分钟）+ 十题闭卷自测（20 分钟），部署到 `https://python.milanolibrary.plutokeating.beer`。

**Architecture:** 自包含 Vite 单页应用。内容为 `cards/<id>.md`，由 `manifest.js` 排成 8 个模块；`App.jsx` 提供总览、卡片阅读器与自测自评；`Markdown.jsx` 渲染 GFM/HTML，`markdownPreprocess.js` 自动给英文术语加可点击标注，`CodeBlock.jsx` 给 Python 代码上色；样式与字体取自 DiscreteMaths 的 Causally 设计系统并裁到本课程所需。

**Tech Stack:** Vite 6、React 18、Tailwind CSS v4（preflight + 构建入口）、react-markdown 9、remark-gfm 4、rehype-raw 7、Node 24 原生测试、Wrangler 4 / Cloudflare Workers 静态资源 + Workers Builds。

**Spec:** `docs/superpowers/specs/2026-12-19-final-site-design.md`

## Global Constraints

- 所有命令在 `python/site/` 下执行（仓库根即站点根）。
- UI 与讲解为中文；练习题干、标准答案、简答要点为英文；术语首次出现括注英文。
- 考点证据优先级：Handout question pool > Mock > 答案讲评 > 作业；练习标题必须标来源，格式 `### 例 N · <来源> 改编`，来源以 `Handout`、`Mock`、`Ex1`–`Ex6` 开头。
- 不引入 spec 未列的依赖；不写后端、账号、统计、外部请求。
- 所有 ` ```python ` 片段必须通过 `python3` 语法检查；输出预测片段在 `tests/snippets/*.json` 里登记并逐字比对 stdout。
- 作者署名只用 `PlutoKeating <PlutoKeating@outlook.com>`；不写 agent co-author。
- 每次提交前 `npm test` 与 `npm run build` 通过；工作区干净。
- 禁用短语（任何卡片与 README 不得出现）：`底线是`、`深入探讨`、`值得注意的是`、`真正地`、`简而言之`、`这不是`（后面跟`而是`的对比句）。

## Review Focus

1. **`==` 被高亮规则破坏**：`markdownPreprocess` 的 `==…==` 高亮若作用在代码围栏/行内代码上，会把 Python 的 `if x == 1 and y == 2:` 改写成 `<strong>`。期望：代码里的 `==` 原样出现在 SSR 输出里。由 Task 2 `markdown.test.mjs` 断言。
2. **术语误标进代码或 HTML 属性**：`autolink` 必须跳过 ```` ``` ````、`` `…` ``、HTML 标签与已有 `[[…]]`。期望：`<pre>`/`<code>` 内没有 `<abbr data-term>`，`<details open>` 属性不变。由 Task 2 `markdown.test.mjs` 断言。
3. **Python 输出空白/换行写错**：`print` 逗号带空格、`readline()` 带 `\n` 再被 `print` 加一换行、`split()` 空串、`//` 负数取整。期望：`tests/snippets/*.json` 的 `stdout` 与 `python3` 实际输出逐字节一致（含末尾换行）。由 Task 4–9 `snippets.test.mjs` 断言。
4. **存储不可用**：浏览器禁用 localStorage/sessionStorage 或存了坏 JSON 时不能白屏。期望：读失败退化为空对象，写失败静默返回 false。由 Task 3 `storage.test.mjs` 断言。
5. **覆盖缺口与坏链接**：manifest、卡片文件、回看链接、自测题数任一不一致都会让学生卡住。期望：Task 9 `complete.test.mjs` 断言 23 张卡齐全、100+20 分钟、所有 `#/<id>` 目标存在、`k1` 有 10 题且每题都有回看链接与折叠答案。

---

### Task 1: 站点骨架、manifest 与构建

**Files:**
- Create: `package.json`, `index.html`, `vite.config.js`, `wrangler.jsonc`, `.gitignore`
- Create: `src/main.jsx`, `src/App.jsx`（占位，Task 3 替换）, `src/manifest.js`, `src/styles.css`（先只含 tokens + base）, `src/fonts/*`
- Test: `tests/manifest.test.mjs`
- Copy fonts: `cp -a ../../../DiscreteMaths/src/fonts ./src/fonts`（只拷字体与 css，不带其它项目路径进站点文件）

**Interfaces:**
- Produces: `manifest.js` 导出 `MODULES`、`ALL_CARDS`、`minutesOf(cards)`、`STORAGE_KEY = 'python.final.v1'`。
  - `MODULES` 是如下顺序的 8 项（`id, code, name, source, signal, cards[]`），每张卡 `{ id, minutes, title, sub }`：
    - `basics` / `A` / `程序、值与运算符` / `Handout Ch1–Ch2`：`a1` 4「计算机、程序与 Python 运行」、`a2` 5「运算符与表达式」、`a3` 5「变量、基本类型与转换」、`a4` 4「输入、输出与格式化」
    - `data` / `D` / `序列与容器` / `Handout Ch2`：`d1` 5「字符串 str」、`d2` 6「列表 list 与元组 tuple」、`d3` 5「集合 set 与字典 dict」、`d4` 4「别名、相等与函数传参」
    - `flow` / `C` / `控制流` / `Handout Ch3`：`c1` 4「分支 if / elif / else 与真值」、`c2` 5「循环 for / while 与 range」、`c3` 3「break / continue / pass」、`c4` 3「算法、流程图与伪代码」
    - `functions` / `F` / `函数与模块` / `Handout Ch4`：`f1` 4「函数定义、调用与返回」、`f2` 4「参数传递：位置、关键字、默认」、`f3` 5「作用域、lambda 与递归」、`f4` 4「模块与导入」
    - `files` / `I` / `文件读写` / `Handout Ch5`：`i1` 4「路径与打开模式」、`i2` 6「读、写、关闭与定位」
    - `oop` / `O` / `面向对象` / `Handout Ch6`：`o1` 5「类、对象、__init__ 与 self」、`o2` 4「类属性与实例属性」、`o3` 5「继承、super() 与重写」
    - `exam` / `E` / `卷面与简答` / `Handout 简答 1–18`：`e1` 6「简答 20 分：18 题英文要点」
    - `kit` / `K` / `闭卷自测` / `Mock 卷面结构`：`k1` 20「十题闭卷自测」
  - `ALL_CARDS` 为每张卡加 `{ moduleId, moduleName, code: 模块字母 + 卡序号 }`（如 `A1`, `K1`）。
  - 各模块 `signal` 取 spec §3 或同义一句，不重复。
- Produces: `wrangler.jsonc`：`name: "python-final"`、`compatibility_date: "2026-09-01"`、`assets: { directory: "./dist" }`、`routes: [{ pattern: "python.milanolibrary.plutokeating.beer", custom_domain: true }]`。
- Produces: `.gitignore`：`node_modules/`、`dist/`、`.wrangler/`、`.env*`。
- `package.json` scripts：`dev: vite`、`build: vite build`、`prebuild: npm test`、`test: node --test`、`preview: vite preview`、`deploy: npm run build && wrangler deploy`；依赖按 spec §6。

- [ ] **Step 1: 写失败的 manifest 测试**

`tests/manifest.test.mjs` 断言：
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES, ALL_CARDS, minutesOf, STORAGE_KEY } from '../src/manifest.js';

test('manifest has 7 study modules plus kit, unique ids, 100 + 20 minutes', () => {
  assert.deepEqual(MODULES.map((m) => m.id), ['basics', 'data', 'flow', 'functions', 'files', 'oop', 'exam', 'kit']);
  const ids = ALL_CARDS.map((c) => c.id);
  assert.equal(new Set(ids).size, 23);
  const study = ALL_CARDS.filter((c) => c.moduleId !== 'kit');
  assert.equal(study.length, 22);
  assert.equal(minutesOf(study), 100);
  assert.equal(minutesOf(ALL_CARDS), 120);
  assert.deepEqual(study.map((c) => c.id), ['a1','a2','a3','a4','d1','d2','d3','d4','c1','c2','c3','c4','f1','f2','f3','f4','i1','i2','o1','o2','o3','e1']);
  assert.equal(ALL_CARDS.at(-1).id, 'k1');
  assert.equal(ALL_CARDS.at(-1).minutes, 20);
  assert.equal(ALL_CARDS.at(-1).code, 'K1');
  assert.equal(STORAGE_KEY, 'python.final.v1');
});
```
- [ ] **Step 2: 运行并确认失败**

Run: `node --test tests/manifest.test.mjs`
Expected: FAIL（找不到 `../src/manifest.js`）。

- [ ] **Step 3: 创建骨架与实现**

创建上述文件；`src/manifest.js` 按 Interfaces 完整登记 23 张卡；`App.jsx` 先渲染 `manifest` 的模块列表占位；`styles.css` 先写 `@import "tailwindcss";`、`@import "./fonts/fonts.css";`、`@import "./fonts/noto-sans-sc.css";` 与 Causally `:root` 令牌（从 DiscreteMaths `src/styles.css` 1–100 行复制，含 `--bg/-surface/-text/-cta/-alert/-border/-line/-pastel-*/-ink-*/-font-*/-radius-*`）。`vite.config.js` 用 `@vitejs/plugin-react` 与 `@tailwindcss/vite`，入口 `index.html`。`npm install` 生成 `package-lock.json`。

- [ ] **Step 4: 运行测试与构建**

Run: `node --test tests/manifest.test.mjs && npm run build`
Expected: 测试 PASS；`dist/index.html` 生成。

- [ ] **Step 5: 初始化仓库并提交**

`git init -b main && git add -A && git commit -m "Scaffold Python final review site and card manifest"`（提交前 `git status --short` 检查无 `node_modules`、`dist`）。

---

### Task 2: Markdown 渲染、术语标注与 Python 代码高亮

**Files:**
- Create: `src/components/markdownPreprocess.js`, `src/components/Term.jsx`, `src/components/pythonHighlight.js`, `src/components/CodeBlock.jsx`, `src/components/Markdown.jsx`
- Create: `src/terms.js`, `src/glossary.js`
- Modify: `src/styles.css`（加入 `.md` 基础样式、table/blockquote/details/pre/code、`.term`/`.term-pop`、`.code-block`/`.tok-*`）
- Test: `tests/markdown.test.mjs`, `tests/terms.test.mjs`

**Interfaces:**
- `markdownPreprocess.js` 导出 `preprocess(src: string, patterns?: string[]): string` 与 `autolink(src, patterns)`. 处理顺序：先暂存围栏代码、行内代码、HTML 标签、已有 `[[…]]`；只在正文上按 patterns 做整词、最长优先、忽略大小写匹配并包成 `[[key|匹配文本]]`；把 `==x==` 变成 `<strong class="kw">x</strong>`；把 `[[k|t]]`/`[[k]]` 变成 `<abbr data-term="k">t</abbr>`；最后还原暂存。
- `pythonHighlight.js` 导出 `tokenizePython(code: string): Array<{ type: 'kw'|'str'|'com'|'num'|'fn'|'builtin'|'plain', text: string }>`；所有 token 的 `text` 拼接必须等于输入；识别 `False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield` 为 `kw`；`print input len range int float str bool list tuple set dict type sorted sum min max abs open super self` 为 `builtin`；`def`/`class` 后紧跟的名字为 `fn`；`#` 到行尾为 `com`；`'…'`/`"…"`（含前后缀 `r/f/b`）为 `str`；数字为 `num`。
- `CodeBlock.jsx` 默认导出 `CodeBlock({ code })`，用 `tokenizePython` 渲染 `<pre className="code-block"><code>…</code></pre>`，token 用 `<span className={'tok tok-'+type}>`，不调用 `dangerouslySetInnerHTML`。
- `Markdown.jsx` 默认导出 `Markdown({ source, glossary })`：`useMemo(() => preprocess(source, glossary?.patterns), …)`；`components`：`table` 包 `.tbl`，`abbr` 取 `data-term` 用 `glossary.lookup` 渲染 `<Term>`，`pre` 检查唯一 `code` 子元素 `className` 为 `language-python` 时渲染 `<CodeBlock code={…}/>`（去掉末尾换行），其余原样；`remarkPlugins: [remarkGfm]`、`rehypePlugins: [rehypeRaw]`。
- `Term.jsx`：从 DiscreteMaths `src/components/Term.jsx` 复制（同款 props `{ term: { en, zh, def, alias? }, children }`；点击/键盘弹出气泡，Esc 与点外部关闭）。
- `glossary.js` 导出 `glossary` 与 `glossaryFor(id)`；对象形状同 DiscreteMaths：`{ patterns: string[], lookup(word) -> { en, zh, def, alias? } | undefined, words: RegExp }`（`words` 用于 App 的 `withTerms` 切分标题）。`lookup` 返回的 `en` 是传入的原文写法。
- `terms.js` 导出若干词组数组，每条 `[names, zh, def]`，`names` 用 `|` 分隔别名。至少覆盖：hardware/software、CPU、RAM、secondary storage、program、Python（interpreted/high-level）、bytecode、PVM/interpreter、IDE、code editor、operator、precedence、floor division、modulo、bitwise、augmented assignment、variable、data type、int/float/str/bool、mutable/immutable、index、slice、string、list、tuple、set、dictionary、element、method、parameter、argument、keyword argument、default value、return、function、scope/local/global、shadowing、lambda、recursion、base case、module、import、namespace、class、object、instance、constructor、`__init__`、self、attribute、class attribute、instance attribute、method、override、inheritance、subclass、parent class、`super()`、polymorphism、statement、expression、condition、branch、loop、iteration、infinite loop、range、break、continue、pass、algorithm、flow chart、pseudocode、file、file path、folder path、extension、absolute path、relative path、working directory、open mode、read/write/append、newline、truncate、close、file position、`tell`/`seek`、`with`、output、input、print、boolean、truthy/falsy、comparison、logical operator、membership、identity。共 ≥80 条，每条中文名与一句直觉解释。

- [ ] **Step 1: 写失败测试**

`tests/markdown.test.mjs`：
- `preprocess('`a == b and c == d` and x == y == z', ['x'])` 中行内代码原样保留（不出现 `<strong` 在反引号内），正文 `==…==`（如 `==重点==`）变成 `<strong class="kw">重点</strong>`。
- 围栏代码里的 `if x == 1 and y == 2:`、术语单词（如 `list`）保持原样；HTML 标签属性（如 `<details open>`）不被改；正文里的 `lists` 被标成 `<abbr data-term="list">lists</abbr>`（最长短语优先：`list` 与 `list method` 同时命中的地方选长的）。
- `tokenizePython`：拼接一致；对 `def area(w, h=2):\n    # note\n    return w * h  # ==\nprint(area(3, 4))` 的 `def` 是 `kw`、`area` 是 `fn`、注释是 `com`、`print` 是 `builtin`、数字是 `num`；对 `x = "a#b"` 的 `#` 在字符串里不算注释；未闭合字符串不抛错。
- `glossary`: 每条 term 有 3 个非空字段；`glossary.lookup('list')` 有中文；`glossary.patterns` 按长度降序；`glossaryFor('d2')` 可用。
- SSR 渲染（`React.createElement(Markdown, { source, glossary })` + `renderToStaticMarkup`）一张含中文、`<details>`、`python` 围栏、行内代码、术语的 fixture：输出含 `<details>`、`class="tok-kw"`、`<abbr data-term=`，且不残留字面 `**`。

`tests/terms.test.mjs`：条目数 ≥ 80、字段完整、别名在全局索引里同一别名不映射到两个不同中文释义（允许 `glossaryFor` 覆写）。

- [ ] **Step 2: 运行并确认失败**

Run: `node --test tests/markdown.test.mjs tests/terms.test.mjs`
Expected: FAIL（模块不存在）。

- [ ] **Step 3: 实现**

按 Interfaces 实现 5 个组件/模块、`terms.js`、`glossary.js` 与 CSS。`styles.css` 从 DiscreteMaths `src/styles.css` 选取：`.md` 规则（约 611–750 行中非 KaTeX 部分）、`.term*`（1067–1110 行）、`.tbl`、通用 `details` 样式，另写 `.code-block`/`.tok-*`：底色 `var(--card-beige)`、1px `var(--line)`、圆角 `var(--radius-note)`、`overflow-x:auto`、等宽 `var(--font-mono)`、字号 `0.9rem`/行高 `1.65`；`tok-kw` `var(--ink-blue)`、`tok-str` `var(--ink-yellow)`、`tok-com` `var(--gray)`、`tok-num` `var(--alert)`、`tok-fn` 加粗 `var(--text)`、`tok-builtin` `var(--ink-blue)`。

- [ ] **Step 4: 运行测试与构建**

Run: `node --test tests/markdown.test.mjs tests/terms.test.mjs && npm run build`
Expected: PASS；构建成功。

- [ ] **Step 5: 提交**

`git add -A && git commit -m "Render course cards with term popovers and Python highlighting"`

---

### Task 3: 总览、卡片阅读器、自测自评与存储

**Files:**
- Create: `src/storage.js`, `src/content.js`
- Modify: `src/App.jsx`, `src/main.jsx`, `src/styles.css`（复制 DiscreteMaths `final-*` 样式约 1341–1580 行并按需删去 graph/anim/katex 专属规则；新增 `.final-goal`、`.final-exam-facts`）
- Test: `tests/storage.test.mjs`, `tests/content.test.mjs`

**Interfaces:**
- `storage.js` 导出 `readJson(storage, key, fallback)`、`writeJson(storage, key, value): boolean`；捕获 `getItem`/`setItem` 抛错与 `JSON.parse` 失败，返回 `fallback`/`false`。
- `content.js` 导出：
  - `labelExamples(md: string): string`：把 `### 例 1 · ` 换成 `### 主练 · `，其余 `### 例 N · ` 换成 `### 加练 N-1 · `。
  - `splitSelfTest(md: string): { intro: string, questions: string[] }`：按 `/^### \d+/m` 切分；`questions.length === 10`。
  - `breakSubparts(md: string): string`：给 `> ` 开头、以 `(a)`/`(b)`/`(i)`/`(1)` 起头的小问行前补 Markdown 硬换行（同 DiscreteMaths `breakSubparts`）。
- `App.jsx` 行为：
  - Hash 路由：`#/` 总览，`#/<id>` 卡片；未知 hash 回总览。
  - 进度：`readJson(localStorage, STORAGE_KEY, {})`，`writeJson` 保存；已完成卡在侧栏显示 ✓，顶栏进度条与 `已完成/23`；总览 CTA 指向第一张未完成卡（全完成时“再练一次”指向第一张），显示剩余分钟（`minutesOf(remaining)`）。
  - 总览：eyebrow `Python · 考前 3 小时`；h1 `100 分钟学概念、练英文题，20 分钟自测`；lead 说明节奏；`.final-goal` 四格（10/10 读得懂每道题在问什么；9/10 有思路，能下笔写步骤；8/10 能得到题目所求的结果；7/10 有把握把分拿全）；`.final-exam-facts` 写 `100 分 · 120 分钟 · 选择 20×2 / 填空 5×2 / 判断 10×1 / 简答 4×5 / 程序填空 2×10`；8 个模块信号卡（显示 `0N · X 分钟`）；每个模块的标题、`{source} · {minutes} 分钟 · 已完成 x/y` 与卡片列表。
  - 顶栏：品牌 `Python · 期末冲刺`（链回 `#/`）、进度、卡片页有 `目录` 按钮（<900px 展开侧栏）；卡片页底有“标记已完成/点击取消”与上一张/下一张。
  - 卡片页：`SOURCES = import.meta.glob('../cards/*.md', { query: '?raw', import: 'default', eager: true })`；正文 `<Markdown source={source} glossary={glossaryFor(card.id)} />`；`card.moduleId === 'kit'` 时改用 `<SelfTest>`。
  - `SelfTest`：切 10 题；每题下 `fieldset.final-grades` 五个按钮 `没读懂/读懂题意/写出第一步/得到结果/有把握全对`，状态存 `sessionStorage` key `python.final.v1.quiz`（用 storage helpers）；结果区显示 `已自评 n / 10 题` 与四行（读懂题意目标 10、写出第一步 9、得到结果 8、有把握全对 7；计数为 `grade > i` 的题数）；有“清空自评”。
  - `withTerms(text)` 用 `glossary.words` 切分并用 `<Term>` 包裹标题里的术语。
  - `document.title`：卡片页 `${card.title} · Python 期末冲刺`，否则 `Python 期末冲刺`。

- [ ] **Step 1: 写失败测试**

`tests/storage.test.mjs`：正常读写往返；`{ getItem(){ throw ... } }` 返回 fallback；坏 JSON 返回 fallback；`setItem` 抛错时 `writeJson` 返回 false。
`tests/content.test.mjs`：`labelExamples('### 例 1 · Mock Q1 改编\n…\n### 例 2 · Ex1 Q2 改编')` 产出 `### 主练 · Mock Q1 改编` 与 `### 加练 1 · Ex1 Q2 改编`；`splitSelfTest` 对 10 段 fixture 返回 10 题；`breakSubparts` 只在 `> (b) …` 这种行前插入两个空格并保留 `>`。

- [ ] **Step 2: 运行并确认失败**

Run: `node --test tests/storage.test.mjs tests/content.test.mjs`
Expected: FAIL。

- [ ] **Step 3: 实现 App 与样式**

按 Interfaces 实现 `storage.js`、`content.js`、`App.jsx`（可参考 DiscreteMaths `Final/src/App.jsx` 的结构与类名），补 `.final-goal`/`.final-exam-facts`/`.code-block` 响应式样式。移动端 (<900px) 侧栏固定覆盖、顶部 `目录` 按钮；打印隐藏顶栏/侧栏/底栏。

- [ ] **Step 4: 运行测试与构建**

Run: `node --test tests/storage.test.mjs tests/content.test.mjs && npm run build`
Expected: PASS；构建成功。

- [ ] **Step 5: 提交**

`git add -A && git commit -m "Add final review overview, card reader and self-test grading"`

---

### Task 4: 内容校验工具 + 模块 A（a1–a4）

**Files:**
- Create: `tests/cards.test.mjs`, `tests/snippets.test.mjs`, `cards/a1.md`…`cards/a4.md`, `tests/snippets/basics.json`

**Interfaces:**
- `tests/cards.test.mjs`（对 `cards/*.md` 中已存在的每个文件）：
  - 文件名 id 在 `ALL_CARDS` 中；manifest 里已写的每张卡都有文件（对尚未编写的卡等到 Task 9 的 completeness 测试再要求全量——本测试只校验现有文件）。
  - `^> \*\*一句话\*\*：`；`## 先懂概念` 段落含至少一个 `**换个问法**`；`## 动笔练习` 后有 `### 例 1 · (Handout|Mock|Ex\d)`，例数 1–3。
  - 每个 `### 例` 到下一个 `### ` 之间含 `<details>`、`<summary>标准答案</summary>`、空行、答案、`</details>`；每题 `**题意**` 与 `**思路**`；每卡至少一个 `**自查**`。
  - 每个例子的题干（第一个 `### 例` 后、`**题意**` 之前的非空行）不含汉字（English prompt）。
  - `<summary>` 后、`</details>` 前各有一个空行。
  - 卡片中 `(#/xxx)` 链接目标存在于 manifest 且不是自身。
  - 无 `****` 与禁用短语。
  - 每张卡 ` ```python ` 围栏用 `python3 -c "import ast,sys; ast.parse(sys.stdin.read())"` 语法检查（系统无 `python3` 时跳过并打印 SKIP）。
  - 卡内所有卡片 `minutes` 之和按模块等于 spec（`EXPECTED_MINUTES = { basics: 18, data: 20, flow: 15, functions: 17, files: 10, oop: 14, exam: 6, kit: 20 }`），对 manifest 中已出现的模块逐项断言。
- `tests/snippets.test.mjs`：读取 `tests/snippets/*.json`（数组，元素 `{ id, code, stdout, stdin? }`）；用 `python3 -c code`（`input: stdin ?? ''`）执行，stdout 必须与 `stdout` 完全相等；`id` 全局唯一；`python3` 不存在时跳过。
- 卡片源可用的来源标签：`Handout Ch<n> I/II/III/IV.<n>`、`Handout 简答 <n>`、`Mock Q<n>`、`Ex<n> Q<n>`，可并列与加“改编”。

**内容要求（模块 A，共 18 分钟）：**
- `a1`「计算机、程序与 Python 运行」：硬件/软件、CPU/RAM/外存/输入输出、程序定义、Python 特点（high-level、interpreted、readable、cross-platform、rich libraries、multi-paradigm）、bytecode/PVM 与编译对比、IDE vs code editor、程序设计的六个步骤（analyse→input→algorithm→code→test/debug→optimise）；主练 `Handout Ch1 I.4 改编`，加练 `Ex1 Q1 改编`。概念里给出“三种基本控制结构”一句（为 c1 埋线）。
- `a2`「运算符与表达式」：七类运算符表、优先级（`** > * / // % > + - > 比较 > not > and > or`）与 `**` 右结合（`2**3**2 = 512`）、`//` 与 `%` 含负数（`-7 // 3 == -3`）、复合赋值、`and/or/not`、成员 `in`、身份 `is`、位运算 `& | ^ ~`（`~x = -x-1`）、表达式求值；主练 `Mock Q24 改编`，加练 `Handout Ch1 I.11 改编`、`Ex1 Q3 改编`。
- `a3`「变量、基本类型与转换」：语句 vs 表达式、注释 `#`、行尾 `\` 续行、分号、代码块缩进、变量与命名规则（字母/下划线开头、字母数字下划线、不能关键字、区分大小写、PEP 8 snake_case）、`int/float/str/bool`、`type()` 输出格式（`<class 'int'>`）、`True + 1 == 2`、`int()/float()/str()` 与 `ValueError`、`input()` 恒返回字符串、多重赋值与交换；主练 `Mock Q10 改编`，加练 `Handout Ch2 I.49 改编`、`Ex1 Q2 改编`。
- `a4`「输入、输出与格式化」：`print` 逗号插空格、`sep`/`end`、`\n`、`input()` 后转换、f-string、`{x:.2f}`、`{m:02d}`、`{y:04d}`、`float` 除法产生 `.0`；主练 `Ex1 Q7 改编`，加练 `Mock Q24 改编`（验证逗号空格与引号）或 `Ex1 Q8 改编`。
- `tests/snippets/basics.json` 至少 10 条：a2 的优先级/负数除法/位运算，a3 的类型转换、交换，a4 的 print/sep/end/format 等所有输出预测题。

- [ ] **Step 1: 写两套测试（`cards.test.mjs`、`snippets.test.mjs`）并运行确认失败/空通过**

Run: `node --test tests/cards.test.mjs tests/snippets.test.mjs`
Expected: `cards.test.mjs` 对空 `cards/` 通过或按现有 manifest 失败（缺文件）；准备好后进入 Step 2。

- [ ] **Step 2: 写 4 张卡与 `tests/snippets/basics.json`**

每张卡按 spec §4 版式；概念先讲全家族（规则表 + 小例子），每题依次 题意 / 思路 / 折叠英文答案 / 自查；文字只保留考试用得上的。示例输出逐条先用 `python3 -c` 核对再写进卡片与 snippets。

- [ ] **Step 3: 运行测试**

Run: `node --test tests/cards.test.mjs tests/snippets.test.mjs`
Expected: PASS（python 可用时全部 snippet 匹配；否则 SKIP python 部分）。

- [ ] **Step 4: 提交**

`git add -A && git commit -m "Add basics cards for programs, operators, variables and output"`

---

### Task 5: 模块 D（d1–d4）+ `tests/snippets/data.json`

**内容要求（20 分钟）：**
- `d1`「字符串 str」：索引（正/负）、切片全家族、不可变、`+ * len in`、迭代、`split()/split(sep)`、`"".join()`、`upper/lower/strip/replace/find/count/isdigit`、换行转义；主练 `Mock Q25 改编`，加练 `Mock Q3 改编`、`Ex2 Q6 改编`。要讲清 `split()` 无参按空白且丢掉首尾空白与连续空白，`split('25')` 保留空串。
- `d2`「列表 list 与元组 tuple」：创建、索引、切片 `[i] [a:b] [a:b:s] [::-1]`、越界、复制语义、可变性、`append/extend/insert/remove/pop/sort/reverse/index/count/clear`、`del`、`+`/`*`、`sorted()` vs `sort()`、`len/sum/min/max`、嵌套列表、元组字面量与不可变、`==` 比较内容；主练 `Mock Q15 改编`，加练 `Ex2 Q4 改编`、`Mock Q21 改编`。
- `d3`「集合 set 与字典 dict」：`set` 唯一/无序/`set()`/`{}` 是空 dict、集合运算 `& | - ^` 与方法 `add/remove/discard/clear`、`sorted(set)` 输出稳定；dict 键值、创建/索引/赋值/`del`/`in`/`len`/`get(k, default)`/`keys()/values()/items()`/遍历；主练 `Ex2 Q8 改编`，加练 `Mock Q1 改编`、`Mock Q17 改编`。
- `d4`「别名、相等与函数传参」：`==` 比内容、`is` 比同一对象；`b = a` 别名、`a[:]`/`list(a)` 复制；函数内 `items.append(x)` 改原对象 vs `items = [...]` 只改本地名；不可变对象重新绑定；默认参数勿用可变对象（只一句提醒，不展开）；主练 `Mock Q20 改编`，加练 `Mock Q19 改编`、`Mock Q30 改编`。
- `snippets/data.json` ≥ 12 条（切片、split、join、list 方法链、set 运算、dict 方法、别名与函数传参）。

- [ ] **Step 1: 写 4 张卡与 snippets**（版式同 Task 4）
- [ ] **Step 2: 运行测试**

Run: `node --test tests/cards.test.mjs tests/snippets.test.mjs`
Expected: PASS（含 `data` 模块 20 分钟断言）。

- [ ] **Step 3: 提交**

`git add -A && git commit -m "Add sequence and container cards for strings, lists, sets and dicts"`

---

### Task 6: 模块 C（c1–c4）+ `tests/snippets/flow.json`

**内容要求（15 分钟）：**
- `c1`「分支 if / elif / else 与真值」：控制流与三种基本结构、`if/else/elif` 语法（冒号、缩进、只执行第一个真分支、else 至多一个）、嵌套、真值表（`0 "" [] {} None False` 假，`"0"` 真）、比较与 `and/or/not`、边界；主练 `Mock Q9 改编`，加练 `Ex3 Q7 改编`。
- `c2`「循环 for / while 与 range」：`for` 遍历序列、`range(stop)/(start,stop)/(start,stop,step)`、`print(range(5))` 输出 `range(0, 5)`、`while` 先判条件、死循环、计数/累加/建列表/哨兵循环、嵌套循环与执行次数、Mock Q40 telephone combinations 的“result→temp→result”模式、while 登录四次模式；主练 `Mock Q23 改编`，加练 `Ex3 Q6 改编`、`Handout Ch3 IV.3 改编`。
- `c3`「break / continue / pass」：三者定义与使用场景、只作用于最内层、嵌套输出追踪；主练 `Ex3 Q4 改编`，加练 `Mock Q41 改编`。
- `c4`「算法、流程图与伪代码」：算法定义（有限、有序、清晰）、程序设计六步（a1 提到时这里完整给）、流程图四形状（椭圆起止、平行四边形输入输出、矩形处理、菱形判断）、伪代码、流程图→伪代码→代码顺序、测试正常与边界；主练 `Ex3 Q2 改编`，加练 `Handout Ch3 I.42–45 改编`。
- `snippets/flow.json` ≥ 10 条（分支输出、range、while、continue/break、嵌套循环）。

- [ ] **Step 1: 写 4 张卡与 snippets**
- [ ] **Step 2: 运行测试**

Run: `node --test tests/cards.test.mjs tests/snippets.test.mjs`
Expected: PASS（`flow: 15`）。

- [ ] **Step 3: 提交**

`git add -A && git commit -m "Add control-flow cards for branches, loops, loop tools and algorithms"`

---

### Task 7: 模块 F（f1–f4）+ `tests/snippets/functions.json`

**内容要求（17 分钟）：**
- `f1`「函数定义、调用与返回」：`def` 语法、参数 vs 实参、接口（参数 + 返回值）、`return` 立即结束并只返回一个对象（可返回元组）、无 `return` 返回 `None`、`print` vs `return`、函数命名规则（Mock Q37 五条）、缺参 `TypeError`；主练 `Handout Ch4 I.13 改编`，加练 `Mock Q32 改编`、`Ex4 Q6 改编`。
- `f2`「参数传递：位置、关键字、默认」：位置按顺序、关键字按名、关键字后面不能再跟位置参数、缺参 `TypeError`、默认参数、可变对象（list/dict）在函数内被修改会影响调用者、重新绑定不影响调用者、返回多个值用元组；主练 `Mock Q22 改编`，加练 `Ex4 Q1 改编`、`Handout Ch4 IV.2 改编`。
- `f3`「作用域、lambda 与递归」：局部/全局、函数内可读全局、赋值即创建局部并遮蔽、`global` 改写全局、函数内变量出函数 `NameError`、lambda 仅一个表达式且隐含 return、lambda 赋名与作为返回值（闭包示例 `multiply_by`）、递归基例与递归步、`fact/total/power` 手算、无基例 `RecursionError`；主练 `Ex4 Q3 改编`，加练 `Handout Ch4 I.18 改编`、`Handout Ch4 I.23 改编`。
- `f4`「模块与导入」：模块是 `.py` 文件、模块名取文件名、`import tools` 用 `tools.area()`、`from tools import area` 直接调用、`from tools import *`、`import tools as t`、标准库 `math`、导入时执行模块顶层代码、`if __name__ == "__main__":` 保护（Ex4 Q5）、模块的好处 5 条；主练 `Ex4 Q5 改编`，加练 `Ex4 Q7 改编`、`Handout Ch4 I.43 改编`。
- `snippets/functions.json` ≥ 10 条（return/None、参数、lambda、递归、作用域、import 输出）。

- [ ] **Step 1: 写 4 张卡与 snippets**
- [ ] **Step 2: 运行测试**

Run: `node --test tests/cards.test.mjs tests/snippets.test.mjs`
Expected: PASS（`functions: 17`）。

- [ ] **Step 3: 提交**

`git add -A && git commit -m "Add function and module cards for arguments, scope, lambda, recursion and imports"`

---

### Task 8: 模块 I（i1–i2）与 O（o1–o3）+ snippets

**内容要求（I 10 分钟，O 14 分钟）：**
- `i1`「路径与打开模式」：路径三部分（folder path / file name / extension）、绝对 vs 相对路径与 `.`/`..`、`open(path, mode)` 返回文件对象、默认 `r`、`r/w/a/x` 与 `r+/w+/a+` 一句、`w` 截断、`a` 末尾追加、`x` 存在则失败、文件不存在时 `r` 的 `FileNotFoundError`；主练 `Handout Ch5 I.5 改编`，加练 `Ex5 Q2 改编`。
- `i2`「读、写、关闭与定位」：`read()/read(n)`、`readline()`（含 `\n`，配合 `print` 多一空行）、`readlines()`（字符串列表含 `\n`）、`for line in f`、读位置前移、`write(s)` 返回字符数且不加换行、`writelines(list)` 不加换行、`\n` 手动加、`w` 截断、`a` 追加、`close()`/`with open(...)`、`tell()/seek(0)`、`os.chdir/os.rename` 需 `import os`；主练 `Ex5 Q5 改编`（写/追加结果），加练 `Ex5 Q4 改编`、`Mock Q18 改编`。
- `o1`「类、对象、__init__ 与 self」：类=抽象/模板，对象=实例；`class Name:`；`__init__` 创建对象时自动调用；`self` 指当前对象且是实例方法第一个参数；实例属性 `self.x`；方法、属性访问与修改、`AttributeError`；类名大驼峰；对象由调用类名创建；主练 `Ex6 Q4 改编`，加练 `Ex6 Q3 改编`、`Mock Q11 改编`（只考父类构造与重写输出，或改为 Ex6 Q5 改编）。
- `o2`「类属性与实例属性」：定义位置、归属、共享、类名访问/修改影响所有未遮蔽实例、同名实例赋值只创建自己的属性并遮蔽类属性、计数器案例；英文五条对比（对应 Mock Q39 / Ex6 Q2）；主练 `Ex6 Q2 改编`（概念题），加练 `Handout Ch6 I.27 改编` 或 `Handout Ch6 IV.9 改编`。
- `o3`「继承、super() 与重写」：`class Sub(Parent):`、子类继承属性与方法、添加新方法、同名方法重写、`super().__init__(...)` 与 `super().method()`、无 `__init__` 时沿用父类、多态一句、输出追踪；主练 `Mock Q11 改编`，加练 `Ex6 Q5 改编`、`Ex6 Q8 改编`。
- `snippets/files.json` ≥ 8 条（含临时目录用 `tempfile` 写最小文件后跑 Ex5 风格的读取片段；或在 JSON 的 `code` 内自建文件）、`snippets/oop.json` ≥ 10 条。

- [ ] **Step 1: 写 5 张卡与两个 snippets 文件**
- [ ] **Step 2: 运行测试**

Run: `node --test tests/cards.test.mjs tests/snippets.test.mjs`
Expected: PASS（`files: 10`、`oop: 14`）。

- [ ] **Step 3: 提交**

`git add -A && git commit -m "Add file and OOP cards for paths, file operations, classes and inheritance"`

---

### Task 9: 模块 E（e1）、自测（k1）与全量完整性测试

**Files:**
- Create: `cards/e1.md`, `cards/k1.md`, `tests/snippets/exam.json`, `tests/complete.test.mjs`

**内容要求：**
- `e1`「简答 20 分：18 题英文要点」：
  - 先给卷面表（选择 20×2、填空 5×2、判断 10×1、简答 4×5、程序填空 2×10；120 分钟建议 20/10/10/25/35 或等义分配），再写答题规则（5 分答 5 条编号要点；先写术语再补解释；英文短句）。
  - 按 `### 1`–`### 18` 列出 handout 短答 1–18 的英文题干（保留原题措辞或等义缩写）与折叠的 5 条英文要点（每条 1 分，取自 handout Reference Answer，精简到能背）。测试要求恰有 18 个 `### N` 块、每块英文题干 + 折叠要点 ≥5 条。
  - 最后 4 个 mock 简答（36–39）的对应关系指向上文题号，不重复全文。
- `k1`「十题闭卷自测」：intro 说明 2 分钟读题、14 分钟作答、4 分钟核对、五档自评与四档目标（10/9/8/7）；随后 `### 01`–`### 10` 十题，题干不含中文，每题后有 `**题意**`（中文，折叠在答案内）与 `<details><summary>核对答案</summary>`，答案英文为主，末尾 `[回看…](#/<id>)`：
  - 01 选择：切片/负步长输出（考点 d2）
  - 02 选择：运算符输出（`//`、`%`、`**` 或 `~`，考点 a2）
  - 03 选择：set/dict 方法输出（考点 d3）
  - 04 选择：类属性 vs 实例属性或 `is`/`==` 概念（考点 o2/d4）
  - 05 填空：循环 + `continue`/`break` 输出（考点 c3）
  - 06 填空：字符串 `split`/切片/`join` 输出（考点 d1）
  - 07 判断：4 条概念陈述（如作用域、元组不可变、`w` 模式、缺 `return` 返回 `None`；考点 f3/d2/i1/f1）
  - 08 判断：4 条概念陈述（递归基例、lambda、break 只退最内层、`super()`；考点 f3/c3/o3）
  - 09 简答：用英文写 5 条要点（从 18 题中选 2 题，如 `while` vs `for` + 五个 list 方法；考点 e1/c2/d2）
  - 10 程序填空：5 空程序（新编，如统计输入字符串的数字与字母、或累加直到哨兵、或带次数的 while；考点 c2/f1）
  - 每题答案附中文解释与回看链接；题目不复用 Mock 原题。
- `tests/snippets/exam.json`：k1 的 01–06、10 输出题与 10 的参考程序、e1 中引用的代码。

**全量完整性测试 `tests/complete.test.mjs`：**
- `cards/` 下 `.md` 文件集合 === `ALL_CARDS` 的 id 集合（23 个，无多余）。
- 各模块分钟数等于 `EXPECTED_MINUTES`；合计 100 + 20。
- `k1` 拆出 10 题；每题有 `<details>` 与合法 `(#/<id>)` 回看链接（目标非 k1）。
- `e1` 拆出 18 个 `### N` 题块，每块有折叠答案。
- 每张考点卡的 `### 例` 来源标签合法（`Handout`/`Mock`/`Ex` 开头）；所有卡的 `#/<id>` 链接目标存在。
- 文档禁用短语不在任何卡片/README 中出现。

- [ ] **Step 1: 写 e1、k1 与 `exam.json`；写 `complete.test.mjs`**
- [ ] **Step 2: 运行测试与构建**

Run: `node --test && npm run build`
Expected: 全部 PASS，23 个卡文件与 manifest 一致。

- [ ] **Step 3: 提交**

`git add -A && git commit -m "Add short-answer booklet and closed-book self test, enforce full coverage"`

---

### Task 10: README、真实浏览器验证与独立 review

**Files:**
- Create: `README.md`
- Modify: 按验证发现修正卡片/样式

**内容要求（README）：**
- 一句话定位、线上地址 `https://python.milanolibrary.plutokeating.beer`、时间表（8 个模块与分钟）。
- 卡片 ↔ 来源映射表（每张卡对应的 Handout/Mock/Ex 来源）。
- 命令：`npm ci`、`npm run dev`、`npm test`、`npm run build`、`npm run preview`。
- 术语与测试说明；Cloudflare Workers Builds 连接 `main`、构建命令 `npm run build`（prebuild 跑测试）、部署 `npx wrangler deploy`、域名配置在 `wrangler.jsonc`。
- 验证结论与未验证项。

**浏览器验收（本地 `npm run preview`，用 browse/visual-evaluator）：**
- 桌面 1440×900 与手机 390×844：总览四个目标、模块信号、卡片列表；卡片页侧栏/目录、术语点击弹出并 Esc 关闭、折叠答案展开、代码块横向可读（无溢出页面）、完成按钮与顶栏进度、刷新后进度续读。
- 自测：点选五档自评、结果区计数正确、清空自评有效、刷新页面（同标签页）自评保留。
- 截图留存于 `.ralph/visual/`（gitignore）。

**独立 review：** 派 `ultracode/reviewer` 审整仓 diff：正确性、回归、安全/敏感信息、spec 覆盖、测试证据；按发现修复后重跑 `npm test && npm run build`。

- [ ] **Step 1: 写 README**
- [ ] **Step 2: 启动 preview 并完成浏览器检查，修复发现的问题**
- [ ] **Step 3: 派独立 reviewer；修复有效发现；重跑 `npm test && npm run build`**
- [ ] **Step 4: 提交**

`git add -A && git commit -m "Document review site, add verification notes and browser QA fixes"`

---

### Task 11: 推送 GitHub、Cloudflare Workers Builds 与上线核验

**Files:**
- Modify: `wrangler.jsonc`（若控制台要求不同字段，按实际改）

- [ ] **Step 1: 本地检查**

Run: `git status --porcelain && npm test && npm run build`
Expected: 工作区干净；测试与构建通过。

- [ ] **Step 2: 创建 GitHub 仓库并推送**

Run: `gh repo create PlutoKeating/python-final --public --source=. --remote=origin --push`
若 `origin` 为 HTTPS，改为 `git@github-personal:PlutoKeating/python-final.git`（git 全局 `insteadOf` 已指向该别名）并 `git push -u origin main`；核对 `git ls-remote origin main` 与本地 `HEAD` 一致。

- [ ] **Step 3: 配置 Cloudflare Workers Builds**

在 Cloudflare Dashboard（browse，使用已登录会话）连接 Worker `python-final` 的 GitHub 仓库 `PlutoKeating/python-final`、分支 `main`、构建命令 `npm run build`、部署命令 `npx wrangler deploy`；或使用具备 Workers Builds 权限的 API token 创建同样的触发器。若登录/2FA 需要人，走 `browse handoff` 并告知用户点哪里。

- [ ] **Step 4: 触发并核对构建与域名**

等待 Workers Builds 成功；确认 `https://python.milanolibrary.plutokeating.beer` 可访问且证书有效；浏览线上总览与至少两张卡、术语、自测；`npx wrangler deployments list`（或 API）确认最新部署来自该次构建；`git status --porcelain` 干净。

- [ ] **Step 5: 汇报**

给用户的最终报告：文件清单、验证命令与结果、线上链接、未验证项与下一步。
