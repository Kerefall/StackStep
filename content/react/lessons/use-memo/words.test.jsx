const rows = () => screen.getAllByRole("listitem").map((li) => li.textContent);
await test("тема не запускает расчёт", async () => {
  const { container } = render(<Words text="да нет да" limit={5} />);
  const before = stats.runs;
  await click(screen.getByRole("button", { name: "Тема" }));
  assertEqual(container.firstElementChild.className, "dark");
  assertEqual(stats.runs, before);
});
await test("новый текст и новый лимит учитываются", () => {
  const { rerender } = render(<Words text="да нет да" limit={5} />);
  assertEqual(rows(), ["да: 2", "нет: 1"]);
  rerender(<Words text="раз два раз" limit={5} />);
  assertEqual(rows(), ["раз: 2", "два: 1"]);
  rerender(<Words text="раз два раз" limit={1} />);
  assertEqual(rows(), ["раз: 2"]);
});
