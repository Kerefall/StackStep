Не пишите `fetch` прямо в компонентах: адреса и обработка ошибок размножатся. Вынесите их в функции:

```js
async function getJSON(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Ошибка ${response.status}`);
  return response.json();
}

const getTodos = () => getJSON("/api/todos");
```

`fetch` отклоняет промис только при сбое сети. Ответы 404 и 500 для него успешны, поэтому проверка `response.ok` обязательна.

Третья тонкость — отмена. Если компонент исчез раньше ответа, ждать его незачем: передайте `signal` от `AbortController` и вызовите `controller.abort()` в очистке эффекта.
