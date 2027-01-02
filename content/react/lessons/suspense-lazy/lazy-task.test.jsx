await test("до клика ничего не загружается", async () => {
  render(<App />);
  await act(() => sleep(20));
  assertEqual(log.length, 0);
});
await test("заглушка, затем справка", async () => {
  render(<App />);
  await click(screen.getByRole("button", { name: "Справка" }));
  assert(screen.getByText("Загружаем справку…"));
  assert(screen.getByRole("heading", { name: "Редактор" }), "заголовок должен остаться");
  assert(await screen.findByText("Нажмите Ctrl+S"));
  assertEqual(screen.queryByText("Загружаем справку…"), null);
  assertEqual(log.length, 1);
});
