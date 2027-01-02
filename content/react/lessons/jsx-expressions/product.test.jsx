await test("данные из объекта", () => {
  render(<ProductCard />);
  assert(screen.getByRole("heading", { name: "Клавиатура" }));
  assert(screen.getByText("Цена: 1200 ₽"));
  assert(screen.getByText("Со скидкой: 960 ₽"));
});
await test("другие данные дают другую разметку", () => {
  Object.assign(product, { title: "Мышь", price: 999, discount: 10 });
  render(<ProductCard />);
  assert(screen.getByRole("heading", { name: "Мышь" }));
  assert(screen.getByText("Цена: 999 ₽"));
  assert(screen.getByText("Со скидкой: 899 ₽"));
});
