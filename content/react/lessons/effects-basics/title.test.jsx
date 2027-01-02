await test("сначала пауза", () => {
  document.title = "";
  render(<Player track="А" />);
  assertEqual(document.title, "Пауза");
});
await test("кнопка меняет заголовок", async () => {
  render(<Player track="А" />);
  await click(screen.getByRole("button"));
  assertEqual(document.title, "▶ А");
  await click(screen.getByRole("button"));
  assertEqual(document.title, "Пауза");
});
await test("смена дорожки меняет заголовок", async () => {
  const { rerender } = render(<Player track="А" />);
  await click(screen.getByRole("button"));
  rerender(<Player track="Б" />);
  assertEqual(document.title, "▶ Б");
});
