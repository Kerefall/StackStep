const later = (value, ms = 10) => new Promise(r => setTimeout(r, ms, value))

await test("поздний ответ не мешает", async () => {
  const load = id => new Promise(r => setTimeout(() => r({ name: "Имя " + id }), id === 1 ? 80 : 10))
  const view = render(<Profile id={1} loadUser={load} />)
  view.rerender(<Profile id={2} loadUser={load} />)
  await sleep(150)
  assert(screen.getByText("Профиль: Имя 2"), "должен остаться второй профиль")
})

await test("обычная загрузка", async () => {
  render(<Profile id={5} loadUser={id => later({ name: "Имя " + id })} />)
  await sleep(20)
  assert(screen.getByText("Профиль: Имя 5"), "имя не появилось")
})
