await test('самое длинное', () => assertEqual(longestWord(['кот', 'жираф', 'лев']), 'жираф'));
await test('первое из равных', () => assertEqual(longestWord(['да', 'но', 'я']), 'да'));
await test('пустой массив', () => assertEqual(longestWord([]), ''));
