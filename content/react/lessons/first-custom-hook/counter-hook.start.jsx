import { useState } from "react";

function useCounter() {
  return { count: 0, increment() {}, decrement() {}, reset() {} };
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
