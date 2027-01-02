await test("ожидание и результат", async () => {
  const save = mockFn(() => sleep(60));
  render(<SaveButton save={save} />);
  assertEqual(screen.queryByText(/Сохранено/), null);
  await click(screen.getByRole("button", { name: "Сохранить" }));
  const button = await screen.findByRole("button", { name: "Сохраняем…" });
  assertEqual(button.disabled, true);
  assert(await screen.findByText("Сохранено раз: 1"));
  await waitFor(() => assertEqual(screen.getByRole("button", { name: "Сохранить" }).disabled, false));
  assertEqual(save.calls.length, 1);
});
await test("второе сохранение", async () => {
  render(<SaveButton save={() => sleep(10)} />);
  await click(screen.getByRole("button"));
  await screen.findByText("Сохранено раз: 1");
  await waitFor(() => assertEqual(screen.getByRole("button").disabled, false));
  await click(screen.getByRole("button"));
  assert(await screen.findByText("Сохранено раз: 2"));
});
