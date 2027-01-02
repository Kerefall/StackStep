Напишем маленькое меню сами, чтобы понимать, за что отвечает Radix или Base UI. Требования к доступности меню:

- кнопка сообщает о меню атрибутами `aria-haspopup="menu"` и `aria-expanded`;
- список имеет роль `menu`, пункты — `menuitem`;
- при открытии фокус переходит на первый пункт;
- стрелки двигают фокус по кругу, Escape закрывает и возвращает фокус на кнопку.

Фокусом управляют через ref на контейнере:

```jsx
useEffect(() => {
  if (open) listRef.current.querySelector("button")?.focus();
}, [open]);

function handleKeyDown(event) {
  const items = [...listRef.current.querySelectorAll("button")];
  const index = items.indexOf(document.activeElement);
  if (event.key === "ArrowDown") {
    event.preventDefault(); // страница не прокрутится
    items[(index + 1) % items.length].focus();
  }
}
```

Остаток от деления замыкает список. Для движения вверх прибавьте длину: `(index - 1 + length) % length`.

В настоящей библиотеке есть ещё клик снаружи, поиск по букве и положение у края экрана. Поэтому в рабочем проекте берите готовое.
