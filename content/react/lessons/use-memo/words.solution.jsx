import { useMemo, useState } from "react";

export const stats = { runs: 0 };

function topWords(text, limit) {
  stats.runs++;
  const counts = new Map();
  for (const word of text.toLowerCase().split(/\s+/).filter(Boolean)) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts].toSorted((a, b) => b[1] - a[1]).slice(0, limit);
}

export default function Words({ text, limit }) {
  const [dark, setDark] = useState(false);
  const words = useMemo(() => topWords(text, limit), [text, limit]);

  return (
    <div className={dark ? "dark" : "light"}>
      <button onClick={() => setDark(!dark)}>Тема</button>
      <ul>
        {words.map(([word, count]) => <li key={word}>{word}: {count}</li>)}
      </ul>
    </div>
  );
}

export function Preview() {
  return <Words text="да нет да да нет" limit={2} />;
}
