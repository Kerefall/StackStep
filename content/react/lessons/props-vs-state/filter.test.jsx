const list = ["Python", "JavaScript", "React"];
const rows = () => screen.queryAllByRole("listitem").map((li) => li.textContent);
await test("список не отстаёт от ввода", async () => {
  render(<Search items={list} />);
  await type(screen.getByLabelText("Поиск"), "r");
  assertEqual(rows(), ["JavaScript", "React"]);
  assert(screen.getByText("Найдено: 2"));
  await type(screen.getByLabelText("Поиск"), "E");
  assertEqual(rows(), ["React"]);
});
await test("ничего не найдено", async () => {
  render(<Search items={list} />);
  await type(screen.getByLabelText("Поиск"), "php");
  assertEqual(rows(), []);
  assert(screen.getByText("Найдено: 0"));
});
await test("новые данные видны сразу", () => {
  const { rerender } = render(<Search items={list} />);
  rerender(<Search items={["Go"]} />);
  assertEqual(rows(), ["Go"]);
  assert(screen.getByText("Найдено: 1"));
});
