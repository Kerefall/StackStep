import { useState } from "react";

function useCounter({ min = 0, max = Infinity, initial = 0 } = {}) {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount((n) => Math.min(max, n + 1)),
    decrement: () => setCount((n) => Math.max(min, n - 1)),
    reset: () => setCount(initial),
  };
}

export default function Seats() {
  const { count, increment, decrement, reset } = useCounter({ min: 1, max: 4, initial: 2 });
  return (
    <div>
      <p>Гостей: {count}</p>
      <button onClick={decrement}>−</button>
      <button onClick={increment}>+</button>
      <button onClick={reset}>Сбросить</button>
    </div>
  );
}
