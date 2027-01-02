await test("список", async () => {
  mockFetch({ "GET /api/todos": [{ id: 1, title: "Чай" }] });
  assertEqual(await getTodos(), [{ id: 1, title: "Чай" }]);
});
await test("ошибка сервера", async () => {
  mockFetch({ "GET /api/todos": { status: 503, body: { message: "занят" } } });
  let message = null;
  try { await getTodos(); } catch (error) { message = error.message; }
  assertEqual(message, "Ошибка 503");
});
await test("добавление", async () => {
  let sent;
  mockFetch({ "POST /api/todos": (url, init) => { sent = init; return { id: 2, title: "Хлеб" }; } });
  assertEqual(await addTodo("Хлеб"), { id: 2, title: "Хлеб" });
  assertEqual(JSON.parse(sent.body), { title: "Хлеб" });
  assertEqual(new Headers(sent.headers).get("content-type"), "application/json");
});
