const height = 4;

for (let row = 1; row <= height; row++) {
  let line = '';
  for (let col = 1; col <= row; col++) {
    line += '#';
  }
  console.log(line);
}
