import { useState } from "react";

export default function Lamp() {
  const [on, setOn] = useState(false);
  return (
    <div>
      <p>{on ? "Свет включён" : "Свет выключен"}</p>
      <button onClick={() => setOn(!on)}>{on ? "Выключить" : "Включить"}</button>
    </div>
  );
}
