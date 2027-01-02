Массив хорош, когда элементы равноправны. Если у данных есть названные части, нужен **объект** — набор пар «ключ: значение».

```js
const book = {
  title: 'Маршруты Алтая',
  pages: 240,
  author: { name: 'Е. Лось', city: 'Барнаул' },
};

console.log(book.title, book.pages);
console.log(book.author.city);

book.pages = 256;
book.year = 2026;
delete book.author;
console.log(JSON.stringify(book));
```

Вывод:

```text
Маршруты Алтая 240
Барнаул
{"title":"Маршруты Алтая","pages":256,"year":2026}
```

Поля читают и записывают через точку. Если поля ещё нет, присваивание его создаст. `delete` удаляет поле. Обращение к несуществующему полю не ошибка, а `undefined`.
