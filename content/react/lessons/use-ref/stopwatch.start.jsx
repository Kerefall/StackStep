import { useRef, useState } from "react";

export default function Ticker() {
  const [ticks, setTicks] = useState(0);

  function start() {
    setInterval(() => setTicks((n) => n + 1), 20);
  }

  function stop() {}

  return (
    <div>
      <p>Тиков: {ticks}</p>
      <button onClick={start}>Старт</button>
      <button onClick={stop}>Стоп</button>
    </div>
  );
}
