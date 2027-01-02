Напишите `request(xhr, url)`. `xhr` — готовый объект, похожий на `XMLHttpRequest`. Верните промис: при коде 200–299 он исполняется значением `xhr.response`, при другом коде отклоняется с `Error('HTTP код')`, при сбое сети — с `Error('Сеть недоступна')`. Метод запроса — `GET`.

```js
const fake = { open() {}, send() { this.status = 200; this.response = 'ok'; this.onload(); } };
request(fake, '/a') // → 'ok'
```
