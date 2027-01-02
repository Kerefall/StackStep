const __e = (date, category, kop) => ({ date, category, kop });
await test('суммы и доли', () => assertEqual(buildReport([__e('2026-04-01', 'еда', 200), __e('2026-04-09', 'дом', 100), __e('2026-04-10', 'еда', 100), __e('2026-05-01', 'еда', 999)], '2026-04'), [{ category: 'еда', kop: 300, percent: 75 }, { category: 'дом', kop: 100, percent: 25 }]));
await test('равные суммы — по названию', () => assertEqual(buildReport([__e('2026-04-01', 'б', 5), __e('2026-04-01', 'а', 5)], '2026-04').map((r) => r.category), ['а', 'б']));
await test('округление доли', () => assertEqual(buildReport([__e('2026-04-01', 'а', 2), __e('2026-04-01', 'б', 1)], '2026-04').map((r) => r.percent), [67, 33]));
await test('нет записей', () => assertEqual(buildReport([], '2026-04'), []));
