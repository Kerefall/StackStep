const alerts = () => screen.queryAllByRole("alert").map((el) => el.textContent);
const send = () => click(screen.getByRole("button", { name: "Создать" }));
await test("функция validate", () => {
  assertEqual(validate({ login: " ", password: "1234567" }), { login: "Введите логин", password: "Минимум 8 символов" });
  assertEqual(validate({ login: "a", password: "12345678" }), {});
});
await test("до отправки ошибок нет", async () => {
  render(<SignUp onSubmit={() => {}} />);
  await type(screen.getByLabelText("Пароль"), "1");
  assertEqual(alerts(), []);
  assertEqual(screen.getByLabelText("Пароль").getAttribute("aria-invalid"), "false");
});
await test("после отправки видны и исчезают при исправлении", async () => {
  const onSubmit = mockFn();
  render(<SignUp onSubmit={onSubmit} />);
  await send();
  assertEqual(alerts(), ["Введите логин", "Минимум 8 символов"]);
  assertEqual(screen.getByLabelText("Логин").getAttribute("aria-invalid"), "true");
  assertEqual(onSubmit.calls.length, 0);
  await type(screen.getByLabelText("Логин"), "anna");
  assertEqual(alerts(), ["Минимум 8 символов"]);
});
await test("верные данные отправляются", async () => {
  const onSubmit = mockFn();
  render(<SignUp onSubmit={onSubmit} />);
  await type(screen.getByLabelText("Логин"), "anna");
  await type(screen.getByLabelText("Пароль"), "12345678");
  await send();
  assertEqual(onSubmit.calls, [[{ login: "anna", password: "12345678" }]]);
});
