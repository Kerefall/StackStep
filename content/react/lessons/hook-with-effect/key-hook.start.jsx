import { useEffect, useState } from "react";

function useKeyPress(key, onPress) {
  // напишите хук
}

export default function Dialog() {
  const [open, setOpen] = useState(true);
  useKeyPress("Escape", () => setOpen(false));

  if (!open) return <button onClick={() => setOpen(true)}>Открыть</button>;
  return <p>Нажмите Escape, чтобы закрыть</p>;
}
