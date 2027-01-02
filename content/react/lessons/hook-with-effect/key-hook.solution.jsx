import { useEffect, useState } from "react";

function useKeyPress(key, onPress) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === key) onPress();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [key, onPress]);
}

export default function Dialog() {
  const [open, setOpen] = useState(true);
  useKeyPress("Escape", () => setOpen(false));

  if (!open) return <button onClick={() => setOpen(true)}>Открыть</button>;
  return <p>Нажмите Escape, чтобы закрыть</p>;
}
