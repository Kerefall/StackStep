Большинство промисов вы получите готовыми. Создавать их вручную нужно, чтобы обернуть старую функцию с колбэком:

```js
function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

const check = new Promise((resolve, reject) => {
  reject(new Error('отказ'));
  resolve('уже не важно');
});

delay(10, 'прошло 10 мс').then((text) => console.log(text));
check.catch((error) => console.log(error.message));
```

Вывод:

```text
отказ
прошло 10 мс
```

Функция внутри `new Promise` выполняется **сразу**. Она получает две функции: `resolve` исполняет промис, `reject` отклоняет. Учитывается только первый вызов, остальные игнорируются. Отклоняйте всегда объектом `Error`.

Если у вас уже есть промис, не оборачивайте его в `new Promise`: верните цепочку `then`. Лишняя обёртка легко теряет ошибки.
