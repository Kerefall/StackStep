import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  function toggleTheme() {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }

  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  );
}

function useTheme() {
  const value = useContext(ThemeContext);
  if (value === null) throw new Error("useTheme нужен внутри ThemeProvider");
  return value;
}

function ThemeButton() {
  const { toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Сменить тему</button>;
}

function Status() {
  const { theme } = useTheme();
  return <p>Тема: {theme === "light" ? "светлая" : "тёмная"}</p>;
}

export default function App() {
  return (
    <ThemeProvider>
      <Status />
      <ThemeButton />
    </ThemeProvider>
  );
}
