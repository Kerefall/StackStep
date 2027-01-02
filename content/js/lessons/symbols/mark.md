Напишите функции `markSeen(obj)` и `isSeen(obj)`. Первая помечает объект, вторая возвращает `true`, если он помечен. Метка не должна появляться в `Object.keys` и JSON и мешать полю с именем `seen`.

```js
const item = { seen: 'нет' };
markSeen(item);
isSeen(item) // → true
isSeen({}) // → false
JSON.stringify(item) // → '{"seen":"нет"}'
```
