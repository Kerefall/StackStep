const alerts = () => screen.queryAllByRole("alert").map((el) => el.textContent);
const fill = async (a, b) => {
  await type(screen.getByLabelText("Новый пароль"), a);
  await type(screen.getByLabelText("Повторите пароль"), b);
  await click(screen.getByRole("button", { name: "Сохранить" }));
};
await test("короткий пароль", async () => {
  const onSave = mockFn();
  render(<PasswordForm onSave={onSave} />);
  await fill("123", "123");
  await waitFor(() => assertEqual(alerts(), ["Минимум 8 символов"]));
  assertEqual(onSave.calls.length, 0);
});
await test("пароли различаются", async () => {
  render(<PasswordForm onSave={() => {}} />);
  await fill("12345678", "12345679");
  await waitFor(() => assertEqual(alerts(), ["Пароли не совпадают"]));
});
await test("всё верно", async () => {
  const onSave = mockFn();
  render(<PasswordForm onSave={onSave} />);
  await fill("12345678", "12345678");
  await waitFor(() => assertEqual(onSave.calls, [["12345678"]]));
});
