import { useState } from "react";

export default function Search({ items }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState(items);
  const [count, setCount] = useState(items.length);

  function handleChange(event) {
    setQuery(event.target.value);
    setFound(items.filter((item) => item.toLowerCase().includes(query.toLowerCase())));
    setCount(found.length);
  }

  return (
    <div>
      <label>
        Поиск <input value={query} onChange={handleChange} />
      </label>
      <p>Найдено: {count}</p>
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
