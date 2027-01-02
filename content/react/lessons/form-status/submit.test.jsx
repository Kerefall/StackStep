await test("кнопка в форме приглашения", async () => {
  render(<Invite invite={() => sleep(50)} />);
  await click(screen.getByRole("button", { name: "Пригласить" }));
  const waiting = await screen.findByRole("button", { name: "Приглашаем…" });
  assertEqual(waiting.disabled, true);
  await waitFor(() => assertEqual(screen.getByRole("button", { name: "Пригласить" }).disabled, false));
});
await test("текст по умолчанию в другой форме", async () => {
  render(<form action={() => sleep(50)}><SubmitButton>Купить</SubmitButton></form>);
  await click(screen.getByRole("button", { name: "Купить" }));
  assert(await screen.findByRole("button", { name: "Подождите…" }));
  await screen.findByRole("button", { name: "Купить" });
});
