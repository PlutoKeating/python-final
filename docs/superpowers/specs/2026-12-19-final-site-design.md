# Python 期末冲刺站设计

2026-12-19 · 课程：Python · 生物医学工程班（雨课堂 classroom 33501790）

## 1. 目标与成功标准

面向考前约 3 小时、能集中注意力约 2 小时的学生。学完整个站点后，学生坐在考场翻开英文试卷时：

- 100% 的题读得懂在问什么；
- 90% 的题有思路，能下笔写步骤，拿到基本步骤分；
- 80% 的题能得到所求结果（不一定全对）；
- 至少 70% 的题有把握全得分。

站点把这四项落到十题闭卷自测的四档自评上：读懂题意 10 题、写出第一步 9 题、得到结果 8 题、有把握全对 7 题。

学生零基础也能进入：每张卡先给最少必要的概念、规则和例子，再看题。

## 2. 考点证据与口径

优先级（用户确认）：**handout > mock > 讲评 > 作业**。

| 优先级 | 材料 | 用途 |
|---|---|---|
| 1 | `exam-prep/Python_Review_Handout_2026.pdf` | 6 章知识摘要、6 套分章题库（每章 20 选择 + 10 填空 + 10 判断 + 5 程序填空）、18 题简答参考答案。考点清单的第一依据。 |
| 2 | `mock-exam/Python_Mock_Final_EN.pdf` 与答案 | 卷面结构、题型和措辞的模板，41 题 / 100 分 / 120 分钟：选择 20×2、填空 5×2、判断 10×1、简答 4×5、程序填空 2×5 空×2。 |
| 3 | `exercises/exercise-01..06/answers` | 作业讲评；英文表述、判分要点的第二依据。 |
| 4 | `exercises/exercise-01..06` | 作业题目；练习变式的来源。 |

规则：

- 一个知识点要在上述材料之一出现才进站；只在 `exam-prep/review-materials` 代码演示里的零碎写法不进站。
- 一个知识点出现时按整个考点家族讲全（例如切片讲 `[i]`、`[a:b]`、`[a:b:step]`、负下标、负步长、越界与复制语义），不局限于原题考到的那一条。
- 练习用真题/作业题改写或同考点变式，不用原题堆量。每道练习标出来源（如 `Handout Ch2 I.15 改编`、`Mock Q24 改编`、`Ex2 Q4 改编`）。

## 3. 学习路线（100 分钟考点卡 + 20 分钟自测）

模块按“先懂基础，再看题目”的顺序排列。分钟数是建议预算，含阅读、主练和核对。

| # | 模块 | 卡 | 分钟 | 覆盖 |
|---|---|---|---:|---|
| 01 | A · 程序、值与运算符 | `a1` 计算机、程序与 Python 运行 | 4 | 硬件与软件、程序、Python 特点、解释执行/bytecode/PVM、IDE vs 编辑器、程序设计六步 |
| | | `a2` 运算符与表达式 | 5 | 算术、优先级与结合性、`// % **`、复合赋值、比较、逻辑、成员、身份、位运算 `& | ^ ~`、真值 |
| | | `a3` 变量、基本类型与转换 | 5 | 语句/表达式/注释/续行/缩进、变量与命名规则、PEP 8、`int/float/str/bool`、`type()`、`int()/float()/str()` 与错误、多重赋值与交换 |
| | | `a4` 输入、输出与格式化 | 4 | `input()` 返回字符串、`print` 逗号/`sep`/`end`、`\n`、f-string、`:.2f`、补零 |
| 02 | D · 序列与容器 | `d1` 字符串 str | 5 | 索引、切片、不可变、`+ * len in`、`split/join/upper/lower/strip/replace/find/count/isdigit` |
| | | `d2` 列表 list 与元组 tuple | 6 | 索引与切片全家族、可变性、列表方法与 `del`、`sorted`/`sort`、嵌套、元组不可变、`+`/`*` |
| | | `d3` 集合 set 与字典 dict | 5 | 集合去重/无序/`set()`、集合运算与 `add/remove/discard/clear`、字典读写/`get`/`keys`/`values`/`items`/`del`/`in`/`len`/遍历 |
| | | `d4` 别名、相等与函数传参 | 4 | `==` vs `is`、别名与复制、可变对象在函数内被修改 vs 重新绑定、不可变类型 |
| 03 | C · 控制流 | `c1` 分支与真值 | 4 | 三种控制结构、`if/elif/else` 语法与执行顺序、嵌套、真假值、边界 |
| | | `c2` 循环 for / while 与 range | 5 | `range` 三种形式、计数/累加/建列表模式、哨兵循环、嵌套循环、`print(range(5))` |
| | | `c3` break / continue / pass | 3 | 三者语义与适用场景、只作用于最内层循环、嵌套输出预测 |
| | | `c4` 算法、流程图与伪代码 | 3 | 算法定义、程序设计步骤、流程图四种形状、伪代码、测试与调试 |
| 04 | F · 函数与模块 | `f1` 函数定义、调用与返回 | 4 | `def`、形参/实参、接口、`return`/`None`、提前返回、函数命名规则 |
| | | `f2` 参数传递 | 4 | 位置/关键字/默认参数、顺序规则、`TypeError`、可变对象传参、返回多个值（元组） |
| | | `f3` 作用域、lambda 与递归 | 5 | 局部/全局、遮蔽、`global`、`NameError`、lambda 限制、递归基例与 `RecursionError` |
| | | `f4` 模块与导入 | 4 | 模块、`import`/`from`/`as`/`*`、导入时执行顶层代码、`__main__` 保护、模块的好处 |
| 05 | I · 文件读写 | `i1` 路径与打开模式 | 4 | 路径三部分、绝对/相对路径、`.`/`..`、`open()`、`r/w/a/x/+`、默认模式、错误 |
| | | `i2` 读、写、关闭与定位 | 6 | `read/readline/readlines/for line`、换行符、`write/writelines` 不自加换行、`w` 截断、`close/with`、`tell/seek`、`os.chdir/rename` |
| 06 | O · 面向对象 | `o1` 类、对象、`__init__` 与 `self` | 5 | 类与对象、创建对象、构造器、`self`、属性与方法、访问/修改、`AttributeError` |
| | | `o2` 类属性与实例属性 | 4 | 定义位置、归属、共享、类名访问、同名赋值遮蔽、计数器案例 |
| | | `o3` 继承、`super()` 与重写 | 5 | 继承语法、父类/子类、继承属性方法、重写、`super().__init__`/`super().method()`、多态 |
| 07 | E · 卷面与简答 | `e1` 简答 20 分：18 题英文要点 | 6 | 卷面结构与时间分配；handout 18 道简答的英文要点卡片，与 mock 36–39、作业简答对齐 |
| 08 | K · 闭卷自测 | `k1` 十题闭卷自测 | 20 | 4 选择 + 2 填空 + 2 判断 + 1 简答 + 1 程序填空；2 分钟读题、14 分钟作答、4 分钟核对 |

合计：考点卡 100 分钟，自测 20 分钟，留 60 分钟休息与考前准备。

## 4. 卡片版式（沿用 DiscreteMaths /Final 的教学节奏）

每张卡（`cards/<id>.md`）：

1. `> **一句话**：` 一句话直觉，先给钩子。
2. `## 先懂概念`：最少必要的定义、规则、对比表和最小例子；可以出现 `**换个问法**`，用一个条件变化的小问题检验理解并给出理由。
3. `## 动笔练习`：`### 例 1 · <来源>`（主练）+ 1–2 道 `### 例 2/3 · <来源>`（加练）。英文题干保留原文措辞，代码用 ` ```python ` 围栏；随后依次是 `**题意**`、`**思路**`、`<details><summary>标准答案</summary>…</details>`、`**自查**`。

写作约定：

- UI 与讲解用中文；题干、标准答案、简答要点保持英文，术语首次出现时括注英文。
- 答案必须与材料的判分要点一致；代码输出示例逐条用 `python3` 实际运行核对。
- 每个概念只保留考试用得上的内容，不引入 handout/mock/作业之外的扩展语法。
- 简答卡 `e1` 用“英文题干 + 可折叠 5 条要点”的卡片列，方便口头复述自测。
- 阅读顺序即题号顺序；卡片底部有上一张/下一张与“标记已完成”。

## 5. 自测与自评

`k1` 沿用 DiscreteMaths 的结构：

- 题干先给 2 分钟读题提示、10 道题限时 14 分钟纸笔作答、4 分钟核对答案；答案折叠，并附回看卡片的链接。
- 每题下方五档自评：没读懂 / 读懂题意 / 写出第一步 / 得到结果 / 有把握全对。按独立做到的最高一步选。
- 结果区显示四档计数与目标：读懂 10、起步 9、结果 8、全对 7。自评存 `sessionStorage`，可清空。
- 题目全部是新编的同考点变式，不照搬 mock 原题。

## 6. 站点形态与技术栈

参考 `DiscreteMaths/Final` 的站点形态，做成自包含的 Vite 单页应用，放在 `python/site/`，由 Cloudflare Workers 静态资源托管。

- 技术栈：Vite 6 + React 18 + Tailwind CSS v4（只作 preflight 和构建入口，样式主体是 CSS 变量）+ react-markdown + remark-gfm + rehype-raw；无后端、无外部请求、数据全部在仓库内。
- 设计系统：复用 Causally 设计令牌（暖白底 `#f5f4ef`、单一深色操作色、alert 只给文字、浅色模式），字体随站打包（Atkinson Hyperlegible Next、Host Grotesk、Geist、Noto Sans SC 分片，均为 OFL）。
- 页面：
  - `#/` 总览：标题、成功标准四句话、继续学习 CTA、剩余分钟、8 个模块入口（信号句）、模块内卡片列表、分钟数与完成进度。
  - `#/<card>` 卡片页：顶栏（品牌、进度、总览入口）、左侧目录（移动端“目录”按钮展开）、卡片内容、底部上一张/下一张与“标记已完成”。
  - 进度存 `localStorage`（key `python.final.v1`）；路由用 hash，刷新不丢。
- Markdown 渲染：复用 `Term` 术语气泡（点击英文术语显示原词、中文、简短解释）、`markdownPreprocess` 自动标注（跳过代码围栏和行内代码）。新增一个轻量 Python 代码高亮组件 `CodeBlock`（关键字、字符串、注释、数字、函数名），只在 ` ```python ` 围栏启用，失败时回退为普通代码块。
- 词表：`terms.js` 按模块维护英文术语、中文名、一句直觉解释、别名；`glossary.js` 为每张卡选择同名词义（例如 `list` 作类型 vs 方法名），优先匹配长短语；只标注正文、题干、答案，不改动代码。
- 交互：除折叠答案和术语气泡外，不加额外动画/大教具。代码与表格做窄屏可横滑；打印时隐藏导航并展开折叠答案。

## 7. 目录结构

```
python/site/
├── index.html
├── package.json
├── vite.config.js
├── wrangler.jsonc
├── README.md                     # 站点说明、卡片与来源映射、验证与部署
├── docs/superpowers/specs/2026-12-19-final-site-design.md
├── src/
│   ├── main.jsx
│   ├── App.jsx                   # 总览、卡片阅读器、自测自评
│   ├── manifest.js               # 8 个模块、22 张考点卡 + 1 张自测、分钟
│   ├── glossary.js
│   ├── terms.js
│   ├── styles.css                # Causally 令牌 + final 样式 + 术语/代码块
│   ├── fonts/
│   └── components/
│       ├── Markdown.jsx
│       ├── markdownPreprocess.js
│       ├── Term.jsx
│       └── CodeBlock.jsx
├── cards/*.md                    # a1–a4 d1–d4 c1–c4 f1–f4 i1–i2 o1–o3 e1 k1
└── tests/*.test.mjs
```

## 8. 验证

- `npm test`（Node 原生测试）：
  - manifest：23 张卡文件齐全无多余，考点卡合计 100 分钟、自测 20 分钟，来源标注存在。
  - 卡片结构：每张卡有一句话、`## 先懂概念`、`## 动笔练习`、`### 例 1`、折叠答案、`自查`；`#/<id>` 回看链接都指向存在的卡。
  - 自测：10 个 `### NN` 题块，各有折叠答案与回看链接。
  - Markdown 渲染：每张卡用 `react-dom/server` 渲染无报错；代码围栏语言合法。
  - 词表：每条含英文、中文、解释；别名不冲突；术语不误标代码。
  - 代码：所有 ` ```python ` 片段用 `python3 -c ast.parse` 通过语法检查；`tests/snippets.json` 中的输出预测片段用 `python3` 执行并逐字比对期望输出（含空格与换行）。
- `npm run build` 产出 `dist/`；`npm run preview` 后做真实浏览器检查（桌面与手机视口、术语气泡、折叠答案、自测评分、进度续读）。
- 交付前由独立 reviewer 审查内容与代码（考点覆盖、答案正确性、无敏感信息、构建与测试证据）。

## 9. 部署

- GitHub 新仓库 `PlutoKeating/python-final`（public），本地 `python/site` 为 git 仓库，`main` 分支，作者只署 `PlutoKeating`。
- Cloudflare Workers（静态资源），使用 Workers Builds 连接该仓库的 `main`：构建命令 `npm run build`（`prebuild` 自动跑 `npm test`），部署命令 `npx wrangler deploy`。
- `wrangler.jsonc`：`name: python-final`、`assets.directory: ./dist`、自定义域 `python.milanolibrary.plutokeating.beer`。
- 上线后核对：GitHub 提交与远端一致、Workers Builds 成功、`https://python.milanolibrary.plutokeating.beer` 可访问且证书正常、页面内容与本地一致、工作区干净。

## 10. 不做的事

- 不做用户登录、后端、数据库、统计。
- 不抄录 handout 全量题库；只保留每卡 1 道主练 + 1–2 道加练和自测 10 题。
- 不纳入只在 `review-materials` 代码演示里出现、题库/试卷/作业都没有的零碎语法。
- 不加入中文版作业的翻译练习，也不复现课堂签到或课件下载。
