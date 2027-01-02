await test("подписка", async () => {
  render(<Subscribe onClose={() => {}} />);
  assertEqual(screen.queryByRole("status"), null);
  await type(screen.getByLabelText("Почта"), "a@b.ru");
  await click(screen.getByRole("button", { name: "Подписаться" }));
  assertEqual(screen.getByRole("status").textContent, "Письмо отправлено на a@b.ru");
});
await test("закрытие", async () => {
  const onClose = mockFn();
  render(<Subscribe onClose={onClose} />);
  await click(screen.getByRole("button", { name: "Закрыть" }));
  assertEqual(onClose.calls.length, 1);
});
await test("кнопки настоящие", () => {
  render(<Subscribe onClose={() => {}} />);
  assertEqual(screen.getAllByRole("button").map((b) => b.tagName.toLowerCase()), ["button", "button"]);
});
