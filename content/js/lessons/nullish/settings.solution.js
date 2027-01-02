const volume = 0;
const name = '';
let language;

console.log(`Громкость: ${volume ?? 50}`);
console.log(`Имя: ${name || 'Гость'}`);
console.log(`Язык: ${language ?? 'ru'}`);
