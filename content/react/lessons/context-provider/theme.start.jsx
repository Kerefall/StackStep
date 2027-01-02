import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  return children;
}

function useTheme() {
  return useContext(ThemeContext);
}

function ThemeButton() {
  return <button>Сменить тему</button>;
}

function Status() {
  return <p>Тема: светлая</p>;
}

export default function App() {
  return (
    <ThemeProvider>
      <Status />
      <ThemeButton />
    </ThemeProvider>
  );
}
