**FastAPI** построен для API. Он читает аннотации и по ним проверяет запрос, переводит типы и составляет документацию:

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()
books = {}

class Book(BaseModel):
    title: str
    year: int

@app.post("/books/{book_id}")
async def add_book(book_id: int, book: Book):
    if book_id in books:
        raise HTTPException(status_code=409, detail="уже есть")
    books[book_id] = book
    return book
```

Часть адреса придёт числом, тело запроса — объектом `Book`. Если год не число, клиент получит код `422` с описанием ошибки, а ваша функция даже не запустится.

## Попробуйте у себя

```text
pip install "fastapi[standard]"
fastapi dev main.py
```

На странице `http://127.0.0.1:8000/docs` появится документация, из которой можно отправлять запросы.

FastAPI работает по ASGI и поддерживает `async`. Обработчик можно объявить и обычным `def`: тогда он выполнится в отдельном потоке и не остановит остальных. Админки и ORM в комплекте нет.
