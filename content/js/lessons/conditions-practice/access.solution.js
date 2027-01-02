const isBlocked = false;
const visitsLeft = 5;
const hour = 7;

if (isBlocked) {
  console.log('Карта заблокирована');
} else if (visitsLeft === 0) {
  console.log('Пополните абонемент');
} else if (hour < 7 || hour >= 23) {
  console.log('Зал закрыт');
} else if (visitsLeft === undefined) {
  console.log('Проходите, безлимит');
} else {
  console.log(`Проходите, осталось: ${visitsLeft - 1}`);
}
