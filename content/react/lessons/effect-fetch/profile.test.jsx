const later = (value, ms) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
await test("загрузка, затем имя", async () => {
  const load = () => later({ name: "Анна" }, 20);
  render(<Profile userId={1} loadUser={load} />);
  assert(screen.getByText("Загрузка…"));
  assert(await screen.findByRole("heading", { name: "Анна" }));
  assertEqual(screen.queryByText("Загрузка…"), null);
});
await test("ошибка", async () => {
  const load = () => Promise.reject(new Error("500"));
  render(<Profile userId={1} loadUser={load} />);
  assertEqual((await screen.findByRole("alert")).textContent, "Не удалось загрузить");
});
await test("опоздавший ответ пропущен", async () => {
  const load = (id) => id === 1 ? later({ name: "Первый" }, 80) : later({ name: "Второй" }, 10);
  const { rerender } = render(<Profile userId={1} loadUser={load} />);
  rerender(<Profile userId={2} loadUser={load} />);
  assert(await screen.findByText("Второй"));
  await act(() => sleep(120));
  assert(screen.getByText("Второй"), "на экране остался ответ прежнего запроса");
});
await test("при смене userId снова загрузка", async () => {
  const load = (id) => later({ name: "Имя " + id }, 20);
  const { rerender } = render(<Profile userId={1} loadUser={load} />);
  await screen.findByText("Имя 1");
  rerender(<Profile userId={2} loadUser={load} />);
  assert(screen.getByText("Загрузка…"));
  assert(await screen.findByText("Имя 2"));
});
