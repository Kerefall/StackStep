const queue = ['Ира', 'Юля'];
const served = queue.shift();
queue.push('Лев');

console.log(`Обслужен: ${served}`);
console.log(`Очередь: ${queue.join(', ')}`);
