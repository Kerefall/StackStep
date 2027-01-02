const name = () => screen.getByRole("button").textContent;
await test("число растёт до ответа", async () => {
  let answer;
  render(<LikeButton initialLikes={5} sendLike={() => new Promise((r) => { answer = r; })} />);
  await click(screen.getByRole("button"));
  await waitFor(() => assertEqual(name(), "Нравится: 6"));
  await act(async () => { answer(9); });
  await waitFor(() => assertEqual(name(), "Нравится: 9"));
});
await test("ошибка возвращает прежнее", async () => {
  let fail;
  render(<LikeButton initialLikes={5} sendLike={() => new Promise((_, r) => { fail = r; })} />);
  await click(screen.getByRole("button"));
  await waitFor(() => assertEqual(name(), "Нравится: 6"));
  await act(async () => { fail(new Error("сеть")); });
  assertEqual((await screen.findByRole("alert")).textContent, "Не получилось");
  await waitFor(() => assertEqual(name(), "Нравится: 5"));
});
