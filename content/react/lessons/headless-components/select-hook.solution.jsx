import { useState } from "react";

function useSwitch(defaultOn = false) {
  const [on, setOn] = useState(defaultOn);
  return {
    on,
    switchProps: {
      type: "button",
      role: "switch",
      "aria-checked": on,
      onClick: () => setOn((value) => !value),
    },
  };
}

export default function App() {
  const sound = useSwitch(true);
  const dark = useSwitch();
  return (
    <div>
      <button className="pill" {...sound.switchProps}>Звук</button>
      <button className="square" {...dark.switchProps}>Темнота</button>
      <p>Звук: {sound.on ? "да" : "нет"}</p>
    </div>
  );
}
