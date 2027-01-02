await test("вызвана только одна строка", async () => {
  render(<Tasks />);
  rendered.length = 0;
  await click(screen.getByLabelText("Хлеб"));
  assertEqual(rendered, ["Хлеб"]);
});
await test("отметки не теряются", async () => {
  render(<Tasks />);
  await click(screen.getByLabelText("Чай"));
  await click(screen.getByLabelText("Сыр"));
  await click(screen.getByLabelText("Чай"));
  assertEqual(["Чай", "Хлеб", "Сыр"].map((t) => screen.getByLabelText(t).checked), [false, false, true]);
});
