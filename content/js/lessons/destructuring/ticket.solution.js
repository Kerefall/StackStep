const ticket = { from: 'Пермь', to: 'Казань', price: 2100 };

const { from, to: destination, seat = 'любое' } = ticket;

console.log(`${from} → ${destination}, место: ${seat}`);
