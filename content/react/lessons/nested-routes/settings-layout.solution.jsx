import { MemoryRouter, NavLink, Outlet, Route, Routes } from "react-router";

function SettingsLayout() {
  return (
    <section>
      <h1>Настройки</h1>
      <nav>
        <NavLink to="/settings" end>Профиль</NavLink>{" "}
        <NavLink to="/settings/alerts">Уведомления</NavLink>
      </nav>
      <Outlet />
    </section>
  );
}

export default function SettingsSite() {
  return (
    <Routes>
      <Route path="/settings" element={<SettingsLayout />}>
        <Route index element={<p>Ваше имя</p>} />
        <Route path="alerts" element={<p>Письма и push</p>} />
      </Route>
    </Routes>
  );
}

export function Preview() {
  return <MemoryRouter initialEntries={["/settings"]}><SettingsSite /></MemoryRouter>;
}
