const tea = { id: 1, title: "Чай", price: 300 };
await test("редьюсер добавляет и считает", () => {
  const one = Object.freeze([Object.freeze({ ...tea, count: 1 })]);
  assertEqual(cartReducer([], { type: "added", product: tea }), [{ ...tea, count: 1 }]);
  assertEqual(cartReducer(one, { type: "added", product: tea }), [{ ...tea, count: 2 }]);
});
await test("редьюсер уменьшает и удаляет", () => {
  const two = Object.freeze([Object.freeze({ ...tea, count: 2 })]);
  const one = cartReducer(two, { type: "decreased", id: 1 });
  assertEqual(one, [{ ...tea, count: 1 }]);
  assertEqual(cartReducer(one, { type: "decreased", id: 1 }), []);
});
await test("неизвестное действие — ошибка", () => {
  let failed = false;
  try { cartReducer([], { type: "x" }); } catch { failed = true; }
  assert(failed, "нужен throw");
});
await test("кнопки меняют корзину", async () => {
  render(<Shop />);
  await click(screen.getByRole("button", { name: "В корзину: Чай" }));
  await click(screen.getByRole("button", { name: "В корзину: Чай" }));
  await click(screen.getByRole("button", { name: "В корзину: Кофе" }));
  assert(screen.getByText("Товаров: 3"));
  assert(screen.getByText("Чай × 2"));
  assert(screen.getByText("Итого: 1500 ₽"));
});
await test("убрать товар", async () => {
  render(<Shop />);
  await click(screen.getByRole("button", { name: "В корзину: Кофе" }));
  await click(screen.getByRole("button", { name: "Убрать Кофе" }));
  assertEqual(screen.queryAllByRole("listitem").length, 0);
  assert(screen.getByText("Итого: 0 ₽"));
  assert(screen.getByText("Товаров: 0"));
});
