await test("новый собеседник — пустое поле", async () => {
  render(<Messenger />);
  await type(screen.getByRole("textbox"), "Привет, Аня");
  await click(screen.getByRole("button", { name: "Борис" }));
  assertEqual(screen.getByRole("textbox").value, "");
  assert(screen.getByLabelText(/Борис/));
});
await test("повторный клик по тому же не стирает текст", async () => {
  render(<Messenger />);
  await type(screen.getByRole("textbox"), "Привет");
  await click(screen.getByRole("button", { name: "Анна" }));
  assertEqual(screen.getByRole("textbox").value, "Привет");
});
