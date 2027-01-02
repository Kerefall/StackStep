import { lazy, Suspense, useState } from "react";

export const log = [];

function loadHelp() {
  log.push("загрузка");
  return new Promise((resolve) => {
    setTimeout(() => resolve({ default: () => <p>Нажмите Ctrl+S</p> }), 50);
  });
}

const Help = lazy(loadHelp);

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h1>Редактор</h1>
      <button onClick={() => setOpen(true)}>Справка</button>
      {open && (
        <Suspense fallback={<p>Загружаем справку…</p>}>
          <Help />
        </Suspense>
      )}
    </div>
  );
}
