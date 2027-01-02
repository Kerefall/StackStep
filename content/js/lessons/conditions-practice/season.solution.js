const month = 12;

if (month < 1 || month > 12) {
  console.log('нет такого месяца');
} else if (month <= 2 || month === 12) {
  console.log('зима');
} else if (month <= 5) {
  console.log('весна');
} else if (month <= 8) {
  console.log('лето');
} else {
  console.log('осень');
}
