await test("пустая корзина без нуля", async () => {
  const { container } = render(<Cart items={[]} />)
  assertEqual(container.textContent, "КорзинаКорзина пуста")
})

await test("товары показаны", async () => {
  render(<Cart items={["чай", "мёд"]} />)
  assertEqual(screen.getAllByRole("listitem").length, 2)
  assert(screen.queryByText("Корзина пуста") === null, "надпись о пустой корзине лишняя")
})
