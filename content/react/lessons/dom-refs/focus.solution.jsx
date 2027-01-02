import { useRef, useState } from "react";

export default function SearchBox() {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  function handleClear() {
    setQuery("");
    inputRef.current.focus();
  }

  return (
    <div>
      <label>
        Поиск{" "}
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <button onClick={handleClear}>Очистить</button>
      <button onClick={() => inputRef.current.select()}>Выделить</button>
    </div>
  );
}
