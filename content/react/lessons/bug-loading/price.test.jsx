await test("цена меняется вместе с товаром", async () => {
  const load = async id => id * 100
  const view = render(<Shop id={1} loadPrice={load} />)
  await waitFor(() => screen.getByText("Цена: 100"))
  view.rerender(<Shop id={2} loadPrice={load} />)
  await waitFor(() => screen.getByText("Цена: 200"))
})
