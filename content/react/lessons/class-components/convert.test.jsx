await test("это функция, а не класс", () => {
  assert(!Toggle.prototype?.isReactComponent, "Toggle всё ещё класс");
});
await test("кнопка и заголовок", async () => {
  render(<Toggle label="Звук" />);
  const button = screen.getByRole("button", { name: "Звук" });
  assertEqual([button.getAttribute("aria-pressed"), document.title], ["false", "Звук: нет"]);
  await click(button);
  assertEqual([button.getAttribute("aria-pressed"), document.title], ["true", "Звук: да"]);
});
await test("новый label попадает в заголовок", () => {
  const { rerender } = render(<Toggle label="Звук" />);
  rerender(<Toggle label="Свет" />);
  assertEqual(document.title, "Свет: нет");
});
await test("очистка при удалении", () => {
  const { unmount } = render(<Toggle label="Звук" />);
  unmount();
  assertEqual(document.title, "StackStep");
});
