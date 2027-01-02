const billKop = 100000;
const people = 3;

const share = Math.floor(billKop / people);
const first = share + billKop % people;

console.log('Первый:', (first / 100).toFixed(2));
console.log('Второй:', (share / 100).toFixed(2));
console.log('Третий:', (share / 100).toFixed(2));
