Звук, изображения и файлы — это последовательности байтов. Для них есть **типизированные массивы**: все элементы — числа одного вида, длина не меняется.

```js
const pixels = new Uint8Array([10, 200, 300]);
console.log(pixels.length, pixels[2]);

const samples = new Float32Array(4);
samples[9] = 1;
console.log(samples.join(' '));
```

Вывод:

```text
3 44
0 0 0 0
```

`Uint8` — целое от 0 до 255 (8 бит). Число 300 не поместилось, остался остаток от деления на 256. Запись за границу молча игнорируется. Бывают `Int16Array`, `Float64Array` и другие. `Uint8ClampedArray` вместо остатка прижимает значение к границе, он используется для картинок.

Сами байты лежат в `ArrayBuffer`, а массив — лишь способ на них смотреть. Два массива могут видеть одну память:

```js
const buffer = new ArrayBuffer(4);
const bytes = new Uint8Array(buffer);
const numbers = new Uint16Array(buffer);
bytes.fill(255);
console.log(numbers.length, numbers[0]);
```

Вывод:

```text
2 65535
```

`map`, `slice` и `for...of` работают, `push` и `splice` — нет.
