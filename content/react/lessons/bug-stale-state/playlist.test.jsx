await test("песня появляется", async () => {
  render(<Playlist />)
  await click(screen.getByRole("button", { name: "Добавить" }))
  assertEqual(screen.getAllByRole("listitem").length, 2)
})

await test("две песни подряд", async () => {
  render(<Playlist />)
  await click(screen.getByRole("button", { name: "Добавить" }))
  await click(screen.getByRole("button", { name: "Добавить" }))
  assertEqual(screen.getAllByRole("listitem").map(li => li.textContent), ["Вступление", "Песня 1", "Песня 2"])
})
