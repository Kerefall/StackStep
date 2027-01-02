let workDays = 0;

for (let day = 1; day <= 15; day++) {
  let action = '';
  if (day % 15 === 0) {
    action = 'полив и удобрение';
  } else if (day % 3 === 0) {
    action = 'полив';
  } else if (day % 5 === 0) {
    action = 'удобрение';
  }
  if (action === '') continue;
  workDays++;
  console.log(`${day}: ${action}`);
}

console.log(`Рабочих дней: ${workDays}`);
