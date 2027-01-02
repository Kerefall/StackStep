const sum = 2999;
const isCity = false;
const isRegular = true;

let delivery;
if (sum >= 3000) {
  delivery = 0;
} else if (isCity) {
  delivery = 200;
} else {
  delivery = 450;
}

if (isRegular && delivery > 0) {
  delivery -= 50;
}

console.log(`Доставка: ${delivery}`);
