const field = () => screen.getByLabelText("Комментарий");
const box = () => screen.getByLabelText("Согласен с правилами");
const button = () => screen.getByRole("button", { name: "Отправить" });
await test("счётчик уменьшается", async () => {
  render(<Comment />);
  await type(field(), "Привет");
  assertEqual(field().value, "Привет");
  assert(screen.getByText("Осталось: 14"));
});
await test("нужны текст и согласие", async () => {
  render(<Comment />);
  assertEqual(button().disabled, true);
  await type(field(), "Да");
  assertEqual(button().disabled, true, "без флажка");
  await click(box());
  assertEqual(button().disabled, false);
  await click(box());
  assertEqual(button().disabled, true, "флажок снят");
});
await test("одних пробелов мало", async () => {
  render(<Comment />);
  await click(box());
  await type(field(), "   ");
  assertEqual(button().disabled, true);
});
await test("граница в 20 символов", async () => {
  render(<Comment />);
  await click(box());
  await type(field(), "12345678901234567890");
  assertEqual(button().disabled, false);
  await type(field(), "1");
  assertEqual(button().disabled, true);
  assert(screen.getByText("Осталось: -1"));
});
