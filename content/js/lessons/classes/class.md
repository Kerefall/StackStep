Когда нужно много объектов с одинаковыми методами, пишут **класс**:

```js
class Playlist {
  songs = [];

  constructor(title) {
    this.title = title;
  }

  add(song) {
    this.songs.push(song);
    return this;
  }
}

const road = new Playlist('В дорогу');
road.add('Ветер').add('Мост');
console.log(road.title, road.songs.length);
console.log(road instanceof Playlist);
console.log(Object.hasOwn(road, 'add'), Object.hasOwn(road, 'songs'));
```

Вывод:

```text
В дорогу 2
true
false true
```

`new` создаёт пустой объект, вызывает `constructor` с этим объектом в роли `this` и возвращает его. Строка `songs = []` — **поле класса**: у каждого экземпляра появится свой массив.

Последняя строка показывает, что класс построен на прототипах. Поля лежат в самом объекте, а методы — один раз в `Playlist.prototype`, общие для всех экземпляров.

Без `new` класс вызвать нельзя, будет `TypeError`. Между методами запятые не ставят.
