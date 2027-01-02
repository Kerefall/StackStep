await test('две подряд', () => {
  assertEqual(removeFinished([{ id: 1, done: true }, { id: 2, done: true }, { id: 3, done: false }]), [{ id: 3, done: false }]);
});
await test('все выполнены', () => {
  assertEqual(removeFinished([{ done: true }, { done: true }, { done: true }]), []);
});
await test('нечего убирать', () => {
  assertEqual(removeFinished([{ done: false }]), [{ done: false }]);
});
