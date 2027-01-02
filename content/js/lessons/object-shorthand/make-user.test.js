await test('администратор', () => assertEqual(createUser('Ким', 'admin'), { name: 'Ким', role: 'admin', isAdmin: true }));
await test('обычный пользователь', () => assertEqual(createUser('Ян', 'user'), { name: 'Ян', role: 'user', isAdmin: false }));
