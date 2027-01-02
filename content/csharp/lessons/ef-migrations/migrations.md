В подходе **Code First** главным считается код: вы меняете классы, а таблицы подстраиваются. Каждое изменение записывают в **миграцию** — файл с шагами «вперёд» и «назад»:

```bash
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet ef migrations add AddAuthor     # сравнить классы с прошлым снимком
dotnet ef database update              # применить к базе
dotnet ef migrations script --idempotent -o update.sql
```

Миграция выглядит так:

```csharp
protected override void Up(MigrationBuilder migration) =>
    migration.AddColumn<string>("Author", "Books", nullable: true);

protected override void Down(MigrationBuilder migration) =>
    migration.DropColumn("Author", "Books");
```

Файлы миграций хранят в Git вместе с кодом. База помнит в служебной таблице, какие из них уже применены.

**Читайте миграцию перед применением.** Переименование свойства EF Core может понять как «удалить столбец и создать новый», и данные пропадут. Замените это на `RenameColumn`.

В рабочей среде чаще выполняют готовый сценарий SQL: его можно проверить заранее.

Обратный путь, **Database First**, тоже есть: `dotnet ef dbcontext scaffold` создаёт классы по существующей базе.
