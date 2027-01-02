const input = '  мАРИЯ ';

const clean = input.trim().toLowerCase();
const name = clean[0].toUpperCase() + clean.slice(1);

console.log(`Здравствуйте, ${name}!`);
console.log(`Букв в имени: ${name.length}`);
