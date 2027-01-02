По сети и в файл нельзя отправить объект из памяти программы, можно отправить только байты или текст. **JSON** — распространённый текстовый формат для данных. Он похож на литералы JavaScript, но строже: ключи и строки только в двойных кавычках, нет комментариев, функций, `undefined` и запятой после последнего элемента.

```js
const order = { id: 7, items: ['чай', 'мёд'], paid: false, note: null };
const text = JSON.stringify(order);
console.log(text);
console.log(typeof text);

const restored = JSON.parse(text);
console.log(restored.items[1], restored === order);
```

Вывод:

```text
{"id":7,"items":["чай","мёд"],"paid":false,"note":null}
string
мёд false
```

`stringify` превращает значение в строку, `parse` создаёт из строки новые объекты. Если текст — не правильный JSON, `parse` завершится ошибкой `SyntaxError`. Как её обработать, узнаете в следующем уроке.
