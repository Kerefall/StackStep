В классе `Booking` напишите `Reserve(int freeSeats, int guests)`. Метод возвращает, сколько мест останется.

- если `guests` меньше 1 — `ArgumentOutOfRangeException`;
- если мест не хватает — `InvalidOperationException` с сообщением `Свободно мест: 3` (вместо 3 — настоящее число).
