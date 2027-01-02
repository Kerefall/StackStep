let cashA = 1800;
let cashB = 3200;

const saved = cashA;
cashA = cashB;
cashB = saved;
cashA += 500;

console.log('Касса A:', cashA);
console.log('Касса B:', cashB);
