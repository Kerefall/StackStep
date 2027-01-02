await test('срок не прошёл', () => {
  assertEqual(getReturnInfo('2026-02-20', 14, '2026-03-01'), { due: '2026-03-06', overdue: 0 });
});
await test('просрочка', () => {
  assertEqual(getReturnInfo('2026-02-20', 14, '2026-03-10'), { due: '2026-03-06', overdue: 4 });
});
await test('день возврата не считается просрочкой', () => {
  assertEqual(getReturnInfo('2026-05-01', 7, '2026-05-08').overdue, 0);
  assertEqual(getReturnInfo('2026-05-01', 7, '2026-05-09').overdue, 1);
});
await test('високосный год и граница года', () => {
  assertEqual(getReturnInfo('2024-02-28', 2, '2024-02-28').due, '2024-03-01');
  assertEqual(getReturnInfo('2025-12-30', 5, '2026-01-10'), { due: '2026-01-04', overdue: 6 });
});
await test('период с переводом часов', () => {
  assertEqual(getReturnInfo('2026-03-01', 60, '2026-05-01'), { due: '2026-04-30', overdue: 1 });
});
