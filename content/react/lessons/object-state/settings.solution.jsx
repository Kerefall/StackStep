import { useState } from "react";

export const initialSettings = {
  theme: "light",
  notifications: { sound: true, email: true },
};

export default function Settings() {
  const [settings, setSettings] = useState(initialSettings);

  function toggleTheme() {
    setSettings({
      ...settings,
      theme: settings.theme === "light" ? "dark" : "light",
    });
  }

  function toggleSound() {
    setSettings({
      ...settings,
      notifications: {
        ...settings.notifications,
        sound: !settings.notifications.sound,
      },
    });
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
