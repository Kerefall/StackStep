await test("значения по умолчанию", () => {
  render(<Button>ОК</Button>);
  const b = screen.getByRole("button", { name: "ОК" });
  assertEqual(b.className, "btn btn-primary");
  assertEqual(b.getAttribute("type"), "button");
});
await test("значения можно заменить", () => {
  render(<Button variant="danger" type="submit">Удалить</Button>);
  const b = screen.getByRole("button");
  assertEqual(b.className, "btn btn-danger");
  assertEqual(b.getAttribute("type"), "submit");
});
await test("остальные props попадают на кнопку", () => {
  render(<Button disabled aria-label="Закрыть" id="close">×</Button>);
  const b = screen.getByRole("button", { name: "Закрыть" });
  assertEqual([b.id, b.disabled], ["close", true]);
});
