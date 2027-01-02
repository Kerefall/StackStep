**Геттер** выглядит снаружи как поле, но вычисляется при каждом чтении. **Сеттер** срабатывает при присваивании и может проверить значение:

```js
class Temperature {
  constructor(celsius) {
    this.celsius = celsius;
  }
  get fahrenheit() {
    return this.celsius * 9 / 5 + 32;
  }
  set fahrenheit(value) {
    this.celsius = (value - 32) * 5 / 9;
  }
  static fromKelvin(k) {
    return new Temperature(k - 273);
  }
}

const t = new Temperature(100);
console.log(t.fahrenheit);
t.fahrenheit = 32;
console.log(t.celsius);
console.log(Temperature.fromKelvin(300).celsius);
```

Вывод:

```text
212
0
27
```

Геттер читают без скобок. Если объявить геттер без сеттера, запись в такое поле в строгом режиме вызовет `TypeError`.

`static` создаёт метод самого класса, а не экземпляра. Его вызывают через имя класса. Так делают дополнительные способы создать объект, как `fromKelvin` здесь, или функции, которым экземпляр не нужен. Вы уже пользовались статическими методами: `Object.keys`, `Number.isNaN`.
