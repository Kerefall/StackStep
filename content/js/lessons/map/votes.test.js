await test('голоса посчитаны', () => assertEqual([...countVotes(['Ян', 'Ия', 'Ян'])], [['Ян', 2], ['Ия', 1]]));
await test('никто не голосовал', () => assertEqual(countVotes([]).size, 0));
await test('необычное имя', () => assertEqual(countVotes(['constructor']).get('constructor'), 1));
