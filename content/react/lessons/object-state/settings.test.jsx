await test("тема переключается туда и обратно", async () => {
  render(<Settings />);
  const button = screen.getByRole("button", { name: "Сменить тему" });
  await click(button);
  assert(screen.getByText("Тема: dark"));
  assert(screen.getByText("Звук: да"));
  await click(button);
  assert(screen.getByText("Тема: light"));
});
await test("звук меняется, остальное сохраняется", async () => {
  render(<Settings />);
  await click(screen.getByRole("button", { name: "Сменить тему" }));
  await click(screen.getByRole("button", { name: "Звук" }));
  assert(screen.getByText("Звук: нет"));
  assert(screen.getByText("Письма: да"));
  assert(screen.getByText("Тема: dark"));
});
await test("исходный объект цел", async () => {
  render(<Settings />);
  await click(screen.getByRole("button", { name: "Сменить тему" }));
  await click(screen.getByRole("button", { name: "Звук" }));
  assertEqual(initialSettings, { theme: "light", notifications: { sound: true, email: true } });
});
