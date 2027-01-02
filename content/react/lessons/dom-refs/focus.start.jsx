import { useState } from "react";

export default function SearchBox() {
  const [query, setQuery] = useState("");

  return (
    <div>
      <label>
        Поиск <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <button onClick={() => setQuery("")}>Очистить</button>
    </div>
  );
}
