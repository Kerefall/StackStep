Узел дерева представлен объектом `{ tag, id, parent }`, у корня `parent` равен `null`. Напишите `closest(node, check)`: верните ближайший узел, начиная с самого `node` и поднимаясь к родителям, для которого `check(node)` истинно, или `null`.

```js
const list = { tag: 'ul', id: 'list', parent: null };
const row = { tag: 'li', id: 'row', parent: list };
const icon = { tag: 'span', id: 'icon', parent: row };
closest(icon, (n) => n.tag === 'li').id // → 'row'
closest(icon, (n) => n.tag === 'table') // → null
```
