await test("переключение туда и обратно", async () => {
  render(<App />);
  assert(screen.getByText("Тема: светлая"));
  await click(screen.getByRole("button", { name: "Сменить тему" }));
  assert(screen.getByText("Тема: тёмная"));
  await click(screen.getByRole("button", { name: "Сменить тему" }));
  assert(screen.getByText("Тема: светлая"));
});
await test("поставщик передаёт тему любому содержимому", () => {
  render(<ThemeProvider><Status /><Status /></ThemeProvider>);
  assertEqual(screen.getAllByText("Тема: светлая").length, 2);
});
await test("вне поставщика useTheme бросает ошибку", () => {
  let message = null;
  function Probe() {
    try { useTheme(); } catch (error) { message = error.message; }
    return null;
  }
  render(<Probe />);
  assert(message !== null, "ожидалась ошибка");
});
