const a = { id: "a", text: "Имя?" }, b = { id: "b", text: "Город?" }, c = { id: "c", text: "Возраст?" };
await test("ответ переезжает вместе с вопросом", async () => {
  const { rerender } = render(<Questions items={[a, b]} />);
  await type(screen.getByLabelText("Имя?"), "Анна");
  rerender(<Questions items={[c, b, a]} />);
  assertEqual(screen.getByLabelText("Имя?").value, "Анна");
  assertEqual(screen.getByLabelText("Возраст?").value, "");
});
await test("удаление не смешивает ответы", async () => {
  const { rerender } = render(<Questions items={[a, b]} />);
  await type(screen.getByLabelText("Город?"), "Омск");
  rerender(<Questions items={[b]} />);
  assertEqual(screen.getByLabelText("Город?").value, "Омск");
});
await test("предупреждений нет", () => {
  render(<Questions items={[a, b]} />);
  assertEqual(consoleErrors(), []);
});
