await test("два блюда", async () => {
  render(<Menu dishes={[{ id: 1, name: "Суп" }, { id: 2, name: "Плов" }]} />)
  assertEqual(screen.getAllByRole("listitem").map(li => li.textContent), ["Суп", "Плов"])
})

await test("пустое меню", async () => {
  render(<Menu dishes={[]} />)
  assertEqual(screen.queryAllByRole("listitem").length, 0)
})
