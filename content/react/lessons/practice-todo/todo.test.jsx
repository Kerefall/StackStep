const add = async (text) => {
  await type(screen.getByLabelText("Новое дело"), text);
  await click(screen.getByRole("button", { name: "Добавить" }));
};
const count = () => screen.queryAllByRole("listitem").length;
await test("добавление", async () => {
  render(<Todo />);
  await add("  Чай ");
  await add("Хлеб");
  assertEqual(count(), 2);
  assert(screen.getByLabelText("Чай"));
  assert(screen.getByText("Осталось: 2"));
  assertEqual(screen.getByLabelText("Новое дело").value, "");
});
await test("пустое дело не добавляется", async () => {
  render(<Todo />);
  await add("   ");
  assertEqual(count(), 0);
});
await test("Enter тоже добавляет", async () => {
  render(<Todo />);
  await type(screen.getByLabelText("Новое дело"), "Чай{Enter}");
  assertEqual(count(), 1);
});
await test("отметка и счётчик", async () => {
  render(<Todo />);
  await add("Чай");
  await add("Хлеб");
  await click(screen.getByLabelText("Чай"));
  assertEqual(screen.getByLabelText("Чай").checked, true);
  assertEqual(screen.getByLabelText("Хлеб").checked, false);
  assert(screen.getByText("Осталось: 1"));
});
await test("фильтр скрывает выполненные", async () => {
  render(<Todo />);
  await add("Чай");
  await add("Хлеб");
  await click(screen.getByLabelText("Чай"));
  await click(screen.getByLabelText("Только активные"));
  assertEqual(screen.queryByLabelText("Чай"), null);
  assertEqual(count(), 1);
  await click(screen.getByLabelText("Только активные"));
  assertEqual(count(), 2);
});
await test("удаление", async () => {
  render(<Todo />);
  await add("Чай");
  await add("Хлеб");
  await click(screen.getByRole("button", { name: "Удалить Чай" }));
  assertEqual(count(), 1);
  assert(screen.getByLabelText("Хлеб"));
});
