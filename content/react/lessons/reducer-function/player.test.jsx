const start = Object.freeze({ track: "A", playing: false, volume: 50 });
await test("toggled", () => {
  assertEqual(playerReducer(start, { type: "toggled" }), { track: "A", playing: true, volume: 50 });
});
await test("track_selected включает воспроизведение", () => {
  assertEqual(playerReducer(start, { type: "track_selected", track: "B" }), { track: "B", playing: true, volume: 50 });
});
await test("громкость в пределах", () => {
  assertEqual(playerReducer(start, { type: "volume_changed", delta: 10 }).volume, 60);
  assertEqual(playerReducer(start, { type: "volume_changed", delta: 80 }).volume, 100);
  assertEqual(playerReducer(start, { type: "volume_changed", delta: -80 }).volume, 0);
});
await test("неизвестное действие — ошибка", () => {
  let error = null;
  try { playerReducer(start, { type: "opps" }); } catch (e) { error = e; }
  assert(error instanceof Error, "нужен throw new Error(…)");
});
