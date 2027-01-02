Соберите три части, которые делят состояние через контекст:

- `Disclosure` — хранит, открыт ли блок. Сначала закрыт, если не передан `defaultOpen`. Выводит `children`;
- `DisclosureButton` — кнопка с `children` внутри и `aria-expanded`, переключает блок;
- `DisclosurePanel` — `div` с `children`, виден только в открытом состоянии.
