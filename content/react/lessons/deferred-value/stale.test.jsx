await test("в итоге виден новый запрос", async () => {
  const { container, rerender } = render(<Results query="чай" />);
  assertEqual(container.firstElementChild.getAttribute("aria-busy"), "false");
  rerender(<Results query="кофе" />);
  assert(await screen.findByText("Результаты для: кофе"));
  await waitFor(() => assertEqual(container.firstElementChild.getAttribute("aria-busy"), "false"));
});
await test("пока список отстаёт, стоит aria-busy", async () => {
  const seen = [];
  const { container, rerender } = render(<Results query="а" />);
  const root = container.firstElementChild;
  const original = root.setAttribute;
  root.setAttribute = function (name, value) {
    if (name === "aria-busy") seen.push(String(value));
    return original.call(this, name, value);
  };
  rerender(<Results query="б" />);
  await screen.findByText("Результаты для: б");
  assertEqual(seen, ["true", "false"]);
});
