Напишите класс `Bank`:

- `Open(string id)` — новый счёт с нулём; повторный `id` → `InvalidOperationException`;
- `Deposit(string id, int sum)` и `Transfer(string from, string to, int sum)`;
- `Balance(string id)` — остаток;
- `History(string id)` — `List<string>` операций счёта по порядку: `+500` для поступления, `-200` для списания.

Правила: сумма не больше нуля → `ArgumentOutOfRangeException`; неизвестный счёт → `KeyNotFoundException`; не хватает денег → `InvalidOperationException`. При любой ошибке остатки и история не меняются.
