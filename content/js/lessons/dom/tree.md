Браузер превращает HTML в дерево объектов — **DOM** (Document Object Model). Изменяя объекты, вы меняете страницу. Корень дерева — `document`.

```js
const title = document.querySelector('.card h2');
title.textContent = 'Новый заголовок';
title.classList.add('active');
title.setAttribute('title', 'Подсказка');

const item = document.createElement('li');
item.textContent = 'Чай';
document.querySelector('#list').append(item);
item.remove();
```

`querySelector` находит первый элемент по селектору CSS или возвращает `null`. `querySelectorAll` возвращает все подходящие, их можно перебрать через `for...of`. Новый элемент не виден, пока его не добавили в дерево.

Для текста используйте `textContent`. Свойство `innerHTML` разбирает строку как HTML, и если в ней окажется текст пользователя, злоумышленник сможет выполнить на странице свой код. Эту уязвимость называют **XSS**.

Если `querySelector` вернул `null`, проверьте селектор и то, что скрипт выполняется после разбора разметки.
