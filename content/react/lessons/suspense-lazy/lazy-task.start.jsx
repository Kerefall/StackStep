import { lazy, Suspense, useState } from "react";

export const log = [];

function loadHelp() {
  log.push("загрузка");
  return new Promise((resolve) => {
    setTimeout(() => resolve({ default: () => <p>Нажмите Ctrl+S</p> }), 50);
  });
}

export default function App() {
  return (
    <div>
      <h1>Редактор</h1>
      <button>Справка</button>
    </div>
  );
}
