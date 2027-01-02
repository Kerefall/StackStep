const state = (name) => screen.getByRole("switch", { name }).getAttribute("aria-checked");
await test("начальное состояние", () => {
  render(<App />);
  assertEqual([state("Звук"), state("Темнота")], ["true", "false"]);
  assertEqual(screen.getByRole("switch", { name: "Звук" }).getAttribute("type"), "button");
});
await test("переключатели независимы", async () => {
  render(<App />);
  await click(screen.getByRole("switch", { name: "Звук" }));
  assertEqual([state("Звук"), state("Темнота")], ["false", "false"]);
  assert(screen.getByText("Звук: нет"));
  await click(screen.getByRole("switch", { name: "Темнота" }));
  assertEqual(state("Темнота"), "true");
});
await test("хук работает с любой разметкой", async () => {
  function Custom() { const s = useSwitch(); return <div tabIndex={0} {...s.switchProps}>{s.on ? "вкл" : "выкл"}</div>; }
  render(<Custom />);
  await click(screen.getByText("выкл"));
  assert(screen.getByText("вкл"));
});
