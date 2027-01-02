Напишите `buildUrl(path, filters)`. Добавьте к `path` параметры из объекта. Поля со значением `undefined`, `null` или `''` пропускайте, но 0 и `false` оставляйте. Если параметров нет, знак `?` не нужен.

```js
buildUrl('/items', { q: 'tea', page: 0, tag: '' }) // → '/items?q=tea&page=0'
buildUrl('/items', {}) // → '/items'
```
