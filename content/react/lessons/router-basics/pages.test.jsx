import { MemoryRouter as TestRouter } from "react-router";
const open = (path) => render(<TestRouter initialEntries={[path]}><Site /></TestRouter>);
const title = () => screen.getByRole("heading", { level: 1 }).textContent;
await test("каждый адрес показывает свою страницу", () => {
  const view = open("/");
  assertEqual(title(), "Добро пожаловать");
  view.unmount();
  open("/about");
  assertEqual(title(), "О нас");
});
await test("переход по ссылкам", async () => {
  open("/");
  await click(screen.getByRole("link", { name: "О нас" }));
  assertEqual(title(), "О нас");
  await click(screen.getByRole("link", { name: "Главная" }));
  assertEqual(title(), "Добро пожаловать");
});
await test("неизвестный адрес", () => {
  open("/nope/deep");
  assertEqual(title(), "Страница не найдена");
  assert(screen.getByRole("link", { name: "Главная" }));
});
