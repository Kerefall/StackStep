await test("имя доходит до меню", () => {
  const { rerender } = render(<App user={{ name: "Анна" }} />);
  assert(screen.getByText("Вы вошли как Анна"));
  rerender(<App user={{ name: "Пётр" }} />);
  assert(screen.getByText("Вы вошли как Пётр"));
});
await test("без пользователя", () => {
  render(<App user={null} />);
  assert(screen.getByText("Вы не вошли"));
});
await test("Page берёт данные из контекста", () => {
  render(<UserContext value={{ name: "Ия" }}><Page /></UserContext>);
  assert(screen.getByText("Вы вошли как Ия"));
});
await test("без поставщика используется null", () => {
  render(<UserMenu />);
  assert(screen.getByText("Вы не вошли"));
});
