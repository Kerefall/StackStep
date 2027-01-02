const open = async (onDelete = mockFn()) => {
  const view = render(<DeleteButton onDelete={onDelete} />);
  await click(screen.getByRole("button", { name: "Удалить" }));
  return { ...view, onDelete };
};
await test("окно выведено в body", async () => {
  const { container } = await open();
  const dialog = screen.getByRole("dialog", { name: "Удалить файл?" });
  assert(dialog.parentElement === document.body, "родитель окна — body");
  assert(!container.contains(dialog));
});
await test("до клика окна нет", () => {
  render(<DeleteButton onDelete={() => {}} />);
  assertEqual(screen.queryByRole("dialog"), null);
});
await test("Да удаляет и закрывает", async () => {
  const { onDelete } = await open();
  await click(screen.getByRole("button", { name: "Да" }));
  assertEqual(onDelete.calls.length, 1);
  assertEqual(screen.queryByRole("dialog"), null);
});
await test("Отмена и Escape только закрывают", async () => {
  const { onDelete } = await open();
  await click(screen.getByRole("button", { name: "Отмена" }));
  assertEqual(screen.queryByRole("dialog"), null);
  await click(screen.getByRole("button", { name: "Удалить" }));
  fireEvent(document, "keydown", { key: "Escape" });
  assertEqual(screen.queryByRole("dialog"), null);
  assertEqual(onDelete.calls.length, 0);
});
