Допишите `Modal` и `DeleteButton`.

`Modal` получает `title`, `onClose`, `children` и выводит через портал в `document.body` элемент `div` с `role="dialog"`, `aria-modal="true"` и `aria-label`, равным `title`. Внутри — `children` и кнопка `Отмена`, она вызывает `onClose`. Нажатие Escape (событие `keydown` на `document`) тоже вызывает `onClose`.

`DeleteButton` показывает кнопку `Удалить`. Клик открывает окно `Удалить файл?` с кнопкой `Да`. `Да` вызывает `onDelete` и закрывает окно.
