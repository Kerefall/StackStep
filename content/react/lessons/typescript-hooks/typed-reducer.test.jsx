const start = Object.freeze([Object.freeze({ id: 2, title: "Чай" }), Object.freeze({ id: 5, title: "Сок" })]);
await test("added", () => {
  assertEqual(reducer([], { type: "added", title: "А" }), [{ id: 1, title: "А" }]);
  assertEqual(reducer(start, { type: "added", title: "Б" }).at(-1), { id: 6, title: "Б" });
});
await test("renamed", () => {
  assertEqual(reducer(start, { type: "renamed", id: 2, title: "Кофе" }), [{ id: 2, title: "Кофе" }, { id: 5, title: "Сок" }]);
});
await test("removed", () => {
  assertEqual(reducer(start, { type: "removed", id: 2 }), [{ id: 5, title: "Сок" }]);
});
