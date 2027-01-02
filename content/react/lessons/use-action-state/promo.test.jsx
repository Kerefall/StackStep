const check = async (code) => { await sleep(40); return code === "STEP" ? { ok: true, discount: 15 } : { ok: false }; };
const send = async (code) => { await type(screen.getByLabelText("Промокод"), code); await click(screen.getByRole("button")); };
await test("до отправки тихо", () => {
  render(<Promo check={check} />);
  assertEqual([screen.queryByRole("alert"), screen.queryByText(/Скидка/)], [null, null]);
});
await test("ожидание и успех", async () => {
  render(<Promo check={check} />);
  await send("STEP");
  assertEqual((await screen.findByRole("button", { name: "Проверяем…" })).disabled, true);
  assert(await screen.findByText("Скидка 15%"));
  await waitFor(() => assertEqual(screen.getByRole("button", { name: "Применить" }).disabled, false));
});
await test("отказ, затем успех", async () => {
  render(<Promo check={check} />);
  await send("ABC");
  assertEqual((await screen.findByRole("alert")).textContent, "Код ABC не подходит");
  await waitFor(() => assertEqual(screen.getByRole("button").disabled, false));
  await clear(screen.getByLabelText("Промокод"));
  await send("STEP");
  assert(await screen.findByText("Скидка 15%"));
  assertEqual(screen.queryByRole("alert"), null);
});
