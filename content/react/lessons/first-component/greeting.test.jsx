await test("есть заголовок первого уровня", () => {
  render(<Greeting />);
  assert(screen.getByRole("heading", { level: 1 }), "нужен элемент h1");
});
await test("текст заголовка точный", () => {
  render(<Greeting />);
  assertEqual(screen.getByRole("heading").textContent, "Привет, React!");
});
