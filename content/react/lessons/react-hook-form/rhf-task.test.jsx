const alerts = () => screen.queryAllByRole("alert").map((el) => el.textContent);
const send = () => click(screen.getByRole("button", { name: "Отправить" }));
await test("пустая форма", async () => {
  const onSend = mockFn();
  render(<Contact onSend={onSend} />);
  await send();
  await waitFor(() => assertEqual(alerts(), ["Введите имя", "Введите сообщение"]));
  assertEqual(onSend.calls.length, 0);
});
await test("короткое сообщение", async () => {
  render(<Contact onSend={() => {}} />);
  await type(screen.getByLabelText("Имя"), "Анна");
  await type(screen.getByLabelText("Сообщение"), "Привет");
  await send();
  await waitFor(() => assertEqual(alerts(), ["Минимум 10 символов"]));
});
await test("верные данные", async () => {
  const onSend = mockFn();
  render(<Contact onSend={onSend} />);
  await type(screen.getByLabelText("Имя"), "Анна");
  await type(screen.getByLabelText("Сообщение"), "Добрый день!");
  await send();
  await waitFor(() => assertEqual(onSend.calls.length, 1));
  assertEqual(onSend.calls[0][0], { name: "Анна", message: "Добрый день!" });
  assertEqual(alerts(), []);
});
