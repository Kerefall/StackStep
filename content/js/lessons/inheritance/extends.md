Класс может получить всё, что есть у другого, и добавить своё:

```js
class Notice {
  constructor(text) {
    this.text = text;
  }
  format() {
    return this.text;
  }
}

class UrgentNotice extends Notice {
  constructor(text, phone) {
    super(text);
    this.phone = phone;
  }
  format() {
    return `СРОЧНО: ${super.format()} (${this.phone})`;
  }
}

const list = [new Notice('Собрание в 10'), new UrgentNotice('Нет воды', '112')];
for (const notice of list) console.log(notice.format());
console.log(list[1] instanceof Notice);
```

Вывод:

```text
Собрание в 10
СРОЧНО: Нет воды (112)
true
```

`super(text)` вызывает родительский конструктор. В конструкторе наследника это нужно сделать до первого обращения к `this`, иначе будет `ReferenceError`. `super.format()` вызывает родительскую версию метода. Если свой конструктор не нужен, его можно не писать.

Цикл не знает, какие именно объявления в списке: каждое само форматирует себя.

Наследуйте, только если верно «это разновидность». Машина содержит двигатель, но не является двигателем, поэтому двигатель должен быть полем.
