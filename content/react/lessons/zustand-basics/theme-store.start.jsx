import { create } from "zustand";

const usePlayerStore = create((set) => ({}));

function Playlist() {
  return ["Весна", "Лето"].map((track) => <button key={track}>{track}</button>);
}

function NowPlaying() {
  return <p>Тишина</p>;
}

export default function App() {
  return (
    <>
      <Playlist />
      <NowPlaying />
    </>
  );
}
