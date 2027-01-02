Настройки содержат поле `hidden` типа `Set` и поле `updatedAt` типа `Date`. Напишите две функции:

- `saveSettings(settings)` возвращает строку JSON;
- `loadSettings(text)` восстанавливает из неё объект, где `hidden` снова `Set`, а `updatedAt` снова `Date`.

Кроме этих двух полей в объекте могут быть любые другие, обычные для JSON. Их нужно сохранить как есть. Исходный объект не меняйте.

```js
const text = saveSettings({
  theme: 'dark',
  hidden: new Set(['news']),
  updatedAt: new Date('2026-01-10T00:00:00Z'),
});
const settings = loadSettings(text);
settings.theme // → 'dark'
settings.hidden.has('news') // → true
settings.updatedAt.getUTCFullYear() // → 2026
```
