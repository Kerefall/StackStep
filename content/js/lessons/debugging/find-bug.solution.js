function averageAge(people) {
  let sum = 0;
  let count = 0;
  for (const { age } of people) {
    if (age !== undefined) {
      sum += age;
      count++;
    }
  }
  return count === 0 ? 0 : sum / count;
}
