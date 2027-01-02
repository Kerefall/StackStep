await test("+5 прибавляет пять", async () => {
  render(<Likes />);
  await click(screen.getByRole("button", { name: "+5" }));
  assert(screen.getByText("Нравится: 5"));
  await click(screen.getByRole("button", { name: "+1" }));
  assert(screen.getByText("Нравится: 6"));
});
await test("отложенные клики не теряются", async () => {
  render(<Likes />);
  const later = screen.getByRole("button", { name: "+1 позже" });
  await click(later);
  await click(later);
  await click(later);
  await waitFor(() => screen.getByText("Нравится: 3"));
});
