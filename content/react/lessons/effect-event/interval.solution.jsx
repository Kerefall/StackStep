import { useEffect, useEffectEvent, useState } from "react";

export default function Reminder({ delay, onRemind }) {
  const [text, setText] = useState("Перерыв");

  const remind = useEffectEvent(() => onRemind(text));

  useEffect(() => {
    const id = setInterval(() => remind(), delay);
    return () => clearInterval(id);
  }, [delay]);

  return (
    <label>
      Текст <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export function Preview() {
  return <Reminder delay={3000} onRemind={(text) => console.log(text)} />;
}
