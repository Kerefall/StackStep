const word = 'Астрономия';
const vowels = 'аеёиоуыэюя';
let count = 0;
for (const char of word.toLowerCase()) {
  if (vowels.includes(char)) count++;
}

console.log(`Гласных: ${count}`);
