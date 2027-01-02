const later = (value, ms = 30) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const show = (promise) => act(async () => { render(<ReviewsSection reviewsPromise={promise} />); });
await test("заголовок сразу, отзывы потом", async () => {
  await show(later([{ id: 1, text: "Отлично" }, { id: 2, text: "Неплохо" }]));
  assert(screen.getByRole("heading", { name: "Отзывы" }));
  assert(screen.getByText("Загружаем отзывы…"));
  await screen.findByText("Отлично");
  assertEqual(screen.getAllByRole("listitem").map((li) => li.textContent), ["Отлично", "Неплохо"]);
  assertEqual(screen.queryByText("Загружаем отзывы…"), null);
});
await test("пустой список", async () => {
  await show(later([]));
  assert(await screen.findByText("Отзывов нет"));
});
