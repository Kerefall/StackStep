const card = '5536913877204821';
const hour = 9;
const minute = 5;

const hidden = '*'.repeat(card.length - 4) + card.slice(-4);
const hh = String(hour).padStart(2, '0');
const mm = String(minute).padStart(2, '0');

console.log(`Карта: ${hidden}`);
console.log(`Время: ${hh}:${mm}`);
