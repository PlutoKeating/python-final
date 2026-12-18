import React from 'react';
import { MODULES } from './manifest.js';

export default function App() {
  return (
    <main className="final-overview">
      <span className="eyebrow">Python · 考前 3 小时</span>
      <h1 className="final-h1">100 分钟学概念、练英文题，20 分钟自测</h1>
      {MODULES.map((m) => (
        <section key={m.id} className="final-module">
          <h2 className="final-h2">{m.name}</h2>
          <p>{m.signal}</p>
        </section>
      ))}
    </main>
  );
}
