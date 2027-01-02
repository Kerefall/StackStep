const later = (value, ms = 10) => new Promise(r => setTimeout(r, ms, value))

await test("книги показаны", async () => {
  render(<Books loadBooks={() => later(["Идиот", "Обломов"])} />)
  await sleep(20)
  assertEqual(screen.getAllByRole("listitem").length, 2)
})

await test("пустая библиотека", async () => {
  render(<Books loadBooks={() => later([])} />)
  await sleep(20)
  assertEqual(screen.queryAllByRole("listitem").length, 0)
})
