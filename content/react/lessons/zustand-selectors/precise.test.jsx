await test("заметка не обновляет значок", async () => {
  render(<App />);
  rendered.length = 0;
  await type(screen.getByLabelText("Заметка"), "а");
  assertEqual(screen.getByLabelText("Заметка").value, "а");
  assertEqual(rendered, ["NoteField"]);
});
await test("товар не обновляет заметку", async () => {
  render(<App />);
  rendered.length = 0;
  await click(screen.getByRole("button", { name: "Добавить" }));
  assert(screen.getByText("Товаров: 1"));
  assertEqual(rendered, ["Badge"]);
});
