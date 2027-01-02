const goods = [{ id: 1, title: "Чай" }, { id: 2, title: "Чашка" }, { id: 3, title: "Кофе" }];
await test("поиск не вызывает оставшиеся карточки", async () => {
  render(<Favorites products={goods} />);
  rendered.length = 0;
  await type(screen.getByLabelText("Поиск"), "ча");
  assertEqual(screen.getAllByRole("listitem").map((li) => li.textContent), ["Чай", "Чашка"]);
  assertEqual(rendered, []);
});
await test("отметка вызывает одну карточку", async () => {
  render(<Favorites products={goods} />);
  rendered.length = 0;
  await click(screen.getByRole("button", { name: "Кофе" }));
  assertEqual(rendered, ["Кофе"]);
  assertEqual(screen.getByRole("button", { name: "Кофе" }).getAttribute("aria-pressed"), "true");
  assert(screen.getByText("В избранном: 1"));
});
await test("несколько отметок и снятие", async () => {
  render(<Favorites products={goods} />);
  await click(screen.getByRole("button", { name: "Чай" }));
  await click(screen.getByRole("button", { name: "Кофе" }));
  await click(screen.getByRole("button", { name: "Чай" }));
  assert(screen.getByText("В избранном: 1"));
  assertEqual(screen.getByRole("button", { name: "Чай" }).getAttribute("aria-pressed"), "false");
});
