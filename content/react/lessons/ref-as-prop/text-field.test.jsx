await test("TextField передаёт ref и props", () => {
  const ref = { current: null };
  render(<TextField label="Город" ref={ref} placeholder="Омск" />);
  assert(ref.current === screen.getByLabelText("Город"), "в ref должен быть input");
  assertEqual(ref.current.getAttribute("placeholder"), "Омск");
});
await test("пустой логин получает фокус", async () => {
  const onLogin = mockFn();
  render(<LoginForm onLogin={onLogin} />);
  await click(screen.getByRole("button", { name: "Войти" }));
  assert(document.activeElement === screen.getByLabelText("Логин"));
  assertEqual(onLogin.calls.length, 0);
});
await test("логин передаётся в onLogin", async () => {
  const onLogin = mockFn();
  render(<LoginForm onLogin={onLogin} />);
  await type(screen.getByLabelText("Логин"), "anna");
  await click(screen.getByRole("button", { name: "Войти" }));
  assertEqual(onLogin.calls, [["anna"]]);
});
