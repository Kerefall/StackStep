import { useState } from "react";

export default function Search({ items }) {
  const [query, setQuery] = useState("");
  const found = items.filter((item) => item.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <label>
        Поиск <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p>Найдено: {found.length}</p>
      <ul>
        {found.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

const sample = ["Python", "JavaScript", "React"];

export function Preview() {
  return <Search items={sample} />;
}
