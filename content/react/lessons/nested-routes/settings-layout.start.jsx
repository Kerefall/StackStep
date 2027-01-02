import { MemoryRouter, NavLink, Outlet, Route, Routes } from "react-router";

function SettingsLayout() {
  return <h1>Настройки</h1>;
}

export default function SettingsSite() {
  return (
    <Routes>
      <Route path="/settings" element={<SettingsLayout />} />
    </Routes>
  );
}

export function Preview() {
  return <MemoryRouter initialEntries={["/settings"]}><SettingsSite /></MemoryRouter>;
}
