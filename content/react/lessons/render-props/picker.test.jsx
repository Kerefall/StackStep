const items = [{ id: 0, n: "Ноль" }, { id: 5, n: "Пять" }];
const ui = <Picker items={items}>{(item, on) => <span>{item.n}{on ? "!" : ""}</span>}</Picker>;
const state = () => screen.getAllByRole("button").map((b) => [b.textContent, b.getAttribute("aria-pressed")]);
await test("сначала никто не выбран", () => {
  render(ui);
  assertEqual(state(), [["Ноль", "false"], ["Пять", "false"]]);
  assertEqual(screen.getAllByRole("listitem").length, 2);
});
await test("выбор одного", async () => {
  render(ui);
  await click(screen.getByRole("button", { name: "Ноль" }));
  assertEqual(state(), [["Ноль!", "true"], ["Пять", "false"]]);
  await click(screen.getByRole("button", { name: "Пять" }));
  assertEqual(state(), [["Ноль", "false"], ["Пять!", "true"]]);
});
