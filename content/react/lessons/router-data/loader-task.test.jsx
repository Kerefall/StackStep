import { createMemoryRouter as makeRouter, RouterProvider as Provider } from "react-router";
const open = (path) => render(<Provider router={makeRouter(routes, { initialEntries: [path] })} />);
await test("данные из загрузчика", async () => {
  open("/notes/2");
  assert(await screen.findByRole("heading", { name: "Идеи" }));
});
await test("параметр учитывается", async () => {
  open("/notes/1");
  assert(await screen.findByRole("heading", { name: "Покупки" }));
});
await test("ошибка загрузки", async () => {
  open("/notes/77");
  assertEqual((await screen.findByRole("alert")).textContent, "Заметка не найдена");
});
