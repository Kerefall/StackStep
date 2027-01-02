Сущность `User` из базы содержит хеш пароля и служебные пометки. Отдавать её клиенту целиком нельзя. Поэтому её превращают в DTO, объект только с нужными полями. Это и есть **маппинг**.

Самый простой способ — метод расширения:

```csharp
var user = new User(1, "Ида", "Ким", "x9f3");
Console.WriteLine(user.ToDto());

record User(int Id, string First, string Last, string PasswordHash);
record UserDto(int Id, string FullName);

static class UserMapping
{
    public static UserDto ToDto(this User user) =>
        new(user.Id, $"{user.First} {user.Last}");
}
```

Вывод:

```text
UserDto { Id = 1, FullName = Ида Ким }
```

Плюсы: обычный код, который понятен, быстро работает и проверяется компилятором. Переименовали свойство — ошибка видна сразу. Минус — однообразная работа, когда полей и классов много.

При чтении из базы преобразуйте прямо в запросе: `db.Users.Select(u => new UserDto(u.Id, u.First + " " + u.Last))`. Тогда хеш пароля даже не покинет базу.
