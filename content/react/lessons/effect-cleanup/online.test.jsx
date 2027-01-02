await test("реагирует на события", () => {
  render(<NetworkStatus />);
  assert(screen.getByText("В сети"));
  fireEvent(window, "offline");
  assert(screen.getByText("Нет сети"));
  fireEvent(window, "online");
  assert(screen.getByText("В сети"));
});
await test("после удаления подписок не остаётся", () => {
  const active = [];
  const add = window.addEventListener, remove = window.removeEventListener;
  const watched = (t) => t === "online" || t === "offline";
  window.addEventListener = function (type, fn, ...rest) {
    if (watched(type)) active.push([type, fn]);
    return add.call(window, type, fn, ...rest);
  };
  window.removeEventListener = function (type, fn, ...rest) {
    const i = active.findIndex(([t, f]) => t === type && f === fn);
    if (i >= 0) active.splice(i, 1);
    return remove.call(window, type, fn, ...rest);
  };
  try {
    const { unmount } = render(<NetworkStatus />);
    assertEqual(active.map(([t]) => t).sort(), ["offline", "online"], "подписки");
    unmount();
    assertEqual(active.length, 0, "осталось подписок");
  } finally {
    window.addEventListener = add;
    window.removeEventListener = remove;
  }
});
