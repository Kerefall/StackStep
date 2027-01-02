const texts = () => screen.queryAllByRole("listitem").map((li) => li.querySelector("span").textContent);
await test("добавление в конец", async () => {
  render(<Tags />);
  await click(screen.getByRole("button", { name: "Добавить" }));
  await click(screen.getByRole("button", { name: "Добавить" }));
  assertEqual(texts(), ["react", "★ css", "тег 3", "тег 4"]);
});
await test("удаление нужного тега", async () => {
  render(<Tags />);
  await click(screen.getByRole("button", { name: "Удалить react" }));
  assertEqual(texts(), ["★ css"]);
});
await test("закрепление меняет один тег", async () => {
  render(<Tags />);
  await click(screen.getByRole("button", { name: "Закрепить react" }));
  assertEqual(texts(), ["★ react", "★ css"]);
  await click(screen.getByRole("button", { name: "Закрепить css" }));
  assertEqual(texts(), ["★ react", "css"]);
});
await test("исходные данные не изменились", async () => {
  render(<Tags />);
  await click(screen.getByRole("button", { name: "Закрепить react" }));
  await click(screen.getByRole("button", { name: "Добавить" }));
  assertEqual(startTags, [{ id: 1, text: "react", pinned: false }, { id: 2, text: "css", pinned: true }]);
});
