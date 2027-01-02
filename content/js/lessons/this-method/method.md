Методу часто нужны данные объекта, которому он принадлежит. К этому объекту обращаются через `this`:

```js
const account = {
  owner: 'Рина',
  balance: 100,
  deposit(sum) {
    this.balance += sum;
    return `${this.owner}: ${this.balance}`;
  },
};
console.log(account.deposit(50));

const other = { owner: 'Макс', balance: 0, deposit: account.deposit };
console.log(other.deposit(10));
```

Вывод:

```text
Рина: 150
Макс: 10
```

Функция в двух объектах одна и та же, а `this` разный. Главное правило: для обычной функции `this` определяется **в момент вызова**, а не в момент создания. При вызове `объект.метод()` это объект перед точкой.

Вместо `this` можно было бы написать `account.balance`. Но тогда метод был бы привязан к одной переменной и не работал бы для `other`.
