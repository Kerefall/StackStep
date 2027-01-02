await test("три за нажатие", async () => {
  render(<Likes />)
  await click(screen.getByRole("button", { name: "+3" }))
  assert(screen.getByText("Отметок: 3"), "после нажатия должно быть 3")
})

await test("два нажатия", async () => {
  render(<Likes />)
  await click(screen.getByRole("button", { name: "+3" }))
  await click(screen.getByRole("button", { name: "+3" }))
  assert(screen.getByText("Отметок: 6"), "после двух нажатий должно быть 6")
})
