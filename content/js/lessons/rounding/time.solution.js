const totalSeconds = 10000;

const hours = Math.floor(totalSeconds / 3600);
const minutes = Math.floor((totalSeconds % 3600) / 60);
const seconds = totalSeconds % 60;

console.log('Часов:', hours);
console.log('Минут:', minutes);
console.log('Секунд:', seconds);
