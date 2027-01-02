await test("ввод не вызывает график", async () => {
  render(<Report points={[1, 5, 3]} />);
  const before = stats.calls;
  await type(screen.getByLabelText("Заметка"), "привет");
  assertEqual(screen.getByLabelText("Заметка").value, "привет");
  assertEqual(stats.calls - before, 0, "лишние вызовы Chart");
});
await test("новые данные обновляют график", () => {
  const { rerender } = render(<Report points={[1, 5]} />);
  assert(screen.getByText("Максимум: 5"));
  rerender(<Report points={[1, 9]} />);
  assert(screen.getByText("Максимум: 9"));
});
