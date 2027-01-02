import { useEffect, useState } from "react";

function useStoredState(key, initial) {
  return useState(initial);
}

export default function Reader() {
  const [size, setSize] = useState(16);
  return (
    <div>
      <p style={{ fontSize: size }}>Размер: {size}</p>
      <button onClick={() => setSize((s) => s + 2)}>Крупнее</button>
    </div>
  );
}
