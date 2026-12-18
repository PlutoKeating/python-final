import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Markdown from './components/Markdown.jsx';
import Term from './components/Term.jsx';
import { MODULES, ALL_CARDS, minutesOf, STORAGE_KEY } from './manifest.js';
import { glossary, glossaryFor } from './glossary.js';
import { getStorage, readJson, writeJson } from './storage.js';
import { labelExamples, breakSubparts, splitSelfTest, validGrades } from './content.js';

function withTerms(text, dictionary = glossary) {
  return text.split(dictionary.words).map((part, i) =>
    i % 2 ? <Term key={i} term={dictionary.lookup(part)}>{part}</Term> : part,
  );
}

// 链接铺满卡片，术语按钮独立响应点击和键盘操作。
function StudyLink({ href, className = '', label, children, ...props }) {
  return (
    <span className={className + ' study-link'}>
      <a href={href} aria-label={label} {...props} />
      {children}
    </span>
  );
}

const SOURCES = import.meta.glob('../cards/*.md', { query: '?raw', import: 'default', eager: true });

const sourceOf = (id) => {
  const raw = SOURCES[`../cards/${id}.md`] || '';
  return breakSubparts(labelExamples(raw));
};

function loadDone() {
  const value = readJson(getStorage(window, 'localStorage'), STORAGE_KEY, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

const countDone = (done) => ALL_CARDS.filter((c) => done[c.id]).length;

function useHashRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function TimeTag({ minutes }) {
  return <span className="final-time">{minutes} 分钟</span>;
}

function TopBar({ doneCount, onMenu }) {
  return (
    <header className="final-top">
      <div className="final-top-in">
        {onMenu && (
          <button type="button" className="final-menu-btn" onClick={onMenu} aria-label="打开目录">
            目录
          </button>
        )}
        <a className="final-brand" href="#/">
          Python · 期末冲刺
        </a>
        <span className="final-progress" aria-label={`已完成 ${doneCount} 张，共 ${ALL_CARDS.length} 张`}>
          <span className="final-progress-bar">
            <span style={{ width: `${(doneCount / ALL_CARDS.length) * 100}%` }} />
          </span>
          {doneCount}/{ALL_CARDS.length}
        </span>
        {onMenu && (
          <a className="final-top-link" href="#/">
            复习路线
          </a>
        )}
      </div>
    </header>
  );
}

function CardList({ module, done, currentId }) {
  return (
    <ol className="final-card-list">
      {module.cards.map((c, i) => (
        <li key={c.id}>
          <StudyLink
            label={c.title}
            href={`#/${c.id}`}
            className={'final-card-link' + (c.id === currentId ? ' current' : '')}
            aria-current={c.id === currentId ? 'page' : undefined}
          >
            <span className={'final-check' + (done[c.id] ? ' on' : '')} aria-hidden="true">
              {done[c.id] ? '✓' : `${module.code}${i + 1}`}
            </span>
            <span className="final-card-link-text">
              <span className="final-card-link-title">{withTerms(c.title)}</span>
              <span className="final-card-link-sub">{withTerms(c.sub)}</span>
            </span>
            <TimeTag minutes={c.minutes} />
          </StudyLink>
        </li>
      ))}
    </ol>
  );
}

function Overview({ done }) {
  const remaining = ALL_CARDS.filter((c) => !done[c.id]);
  const next = remaining[0] || ALL_CARDS[0];
  const ctaLabel = !remaining.length
    ? '再练一次'
    : remaining.length === ALL_CARDS.length
      ? '从零开始'
      : '继续学习';
  return (
    <main className="final-overview">
      <span className="eyebrow">Python · 考前 3 小时</span>
      <h1 className="final-h1">100 分钟学概念、练英文题，20 分钟自测</h1>
      <p className="final-lead">
        每张卡先用最少的话讲清概念和规则，再用英文真题变式练手：先写思路，再展开答案核对。最后 20 分钟用纸笔闭卷自测。另留 60 分钟休息和考前准备。
      </p>
      <StudyLink label={next.title} className="final-cta" href={`#/${next.id}`}>
        {ctaLabel} · {next.title} →
      </StudyLink>
      <span className="final-remaining">{remaining.length ? `剩余约 ${minutesOf(remaining)} 分钟` : '全部完成'}</span>

      <section className="final-goal" aria-label="学完后的目标">
        <p className="final-goal-lead">学完这一站，坐在考场里翻开试卷：</p>
        <div className="final-goal-grid">
          <div><strong>10 / 10</strong><span>读得懂每道题在问什么</span></div>
          <div><strong>9 / 10</strong><span>有思路，能下笔写步骤</span></div>
          <div><strong>8 / 10</strong><span>能得到题目所求的结果</span></div>
          <div><strong>7 / 10</strong><span>有把握把分拿全</span></div>
        </div>
        <p className="final-exam-facts">100 分 · 120 分钟 · 选择 20×2 / 填空 5×2 / 判断 10×1 / 简答 4×5 / 程序填空 2×10</p>
      </section>

      <section className="final-signals" aria-label="复习顺序">
        <div className="final-signal-grid">
          {MODULES.map((m, i) => (
            <StudyLink
              label={m.name}
              key={m.id}
              className="final-signal"
              href={`#/${(m.cards.find((c) => !done[c.id]) || m.cards[0]).id}`}
            >
              <span className="final-signal-ch">0{i + 1} · {minutesOf(m.cards)} 分钟</span>
              <strong>{withTerms(m.name)}</strong>
              <span className="final-signal-text">{withTerms(m.signal)}</span>
            </StudyLink>
          ))}
        </div>
      </section>

      {MODULES.map((m) => (
        <section key={m.id} className="final-module">
          <div className="final-module-head">
            <h2 className="final-h2">{withTerms(m.name)}</h2>
            <span className="final-module-meta">
              {m.source} · {minutesOf(m.cards)} 分钟 · 已完成 {m.cards.filter((c) => done[c.id]).length}/{m.cards.length}
            </span>
          </div>
          <CardList module={m} done={done} />
        </section>
      ))}
    </main>
  );
}

const GRADES = ['没读懂', '读懂题意', '写出第一步', '得到结果', '有把握全对'];

function SelfTest({ source }) {
  const { intro, questions } = splitSelfTest(source);
  const key = STORAGE_KEY + '.quiz';
  const [grades, setGrades] = useState(() =>
    validGrades(readJson(getStorage(window, 'sessionStorage'), key, {}), questions.length),
  );
  function save(next) {
    writeJson(getStorage(window, 'sessionStorage'), key, next);
    setGrades(next);
  }
  const marks = Object.values(grades);
  return (
    <>
      <Markdown source={intro} glossary={glossaryFor('k1')} />
      {questions.map((question, i) => (
        <section key={i}>
          <Markdown source={question} glossary={glossaryFor('k1')} />
          <fieldset className="final-grades">
            <legend>第 {i + 1} 题自评</legend>
            {GRADES.map((label, grade) => (
              <button
                key={label}
                type="button"
                aria-pressed={grades[i] === grade}
                onClick={() => save({ ...grades, [i]: grade })}
              >
                {label}
              </button>
            ))}
          </fieldset>
        </section>
      ))}
      <section className="final-results" aria-live="polite">
        <h2 className="final-h2">已自评 {marks.length} / {questions.length} 题</h2>
        <p>写出结果也算读懂和动笔。目标只用来检查这十题。</p>
        {GRADES.slice(1).map((label, i) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{marks.filter((grade) => grade > i).length} 题</strong>
            <span>目标 {10 - i} 题</span>
          </div>
        ))}
        {marks.length > 0 && <button type="button" onClick={() => save({})}>清空自评</button>}
      </section>
    </>
  );
}

function CardView({ card, done, toggleDone }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const index = ALL_CARDS.findIndex((c) => c.id === card.id);
  const prev = ALL_CARDS[index - 1];
  const next = ALL_CARDS[index + 1];
  const source = sourceOf(card.id);

  useEffect(() => {
    setMenuOpen(false);
    document.querySelector('.final-side .final-card-link.current')?.scrollIntoView({ block: 'nearest' });
  }, [card.id]);

  return (
    <>
      <TopBar doneCount={countDone(done)} onMenu={() => setMenuOpen((v) => !v)} />
      <div className="final-shell">
        <nav className={'final-side' + (menuOpen ? ' open' : '')} aria-label="考点目录">
          {MODULES.map((m) => (
            <div key={m.id} className="final-side-group">
              <div className="final-side-title">
                <div>{withTerms(m.name)}</div>
                <span>{m.source}</span>
              </div>
              <CardList module={m} done={done} currentId={card.id} />
            </div>
          ))}
        </nav>

        <main className="final-main">
          <div className="final-card-head">
            <span className="eyebrow">
              {card.moduleName} · {card.code} · 第 {index + 1} / {ALL_CARDS.length} 张
            </span>
            <h1 className="final-h1">{withTerms(card.title)}</h1>
            <p className="final-card-sub">
              <TimeTag minutes={card.minutes} /> {withTerms(card.sub)}
            </p>
          </div>

          <article className="final-article">
            {card.moduleId === 'kit' ? (
              <SelfTest source={source} />
            ) : (
              <Markdown key={card.id} source={source} glossary={glossaryFor(card.id)} />
            )}
          </article>

          <div className="final-foot">
            <button
              type="button"
              className={'final-done-btn' + (done[card.id] ? ' on' : '')}
              onClick={() => toggleDone(card.id)}
              aria-pressed={!!done[card.id]}
            >
              {done[card.id] ? '✓ 已完成（点击取消）' : '标记已完成'}
            </button>
            <div className="final-pager">
              {prev ? (
                <StudyLink label={prev.title} href={`#/${prev.id}`}>← {withTerms(prev.title)}</StudyLink>
              ) : (
                <a href="#/">← 复习路线</a>
              )}
              {next ? (
                <StudyLink label={next.title} href={`#/${next.id}`}>{withTerms(next.title)} →</StudyLink>
              ) : (
                <a href="#/">回到复习路线 →</a>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default function App() {
  const route = useHashRoute();
  const [done, setDone] = useState(loadDone);
  const card = useMemo(() => ALL_CARDS.find((c) => c.id === route), [route]);

  const toggleDone = useCallback((id) => {
    setDone((cur) => {
      const nextDone = { ...cur };
      if (nextDone[id]) delete nextDone[id];
      else nextDone[id] = true;
      writeJson(getStorage(window, 'localStorage'), STORAGE_KEY, nextDone);
      return nextDone;
    });
  }, []);

  useEffect(() => {
    document.title = card ? `${card.title} · Python 期末冲刺` : 'Python 期末冲刺';
  }, [card]);

  if (card) return <CardView card={card} done={done} toggleDone={toggleDone} />;
  return (
    <>
      <TopBar doneCount={countDone(done)} />
      <Overview done={done} />
    </>
  );
}
