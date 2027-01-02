await test('повторные визиты', () => assertEqual(countUnique([{ user: 'a' }, { user: 'b' }, { user: 'a' }]), 2));
await test('нет визитов', () => assertEqual(countUnique([]), 0));
