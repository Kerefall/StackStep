Компонент `Tags` хранит список тегов `{ id, text, pinned }`. Допишите три обработчика:

- `add` добавляет в конец `{ id: nextId, text: "тег " + nextId, pinned: false }` и увеличивает `nextId`;
- `remove(id)` удаляет тег;
- `togglePin(id)` меняет `pinned` у одного тега.

Разметка готова.
