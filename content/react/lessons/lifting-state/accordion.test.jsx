const open = () => screen.getAllByRole("button").filter((b) => b.getAttribute("aria-expanded") === "true").map((b) => b.textContent);
await test("сначала открыта первая", () => {
  render(<Accordion />);
  assertEqual(open(), ["Доставка"]);
  assert(screen.getByText("Один день"));
});
await test("открыта только одна", async () => {
  render(<Accordion />);
  await click(screen.getByRole("button", { name: "Возврат" }));
  assertEqual(open(), ["Возврат"]);
  assert(screen.getByText("Две недели"));
  assertEqual(screen.queryByText("Один день"), null);
});
await test("повторный клик закрывает", async () => {
  render(<Accordion />);
  await click(screen.getByRole("button", { name: "Доставка" }));
  assertEqual(open(), []);
  assertEqual(screen.queryByText("Один день"), null);
});
