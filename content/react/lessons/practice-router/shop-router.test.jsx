import { MemoryRouter as TestRouter } from "react-router";
const open = (path, user = { name: "Анна" }) => render(<TestRouter initialEntries={[path]}><Shop user={user} /></TestRouter>);
const link = (name) => screen.getByRole("link", { name });
await test("покупка ведёт в заказы", async () => {
  open("/");
  await click(link("Чай"));
  assert(screen.getByRole("heading", { name: "Чай" }));
  await click(screen.getByRole("button", { name: "Купить" }));
  await waitFor(() => assertEqual(screen.getAllByRole("listitem").map((li) => li.textContent), ["Чай"]));
});
await test("заказы накапливаются", async () => {
  open("/");
  for (const name of ["Чай", "Кофе", "Чай"]) {
    await click(link("Каталог"));
    await click(link(name));
    await click(screen.getByRole("button", { name: "Купить" }));
  }
  await waitFor(() => assertEqual(screen.getAllByRole("listitem").map((li) => li.textContent), ["Чай", "Кофе", "Чай"]));
});
await test("гостя отправляют на вход", async () => {
  open("/orders", null);
  assert(await screen.findByRole("heading", { name: "Вход" }));
  assert(link("Каталог"));
});
await test("неизвестный товар", () => {
  open("/products/9");
  assert(screen.getByText("Товар не найден"));
});
