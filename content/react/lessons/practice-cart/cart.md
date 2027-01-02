Допишите редьюсер и три компонента. Корзина — массив `{ id, title, price, count }`.

Редьюсер:

- `{ type: "added", product }` — новый товар попадает в корзину с `count: 1`, а у имеющегося `count` растёт на 1;
- `{ type: "decreased", id }` — уменьшает `count`, а при единице удаляет товар;
- неизвестный тип — `Error`.

Компоненты:

- `AddButton` с prop `product` — кнопка `В корзину: <title>`;
- `CartBadge` — абзац `Товаров: N`, сумма всех `count`;
- `CartList` — `ul` со строками `<title> × <count>` в `span` и кнопкой с `aria-label` `Убрать <title>`, ниже абзац `Итого: N ₽`.
