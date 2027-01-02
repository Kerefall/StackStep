await test("Author выводит абзац", () => {
  const { container } = render(<Author />);
  assertEqual(container.innerHTML, "<p>Автор: Анна</p>");
});
await test("автор стоит после заголовка", () => {
  render(<Article />);
  const next = screen.getByRole("heading", { level: 2 }).nextElementSibling;
  assertEqual(next?.textContent, "Автор: Анна");
});
