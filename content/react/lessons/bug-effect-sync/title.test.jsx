await test("заголовок обновляется", async () => {
  const view = render(<Page title="Заметки" />)
  assertEqual(document.title, "Заметки — Блокнот")
  view.rerender(<Page title="Корзина" />)
  assertEqual(document.title, "Корзина — Блокнот")
})
