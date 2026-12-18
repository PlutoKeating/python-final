# Python 期末冲刺

[复习站](https://python.milanolibrary.plutokeating.beer) · 22 张考点卡，100 分钟主线，20 分钟闭卷自测。

面向考前约 3 小时、能集中注意力约 2 小时的学生：每张卡先用最少的话讲清概念和规则，再用英文真题变式练手，最后用十题闭卷自测找薄弱点。另留 60 分钟休息与考前准备。学完后的目标是翻开试卷时：10/10 读得懂题目、9/10 有思路能下笔、8/10 得到结果、7/10 有把握全对。

时间按卡片标注的分钟数安排，是建议预算。考点证据优先级：Handout question pool > Mock 卷 > 作业讲评（答案）> 作业题目。只在 review 代码演示里出现、题库/试卷/作业都没有的零碎写法不收入。

## 学习路线

| 模块 | 卡片 | 分钟 | 覆盖 |
|---|---|---:|---|
| A · 程序、值与运算符 | a1–a4 | 18 | 程序与 Python 运行、运算符与优先级、变量与类型转换、输入输出与格式化 |
| D · 序列与容器 | d1–d4 | 20 | 字符串、列表与元组、集合与字典、别名与函数传参 |
| C · 控制流 | c1–c4 | 15 | 分支与真值、循环与 range、break/continue/pass、算法与流程图 |
| F · 函数与模块 | f1–f4 | 17 | 函数与返回值、参数传递、作用域/lambda/递归、模块与导入 |
| I · 文件读写 | i1–i2 | 10 | 路径与打开模式、读写/关闭/定位 |
| O · 面向对象 | o1–o3 | 14 | 类/对象/`__init__`/self、类属性与实例属性、继承与 `super()` |
| E · 卷面与简答 | e1 | 6 | 卷面结构、18 道简答的英文五条要点 |
| K · 闭卷自测 | k1 | 20 | 4 选择 + 2 填空 + 2 判断 + 1 简答 + 1 程序填空 |

考点卡合计 100 分钟，自测 20 分钟。

## 卡片与来源

每张卡片的 `### 例` 标题标明来源（`Handout` / `Mock` / `Ex`），这里给出整张卡的主要依据。

| 卡片 | 主要来源 |
|---|---|
| a1 | Handout Ch1 I.1–7、III.1–6；Ex1 Q1；Handout 简答 1、3 |
| a2 | Handout Ch1 I.8–14、17–20；Mock Q8、12、13、24、27；Ex1 Q3–5；Handout 简答 2 |
| a3 | Handout Ch2 I.23–50、III.7–20；Mock Q5、10、26、28；Ex1 Q2；Handout 简答 4–6 |
| a4 | Ex1 Q5–8 答案；Mock Q23–25；Handout Ch1 II |
| d1 | Mock Q3、16、25、31；Ex2 Q6；Handout Ch1 II.1、Ch2 II.5 |
| d2 | Mock Q4、14、15、19、21、30；Ex2 Q3、Q4、Q7；Handout Ch2 I.42–44；Handout 简答 7 |
| d3 | Mock Q1、2、6、17、28；Ex2 Q5、Q8；Handout Ch2 I.43–44 |
| d4 | Mock Q19、Q20、Q22；Handout Ch2 I.29；Ex2 Q4 |
| c1 | Mock Q9、13；Ex3 Q7；Handout Ch3 I.1–16、III.1–8、II.1–3、II.15 |
| c2 | Mock Q23、Q40；Ex3 Q6；Handout Ch3 I.18–28、II.4–6 |
| c3 | Mock Q33、Q41；Ex3 Q4；Handout Ch3 I.29–37、II.7–8 |
| c4 | Ex3 Q2；Handout Ch3 I.38–49、III.18–20；Handout 简答 10 |
| f1 | Handout Ch4 I.1–15、28；Mock Q32、Q37；Ex4 Q6；Handout 简答 11–12 |
| f2 | Mock Q22；Ex4 Q1；Handout Ch4 I.9–10、35、II、IV.2 |
| f3 | Ex4 Q3；Handout Ch4 I.16–32；Mock Q16；Handout Ch4 IV.3–5 |
| f4 | Ex4 Q5、Q7；Handout Ch4 I.36–50；Handout 简答 13 |
| i1 | Handout Ch5 I.1–9；Ex5 Q1–2；Handout 简答 14–15 |
| i2 | Ex5 Q3–8；Mock Q18、Q34；Handout Ch5 I.10–30、II.1–10 |
| o1 | Ex6 Q3、Q4、Q6、Q7；Mock Q11；Handout Ch6 I.1–37 |
| o2 | Ex6 Q2；Mock Q35、Q39；Handout Ch6 I.18–28、IV.9；Handout 简答 17 |
| o3 | Mock Q11；Ex6 Q5、Q8；Handout Ch6 I.39–50 |
| e1 | Handout Short Answer 1–18；Mock Q36–39 |
| k1 | 十道新编变式，题型对照 Mock 卷面结构 |

## 本地命令

需要 Node 22+，测试中的 Python 语法/输出核验需要 `python3`（不可用时自动跳过）。

```bash
npm ci
npm run dev       # 本地开发
npm test          # 结构、链接、渲染、术语与 Python 输出核验
npm run build     # 生成 dist/（prebuild 自动运行 npm test）
npm run preview   # 预览生产构建
```

## 结构与实现

- `src/manifest.js`：8 个模块、23 张卡（22 张考点卡 + 自测）的顺序、分钟数与标题；顺序即学习路线。
- `src/App.jsx`：总览、卡片阅读器、侧栏目录、本机进度（`localStorage` key `python.final.v1`）与自测自评（`sessionStorage` key `python.final.v1.quiz`）。
- `src/content.js`：`### 例 1` → 主练、其余 → 加练；`### 01`–`### 10` 自测切题；引用块小问硬换行。
- `src/components/Markdown.jsx`：react-markdown + GFM + raw HTML；`markdownPreprocess.js` 给英文术语加 `[[key|text]]` 标注并处理 `==强调==`，跳过代码、行内代码和 HTML 标签。
- `src/components/CodeBlock.jsx` + `pythonHighlight.js`：` ```python ` 代码块的轻量关键字/字符串/注释/数字高亮；不执行用户代码。
- `src/terms.js` / `src/glossary.js`：185 条英文术语，点击虚线词弹出原词、中文名与一句解释；`glossary.words` 用于标题里的术语。
- `src/styles.css` + `src/fonts/`：Causally 设计令牌（暖白底、单一深色操作色、浅色模式）与随站打包字体（Atkinson Hyperlegible Next、Host Grotesk、Geist、Noto Sans SC，OFL）。
- `tests/`：manifest、Markdown 预处理/渲染、术语、存储、内容结构、完整性、Python 输出片段；`tests/snippets/*.json` 记录可执行的代码与逐字 stdout。

## 测试与验证

`npm test` 覆盖：

- manifest：23 张卡、8 个模块、考点卡 100 分钟 + 自测 20 分钟；
- 卡片结构：一句话、先懂概念、换个问法、主练/加练来源、英文题干、折叠标准答案、自查、合法回看链接、禁用短语；
- 完整性：23 个卡文件与 manifest 一一对应；`k1` 十题与 `e1` 18 题的结构；
- 渲染：全部 23 张卡经 Vite SSR + `Markdown.jsx` 渲染无残留字面标记；`==`、术语不破坏代码；
- 代码：全部 ` ```python ` 围栏通过 `python3 ast.parse`；`tests/snippets/*.json` 共 137 条片段用 `python3 -I` 执行并逐字比对 stdout（含空格与换行）；
- 存储：`tests/storage.test.mjs` 覆盖 storage getter 抛错、读写方法抛错与坏 JSON 降级；`tests/content.test.mjs` 覆盖陌生自评键过滤。术语弹出、键盘关闭与移动端底部气泡由浏览器验收检查（`tests/markdown.test.mjs` 覆盖术语自动标注与 SSR 渲染）。

浏览器验收（桌面 1440×900 与手机 390×844）记录见任务交付说明：总览目标卡、模块信号、卡片阅读、术语弹出与 Esc 关闭、折叠答案、代码块横向滚动、完成进度与刷新续读、自测评分与清空/保留。另用 headless Edge 验证：把 `localStorage`/`sessionStorage` 的 getter 改为抛 `SecurityError` 时站点仍正常渲染；打印为 PDF 时折叠答案随打印展开。

## 部署（Cloudflare Workers）

- GitHub 仓库：`PlutoKeating/python-final`，`main` 分支。
- Cloudflare Workers Builds 连接该仓库的 `main`：
  - 构建命令：`npm run build`（`prebuild` 自动运行 `npm test`）；
  - 部署命令：`npx wrangler deploy`。
- 自定义域与 Worker 名称写在 `wrangler.jsonc`：`python-final` → `python.milanolibrary.plutokeating.beer`。
- 本地手动部署备用命令：`npm run deploy`。

## 未验证与边界

- 站点不包含课堂签到、课件下载或作业提交功能。
- 自测题目为新编变式，不能预测真实试卷得分；答案只按“读得懂 / 起步 / 结果 / 全对”四档自评。
- 浏览器验收在 Chromium 内核桌面与移动视口中完成，未逐一覆盖 Safari、Firefox。
