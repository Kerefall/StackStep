Допишите `ActionMenu` с props `label` и `items` (массив `{ id, label, onSelect }`):

- кнопка с текстом `label`, `aria-haspopup="menu"` и `aria-expanded`, клик открывает и закрывает;
- открытое меню — `div` с `role="menu"`, внутри кнопки с `role="menuitem"`;
- при открытии фокус на первом пункте; ArrowDown и ArrowUp двигают его по кругу;
- выбор вызывает `onSelect`, закрывает меню и возвращает фокус на кнопку;
- Escape закрывает без выбора и тоже возвращает фокус.
