import { useState } from "react";

export const initialSettings = {
  theme: "light",
  notifications: { sound: true, email: true },
};

export default function Settings() {
  const [settings, setSettings] = useState(initialSettings);

  function toggleTheme() {
    settings.theme = settings.theme === "light" ? "dark" : "light";
    setSettings(settings);
  }

  function toggleSound() {
    settings.notifications.sound = !settings.notifications.sound;
    setSettings(settings);
  }

  const { sound, email } = settings.notifications;
  return (
    <div>
      <p>Тема: {settings.theme}</p>
      <p>Звук: {sound ? "да" : "нет"}</p>
      <p>Письма: {email ? "да" : "нет"}</p>
      <button onClick={toggleTheme}>Сменить тему</button>
      <button onClick={toggleSound}>Звук</button>
    </div>
  );
}
