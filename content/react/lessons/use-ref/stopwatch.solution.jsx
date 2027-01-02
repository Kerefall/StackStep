import { useRef, useState } from "react";

export default function Ticker() {
  const [ticks, setTicks] = useState(0);
  const intervalId = useRef(null);

  function start() {
    if (intervalId.current !== null) return;
    intervalId.current = setInterval(() => setTicks((n) => n + 1), 20);
  }

  function stop() {
    clearInterval(intervalId.current);
    intervalId.current = null;
  }

  return (
    <div>
      <p>Тиков: {ticks}</p>
      <button onClick={start}>Старт</button>
      <button onClick={stop}>Стоп</button>
    </div>
  );
}
