import { create } from "zustand";

const usePlayerStore = create((set) => ({
  track: null,
  volume: 50,
  play: (track) => set({ track }),
  changeVolume: (delta) =>
    set((state) => ({ volume: Math.min(100, Math.max(0, state.volume + delta)) })),
}));

function Playlist() {
  const play = usePlayerStore((state) => state.play);
  return ["Весна", "Лето"].map((track) => (
    <button key={track} onClick={() => play(track)}>{track}</button>
  ));
}

function NowPlaying() {
  const track = usePlayerStore((state) => state.track);
  const volume = usePlayerStore((state) => state.volume);
  const changeVolume = usePlayerStore((state) => state.changeVolume);
  return (
    <div>
      <p>{track ? `Играет: ${track}` : "Тишина"}</p>
      <p>Громкость: {volume}</p>
      <button onClick={() => changeVolume(30)}>Громче</button>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Playlist />
      <NowPlaying />
    </>
  );
}
