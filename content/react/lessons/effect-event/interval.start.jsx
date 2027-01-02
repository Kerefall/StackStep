import { useEffect, useState } from "react";

export default function Reminder({ delay, onRemind }) {
  const [text, setText] = useState("Перерыв");

  useEffect(() => {
    const id = setInterval(() => onRemind(text), delay);
    return () => clearInterval(id);
  }, [delay, onRemind, text]);

  return (
    <label>
      Текст <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export function Preview() {
  return <Reminder delay={3000} onRemind={(text) => console.log(text)} />;
}
