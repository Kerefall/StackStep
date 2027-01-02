await test("подпись связана с полем", () => {
  render(<EmailField />);
  assertEqual(screen.getByLabelText("Почта").id, "email");
});
await test("нет лишней обёртки", () => {
  const { container } = render(<EmailField />);
  assertEqual([...container.children].map((el) => el.tagName.toLowerCase()), ["label", "input", "p"]);
});
await test("у подсказки класс note", () => {
  render(<EmailField />);
  assertEqual(screen.getByText("Мы не рассылаем рекламу").className, "note");
});
await test("React не ругается на атрибуты", () => {
  render(<EmailField />);
  assertEqual(consoleErrors(), []);
});
