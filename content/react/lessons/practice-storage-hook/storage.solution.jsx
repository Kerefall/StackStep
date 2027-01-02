import { useEffect, useState } from "react";

function readStorage(key, initial) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? initial : JSON.parse(saved);
  } catch {
    return initial;
  }
}

function useStoredState(key, initial) {
  const [value, setValue] = useState(() => readStorage(key, initial));

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default function Reader() {
  const [size, setSize] = useStoredState("font", 16);
  return (
    <div>
      <p style={{ fontSize: size }}>Размер: {size}</p>
      <button onClick={() => setSize((s) => s + 2)}>Крупнее</button>
    </div>
  );
}
