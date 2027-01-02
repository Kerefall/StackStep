import { QueryClient as Client, QueryClientProvider as Provider } from "@tanstack/react-query";
const show = () => {
  const client = new Client({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  return render(<Provider client={client}><Todos /></Provider>);
};
const makeServer = () => {
  const db = [{ id: 1, title: "Чай", done: false }, { id: 2, title: "Хлеб", done: true }];
  const bodies = [];
  mockFetch({
    "GET /api/todos": () => db.map((t) => ({ ...t })),
    "PATCH /api/todos/1": (url, init) => {
      const body = JSON.parse(init.body);
      bodies.push(body);
      return Object.assign(db[0], body);
    },
  });
  return bodies;
};
await test("список и счётчик", async () => {
  makeServer();
  show();
  assert(screen.getByText("Загрузка…"));
  assertEqual((await screen.findByLabelText("Чай")).checked, false);
  assertEqual(screen.getByLabelText("Хлеб").checked, true);
  assert(screen.getByText("Готово: 1 из 2"));
});
await test("переключение туда и обратно", async () => {
  const bodies = makeServer();
  show();
  await click(await screen.findByLabelText("Чай"));
  assert(await screen.findByText("Готово: 2 из 2"));
  await click(screen.getByLabelText("Чай"));
  assert(await screen.findByText("Готово: 1 из 2"));
  assertEqual(bodies, [{ done: true }, { done: false }]);
});
await test("ошибка сервера", async () => {
  mockFetch({ "GET /api/todos": { status: 500, body: {} } });
  show();
  assertEqual((await screen.findByRole("alert")).textContent, "Нет связи");
});
