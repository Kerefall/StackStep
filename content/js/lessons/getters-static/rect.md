Напишите класс `Rect` с конструктором `(width, height)`, геттером `area` и статическим методом `square(size)`, который возвращает `Rect` с равными сторонами.

```js
const r = new Rect(2, 5);
r.area // → 10
r.width = 3;
r.area // → 15
Rect.square(4).area // → 16
```
