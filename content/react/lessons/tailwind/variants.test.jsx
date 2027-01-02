const classes = (status) => {
  const { container, unmount } = render(<Badge status={status}>х</Badge>);
  const list = container.querySelector("span").className.split(/\s+/).sort().join(" ");
  unmount();
  return list;
};
await test("цвета по статусу", () => {
  assertEqual(classes("ok"), "bg-green-100 px-2 rounded text-green-800");
  assertEqual(classes("warn"), "bg-yellow-100 px-2 rounded text-yellow-800");
  assertEqual(classes("error"), "bg-red-100 px-2 rounded text-red-800");
});
await test("неизвестный статус", () => {
  assertEqual(classes("???"), "bg-green-100 px-2 rounded text-green-800");
});
await test("полные имена лежат в colors", () => {
  assertEqual(colors.warn.split(" ").sort(), ["bg-yellow-100", "text-yellow-800"]);
});
