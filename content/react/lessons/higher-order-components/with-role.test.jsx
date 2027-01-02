await test("с нужной ролью виден компонент", () => {
  render(<App />);
  assert(screen.getByRole("heading", { name: "Отчёт: Анна" }));
});
await test("чужая роль", () => {
  render(<AdminReport title="Отчёт" user={{ name: "Ян", role: "guest" }} />);
  assert(screen.getByText("Нет доступа"));
  assertEqual(screen.queryByRole("heading"), null);
});
await test("без пользователя", () => {
  render(<AdminReport title="Отчёт" />);
  assert(screen.getByText("Нет доступа"));
});
await test("работает с другим компонентом и ролью", () => {
  const Note = withRole(({ text }) => <em>{text}</em>, "editor");
  render(<Note text="черновик" user={{ role: "editor" }} />);
  assert(screen.getByText("черновик"));
});
