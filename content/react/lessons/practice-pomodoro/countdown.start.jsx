import { useEffect, useState } from "react";

export default function Countdown({ seconds, tick = 1000, onFinish }) {
  const [left, setLeft] = useState(seconds);

  return (
    <div>
      <p>Осталось: {left}</p>
      <button>Старт</button>
      <button>Сброс</button>
    </div>
  );
}

export function Preview() {
  return <Countdown seconds={5} onFinish={() => console.log("Готово")} />;
}
