`addEventListener` подписывает функцию на событие. Она получает объект с подробностями:

```js
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  console.log(data.get('email'));
});
```

`preventDefault` отменяет стандартное действие браузера: форма не отправится с перезагрузкой, ссылка не откроется. Часто нужны события `click`, `input`, `submit`, `keydown`.

Большинство событий **всплывает**: после самого элемента их получают его родители, вплоть до `document`. `event.target` — где событие возникло, `event.currentTarget` — чей обработчик сейчас работает.

Благодаря всплытию хватит одного обработчика на весь список. Это **делегирование**:

```js
list.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (button) removeItem(button.dataset.id);
});
```

`closest` ищет подходящий элемент от цели вверх. Такой код работает и для строк, добавленных позже.

Снять обработчик можно через `removeEventListener` с той же функцией.
