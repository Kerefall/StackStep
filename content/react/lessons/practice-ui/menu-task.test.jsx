const setup = async () => {
  const picked = [];
  const items = ["А", "Б", "В"].map((n) => ({ id: n, label: n, onSelect: () => picked.push(n) }));
  render(<ActionMenu label="Ещё" items={items} />);
  const button = screen.getByRole("button", { name: "Ещё" });
  await click(button);
  return { picked, button };
};
const focused = () => document.activeElement?.textContent;
await test("атрибуты и открытие", async () => {
  const { button } = await setup();
  assertEqual([button.getAttribute("aria-haspopup"), button.getAttribute("aria-expanded")], ["menu", "true"]);
  assert(screen.getByRole("menu"));
  assertEqual(screen.getAllByRole("menuitem").length, 3);
  assertEqual(focused(), "А");
});
await test("стрелки по кругу", async () => {
  await setup();
  await press(document.activeElement, "ArrowDown");
  assertEqual(focused(), "Б");
  await press(document.activeElement, "ArrowUp");
  await press(document.activeElement, "ArrowUp");
  assertEqual(focused(), "В");
  await press(document.activeElement, "ArrowDown");
  assertEqual(focused(), "А");
});
await test("выбор", async () => {
  const { picked, button } = await setup();
  await click(screen.getByRole("menuitem", { name: "Б" }));
  assertEqual(picked, ["Б"]);
  assertEqual(screen.queryByRole("menu"), null);
  assert(document.activeElement === button, "фокус должен вернуться на кнопку");
});
await test("Escape", async () => {
  const { picked, button } = await setup();
  await press(document.activeElement, "Escape");
  assertEqual(screen.queryByRole("menu"), null);
  assertEqual(picked, []);
  assert(document.activeElement === button);
  assertEqual(button.getAttribute("aria-expanded"), "false");
});
