function averageAge(people) {
  let sum = 0;
  let count = 0;
  for (const { age } of people) {
    if (age) {
      sum += age;
    }
    count++;
  }
  return sum / count;
}
