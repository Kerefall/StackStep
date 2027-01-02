await test('правильная дата', () => assertEqual(isValidDate('2026-07-01'), true));
await test('неправильные даты', () => {
  assertEqual(isValidDate('не дата'), false);
  assertEqual(isValidDate('2026-13-01'), false);
});
