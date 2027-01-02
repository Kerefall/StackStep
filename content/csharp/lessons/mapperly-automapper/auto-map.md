Посмотрим, как работает маппинг во время работы. Напишите `AutoMap.Map<T>(object source)`: создайте `T` и скопируйте свойства, у которых совпадают **имя и тип**. Остальные оставьте по умолчанию.

Свойства объекта: `source.GetType().GetProperties()`. Одно свойство по имени: `typeof(T).GetProperty(name)`, результат может быть `null`. Чтение: `p.GetValue(source)`, тип: `p.PropertyType`.
