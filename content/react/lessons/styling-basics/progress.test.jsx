const bar = () => screen.getByRole("progressbar", { name: "Прогресс" });
await test("классы по умолчанию", () => {
  render(<Progress value={40} />);
  assertEqual(bar().className, "progress progress-md");
});
await test("размер и завершение", () => {
  render(<Progress value={100} size="lg" done />);
  assertEqual(bar().className, "progress progress-lg progress-done");
  assertEqual(bar().getAttribute("aria-valuenow"), "100");
});
await test("ширина полосы", () => {
  const { container, rerender } = render(<Progress value={40} />);
  assertEqual(container.querySelector(".progress-bar").style.width, "40%");
  rerender(<Progress value={0} done={false} />);
  assertEqual(container.querySelector(".progress-bar").style.width, "0%");
  assertEqual(bar().className, "progress progress-md");
});
