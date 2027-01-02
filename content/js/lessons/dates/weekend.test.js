await test('воскресенье и суббота', () => {
  assertEqual(isWeekend('2026-03-15'), true);
  assertEqual(isWeekend('2026-03-14'), true);
});
await test('будни', () => {
  assertEqual(isWeekend('2026-03-16'), false);
  assertEqual(isWeekend('2026-03-13'), false);
});
