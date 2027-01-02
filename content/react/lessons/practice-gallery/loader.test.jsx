const ok = (v, ms = 20) => new Promise((r) => setTimeout(() => r(v), ms));
const bad = (ms = 20) => new Promise((_, r) => setTimeout(() => r(new Error("сеть")), ms));
const show = (load) => act(async () => { render(<Gallery load={load} />); });
await test("успешная загрузка", async () => {
  const load = mockFn(() => ok(["Море", "Лес"]));
  await show(load);
  assert(screen.getByText("Загрузка…"));
  await screen.findByText("Море");
  assertEqual(screen.getAllByRole("listitem").length, 2);
  assertEqual(load.calls.length, 1);
});
await test("сбой и повтор", async () => {
  let n = 0;
  const load = mockFn(() => (++n === 1 ? bad() : ok(["Горы"])));
  await show(load);
  assertEqual((await screen.findByRole("alert")).textContent, "Сбой загрузки");
  await click(screen.getByRole("button", { name: "Повторить" }));
  assert(await screen.findByText("Горы"));
  assertEqual(screen.queryByRole("alert"), null);
  assertEqual(load.calls.length, 2);
});
await test("повтор тоже может не удаться", async () => {
  let n = 0;
  await show(() => (++n < 3 ? bad() : ok(["Река"])));
  await screen.findByRole("alert");
  await click(screen.getByRole("button", { name: "Повторить" }));
  await screen.findByText("Загрузка…");
  await screen.findByRole("alert");
  await click(screen.getByRole("button", { name: "Повторить" }));
  assert(await screen.findByText("Река"));
});
