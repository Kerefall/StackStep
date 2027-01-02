await test("имя из пропа", async () => {
  const { container } = render(<Greeting name="Мира" />)
  assertEqual(container.textContent, "Привет, Мира!")
})

await test("другое имя", async () => {
  const { container } = render(<Greeting name="Олег" />)
  assertEqual(container.textContent, "Привет, Олег!")
})
