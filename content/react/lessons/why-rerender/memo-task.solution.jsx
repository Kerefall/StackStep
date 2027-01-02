import { memo, useState } from "react";

export const stats = { calls: 0 };

const chartOptions = { label: "Максимум" };

const Chart = memo(function Chart({ points, options }) {
  stats.calls++;
  return <p>{options.label}: {Math.max(...points)}</p>;
});

export default function Report({ points }) {
  const [note, setNote] = useState("");
  return (
    <div>
      <label>
        Заметка <input value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <Chart points={points} options={chartOptions} />
    </div>
  );
}

const sample = [3, 8, 5];

export function Preview() {
  return <Report points={sample} />;
}
