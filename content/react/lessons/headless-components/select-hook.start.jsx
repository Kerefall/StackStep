import { useState } from "react";

function useSwitch(defaultOn = false) {
  return { on: defaultOn, switchProps: {} };
}

export default function App() {
  const sound = useSwitch(true);
  return (
    <div>
      <button className="pill">Звук</button>
      <button className="square">Темнота</button>
      <p>Звук: да</p>
    </div>
  );
}
