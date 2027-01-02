await test('значения пользователя побеждают', () => assertEqual(playerSettings({ volume: 0 }), { volume: 0, speed: 1, loop: false }));
await test('вызов без аргумента', () => assertEqual(playerSettings(), { volume: 50, speed: 1, loop: false }));
await test('каждый раз новый объект', () => {
  playerSettings().volume = 1;
  assertEqual(playerSettings().volume, 50);
});
