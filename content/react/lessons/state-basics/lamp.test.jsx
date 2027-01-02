await test("сначала выключено", () => {
  render(<Lamp />);
  assert(screen.getByText("Свет выключен"));
  assert(screen.getByRole("button", { name: "Включить" }));
});
await test("включается и выключается", async () => {
  render(<Lamp />);
  await click(screen.getByRole("button"));
  assert(screen.getByText("Свет включён"));
  assert(screen.getByRole("button", { name: "Выключить" }));
  await click(screen.getByRole("button"));
  assert(screen.getByText("Свет выключен"));
});
await test("две лампы независимы", async () => {
  render(<><Lamp /><Lamp /></>);
  await click(screen.getAllByRole("button")[0]);
  assert(screen.getByText("Свет включён"));
  assert(screen.getByText("Свет выключен"));
});
