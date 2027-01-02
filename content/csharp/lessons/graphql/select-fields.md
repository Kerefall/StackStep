Сделайте основу GraphQL. Данные — вложенные словари. Напишите `Selector.Pick(Dictionary<string, object> data, List<Field> fields)`, который оставляет только запрошенные поля в порядке запроса.

`Field(Name, Children)`: если `Children` не пуст, значение поля — вложенный словарь, и выбор применяется к нему. Неизвестное поле → `ArgumentException`.
