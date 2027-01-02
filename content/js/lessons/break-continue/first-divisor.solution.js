const n = 91;

for (let d = 2; d <= n; d++) {
  if (n % d === 0) {
    console.log(`Делитель: ${d}`);
    break;
  }
}
