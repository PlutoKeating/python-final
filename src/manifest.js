// 顺序即学习路线。分钟数含阅读概念、主练和核对答案。
export const MODULES = [
  {
    id: 'basics', code: 'A', name: '程序、值与运算符', source: 'Handout Ch1–Ch2',
    signal: '先认得程序、变量和运算符，会按优先级手算表达式，再预测代码输出。',
    cards: [
      { id: 'a1', minutes: 4, title: '计算机、程序与 Python 运行', sub: 'Hardware · interpreted · bytecode · IDE vs editor' },
      { id: 'a2', minutes: 5, title: '运算符与表达式', sub: 'Precedence · // % ** · logical · bitwise · is' },
      { id: 'a3', minutes: 5, title: '变量、基本类型与转换', sub: 'int · float · str · bool · type() · naming' },
      { id: 'a4', minutes: 4, title: '输入、输出与格式化', sub: 'input() · print(sep, end) · f-string · .2f' },
    ],
  },
  {
    id: 'data', code: 'D', name: '序列与容器', source: 'Handout Ch2',
    signal: '把 str、list、tuple、set、dict 当成不同的盒子，先记可变性，再练切片与方法。',
    cards: [
      { id: 'd1', minutes: 5, title: '字符串 str', sub: 'index · slice · split / join · upper / replace' },
      { id: 'd2', minutes: 6, title: '列表 list 与元组 tuple', sub: 'slicing · list methods · tuple · nested' },
      { id: 'd3', minutes: 5, title: '集合 set 与字典 dict', sub: 'unique · set ops · key / value · get / items' },
      { id: 'd4', minutes: 4, title: '别名、相等与函数传参', sub: 'mutable vs immutable · a is b · append vs rebind' },
    ],
  },
  {
    id: 'flow', code: 'C', name: '控制流', source: 'Handout Ch3',
    signal: '先看条件决定走哪条路，再让循环一遍遍执行；会数每一轮，就不怕读代码。',
    cards: [
      { id: 'c1', minutes: 4, title: '分支 if / elif / else 与真值', sub: 'condition · elif · truthy / falsy' },
      { id: 'c2', minutes: 5, title: '循环 for / while 与 range', sub: 'range forms · accumulator · nested loop' },
      { id: 'c3', minutes: 3, title: 'break / continue / pass', sub: 'innermost loop · skip · placeholder' },
      { id: 'c4', minutes: 3, title: '算法、流程图与伪代码', sub: 'algorithm · flow chart shapes · pseudocode' },
    ],
  },
  {
    id: 'functions', code: 'F', name: '函数与模块', source: 'Handout Ch4',
    signal: '把一段代码包成函数，学会参数怎么传、变量在哪可见、怎么复用成模块。',
    cards: [
      { id: 'f1', minutes: 4, title: '函数定义、调用与返回', sub: 'def · parameter vs argument · return / None' },
      { id: 'f2', minutes: 4, title: '参数传递：位置、关键字、默认', sub: 'positional · keyword · default · mutable argument' },
      { id: 'f3', minutes: 5, title: '作用域、lambda 与递归', sub: 'local / global · global keyword · lambda · recursion' },
      { id: 'f4', minutes: 4, title: '模块与导入', sub: 'import · from … import · as · __main__' },
    ],
  },
  {
    id: 'files', code: 'I', name: '文件读写', source: 'Handout Ch5',
    signal: '文件有路径、模式和位置；读进来是字符串，写出去要自己加换行。',
    cards: [
      { id: 'i1', minutes: 4, title: '路径与打开模式', sub: 'folder path · file name · extension · r / w / a / x' },
      { id: 'i2', minutes: 6, title: '读、写、关闭与定位', sub: 'read / readline / readlines · write · close / with · tell / seek' },
    ],
  },
  {
    id: 'oop', code: 'O', name: '面向对象', source: 'Handout Ch6',
    signal: '类像蓝图，对象按蓝图造出来；属性放数据，方法放动作，子类可以继承和改写。',
    cards: [
      { id: 'o1', minutes: 5, title: '类、对象、__init__ 与 self', sub: 'class · object · self · __init__' },
      { id: 'o2', minutes: 4, title: '类属性与实例属性', sub: 'shared vs own · Class.attr · shadowing' },
      { id: 'o3', minutes: 5, title: '继承、super() 与重写', sub: 'class Sub(Parent) · super().__init__ · override' },
    ],
  },
  {
    id: 'exam', code: 'E', name: '卷面与简答', source: 'Handout 简答 1–18',
    signal: '知道卷面每一部分要交什么，再用英文要点把 20 分简答题背成自己的话。',
    cards: [
      { id: 'e1', minutes: 6, title: '简答 20 分：18 题英文要点', sub: '18 题 · break / continue / pass · list methods · class attrs' },
    ],
  },
  {
    id: 'kit', code: 'K', name: '闭卷自测', source: 'Mock 卷面结构',
    signal: '用纸笔独立作答，再核对步骤，找出最该回看的题。',
    cards: [
      { id: 'k1', minutes: 20, title: '十题闭卷自测', sub: '选择 · 填空 · 判断 · 简答 · 程序填空' },
    ],
  },
];

export const ALL_CARDS = MODULES.flatMap((m) => m.cards.map((c, i) => ({
  ...c, moduleId: m.id, moduleName: m.name, code: m.code + (i + 1),
})));

export const minutesOf = (cards) => cards.reduce((sum, c) => sum + c.minutes, 0);
export const STORAGE_KEY = 'python.final.v1';
