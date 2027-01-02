Раньше запросы без перезагрузки страницы отправлял объект `XMLHttpRequest`. Он встречается в старых проектах и внутри библиотек:

```js
const xhr = new XMLHttpRequest();
xhr.open('GET', '/api/users/5');
xhr.responseType = 'json';
xhr.onload = () => {
  if (xhr.status >= 200 && xhr.status < 300) console.log(xhr.response.name);
  else console.log(`Ошибка ${xhr.status}`);
};
xhr.onerror = () => console.log('Нет сети');
xhr.send();
```

Порядок действий: создать объект, настроить через `open`, назначить обработчики, отправить через `send`. Событие `load` приходит при любом полученном ответе, даже 404, а `error` — только при сбое сети. В старом коде вместо `onload` часто следят за `readystatechange` и ждут `readyState`, равного 4.

Отличие от `fetch` — события вместо промисов. Осталось и одно преимущество: `xhr.upload.onprogress` сообщает, какая часть файла уже отправлена. Прервать запрос можно методом `abort()`.

В новом коде выбирайте `fetch`.
