await test("заметка уходит с гостем", async () => {
  render(<Guests />)
  await type(screen.getByLabelText("Заметка: Аня"), "без орехов")
  await click(screen.getByRole("button", { name: "Убрать: Аня" }))
  assertEqual(screen.getByLabelText("Заметка: Борис").value, "")
})

await test("чужая заметка остаётся", async () => {
  render(<Guests />)
  await type(screen.getByLabelText("Заметка: Борис"), "опоздает")
  await click(screen.getByRole("button", { name: "Убрать: Аня" }))
  assertEqual(screen.getByLabelText("Заметка: Борис").value, "опоздает")
})
