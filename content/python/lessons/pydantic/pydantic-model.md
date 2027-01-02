Данные из интернета или файла могут быть любыми, и обычные аннотации от них не защитят. Сторонняя библиотека **Pydantic** проверяет данные по аннотациям **во время работы**:

```python
from pydantic import BaseModel, ValidationError

class User(BaseModel):
    name: str
    age: int = 18

user = User(name="Оля", age="28")
print(user.age + 1)

try:
    User(name="Ян", age="много")
except ValidationError as e:
    print(e.errors()[0]["loc"])
```

Программа выведет `29` и `('age',)`. Строка `"28"` превратилась в число: по умолчанию Pydantic приводит типы, если это возможно. Есть и строгий режим, без приведения.

`user.model_dump()` превращает модель в словарь. На Pydantic построен фреймворк FastAPI.

## Dataclass или Pydantic

`dataclass` входит в стандартную библиотеку, но типы не проверяет. Он подходит для данных внутри программы. Pydantic берите на границе, где данные приходят снаружи.

Установка: `pip install pydantic`. В браузере курса его нет, поэтому в задаче вы напишете маленькую проверку сами.
