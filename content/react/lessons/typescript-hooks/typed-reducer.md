Опишите `Action` и допишите `reducer` для списка `Item = { id: number; title: string }`:

- `{ type: "added", title }` — в конец, `id` на единицу больше наибольшего (для пустого списка 1);
- `{ type: "renamed", id, title }` — меняет название;
- `{ type: "removed", id }` — удаляет.

Состояние на месте не меняйте.
