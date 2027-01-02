Основы SQL у всех общие, различаются возможности, лицензия и окружение:

- **SQL Server** — продукт Microsoft, тесно связан с .NET и Azure. Лицензия коммерческая, есть бесплатные редакции: Express с ограничениями и Developer не для рабочей среды;
- **PostgreSQL** — открытая и очень богатая: JSON, массивы, полнотекстовый поиск, расширения. Частый выбор для новых проектов;
- **MySQL** — открытая (GPL), принадлежит Oracle, есть и платная редакция. Распространена в хостингах;
- **MariaDB** — ответвление MySQL от его создателей, полностью открытое. Со временем базы разошлись, и полной взаимозаменяемости уже нет.

Строка подключения и пакет для EF Core у каждой свои:

```csharp
options.UseSqlServer(cs);   // Microsoft.EntityFrameworkCore.SqlServer
options.UseNpgsql(cs);      // Npgsql.EntityFrameworkCore.PostgreSQL
options.UseMySQL(cs);       // MySql.EntityFrameworkCore, от Oracle
```

Для MySQL и MariaDB долго был популярен пакет Pomelo. Он поддерживает EF Core до версии 9, а для десятой и новее его авторы направляют к преемнику, `Microting.EntityFrameworkCore.MySql`.

Для разработки удобно запускать базу в Docker. А маленькой программе на одном компьютере хватит **SQLite**: это просто файл.
