const people = 5;
const days = 3;
const perDay = 2.5;
const bottle = 2;

const liters = people * days * perDay;
console.log('Литров:', liters);
console.log('Бутылок:', Math.ceil(liters / bottle));
