const start = 50000;
const goal = 70000;

let sum = start;
let years = 0;

while (sum < goal) {
  sum = Math.floor(sum * 110 / 100);
  years++;
  console.log(`Год ${years}: ${sum}`);
}

console.log(`Лет: ${years}`);
