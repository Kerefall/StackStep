const input = () => screen.getByLabelText("Поиск");
await test("очистка возвращает фокус", async () => {
  render(<SearchBox />);
  await type(input(), "react");
  await click(screen.getByRole("button", { name: "Очистить" }));
  assertEqual(input().value, "");
  assert(document.activeElement === input(), "фокус должен быть в поле");
});
await test("кнопка «Выделить» вызывает select", async () => {
  render(<SearchBox />);
  let calls = 0;
  input().select = () => { calls++; };
  await click(screen.getByRole("button", { name: "Выделить" }));
  assertEqual(calls, 1);
});
