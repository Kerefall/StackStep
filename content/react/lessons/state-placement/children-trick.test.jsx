await test("подвал не вызывается при вводе", async () => {
  render(<Page />);
  const before = stats.footer;
  await type(screen.getByLabelText("Имя"), "Анна");
  assert(screen.getByText("Привет, Анна!"));
  assertEqual(stats.footer, before);
});
await test("подвал на странице", () => {
  render(<Page />);
  assert(screen.getByText("Подвал"));
});
await test("Hello работает отдельно", async () => {
  render(<Hello />);
  await type(screen.getByLabelText("Имя"), "Я");
  assert(screen.getByText("Привет, Я!"));
});
