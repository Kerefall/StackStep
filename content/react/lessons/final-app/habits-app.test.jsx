const add = async (title) => {
  await type(screen.getByLabelText("Новая привычка"), title);
  await click(screen.getByRole("button", { name: "Добавить" }));
};
await test("пустой список и добавление", async () => {
  render(<App today={20} />);
  assert(screen.getByText("Добавьте первую привычку"));
  await add("Читать");
  assertEqual(screen.queryByText("Добавьте первую привычку"), null);
  assertEqual(screen.getByLabelText("Читать").checked, false);
  assert(screen.getByText("Сегодня: 0 из 1"));
  assertEqual(screen.getByLabelText("Новая привычка").value, "");
});
await test("отметка меняет серию и счётчик", async () => {
  render(<App today={20} />);
  await add("Читать");
  await add("Бег");
  await click(screen.getByLabelText("Бег"));
  assert(screen.getByText("Сегодня: 1 из 2"));
  assert(within(screen.getAllByRole("listitem")[1]).getByText("Серия: 1"));
  assert(within(screen.getAllByRole("listitem")[0]).getByText("Серия: 0"));
  await click(screen.getByLabelText("Бег"));
  assert(screen.getByText("Сегодня: 0 из 2"));
});
await test("список переживает перезапуск, серия растёт на следующий день", async () => {
  const first = render(<App today={20} />);
  await add("Читать");
  await click(screen.getByLabelText("Читать"));
  first.unmount();
  render(<App today={21} />);
  assertEqual(screen.getByLabelText("Читать").checked, false);
  assert(screen.getByText("Серия: 1"));
  await click(screen.getByLabelText("Читать"));
  assert(screen.getByText("Серия: 2"));
});
await test("удаление", async () => {
  render(<App today={20} />);
  await add("Читать");
  await add("Бег");
  await click(screen.getByRole("button", { name: "Удалить Читать" }));
  assertEqual(screen.getAllByRole("listitem").length, 1);
  assert(screen.getByLabelText("Бег"));
});
await test("ключи на месте", async () => {
  render(<App today={20} />);
  await add("Читать");
  await add("Бег");
  assertEqual(consoleErrors(), []);
});
