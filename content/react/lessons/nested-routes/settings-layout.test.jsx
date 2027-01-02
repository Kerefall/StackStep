import { MemoryRouter as TestRouter } from "react-router";
const open = (path) => render(<TestRouter initialEntries={[path]}><SettingsSite /></TestRouter>);
const active = () => screen.getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.textContent);
await test("начальная страница раздела", () => {
  open("/settings");
  assert(screen.getByRole("heading", { name: "Настройки" }));
  assert(screen.getByText("Ваше имя"));
  assertEqual(active(), ["Профиль"]);
});
await test("переход сохраняет рамку", async () => {
  open("/settings");
  const heading = screen.getByRole("heading");
  await click(screen.getByRole("link", { name: "Уведомления" }));
  assert(screen.getByText("Письма и push"));
  assertEqual(screen.queryByText("Ваше имя"), null);
  assert(screen.getByRole("heading") === heading, "рамка не должна создаваться заново");
  assertEqual(active(), ["Уведомления"]);
});
