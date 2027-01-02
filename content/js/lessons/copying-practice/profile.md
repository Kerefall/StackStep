Напишите функцию `addSkill(profile, skill)`. Профиль выглядит так:

```js
const profile = {
  name: 'Дана',
  work: { city: 'Уфа', skills: ['html'] },
};
```

Функция возвращает новый профиль, где `skill` добавлен в конец `work.skills`. Если навык уже есть, верните **исходный** объект `profile`. Исходные данные менять нельзя ни на каком уровне.

```js
const user = { name: 'Дана', work: { city: 'Уфа', skills: ['html'] } };
addSkill(user, 'css') // → { name: 'Дана', work: { city: 'Уфа', skills: ['html', 'css'] } }
addSkill(user, 'html') === user // → true
```
