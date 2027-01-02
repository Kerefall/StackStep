const goods = [
  { id: 1, title: "Чай", price: 300, inStock: true },
  { id: 2, title: "Кофе", price: 900, inStock: false },
  { id: 3, title: "Открытка", price: 0, inStock: true },
];
const titles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
await test("без maxPrice видны все", () => {
  render(<Catalog products={goods} />);
  assertEqual(titles(), ["Чай", "Кофе", "Открытка"]);
  assert(screen.getByText("300 ₽"));
});
await test("граница цены включается", () => {
  render(<Catalog products={goods} maxPrice={300} />);
  assertEqual(titles(), ["Чай", "Открытка"]);
});
await test("maxPrice может быть нулём", () => {
  render(<Catalog products={goods} maxPrice={0} />);
  assertEqual(titles(), ["Открытка"]);
});
await test("пометка только у отсутствующего", () => {
  render(<Catalog products={goods} />);
  assertEqual(screen.getAllByText("Нет в наличии").length, 1);
  assert(within(screen.getAllByRole("listitem")[1]).getByText("Нет в наличии"));
});
await test("пустой результат", () => {
  render(<Catalog products={[goods[1]]} maxPrice={10} />);
  assert(screen.getByText("Ничего не найдено"));
  assertEqual(screen.queryByRole("list"), null);
});
await test("ключи на месте", () => {
  render(<Catalog products={goods} />);
  assertEqual(consoleErrors(), []);
});
