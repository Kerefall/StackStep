import { useEffect, useState } from "react";

export default function Player({ track }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    document.title = playing ? `▶ ${track}` : "Пауза";
  }, [playing, track]);

  return (
    <div>
      <p>{track}</p>
      <button onClick={() => setPlaying(!playing)}>
        {playing ? "Остановить" : "Слушать"}
      </button>
    </div>
  );
}

export function Preview() {
  return <Player track="Лунная соната" />;
}
