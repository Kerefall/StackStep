const Good = () => <p>Работает</p>;
const Bad = () => { throw new Error("сбой"); };
await test("без ошибок видны оба", () => {
  render(<Dashboard Left={Good} Right={Good} />);
  assertEqual(screen.getAllByText("Работает").length, 2);
  assertEqual(screen.queryByRole("alert"), null);
});
await test("падает только один виджет", () => {
  render(<Dashboard Left={Good} Right={Bad} />);
  assert(screen.getByText("Работает"));
  assert(within(screen.getByRole("alert")).getByText("Что-то пошло не так"));
});
await test("то же для левого", () => {
  render(<Dashboard Left={Bad} Right={Good} />);
  assert(screen.getByText("Работает"));
  assert(screen.getByRole("alert"));
});
await test("повтор после исправления", async () => {
  let broken = true;
  const Flaky = () => { if (broken) throw new Error("сбой"); return <p>Ожил</p>; };
  render(<ErrorBoundary><Flaky /></ErrorBoundary>);
  assert(screen.getByRole("alert"));
  broken = false;
  await click(screen.getByRole("button", { name: "Повторить" }));
  assert(screen.getByText("Ожил"));
});
