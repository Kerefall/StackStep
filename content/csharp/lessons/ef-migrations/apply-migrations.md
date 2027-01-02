Смоделируйте `database update`. В классе `Migrator` напишите `Pending(List<string> all, List<string> applied)`: какие миграции и в каком порядке применить. Имена начинаются с даты, поэтому порядок — `StringComparer.Ordinal`.

Если в базе есть миграция, которой нет в коде, бросьте `InvalidOperationException`: база новее программы.
