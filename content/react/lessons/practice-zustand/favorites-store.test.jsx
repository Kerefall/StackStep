const pressed = (name) => screen.getByRole("button", { name }).getAttribute("aria-pressed");
const reset = () => act(() => useFavorites.setState({ ids: [] }));
await test("отметка и снятие", async () => {
  reset();
  render(<App />);
  await click(screen.getByRole("button", { name: "Чай" }));
  await click(screen.getByRole("button", { name: "Кофе" }));
  assertEqual([pressed("Чай"), pressed("Кофе")], ["true", "true"]);
  assert(screen.getByText("Избранных: 2"));
  await click(screen.getByRole("button", { name: "Чай" }));
  assertEqual([pressed("Чай"), pressed("Кофе")], ["false", "true"]);
});
await test("очистка", async () => {
  reset();
  render(<App />);
  assertEqual(screen.queryByRole("button", { name: "Очистить" }), null);
  await click(screen.getByRole("button", { name: "Кофе" }));
  await click(screen.getByRole("button", { name: "Очистить" }));
  assert(screen.getByText("Избранных: 0"));
  assertEqual(pressed("Кофе"), "false");
});
await test("сохранение в localStorage", async () => {
  reset();
  render(<App />);
  await click(screen.getByRole("button", { name: "Кофе" }));
  const saved = localStorage.getItem("favorites");
  assert(saved, "нет записи под ключом favorites");
  assertEqual(JSON.parse(saved).state.ids, [2]);
});
