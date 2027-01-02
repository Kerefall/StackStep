const text = 'aaabccdddd';
let result = '';

let count = 0;
for (let i = 0; i < text.length; i++) {
  count++;
  if (text[i] !== text[i + 1]) {
    result += text[i] + count;
    count = 0;
  }
}

console.log(result);
console.log(`Было ${text.length}, стало ${result.length}`);
