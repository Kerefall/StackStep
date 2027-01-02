import { useEffect, useEffectEvent, useState } from "react";

export default function Countdown({ seconds, tick = 1000, onFinish }) {
  const [left, setLeft] = useState(seconds);
  const [started, setStarted] = useState(false);
  const running = started && left > 0;

  const handleTick = useEffectEvent(() => {
    setLeft(left - 1);
    if (left === 1) onFinish?.();
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => handleTick(), tick);
    return () => clearInterval(id);
  }, [running, tick]);

  function reset() {
    setStarted(false);
    setLeft(seconds);
  }

  return (
    <div>
      <p>Осталось: {left}</p>
      {left === 0 && <p>Время вышло</p>}
      {running ? (
        <button onClick={() => setStarted(false)}>Пауза</button>
      ) : (
        <button disabled={left === 0} onClick={() => setStarted(true)}>Старт</button>
      )}
      <button onClick={reset}>Сброс</button>
    </div>
  );
}

export function Preview() {
  return <Countdown seconds={5} onFinish={() => console.log("Готово")} />;
}
