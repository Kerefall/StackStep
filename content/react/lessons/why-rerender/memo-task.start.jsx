import { useState } from "react";

export const stats = { calls: 0 };

function Chart({ points, options }) {
  stats.calls++;
  return <p>{options.label}: {Math.max(...points)}</p>;
}

export default function Report({ points }) {
  const [note, setNote] = useState("");
  return (
    <div>
      <label>
        Заметка <input value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <Chart points={points} options={{ label: "Максимум" }} />
    </div>
  );
}

const sample = [3, 8, 5];

export function Preview() {
  return <Report points={sample} />;
}
