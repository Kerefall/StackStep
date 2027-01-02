У каждого объекта есть скрытая ссылка на другой объект — **прототип**. Если поля нет у самого объекта, движок ищет его в прототипе, затем в прототипе прототипа и так далее. Поэтому у массива `[1, 2]` работает `map`: метод лежит не в массиве, а в `Array.prototype`.

```js
const animal = {
  legs: 4,
  describe() {
    return `${this.name}, ног: ${this.legs}`;
  },
};
const cat = Object.create(animal);
cat.name = 'Мурка';
console.log(cat.describe());
console.log(Object.hasOwn(cat, 'name'), Object.hasOwn(cat, 'legs'));
console.log(Object.getPrototypeOf(cat) === animal);
```

Вывод:

```text
Мурка, ног: 4
true false
true
```

`Object.create(animal)` создаёт пустой объект с указанным прототипом. Метод найден в `animal`, но `this` — по-прежнему объект перед точкой, то есть `cat`.

Цепочка заканчивается на `Object.prototype`, его прототип — `null`. Поэтому почти у любого объекта есть `toString`.
