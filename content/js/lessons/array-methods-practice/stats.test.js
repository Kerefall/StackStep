await test('отбрасываются крайние оценки', () => {
  assertEqual(judgeScore([9, 7, 10, 8]), 8.5);
});
await test('оценка 10 сортируется как число', () => {
  assertEqual(judgeScore([10, 2, 9, 10]), 9.5);
});
await test('из одинаковых отбрасывается только по одной', () => {
  assertEqual(judgeScore([5, 5, 5, 5]), 5);
  assertEqual(judgeScore([1, 1, 4]), 1);
});
await test('округление до одного знака', () => {
  assertEqual(judgeScore([1, 7, 7, 8, 10]), 7.3);
});
await test('мало оценок', () => {
  assertEqual(judgeScore([7, 8]), 0);
  assertEqual(judgeScore([]), 0);
});
await test('исходный массив не изменился', () => {
  const scores = [9, 7, 10, 8];
  judgeScore(scores);
  assertEqual(scores, [9, 7, 10, 8]);
});
